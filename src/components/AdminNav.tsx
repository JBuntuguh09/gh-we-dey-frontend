"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNav() {
  const onUsers = usePathname().startsWith("/admin/users");
  const tabs = [
    { href: "/admin", label: "Words", active: !onUsers },
    { href: "/admin/users", label: "Users", active: onUsers },
  ];
  return (
    <nav aria-label="Admin" className="mb-6 flex gap-2">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.active ? "page" : undefined}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
            t.active ? "bg-gh-green text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
