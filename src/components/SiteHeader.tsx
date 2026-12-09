"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";
import { LangToggle } from "./LangToggle";

export function SiteHeader() {
  const { d } = useLang();
  return (
    <header className="relative z-10">
      <a href="#share" className="sr-only-focusable btn btn-ink absolute left-3 top-3">
        {d.header.skip}
      </a>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" aria-label={d.header.brand}>
          <span
            aria-hidden="true"
            className="grid h-10 w-10 place-items-center rounded-md bg-ink text-[22px] leading-none text-ivory"
          >
            ♞
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-[19px] font-bold" style={{ lineHeight: 1.2 }}>
              #SSS
            </span>
            <span className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.06em] text-muted" lang="en">
              {d.header.brand}
            </span>
          </span>
        </Link>
        <LangToggle />
      </div>
    </header>
  );
}
