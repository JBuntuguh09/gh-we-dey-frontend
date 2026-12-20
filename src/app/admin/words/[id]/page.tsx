import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { adminUpdateWord } from "@/actions/admin";
import { WordForm } from "@/components/WordForm";
import { StatusBadge } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { getApprovals, getLanguages, getWord } from "@/lib/dictionary";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin · Edit word" };

export default async function AdminEditWordPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;

  const [word, languages, approvals] = await Promise.all([getWord(id), getLanguages(), getApprovals(admin.token)]);
  if (!word) notFound();
  // Words added by an admin have no review record
  const review = approvals.find((a) => a.dictionaryId === word.id);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href={`/admin?status=${word.status}`} className="text-sm font-medium text-gh-green hover:underline">
        ← Back to review queue
      </Link>

      <div className="card p-6">
        <div className="mb-1 flex items-center justify-between gap-2">
          <h1 className="font-serif text-2xl font-bold">Review “{word.term}”</h1>
          <StatusBadge status={word.status} />
        </div>
        <p className="mb-6 text-sm text-stone-500">
          Submitted by {word.contributor ?? "unknown"}
          {review?.requestedBy && ` (${review.requestedBy.email})`} on {formatDate(word.createdAt)}
          {review?.reviewedBy && review.reviewedAt && (
            <>
              {" "}
              · reviewed by {review.reviewedBy} on {formatDate(new Date(review.reviewedAt))}
            </>
          )}
        </p>

        {review?.comment && (
          <p className="mb-4 rounded-md bg-stone-100 px-3 py-2 text-sm text-stone-700">
            <span className="font-semibold">Review comment:</span> {review.comment}
          </p>
        )}

        <WordForm
          action={adminUpdateWord.bind(null, word.id)}
          mode="admin"
          languages={languages}
          canComment={review?.status === "Pending"}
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
