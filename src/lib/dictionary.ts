import "server-only";
import { cache } from "react";
import { api, apiAll, ApiError, type Page } from "./api";
import type { PartOfSpeech, WordStatus } from "./constants";
import { escapeLike, parseId, slugify } from "./utils";

export const WORDS_TAG = "words";

export type Language = { id: number; name: string };

type ApiWord = {
  id: number;
  word: string;
  definition: string;
  translation: string | null;
  partOfSpeech: PartOfSpeech;
  pronunciation: string | null;
  example: string | null;
  languageId: number;
  language?: Language;
  status: WordStatus;
  createdBy: string | null;
  createdDatetime: string;
  updatedDatetime: string;
};

export type Word = {
  id: number;
  /** "12-chale": the ID finds the entry, the rest is for people. */
  slug: string;
  term: string;
  meaning: string;
  translation: string | null;
  pronunciation: string | null;
  example: string | null;
  partOfSpeech: PartOfSpeech;
  languageId: number;
  origin: string;
  status: WordStatus;
  /** Username of whoever added the word. */
  contributor: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type Approval = {
  id: number;
  dictionaryId: number;
  status: "Pending" | "Approved" | "Rejected";
  comment: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  requestedBy: { username: string; email: string; person?: { name?: string | null } | null } | null;
};

function toWord(w: ApiWord): Word {
  return {
    id: w.id,
    slug: `${w.id}-${slugify(w.word)}`,
    term: w.word,
    meaning: w.definition,
    translation: w.translation,
    pronunciation: w.pronunciation,
    example: w.example,
    partOfSpeech: w.partOfSpeech,
    languageId: w.languageId,
    origin: w.language?.name ?? "Unknown",
    status: w.status,
    contributor: w.createdBy,
    createdAt: new Date(w.createdDatetime),
    updatedAt: new Date(w.updatedDatetime),
  };
}

type WordQuery = { status: WordStatus; search?: string; page: number; limit: number };

export async function findWords({ search, ...query }: WordQuery) {
  const result = await api<Page<ApiWord>>("/dictionary", {
    query: { ...query, search: search && escapeLike(search) },
  });
  return { words: result.data.map(toWord), total: result.total };
}

export async function allWordsWithStatus(status: WordStatus): Promise<Word[]> {
  return (await apiAll<ApiWord>("/dictionary", { query: { status } })).map(toWord);
}

/**
 * Every published word, cached briefly. The API can't sort by date or filter
 * by first letter, so "recently added" and A-Z browsing work from this list.
 */
export const getPublishedWords = cache(async (): Promise<Word[]> => {
  const rows = await apiAll<ApiWord>("/dictionary", {
    query: { status: "Active" },
    cache: { seconds: 60, tag: WORDS_TAG },
  });
  return rows.map(toWord);
});

/** The API has no "my words" endpoint, so pick them out by username. */
export async function getWordsBy(username: string): Promise<Word[]> {
  const rows = await apiAll<ApiWord>("/dictionary", { query: { status: "All" } });
  return rows
    .filter((w) => w.createdBy === username)
    .map(toWord)
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
}

/** Accepts "12" or "12-chale". Returns null when there is no such word. */
export const getWord = cache(async (idOrSlug: string | number): Promise<Word | null> => {
  const id = parseId(idOrSlug);
  if (!id) return null;
  try {
    return toWord(await api<ApiWord>(`/dictionary/${id}`));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
});

export async function getLanguages(): Promise<Language[]> {
  const { data } = await api<{ data: Language[] }>("/languages", { query: { status: "Active" } });
  return data.map(({ id, name }) => ({ id, name }));
}

/** Review records (admins only), newest first. */
export function getApprovals(token: string, status?: Approval["status"]): Promise<Approval[]> {
  return apiAll<Approval>("/approval", { token, query: { status } });
}
