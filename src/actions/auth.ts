"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import { roleOf, type ApiUser } from "@/lib/auth";
import { createSession, deleteSession } from "@/lib/session";
import { safeRedirectPath, str } from "@/lib/utils";
import { loginSchema, registerSchema, type FieldErrors } from "@/lib/validation";

export type AuthFormState =
  | {
      error?: string;
      fieldErrors?: FieldErrors;
      values?: { name?: string; username?: string; email?: string; login?: string };
    }
  | undefined;

type AuthResult = { access_token: string; user: ApiUser };

export async function register(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = {
    name: str(formData.get("name")),
    username: str(formData.get("username")),
    email: str(formData.get("email")),
    password: str(formData.get("password")),
    confirmPassword: str(formData.get("confirmPassword")),
  };
  const values = { name: raw.name, username: raw.username, email: raw.email };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }
  const { name, username, email, password } = parsed.data;

  let result: AuthResult;
  try {
    // The API sends a welcome email before it replies, so allow extra time
    result = await api<AuthResult>("/auth", {
      method: "POST",
      body: { name, username, email, password },
      timeoutMs: 30_000,
    });
  } catch (err) {
    if (!(err instanceof ApiError)) throw err;
    if (err.message === "Username already exists") {
      return { fieldErrors: { username: ["This username is taken."] }, values };
    }
    if (err.message === "Email already exists") {
      return { fieldErrors: { email: ["An account with this email already exists."] }, values };
    }
    return { error: err.message, values };
  }

  await createSession(result.access_token);
  redirect("/dashboard");
}

export async function login(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = { login: str(formData.get("login")), password: str(formData.get("password")) };
  const values = { login: raw.login };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }

  let result: AuthResult;
  try {
    result = await api<AuthResult>("/auth/login", {
      method: "POST",
      body: { username: parsed.data.login, password: parsed.data.password },
    });
  } catch (err) {
    if (!(err instanceof ApiError)) throw err;
    const error = err.message === "Invalid credentials" ? "Incorrect email, username or password." : err.message;
    return { error, values };
  }

  await createSession(result.access_token);
  const fallback = roleOf(result.user) === "ADMIN" ? "/admin" : "/dashboard";
  redirect(safeRedirectPath(formData.get("next"), fallback));
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
