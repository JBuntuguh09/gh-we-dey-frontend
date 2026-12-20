import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateMyWord } from "@/actions/words";
import { WordForm } from "@/components/WordForm";
import { StatusBadge } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getLanguages, getWord } from "@/lib/dictionary";

export const metadata: Metadata = { title: "Edit submission" };

export default async function EditMyWordPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;

  const [word, languages] = await Promise.all([getWord(id), getLanguages()]);
  if (!word || word.contributor !== user.username || word.status !== "Pending") notFound();

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Link href="/dashboard" className="text-sm font-medium text-gh-green hover:underline">
        ← Back to dashboard
      </Link>
      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="font-serif text-2xl font-bold">Edit “{word.term}”</h1>
          <StatusBadge status={word.status} />
        </div>
        <WordForm
          action={updateMyWord.bind(null, word.id)}
          mode="edit"
          languages={languages}
          initial={{
            term: word.term,
            meaning: word.meaning,
            example: word.example ?? "",
            partOfSpeech: word.partOfSpeech,
            languageId: String(word.languageId),
          }}
        />
      </div>
    </div>
  );
}
