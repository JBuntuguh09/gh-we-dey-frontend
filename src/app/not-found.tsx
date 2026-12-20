import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="font-serif text-6xl font-bold text-gh-gold drop-shadow-[0_2px_0_#1c1917]">404</p>
      <h1 className="mt-4 font-serif text-2xl font-bold">Ei! This page no dey.</h1>
      <p className="mt-2 text-stone-500">The word or page you&apos;re looking for doesn&apos;t exist, or hasn&apos;t been approved yet.</p>
      <div className="mt-6 flex justify-center gap-2">
        <Link href="/" className="btn-primary">
          Go home
        </Link>
        <Link href="/words" className="btn-secondary">
          Browse words
        </Link>
      </div>
    </div>
  );
}
