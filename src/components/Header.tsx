import Link from "next/link";
import { logout } from "@/actions/auth";
import { getCurrentUser } from "@/lib/auth";
import { SITE_NAME } from "@/lib/constants";

export async function Header() {
  const user = await getCurrentUser().catch(() => null); // keep the page usable if the API is down

  return (
    <header className="border-b border-stone-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-serif text-xl font-bold tracking-tight">
          <span className="text-gh-gold drop-shadow-[0_1px_0_#1c1917]" aria-hidden>
            ★
          </span>
          {SITE_NAME}
        </Link>

        <nav className="flex flex-wrap items-center gap-1 text-sm font-medium">
          <NavLink href="/words">Browse</NavLink>
          {user ? (
            <>
              <NavLink href="/dashboard">Dashboard</NavLink>
              {user.role === "ADMIN" && <NavLink href="/admin">Admin</NavLink>}
              <form action={logout}>
                <button className="rounded-md px-3 py-2 text-stone-600 hover:bg-stone-100 hover:text-stone-900">
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <NavLink href="/login">Log in</NavLink>
              <Link href="/register" className="btn-primary ml-1">
                Add a word
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="rounded-md px-3 py-2 text-stone-600 hover:bg-stone-100 hover:text-stone-900">
      {children}
    </Link>
  );
}
