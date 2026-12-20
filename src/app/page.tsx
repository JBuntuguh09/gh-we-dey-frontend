import Link from "next/link";
import { SearchBox } from "@/components/SearchBox";
import { WordMeta } from "@/components/ui";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/constants";
import { getPublishedWords } from "@/lib/dictionary";

const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");

export default async function HomePage() {
  const words = await getPublishedWords();
  const total = words.length;

  // Word of the day: changes daily, same for everyone.
  const dayNumber = Math.floor(Date.now() / 86_400_000);
  const wordOfTheDay = total ? words.toSorted((a, b) => a.id - b.id)[dayNumber % total] : undefined;

  const recent = words.toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 6);

  return (
    <div className="space-y-12">
      <section className="py-6 text-center">
        <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl">{SITE_NAME}</h1>
        <p className="mx-auto mt-3 max-w-xl text-stone-600">{SITE_TAGLINE}</p>
        <div className="mx-auto mt-6 max-w-xl">
          <SearchBox />
        </div>
        <p className="mt-3 text-sm text-stone-500">{total.toLocaleString()} words and counting</p>
      </section>

      {wordOfTheDay && (
        <section className="card overflow-hidden">
          <div className="kente-stripe h-1" />
          <div className="p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-gh-red">Word of the day</p>
            <Link href={`/words/${wordOfTheDay.slug}`} className="mt-1 block font-serif text-3xl font-bold hover:text-gh-green">
              {wordOfTheDay.term}
            </Link>
            <WordMeta partOfSpeech={wordOfTheDay.partOfSpeech} origin={wordOfTheDay.origin} />
            <p className="mt-3 text-lg">{wordOfTheDay.meaning}</p>
            {wordOfTheDay.example && <p className="mt-2 italic text-stone-600">“{wordOfTheDay.example}”</p>}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 font-serif text-xl font-semibold">Browse A–Z</h2>
        <div className="flex flex-wrap gap-1.5">
          {LETTERS.map((l) => (
            <Link
              key={l}
              href={`/words?letter=${l}`}
              className="flex h-9 w-9 items-center justify-center rounded-md border border-stone-200 bg-white font-semibold uppercase hover:border-gh-green hover:text-gh-green"
            >
              {l}
            </Link>
          ))}
        </div>
      </section>

      {recent.length > 0 && (
        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-serif text-xl font-semibold">Recently added</h2>
            <Link href="/words" className="text-sm font-medium text-gh-green hover:underline">
              See all →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((w) => (
              <Link key={w.id} href={`/words/${w.slug}`} className="card p-4 transition hover:border-gh-green">
                <p className="font-serif text-lg font-semibold">{w.term}</p>
                <WordMeta partOfSpeech={w.partOfSpeech} origin={w.origin} />
                <p className="mt-2 line-clamp-2 text-sm text-stone-700">{w.meaning}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="card flex flex-col items-center gap-3 p-8 text-center sm:flex-row sm:justify-between sm:text-left">
        <div>
          <h2 className="font-serif text-xl font-semibold">Know a word we don&apos;t?</h2>
          <p className="text-sm text-stone-600">Sign up and add it. Our admins review every submission.</p>
        </div>
        <Link href="/dashboard" className="btn-primary">
          Submit a word
        </Link>
      </section>
    </div>
  );
}
