import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage() {
  const user = await getCurrentUser().catch(() => null);
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");

  return (
    <div className="mx-auto max-w-sm">
      <div className="card p-6 sm:p-8">
        <h1 className="font-serif text-2xl font-bold">Join Ghana Web Dey</h1>
        <p className="mb-6 mt-1 text-sm text-stone-500">Create an account to add words to the dictionary.</p>
        <RegisterForm />
      </div>
    </div>
  );
}
