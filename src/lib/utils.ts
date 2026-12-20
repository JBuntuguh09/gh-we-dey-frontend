/** URL-friendly slug that also handles Ghanaian letters like ɔ, ɛ and ŋ. */
export function slugify(input: string): string {
  const slug = input
    .toLowerCase()
    .replace(/ɔ/g, "o")
    .replace(/ɛ/g, "e")
    .replace(/ŋ/g, "ng")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "word";
}

/** Only allow same-site relative redirects (prevents open-redirect attacks). */
export function safeRedirectPath(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}

/** Escape LIKE wildcards in search input (the API passes them straight to the database). */
export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export function formatDate(date: Date | null | undefined): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-GH", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

export function str(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

/** Reads the numeric ID from "12" or "12-chale"; null if there isn't a valid one. */
export function parseId(value: unknown): number | null {
  const match = /^(\d{1,9})(?:-|$)/.exec(String(value));
  return match ? Number(match[1]) || null : null;
}

export function parsePage(value: string | undefined): number {
  return Math.min(100_000, Math.max(1, Number.parseInt(value ?? "1", 10) || 1));
}
