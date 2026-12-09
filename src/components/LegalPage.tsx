"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";
import type { Lang } from "@/lib/i18n";

export interface LegalSection {
  h: string;
  p: string[];
}

export function LegalPage({
  content,
}: {
  content: Record<
    Lang,
    { title: string; intro: string; sections: LegalSection[]; updated: string }
  >;
}) {
  const { lang, d } = useLang();
  const c = content[lang];
  return (
    <article className="grain">
      <div className="wrap max-w-2xl py-10">
        <Link
          href="/"
          className="text-[15px] text-muted underline underline-offset-4"
        >
          ← {d.home}
        </Link>
        <h1 className="mt-4 text-[clamp(28px,3.8vw,44px)] font-black leading-[1.35]">
          {c.title}
        </h1>
        <p className="mt-3 text-ink/80">{c.intro}</p>
        {c.sections.map((s) => (
          <section key={s.h} className="mt-8">
            <h2 className="text-[20px] font-bold">{s.h}</h2>
            {s.p.map((p, i) => (
              <p key={i} className="mt-2 text-ink/85">
                {p}
              </p>
            ))}
          </section>
        ))}
        <p className="mt-10 text-[15px] text-muted">{c.updated}</p>
      </div>
    </article>
  );
}
