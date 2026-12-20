"use server";

// Admin-only user management. Every action re-checks the admin role.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getUser, isEmailTaken } from "@/lib/users";
import { str } from "@/lib/utils";
import { createUserSchema, updateUserSchema, type FieldErrors } from "@/lib/validation";

export type UserFormValues = {
  name: string;
  username: string;
  email: string;
  roleId: string;
  status: string;
};

export type UserFormState =
  | { error?: string; success?: string; fieldErrors?: FieldErrors; values?: Partial<UserFormValues> }
  | undefined;

const EMAIL_TAKEN = { email: ["Another account already uses this email."] };

export async function createUser(_prev: UserFormState, formData: FormData): Promise<UserFormState> {
  const admin = await requireAdmin();
  const { password, ...values } = {
    name: str(formData.get("name")),
    username: str(formData.get("username")),
    email: str(formData.get("email")),
    roleId: str(formData.get("roleId")),
    password: str(formData.get("password")),
  };

  const parsed = createUserSchema.safeParse({ ...values, password });
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };

  try {
    // The API sends a welcome email before it replies, so allow extra time
    await api("/auth", { method: "POST", token: admin.token, body: parsed.data, timeoutMs: 30_000 });
  } catch (err) {
    if (!(err instanceof ApiError)) throw err;
    if (err.message === "Username already exists") {
      return { fieldErrors: { username: ["This username is taken."] }, values };
    }
    if (err.message === "Email already exists") return { fieldErrors: EMAIL_TAKEN, values };
    return { error: err.message, values };
  }

  revalidatePath("/admin/users", "layout");
  redirect("/admin/users?done=created");
}

export async function updateUser(id: number, _prev: UserFormState, formData: FormData): Promise<UserFormState> {
  const admin = await requireAdmin();
  const user = await getUser(admin.token, id);
  if (!user) return { error: "This user no longer exists." };

  const isSelf = user.id === admin.id;
  const values = {
    name: str(formData.get("name")),
    email: str(formData.get("email")),
    // Admins can't demote or deactivate themselves, so one admin always remains
    roleId: isSelf ? String(user.role?.id ?? "") : str(formData.get("roleId")),
    status: isSelf ? user.status : str(formData.get("status")),
  };

  const parsed = updateUserSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  const { name, email, roleId, status } = parsed.data;

  try {
    if (await isEmailTaken(admin.token, email, user.id)) return { fieldErrors: EMAIL_TAKEN, values };
    await api(`/auth/${user.id}`, {
      method: "PUT",
      token: admin.token,
      // The API only saves the name when the person's ID is sent with it
      body: { email, roleId, status, ...(user.person ? { personId: user.person.id, name } : {}) },
    });
  } catch (err) {
    if (!(err instanceof ApiError)) throw err;
    const error =
      err.status === 500 ? "The changes couldn't be saved. The email may belong to another person's record." : err.message;
    return { error, values };
  }

  revalidatePath("/", "layout");
  return { success: "Changes saved.", values };
}

export async function deleteUser(id: number, _prev: UserFormState, _formData: FormData): Promise<UserFormState> {
  const admin = await requireAdmin();
  const user = await getUser(admin.token, id);
  if (user?.id === admin.id) return { error: "You can't delete your own account." };

  if (user) {
    try {
      await api(`/auth/${user.id}`, { method: "DELETE", token: admin.token });
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      // The API's activity log keeps a link to everyone who has signed in, which blocks deletion
      if (err.status === 500) {
        return {
          error:
            "The API couldn't delete this account, most likely because it has activity history. Set its status to Inactive to block access instead.",
        };
      }
      if (err.status !== 404) return { error: err.message };
    }
  }

  revalidatePath("/admin/users", "layout");
  redirect("/admin/users?done=deleted");
}
