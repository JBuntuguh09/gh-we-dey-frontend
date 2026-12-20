import type { Metadata } from "next";
import Link from "next/link";
import { Alert, EmptyState, Pagination } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { PAGE_SIZE } from "@/lib/constants";
import { findUsers } from "@/lib/users";
import { formatDate, parsePage } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin · Users" };

type SearchParams = Promise<{ q?: string; page?: string; done?: string }>;

export default async function UsersPage({ searchParams }: { searchParams: SearchParams }) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const q = String(params.q ?? "").trim().slice(0, 100);
  const page = parsePage(params.page);
  const { users, total } = await findUsers(admin.token, { search: q, page });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold">Users</h1>
          <p className="text-stone-500">
            {total} {total === 1 ? "account" : "accounts"}
            {q && ` matching “${q}”`}
          </p>
        </div>
        <Link href="/admin/users/new" className="btn-primary">
          + New user
        </Link>
      </div>

      {params.done === "created" && <Alert kind="success">The user was created.</Alert>}
      {params.done === "deleted" && <Alert kind="success">The user was deleted.</Alert>}

      <form role="search" className="flex gap-2">
        <label htmlFor="user-search" className="sr-only">
          Search users
        </label>
        <input id="user-search" name="q" type="search" defaultValue={q} placeholder="Search name, username or email…" className="input" />
        <button className="btn-secondary">Search</button>
      </form>

      {users.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">
                      {u.person?.name || u.username}
                      {u.id === admin.id && <span className="font-normal text-stone-500"> (you)</span>}
                    </p>
                    <p className="text-stone-500">{u.username}</p>
                  </td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{u.role?.name ?? "None"}</td>
                  <td className={`px-4 py-3 font-medium ${u.status === "Active" ? "text-gh-green" : "text-gh-red"}`}>{u.status}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-stone-500">{formatDate(new Date(u.createdDatetime))}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/users/${u.id}`}
                      aria-label={`View or edit ${u.username}`}
                      className="btn-secondary whitespace-nowrap px-3 py-1.5 text-xs"
                    >
                      View / edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={page}
        totalPages={Math.max(1, Math.ceil(total / PAGE_SIZE))}
        hrefFor={(p) => `/admin/users?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`}
      />
    </div>
  );
}
