import Link from "next/link";
import { STATUS_LABELS, type WordStatus } from "@/lib/constants";

export function StatusBadge({ status }: { status: WordStatus }) {
  const styles: Record<WordStatus, string> = {
    Pending: "bg-amber-100 text-amber-800 ring-amber-200",
    Active: "bg-emerald-100 text-emerald-800 ring-emerald-200",
    Inactive: "bg-red-100 text-red-800 ring-red-200",
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${styles[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}

export function WordMeta({ partOfSpeech, origin }: { partOfSpeech: string; origin: string }) {
  return (
    <p className="text-sm text-stone-500">
      <span className="italic lowercase">{partOfSpeech}</span>
      <span className="mx-1.5">·</span>
      <span className="font-medium text-gh-green">{origin}</span>
    </p>
  );
}

export function Alert({ kind, children }: { kind: "error" | "success" | "info"; children: React.ReactNode }) {
  const styles = {
    error: "border-red-200 bg-red-50 text-red-800",
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
    info: "border-amber-200 bg-amber-50 text-amber-900",
  };
  return (
    <div role={kind === "error" ? "alert" : "status"} className={`rounded-lg border px-4 py-3 text-sm ${styles[kind]}`}>
      {children}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="card px-6 py-12 text-center">
      <p className="font-serif text-lg font-semibold">{title}</p>
      {children && <div className="mt-2 text-sm text-stone-500">{children}</div>}
    </div>
  );
}

export function Pagination({ page, totalPages, hrefFor }: { page: number; totalPages: number; hrefFor: (p: number) => string }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="mt-6 flex items-center justify-between text-sm" aria-label="Pagination">
      {page > 1 ? (
        <Link className="btn-secondary" href={hrefFor(page - 1)}>
          ← Previous
        </Link>
      ) : (
        <span />
      )}
      <span className="text-stone-500">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link className="btn-secondary" href={hrefFor(page + 1)}>
          Next →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
