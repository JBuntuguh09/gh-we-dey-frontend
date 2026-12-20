"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register } from "@/actions/auth";
import { FieldError, SubmitButton } from "./FormBits";
import { Alert } from "./ui";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(login, undefined);
  const errors = state?.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4" noValidate>
      {state?.error && <Alert kind="error">{state.error}</Alert>}
      {next && <input type="hidden" name="next" value={next} />}
      <div>
        <label htmlFor="login" className="label">
          Email or username
        </label>
        <input id="login" name="login" autoComplete="username" autoCapitalize="none" className="input" defaultValue={state?.values?.login ?? ""} required />
        <FieldError errors={errors.login} />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" className="input" required />
        <FieldError errors={errors.password} />
      </div>
      <SubmitButton className="btn-primary w-full" pendingText="Logging in…">
        Log in
      </SubmitButton>
      <p className="text-center text-sm text-stone-500">
        New here?{" "}
        <Link href="/register" className="font-medium text-gh-green hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState(register, undefined);
  const errors = state?.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4" noValidate>
      {state?.error && <Alert kind="error">{state.error}</Alert>}
      <div>
        <label htmlFor="name" className="label">
          Name
        </label>
        <input id="name" name="name" autoComplete="name" className="input" defaultValue={state?.values?.name ?? ""} required />
        <FieldError errors={errors.name} />
      </div>
      <div>
        <label htmlFor="username" className="label">
          Username
        </label>
        <input id="username" name="username" autoComplete="username" autoCapitalize="none" className="input" defaultValue={state?.values?.username ?? ""} required />
        <p className="mt-1 text-xs text-stone-500">Shown publicly next to the words you add.</p>
        <FieldError errors={errors.username} />
      </div>
      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" className="input" defaultValue={state?.values?.email ?? ""} required />
        <FieldError errors={errors.email} />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="new-password" className="input" required />
        <p className="mt-1 text-xs text-stone-500">At least 8 characters, with a letter and a number.</p>
        <FieldError errors={errors.password} />
      </div>
      <div>
        <label htmlFor="confirmPassword" className="label">
          Confirm password
        </label>
        <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" className="input" required />
        <FieldError errors={errors.confirmPassword} />
      </div>
      <SubmitButton className="btn-primary w-full" pendingText="Creating account…">
        Create account
      </SubmitButton>
      <p className="text-center text-sm text-stone-500">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-gh-green hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
