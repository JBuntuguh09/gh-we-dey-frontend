"use client";

import { useActionState } from "react";
import { PARTS_OF_SPEECH } from "@/lib/constants";
import type { Language } from "@/lib/dictionary";
import type { WordFormState, WordFormValues } from "@/lib/words";
import { FieldError, SubmitButton } from "./FormBits";
import { Alert } from "./ui";

type Mode = "submit" | "edit" | "admin";

type Props = {
  action: (state: WordFormState, formData: FormData) => Promise<WordFormState>;
  mode: Mode;
  languages: Language[];
  /** Admins can comment only while a submission is awaiting its review. */
  canComment?: boolean;
  initial?: Partial<WordFormValues>;
};

export function WordForm({ action, mode, languages, canComment = false, initial = {} }: Props) {
  const [state, formAction] = useActionState(action, undefined);
  const errors = state?.fieldErrors ?? {};
  const value = (key: keyof WordFormValues) => state?.values?.[key] ?? initial[key] ?? "";

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state?.error && <Alert kind="error">{state.error}</Alert>}
      {state?.success && <Alert kind="success">{state.success}</Alert>}
      {languages.length === 0 && (
        <Alert kind="info">No languages have been set up yet, so words can&apos;t be saved. Please contact the site admin.</Alert>
      )}

      <div>
        <label htmlFor="term" className="label">
          Word or phrase
        </label>
        <input
          id="term"
          name="term"
          className="input"
          placeholder="e.g. Chale"
          defaultValue={value("term")}
          maxLength={60}
          required
        />
        <FieldError errors={errors.term} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="partOfSpeech" className="label">
            Part of speech
          </label>
          <select id="partOfSpeech" name="partOfSpeech" className="input" defaultValue={value("partOfSpeech")} required>
            <option value="" disabled>
              Choose…
            </option>
            {PARTS_OF_SPEECH.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <FieldError errors={errors.partOfSpeech} />
        </div>
        <div>
          <label htmlFor="languageId" className="label">
            Language / origin
          </label>
          <select id="languageId" name="languageId" className="input" defaultValue={value("languageId")} required>
            <option value="" disabled>
              Choose…
            </option>
            {languages.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
          <FieldError errors={errors.languageId} />
        </div>
      </div>

      <div>
        <label htmlFor="meaning" className="label">
          Meaning
        </label>
        <textarea
          id="meaning"
          name="meaning"
          rows={3}
          className="input"
          placeholder="What does it mean?"
          defaultValue={value("meaning")}
          maxLength={1000}
          required
        />
        <FieldError errors={errors.meaning} />
      </div>

      <div>
        <label htmlFor="example" className="label">
          Example sentence <span className="font-normal text-stone-400">(optional)</span>
        </label>
        <input
          id="example"
          name="example"
          className="input"
          placeholder="e.g. Chale, how far?"
          defaultValue={value("example")}
          maxLength={300}
        />
        <FieldError errors={errors.example} />
      </div>

      {mode === "admin" && canComment && (
        <div>
          <label htmlFor="reviewNote" className="label">
            Review comment <span className="font-normal text-stone-400">(optional, seen by admins)</span>
          </label>
          <textarea
            id="reviewNote"
            name="reviewNote"
            rows={2}
            className="input"
            placeholder="e.g. This word already exists under a different spelling."
            defaultValue={value("reviewNote")}
            maxLength={500}
          />
          <FieldError errors={errors.reviewNote} />
        </div>
      )}

      <div className="flex flex-wrap gap-2 pt-2">
        {mode === "submit" && <SubmitButton pendingText="Submitting…">Submit word</SubmitButton>}
        {mode === "edit" && <SubmitButton pendingText="Saving…">Save changes</SubmitButton>}
        {mode === "admin" && (
          <>
            <SubmitButton name="intent" value="approve" pendingText="Saving…">
              Save &amp; approve
            </SubmitButton>
            <SubmitButton name="intent" value="save" className="btn-secondary" pendingText="Saving…">
              Save changes only
            </SubmitButton>
            <SubmitButton name="intent" value="decline" className="btn-danger" pendingText="Saving…">
              Decline
            </SubmitButton>
          </>
        )}
      </div>
    </form>
  );
}
