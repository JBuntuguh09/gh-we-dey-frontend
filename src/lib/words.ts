import "server-only";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { ApiError } from "./api";
import { WORDS_TAG } from "./dictionary";
import { str } from "./utils";
import { wordSchema, type FieldErrors, type WordInput } from "./validation";

export type WordFormValues = {
  term: string;
  meaning: string;
  example: string;
  partOfSpeech: string;
  languageId: string;
  reviewNote?: string;
};

export type WordFormState =
  | {
      error?: string;
      success?: string;
      fieldErrors?: FieldErrors;
      values?: Partial<WordFormValues>;
    }
  | undefined;

export function readWordForm(formData: FormData): WordFormValues {
  return {
    term: str(formData.get("term")),
    meaning: str(formData.get("meaning")),
    example: str(formData.get("example")),
    partOfSpeech: str(formData.get("partOfSpeech")),
    languageId: str(formData.get("languageId")),
  };
}

export function parseWordForm(values: WordFormValues) {
  const parsed = wordSchema.safeParse(values);
  if (parsed.success) return { data: parsed.data, fieldErrors: undefined };
  return { data: undefined, fieldErrors: z.flattenError(parsed.error).fieldErrors as FieldErrors };
}

/** Form values in the shape the API expects. */
export function toApiWord({ term, meaning, example, partOfSpeech, languageId }: WordInput) {
  return { word: term, definition: meaning, example, partOfSpeech, languageId };
}

/** Turn an API rejection into form errors. Anything that isn't an API error is rethrown. */
export function wordFormError(err: unknown, values: WordFormValues): WordFormState {
  if (!(err instanceof ApiError)) throw err;
  // 409: the same word already exists with the same definition
  if (err.status === 409) return { fieldErrors: { term: [`${err.message}.`] }, values };
  return { error: err.message, values };
}

/** Call from server actions after any change to a word. */
export function refreshWords() {
  updateTag(WORDS_TAG);
  revalidatePath("/", "layout");
}
