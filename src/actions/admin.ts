"use server";

// Admin-only moderation actions. Every action re-checks the admin role, as does the API.
import { redirect } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getApprovals, getWord } from "@/lib/dictionary";
import { parseId, str } from "@/lib/utils";
import { reviewNoteSchema } from "@/lib/validation";
import {
  parseWordForm,
  readWordForm,
  refreshWords,
  toApiWord,
  wordFormError,
  type WordFormState,
} from "@/lib/words";

type Decision = "Approved" | "Rejected";

/**
 * A pending submission is decided through its approval record, once. Words
 * already decided (or added by an admin) have none open, so their status is
 * changed directly, and the API has nowhere to keep a comment.
 */
async function decide(token: string, wordId: number, decision: Decision, comment: string | null) {
  const approval = (await getApprovals(token, "Pending")).find((a) => a.dictionaryId === wordId);
  if (approval) {
    await api(`/approval/${approval.id}`, {
      method: "PATCH",
      token,
      body: { status: decision, comment: comment ?? undefined },
    });
  } else {
    await api(`/dictionary/${wordId}`, {
      method: "PATCH",
      token,
      body: { status: decision === "Approved" ? "Active" : "Inactive" },
    });
  }
}

/** Deleted or already reviewed by someone else: refreshing the list shows the current state. */
function ignoreStale(err: unknown) {
  if (!(err instanceof ApiError && (err.status === 404 || err.status === 409))) throw err;
}

export async function approveWord(id: number) {
  const admin = await requireAdmin();
  const wordId = parseId(id);
  if (!wordId) return;
  await decide(admin.token, wordId, "Approved", null).catch(ignoreStale);
  refreshWords();
}

export async function declineWord(id: number, formData: FormData) {
  const admin = await requireAdmin();
  const wordId = parseId(id);
  if (!wordId) return;
  const note = reviewNoteSchema.safeParse(str(formData.get("reviewNote")));
  await decide(admin.token, wordId, "Rejected", note.success ? note.data : null).catch(ignoreStale);
  refreshWords();
}

export async function adminDeleteWord(id: number) {
  const admin = await requireAdmin();
  const wordId = parseId(id);
  if (!wordId) return;
  await api(`/dictionary/${wordId}`, { method: "DELETE", token: admin.token }).catch(ignoreStale);
  refreshWords();
}

/** Edit a submission and optionally decide on it in the same step (intent = save | approve | decline). */
export async function adminUpdateWord(id: number, _prev: WordFormState, formData: FormData): Promise<WordFormState> {
  const admin = await requireAdmin();
  const word = await getWord(id);
  if (!word) return { error: "Word not found." };

  const intent = str(formData.get("intent"));
  const values = { ...readWordForm(formData), reviewNote: str(formData.get("reviewNote")) };

  const parsed = parseWordForm(values);
  const note = reviewNoteSchema.safeParse(values.reviewNote);
  if (!parsed.data || !note.success) {
    return {
      fieldErrors: {
        ...(parsed.fieldErrors ?? {}),
        ...(note.success ? {} : { reviewNote: note.error.issues.map((i) => i.message) }),
      },
      values,
    };
  }

  const decided = intent === "approve" || intent === "decline";
  try {
    await api(`/dictionary/${word.id}`, { method: "PATCH", token: admin.token, body: toApiWord(parsed.data) });
    if (decided) await decide(admin.token, word.id, intent === "approve" ? "Approved" : "Rejected", note.data);
  } catch (err) {
    return wordFormError(err, values);
  }

  refreshWords();
  if (decided) redirect(`/admin?status=${word.status}`);
  return { success: "Changes saved.", values };
}
