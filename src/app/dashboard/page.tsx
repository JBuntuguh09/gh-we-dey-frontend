import type { Metadata } from "next";
import Link from "next/link";
import { deleteMyWord, submitWord } from "@/actions/words";
import { ConfirmButton } from "@/components/FormBits";
import { WordForm } from "@/components/WordForm";
import { Alert, EmptyState, StatusBadge, WordMeta } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { STATUS_LABELS, type WordStatus } from "@/lib/constants";
import { getLanguages, getWordsBy } from "@/lib/dictionary";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ updated?: string }> }) {
  const user = await requireUser();
  const { updated } = await searchParams;

  const [mine, languages] = await Promise.all([getWordsBy(user.username), getLanguages()]);
  const count = (s: WordStatus) => mine.filter((w) => w.status === s).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold">Akwaaba, {user.name.split(" ")[0]}!</h1>
          <p className="text-stone-500">Add new words and keep track of your submissions.</p>
        </div>
        {user.role === "ADMIN" && (
          <Link href="/admin" className="btn-secondary">
            Go to review queue →
          </Link>
        )}
      </div>

      {updated && <Alert kind="success">Your changes were saved. The word is still waiting for review.</Alert>}

      <div className="grid grid-cols-3 gap-3">
        <Stat label={STATUS_LABELS.Pending} value={count("Pending")} color="text-amber-600" />
        <Stat label={STATUS_LABELS.Active} value={count("Active")} color="text-gh-green" />
        <Stat label={STATUS_LABELS.Inactive} value={count("Inactive")} color="text-gh-red" />
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        <section className="card h-fit p-6 lg:col-span-2">
          <h2 className="mb-1 font-serif text-xl font-semibold">Submit a word</h2>
          <p className="mb-4 text-sm text-stone-500">
            {user.role === "ADMIN" ? "As an admin, your words are published immediately." : "An admin will review it before it goes live."}
          </p>
          <WordForm action={submitWord} mode="submit" languages={languages} />
        </section>

        <section className="lg:col-span-3">
          <h2 className="mb-3 font-serif text-xl font-semibold">My submissions</h2>
          {mine.length === 0 ? (
            <EmptyState title="No submissions yet">Your submitted words will appear here.</EmptyState>
          ) : (
            <ul className="space-y-3">
              {mine.map((w) => (
                <li key={w.id} className="card p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      {w.status === "Active" ? (
                        <Link href={`/words/${w.slug}`} className="font-serif text-lg font-semibold hover:text-gh-green">
                          {w.term}
                        </Link>
                      ) : (
                        <p className="font-serif text-lg font-semibold">{w.term}</p>
                      )}
                      <WordMeta partOfSpeech={w.partOfSpeech} origin={w.origin} />
                    </div>
                    <StatusBadge status={w.status} />
                  </div>
                  <p className="mt-2 text-sm text-stone-700">{w.meaning}</p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                    <span>Updated {formatDate(w.updatedAt)}</span>
                    {w.status === "Pending" && (
                      <div className="flex gap-2">
                        <Link href={`/dashboard/words/${w.id}/edit`} className="btn-secondary px-3 py-1 text-xs">
                          Edit
                        </Link>
                        <form action={deleteMyWord.bind(null, w.id)}>
                          <ConfirmButton message={`Delete "${w.term}"?`} className="btn-danger px-3 py-1 text-xs">
                            Delete
                          </ConfirmButton>
                        </form>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="card p-4 text-center">
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
      <p className="text-sm text-stone-500">{label}</p>
    </div>
  );
}
