import type { Metadata } from "next";
import Link from "next/link";
import { CreateUserForm } from "@/components/UserForms";
import { requireAdmin } from "@/lib/auth";
import { getRoles } from "@/lib/users";

export const metadata: Metadata = { title: "Admin · New user" };

export default async function NewUserPage() {
  const admin = await requireAdmin();
  const roles = await getRoles(admin.token);
  const userRole = roles.find((r) => r.name === "User");

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Link href="/admin/users" className="text-sm font-medium text-gh-green hover:underline">
        ← Back to users
      </Link>
      <div className="card p-6">
        <h1 className="mb-4 font-serif text-2xl font-bold">New user</h1>
        <CreateUserForm roles={roles} defaultRoleId={userRole ? String(userRole.id) : ""} />
      </div>
    </div>
  );
}
