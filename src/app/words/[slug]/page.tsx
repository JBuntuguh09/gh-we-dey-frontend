import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WordMeta } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { getWord } from "@/lib/dictionary";
import { formatDate } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

async function getPublishedWord(params: Params) {
  const word = await getWord((await params).slug);
  return word?.status === "Active" ? word : null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const word = await getPublishedWord(params);
  if (!word) return { title: "Word not found" };
  return { title: `${word.term} — meaning`, description: `${word.term} (${word.origin}): ${word.meaning}` };
}

export default async function WordPage({ params }: { params: Params }) {
  const word = await getPublishedWord(params);
  if (!word) notFound();
  const user = await getCurrentUser().catch(() => null); // only decides whether to show the edit link

  return (
    <article className="mx-auto max-w-2xl space-y-6">
      <Link href="/words" className="text-sm font-medium text-gh-green hover:underline">
        ← All words
      </Link>

      <div className="card overflow-hidden">
        <div className="kente-stripe h-1" />
        <div className="space-y-5 p-6 sm:p-8">
          <header>
            <h1 className="font-serif text-4xl font-bold">{word.term}</h1>
            <WordMeta partOfSpeech={word.partOfSpeech} origin={word.origin} />
            {word.pronunciation && <p className="mt-1 text-stone-500">/{word.pronunciation}/</p>}
          </header>

          <section>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-500">Meaning</h2>
            <p className="mt-1 text-lg leading-relaxed">{word.meaning}</p>
            {word.translation && <p className="mt-1 text-stone-600">In English: {word.translation}</p>}
          </section>

          {word.example && (
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-500">Example</h2>
              <blockquote className="mt-1 border-l-4 border-gh-gold pl-4 text-lg italic text-stone-700">
                {word.example}
              </blockquote>
            </section>
          )}

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-4 text-sm text-stone-500">
            <span>
              Added by {word.contributor ?? "a contributor"} · {formatDate(word.createdAt)}
            </span>
            {user?.role === "ADMIN" && (
              <Link href={`/admin/words/${word.id}`} className="font-medium text-gh-green hover:underline">
                Edit (admin)
              </Link>
            )}
          </footer>
        </div>
      </div>
    </article>
  );
}
