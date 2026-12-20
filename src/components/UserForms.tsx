"use client";

import { useActionState } from "react";
import { createUser, type UserFormState, type UserFormValues } from "@/actions/users";
import { USER_STATUSES } from "@/lib/constants";
import type { RoleOption } from "@/lib/users";
import { ConfirmButton, FieldError, SubmitButton } from "./FormBits";
import { Alert } from "./ui";

export function CreateUserForm({ roles, defaultRoleId }: { roles: RoleOption[]; defaultRoleId: string }) {
  const [state, action] = useActionState(createUser, undefined);
  const value = (key: keyof UserFormValues) => state?.values?.[key] ?? "";
  return (
    <form action={action} className="space-y-4" noValidate>
      <Messages state={state} />
      <TextField name="name" label="Name" value={value("name")} state={state} />
      <TextField name="username" label="Username" value={value("username")} state={state}>
        Shown publicly next to the words they add. It can&apos;t be changed later.
      </TextField>
      <TextField name="email" label="Email" type="email" value={value("email")} state={state} />
      <TextField name="password" label="Password" type="password" value="" state={state}>
        At least 8 characters, with a letter and a number. It is included in their welcome email.
      </TextField>
      <RoleField roles={roles} value={state?.values?.roleId ?? defaultRoleId} state={state} />
      <SubmitButton pendingText="Creating…">Create user</SubmitButton>
    </form>
  );
}

// Forms for one user get their action from the page, already bound to the user ID on the server.
type UserAction = (state: UserFormState, formData: FormData) => Promise<UserFormState>;

type EditProps = { action: UserAction; roles: RoleOption[]; initial: UserFormValues; isSelf: boolean };

export function EditUserForm({ action, roles, initial, isSelf }: EditProps) {
  const [state, formAction] = useActionState(action, undefined);
  const value = (key: keyof UserFormValues) => state?.values?.[key] ?? initial[key];
  return (
    <form action={formAction} className="space-y-4" noValidate>
      <Messages state={state} />
      <TextField name="name" label="Name" value={value("name")} state={state} />
      <TextField name="email" label="Email" type="email" value={value("email")} state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <RoleField roles={roles} value={value("roleId")} state={state} disabled={isSelf} />
        <div>
          <label htmlFor="status" className="label">
            Status
          </label>
          <select key={value("status")} id="status" name="status" className="input" defaultValue={value("status")} disabled={isSelf}>
            {USER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <FieldError errors={state?.fieldErrors?.status} />
        </div>
      </div>
      <p className="text-xs text-stone-500">
        {isSelf ? "You can't change your own role or status." : "Inactive users can't log in or use this site."}
      </p>
      <SubmitButton pendingText="Saving…">Save changes</SubmitButton>
    </form>
  );
}

export function DeleteUserForm({ action, username }: { action: UserAction; username: string }) {
  const [state, formAction] = useActionState(action, undefined);
  return (
    <form action={formAction} className="space-y-3">
      <Messages state={state} />
      <ConfirmButton message={`Permanently delete the account "${username}"? This cannot be undone.`}>
        Delete user
      </ConfirmButton>
    </form>
  );
}

function Messages({ state }: { state: UserFormState }) {
  return (
    <>
      {state?.error && <Alert kind="error">{state.error}</Alert>}
      {state?.success && <Alert kind="success">{state.success}</Alert>}
    </>
  );
}

type TextFieldProps = {
  name: string;
  label: string;
  value: string;
  state: UserFormState;
  type?: string;
  children?: React.ReactNode;
};

function TextField({ name, label, value, state, type = "text", children }: TextFieldProps) {
  return (
    <div>
      <label htmlFor={name} className="label">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        className="input"
        defaultValue={value}
        // These are someone else's details, so keep the browser from filling in the admin's own
        autoComplete={type === "password" ? "new-password" : "off"}
        autoCapitalize={name === "name" ? undefined : "none"}
        required
      />
      {children && <p className="mt-1 text-xs text-stone-500">{children}</p>}
      <FieldError errors={state?.fieldErrors?.[name]} />
    </div>
  );
}

type RoleFieldProps = { roles: RoleOption[]; value: string; state: UserFormState; disabled?: boolean };

function RoleField({ roles, value, state, disabled }: RoleFieldProps) {
  return (
    <div>
      <label htmlFor="roleId" className="label">
        Role
      </label>
      <select key={value} id="roleId" name="roleId" className="input" defaultValue={value} disabled={disabled} required>
        <option value="" disabled>
          Choose…
        </option>
        {roles.map((r) => (
          <option key={r.id} value={r.id}>
            {r.name}
          </option>
        ))}
      </select>
      <FieldError errors={state?.fieldErrors?.roleId} />
    </div>
  );
}
