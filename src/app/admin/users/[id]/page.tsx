import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteUser, updateUser } from "@/actions/users";
import { DeleteUserForm, EditUserForm } from "@/components/UserForms";
import { requireAdmin } from "@/lib/auth";
import { getRoles, getUser } from "@/lib/users";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin · User" };

export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const [user, roles] = await Promise.all([getUser(admin.token, id), getRoles(admin.token)]);
  if (!user) notFound();

  const isSelf = user.id === admin.id;
  const details = [
    ["Username", user.username],
    ["Email", user.email],
    ["Phone", user.person?.phoneNumber || "Not given"],
    ["Role", user.role?.name ?? "None"],
    ["Status", user.status],
    ["Joined", formatDate(new Date(user.createdDatetime))],
    ["Created by", user.createdBy ?? "Unknown"],
    ["Last updated", formatDate(new Date(user.updatedDatetime)) + (user.updatedBy ? ` by ${user.updatedBy}` : "")],
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/admin/users" className="text-sm font-medium text-gh-green hover:underline">
        ← Back to users
      </Link>

      <section className="card p-6">
        <h1 className="font-serif text-2xl font-bold">
          {user.person?.name || user.username}
          {isSelf && <span className="text-base font-normal text-stone-500"> (you)</span>}
        </h1>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-stone-500">{label}</dt>
              <dd className="break-words font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="card p-6">
        <h2 className="mb-4 font-serif text-xl font-semibold">Edit</h2>
        <EditUserForm
          action={updateUser.bind(null, user.id)}
          roles={roles}
          isSelf={isSelf}
          initial={{
            name: user.person?.name ?? "",
            username: user.username,
            email: user.email,
            roleId: String(user.role?.id ?? ""),
            status: user.status,
          }}
        />
      </section>

      {!isSelf && (
        <section className="card p-6">
          <h2 className="font-serif text-xl font-semibold">Delete</h2>
          <p className="mb-4 mt-1 text-sm text-stone-500">
            Words they added stay in the dictionary. To block access but keep the account, set the status to Inactive.
          </p>
          <DeleteUserForm action={deleteUser.bind(null, user.id)} username={user.username} />
        </section>
      )}
    </div>
  );
}
