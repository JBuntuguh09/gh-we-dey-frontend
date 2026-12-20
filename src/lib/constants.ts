export const SITE_NAME = "Ghana Web Dey";
export const SITE_TAGLINE = "The people's dictionary of Ghanaian words, slang and expressions.";

// These values match the API's enums exactly.
export const PARTS_OF_SPEECH = [
  "Noun",
  "Pronoun",
  "Verb",
  "Adjective",
  "Adverb",
  "Preposition",
  "Conjunction",
  "Interjection",
  "Phrase",
  "Other",
] as const;

export const WORD_STATUSES = ["Pending", "Active", "Inactive"] as const;

export type PartOfSpeech = (typeof PARTS_OF_SPEECH)[number];
export type WordStatus = (typeof WORD_STATUSES)[number];
export const USER_STATUSES = ["Active", "Inactive"] as const;

export type Role = "USER" | "ADMIN";

/** How the API's statuses are shown to people. */
export const STATUS_LABELS: Record<WordStatus, string> = {
  Pending: "Pending",
  Active: "Approved",
  Inactive: "Declined",
};

export const PAGE_SIZE = 20;
