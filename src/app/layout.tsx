import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/constants";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${SITE_NAME} — Ghanaian dictionary`, template: `%s · ${SITE_NAME}` },
  description: SITE_TAGLINE,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <div className="kente-stripe h-1.5" />
        <Header />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">{children}</main>
        <footer className="border-t border-stone-200 py-6 text-center text-sm text-stone-500">
          <p>
            {SITE_NAME} · Made with ❤️ in Ghana · Words are contributed by the community and reviewed by admins.
          </p>
        </footer>
      </body>
    </html>
  );
}
