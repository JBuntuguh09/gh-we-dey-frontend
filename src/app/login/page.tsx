import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth";
import { safeRedirectPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safeNext = next ? safeRedirectPath(next, "") : "";

  const user = await getCurrentUser().catch(() => null);
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");

  return (
    <div className="mx-auto max-w-sm">
      <div className="card p-6 sm:p-8">
        <h1 className="font-serif text-2xl font-bold">Welcome back</h1>
        <p className="mb-6 mt-1 text-sm text-stone-500">Log in to submit words and track your submissions.</p>
        <LoginForm next={safeNext || undefined} />
      </div>
    </div>
  );
}
