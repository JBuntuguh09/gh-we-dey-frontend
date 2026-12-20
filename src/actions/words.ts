"use server";

// Actions available to any signed-in contributor. The API checks ownership.
import { redirect } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { parseId } from "@/lib/utils";
import {
  parseWordForm,
  readWordForm,
  refreshWords,
  toApiWord,
  wordFormError,
  type WordFormState,
} from "@/lib/words";

export async function submitWord(_prev: WordFormState, formData: FormData): Promise<WordFormState> {
  const user = await requireUser();
  const values = readWordForm(formData);

  const parsed = parseWordForm(values);
  if (!parsed.data) return { fieldErrors: parsed.fieldErrors, values };

  try {
    await api("/dictionary", { method: "POST", token: user.token, body: toApiWord(parsed.data) });
  } catch (err) {
    return wordFormError(err, values);
  }

  refreshWords();
  // The API publishes admins' own words straight away.
  return {
    success:
      user.role === "ADMIN"
        ? `"${parsed.data.term}" has been published.`
        : `Medaase! "${parsed.data.term}" has been submitted for review.`,
  };
}

/** Contributors can edit their own words while they are pending. */
export async function updateMyWord(id: number, _prev: WordFormState, formData: FormData): Promise<WordFormState> {
  const user = await requireUser();
  const wordId = parseId(id);
  if (!wordId) return { error: "Submission not found." };

  const values = readWordForm(formData);
  const parsed = parseWordForm(values);
  if (!parsed.data) return { fieldErrors: parsed.fieldErrors, values };

  try {
    await api(`/dictionary/${wordId}`, { method: "PATCH", token: user.token, body: toApiWord(parsed.data) });
  } catch (err) {
    return wordFormError(err, values);
  }

  refreshWords();
  redirect("/dashboard?updated=1");
}

export async function deleteMyWord(id: number) {
  const user = await requireUser();
  const wordId = parseId(id);
  if (!wordId) return;
  try {
    await api(`/dictionary/${wordId}`, { method: "DELETE", token: user.token });
  } catch (err) {
    // Already deleted, or reviewed in the meantime: refreshing shows the current state
    if (!(err instanceof ApiError && (err.status === 404 || err.status === 403))) throw err;
  }
  refreshWords();
}
