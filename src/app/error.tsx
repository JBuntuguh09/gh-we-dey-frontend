"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="py-16 text-center">
      <h1 className="font-serif text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-stone-500">Please try again. If the problem continues, contact the site admin.</p>
      <button onClick={reset} className="btn-primary mt-6">
        Try again
      </button>
    </div>
  );
}
