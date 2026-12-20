import "server-only";
import { api, ApiError } from "./api";
import type { ApiUser } from "./auth";
import { PAGE_SIZE } from "./constants";
import { escapeLike, parseId } from "./utils";

// User management (admins only). Every call sends the admin's own token.

export type ManagedUser = ApiUser & {
  person?: { id: number; name?: string | null; phoneNumber?: string | null } | null;
  role?: { id: number; name?: string | null } | null;
  createdBy: string | null;
  updatedBy: string | null;
  createdDatetime: string;
  updatedDatetime: string;
};

export type RoleOption = { id: number; name: string };

export async function findUsers(token: string, { search, page }: { search: string; page: number }) {
  const { data, total } = await api<{ data: ManagedUser[]; total: number }>("/auth", {
    token,
    query: { page, limit: PAGE_SIZE, search: escapeLike(search) },
  });
  return { users: data, total };
}

export async function getUser(token: string, idParam: string | number): Promise<ManagedUser | null> {
  const id = parseId(idParam);
  if (!id) return null;
  try {
    return await api<ManagedUser>(`/auth/${id}`, { token });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

/** The API doesn't check for this itself when an account is edited. */
export async function isEmailTaken(token: string, email: string, exceptId: number): Promise<boolean> {
  const { data } = await api<{ data: ManagedUser[] }>("/auth", { token, query: { search: escapeLike(email) } });
  return data.some((u) => u.id !== exceptId && u.email.toLowerCase() === email);
}

export async function getRoles(token: string): Promise<RoleOption[]> {
  const { data } = await api<{ data: RoleOption[] }>("/roles", { token });
  return data.map(({ id, name }) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
}
