import type { Metadata } from "next";
import Link from "next/link";
import { adminDeleteWord, approveWord, declineWord } from "@/actions/admin";
import { ConfirmButton, SubmitButton } from "@/components/FormBits";
import { EmptyState, Pagination, StatusBadge, WordMeta } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { PAGE_SIZE, STATUS_LABELS, WORD_STATUSES, type WordStatus } from "@/lib/constants";
import { allWordsWithStatus, findWords, getApprovals, type Word } from "@/lib/dictionary";
import { formatDate, parsePage } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin · Review queue" };

/** Oldest first for pending words (a fair queue); the other tabs use the API's A-Z order. */
async function loadRows(status: WordStatus, page: number): Promise<Word[]> {
  if (status !== "Pending") return (await findWords({ status, page, limit: PAGE_SIZE })).words;
  const pending = await allWordsWithStatus("Pending");
  pending.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  return pending.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const status: WordStatus = WORD_STATUSES.includes(params.status as WordStatus) ? (params.status as WordStatus) : "Pending";
  const page = parsePage(params.page);

  const [counts, rows, approvals] = await Promise.all([
    Promise.all(WORD_STATUSES.map(async (s) => (await findWords({ status: s, page: 1, limit: 1 })).total)),
    loadRows(status, page),
    // Who submitted each word, and the comment left on declined ones
    status === "Active" ? [] : getApprovals(admin.token, status === "Pending" ? "Pending" : "Rejected"),
  ]);
  const countFor = Object.fromEntries(WORD_STATUSES.map((s, i) => [s, counts[i]])) as Record<WordStatus, number>;
  const approvalFor = new Map(approvals.map((a) => [a.dictionaryId, a]));
  const totalPages = Math.max(1, Math.ceil(countFor[status] / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Review queue</h1>
        <p className="text-stone-500">Approve, decline or edit words submitted by the community.</p>
      </div>

      <nav className="flex gap-1 border-b border-stone-200">
        {WORD_STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin?status=${s}`}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold ${
              s === status ? "border-gh-green text-gh-green" : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            {STATUS_LABELS[s]}{" "}
            <span className="ml-1 rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-600">{countFor[s]}</span>
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <EmptyState title={status === "Pending" ? "All caught up! 🎉" : `No ${STATUS_LABELS[status].toLowerCase()} words`}>
          {status === "Pending" && "There are no submissions waiting for review."}
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {rows.map((w) => (
            <li key={w.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-serif text-xl font-semibold">{w.term}</p>
                  <WordMeta partOfSpeech={w.partOfSpeech} origin={w.origin} />
                </div>
                <StatusBadge status={w.status} />
              </div>
              <p className="mt-2 text-stone-800">{w.meaning}</p>
              {w.example && <p className="mt-1 text-sm italic text-stone-600">“{w.example}”</p>}
              {approvalFor.get(w.id)?.comment && (
                <p className="mt-2 text-sm text-red-700">
                  <span className="font-semibold">Note:</span> {approvalFor.get(w.id)?.comment}
                </p>
              )}
              <p className="mt-3 text-xs text-stone-500">
                Submitted by {w.contributor ?? "unknown"}
                {approvalFor.get(w.id)?.requestedBy && ` (${approvalFor.get(w.id)?.requestedBy?.email})`} ·{" "}
                {formatDate(w.createdAt)}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-4">
                {w.status !== "Active" && (
                  <form action={approveWord.bind(null, w.id)}>
                    <SubmitButton className="btn-primary px-3 py-1.5 text-xs" pendingText="Approving…">
                      ✓ Approve
                    </SubmitButton>
                  </form>
                )}
                <Link href={`/admin/words/${w.id}`} className="btn-secondary px-3 py-1.5 text-xs">
                  ✎ Edit
                </Link>
                {w.status !== "Inactive" && (
                  <form action={declineWord.bind(null, w.id)} className="flex flex-1 flex-wrap gap-2">
                    {approvalFor.has(w.id) && (
                      <input
                        name="reviewNote"
                        placeholder="Reason for declining (optional)"
                        maxLength={500}
                        className="input min-w-48 flex-1 py-1.5 text-xs"
                      />
                    )}
                    <SubmitButton className="btn-danger px-3 py-1.5 text-xs" pendingText="Declining…">
                      ✕ Decline
                    </SubmitButton>
                  </form>
                )}
                <form action={adminDeleteWord.bind(null, w.id)} className="ml-auto">
                  <ConfirmButton
                    message={`Permanently delete "${w.term}"? This cannot be undone.`}
                    className="btn px-3 py-1.5 text-xs text-stone-500 hover:bg-red-50 hover:text-gh-red"
                  >
                    Delete
                  </ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Pagination page={page} totalPages={totalPages} hrefFor={(p) => `/admin?status=${status}&page=${p}`} />
    </div>
  );
}
