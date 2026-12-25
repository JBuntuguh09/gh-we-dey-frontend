import "server-only";

// Thin client for the Ghwedey API. Only ever called from the server, so the
// access token never reaches browser JavaScript.

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type Page<T> = { data: T[]; total: number; page: number; limit: number; lastPage: number };

type Query = Record<string, string | number | undefined>;

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  query?: Query;
  body?: unknown;
  token?: string;
  timeoutMs?: number;
  /** Cache a public GET for this many seconds, until its tag is updated. */
  cache?: { seconds: number; tag: string };
};

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const { method = "GET", query = {}, body, token, timeoutMs = 10_000, cache } = options;
  const base = process.env.NEXT_PUBLIC_API_URL;
  if (!base) throw new Error("API_URL is not set. Add it to your .env file.");

  const url = new URL(base.replace(/\/+$/, "") + path);
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }

  let res: Response;
  let json: unknown;
  try {
    res = await fetch(url, {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeoutMs),
      ...(cache ? { next: { revalidate: cache.seconds, tags: [cache.tag] } } : { cache: "no-store" as const }),
    });
    const text = await res.text();
    try {
      json = text ? JSON.parse(text) : undefined;
    } catch {
      json = undefined;
    }
  } catch (err) {
    console.error(`API ${method} ${path} could not be reached:`, err);
    throw new ApiError(503, "The dictionary service is not responding. Please try again shortly.");
  }

  if (!res.ok) throw new ApiError(res.status, errorMessage(json));
  return unwrap(json) as T;
}

/** Load every page of a paginated endpoint. */
export async function apiAll<T>(path: string, options: Options = {}): Promise<T[]> {
  const load = (page: number) => api<Page<T>>(path, { ...options, query: { ...options.query, page, limit: 100 } });
  const first = await load(1);
  const rows = [...first.data];
  const BATCH = 5;
  for (let start = 2; start <= first.lastPage; start += BATCH) {
    const size = Math.min(BATCH, first.lastPage - start + 1);
    const pages = await Promise.all(Array.from({ length: size }, (_, i) => load(start + i)));
    for (const p of pages) rows.push(...p.data);
  }
  return rows;
}

/**
 * The API wraps most results as { status, code, message, data }, but returns
 * objects that have their own `status` or `message` field as they are.
 */
function unwrap(json: unknown): unknown {
  if (json && typeof json === "object" && "code" in json && "data" in json) return json.data;
  return json;
}

function errorMessage(json: unknown): string {
  const message = json && typeof json === "object" && "message" in json ? json.message : undefined;
  if (Array.isArray(message)) return message.join(". ");
  return typeof message === "string" ? message : "Something went wrong. Please try again.";
}
