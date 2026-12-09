"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";
import { SafetyStrip } from "./SafetyStrip";

export function SiteFooter() {
  const { d } = useLang();
  return (
    <footer className="mt-16 border-t border-line bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6">
        <SafetyStrip />
        <div className="flex flex-col gap-3 text-[15px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{d.footer.by}</p>
          <nav className="flex gap-5" aria-label="Footer">
            <Link href="/" className="underline underline-offset-4 hover:text-ink">
              {d.footer.home}
            </Link>
            <Link href="/terms" className="underline underline-offset-4 hover:text-ink">
              {d.footer.terms}
            </Link>
            <Link href="/privacy" className="underline underline-offset-4 hover:text-ink">
              {d.footer.privacy}
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
