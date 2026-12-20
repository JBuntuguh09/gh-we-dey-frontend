import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { api, ApiError } from "./api";
import type { Role } from "./constants";
import { readToken } from "./jwt";
import { getSessionToken } from "./session";

export type ApiUser = {
  id: number;
  username: string;
  email: string;
  status: string;
  person?: { name?: string | null } | null;
  role?: { name?: string | null } | null;
};

/** The API recognises admins by this exact role name. */
export const roleOf = (user: ApiUser): Role => (user.role?.name === "Admin" ? "ADMIN" : "USER");

/**
 * The signed-in user, loaded fresh from the API, which also verifies the token
 * (so a role change or deleted account takes effect immediately). Cached per request.
 */
export const getCurrentUser = cache(async () => {
  const token = await getSessionToken();
  const session = readToken(token);
  if (!token || !session) return null;
  try {
    const user = await api<ApiUser>(`/auth/${session.userId}`, { token });
    if (user.status !== "Active") return null;
    return {
      id: user.id,
      name: user.person?.name || user.username,
      username: user.username,
      email: user.email,
      role: roleOf(user),
      token,
    };
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 404)) return null;
    throw err;
  }
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** Use in pages and server actions that need any signed-in user. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Use in pages and server actions that are admin-only. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/dashboard");
  return user;
}
