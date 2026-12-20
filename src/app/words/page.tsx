import type { Metadata } from "next";
import Link from "next/link";
import { SearchBox } from "@/components/SearchBox";
import { EmptyState, Pagination, WordMeta } from "@/components/ui";
import { PAGE_SIZE } from "@/lib/constants";
import { findWords, getPublishedWords, type Word } from "@/lib/dictionary";
import { parsePage, slugify } from "@/lib/utils";

export const metadata: Metadata = { title: "Browse words" };

type SearchParams = Promise<{ q?: string; letter?: string; page?: string }>;

export default async function WordsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 60);
  // Searching and browsing by letter are separate; a search wins.
  const letter = !q && /^[a-z]$/i.test(params.letter ?? "") ? params.letter!.toLowerCase() : "";
  const page = parsePage(params.page);

  let total: number;
  let results: Word[];
  if (letter) {
    // The API has no first-letter filter. Matching the slug files "Ɔ" under "O".
    const matches = (await getPublishedWords()).filter((w) => slugify(w.term).startsWith(letter));
    total = matches.length;
    results = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  } else {
    ({ words: results, total } = await findWords({ status: "Active", search: q, page, limit: PAGE_SIZE }));
  }
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const hrefFor = (p: number) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (letter) sp.set("letter", letter);
    if (p > 1) sp.set("page", String(p));
    const s = sp.toString();
    return s ? `/words?${s}` : "/words";
  };

  const heading = q ? `Results for “${q}”` : letter ? `Words starting with “${letter.toUpperCase()}”` : "All words";

  return (
    <div className="space-y-6">
      <SearchBox defaultValue={q} />

      <div className="flex flex-wrap gap-1">
        <Link
          href="/words"
          className={`rounded px-2 py-1 text-sm font-semibold ${!letter ? "bg-gh-green text-white" : "hover:bg-stone-100"}`}
        >
          All
        </Link>
        {"abcdefghijklmnopqrstuvwxyz".split("").map((l) => (
          <Link
            key={l}
            href={`/words?letter=${l}`}
            className={`rounded px-2 py-1 text-sm font-semibold uppercase ${letter === l ? "bg-gh-green text-white" : "hover:bg-stone-100"}`}
          >
            {l}
          </Link>
        ))}
      </div>

      <div className="flex items-baseline justify-between">
        <h1 className="font-serif text-2xl font-bold">{heading}</h1>
        <p className="text-sm text-stone-500">
          {total} {total === 1 ? "word" : "words"}
        </p>
      </div>

      {results.length === 0 ? (
        <EmptyState title="No words found">
          Can&apos;t find it?{" "}
          <Link href="/dashboard" className="font-medium text-gh-green hover:underline">
            Submit it to the dictionary
          </Link>
          .
        </EmptyState>
      ) : (
        <ul className="card divide-y divide-stone-100">
          {results.map((w) => (
            <li key={w.id}>
              <Link href={`/words/${w.slug}`} className="block px-5 py-4 hover:bg-stone-50">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-serif text-lg font-semibold">{w.term}</span>
                  <WordMeta partOfSpeech={w.partOfSpeech} origin={w.origin} />
                </div>
                <p className="mt-1 line-clamp-2 text-stone-700">{w.meaning}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Pagination page={page} totalPages={totalPages} hrefFor={hrefFor} />
    </div>
  );
}
