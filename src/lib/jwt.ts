// Reads the API's access token. Kept free of `next/headers` so the proxy
// (route protection) and server code can both use it.
import { decodeJwt } from "jose";

export const SESSION_COOKIE = "gwd_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

/**
 * Reads the user ID WITHOUT checking the signature; only the API can do that.
 * Never treat the result as proof of identity: pass the token to the API, which
 * rejects forged ones (see getCurrentUser).
 */
export function readToken(token: string | undefined): { userId: number } | null {
  if (!token) return null;
  try {
    const { userId, exp } = decodeJwt(token);
    if (typeof userId !== "number" || !Number.isInteger(userId)) return null;
    if (exp && exp * 1000 <= Date.now()) return null;
    return { userId };
  } catch {
    return null; // malformed
  }
}
