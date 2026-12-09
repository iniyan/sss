"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";
import type { Lang } from "@/lib/i18n";

export interface LegalSection {
  h: string;
  p: string[];
}

export function LegalPage({ content }: { content: Record<Lang, { title: string; intro: string; sections: LegalSection[]; updated: string }> }) {
  const { lang, d } = useLang();
  const c = content[lang];
  return (
    <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Link href="/" className="help underline underline-offset-4">
        ← {d.footer.home}
      </Link>
      <h1 className="mt-4 text-[length:var(--fs-h2)]">{c.title}</h1>
      <p className="mt-3 text-ink/80">{c.intro}</p>
      {c.sections.map((s) => (
        <section key={s.h} className="mt-8">
          <h2 className="text-[22px]">{s.h}</h2>
          {s.p.map((p, i) => (
            <p key={i} className="mt-2 text-ink/85">
              {p}
            </p>
          ))}
        </section>
      ))}
      <p className="help mt-10">{c.updated}</p>
    </article>
  );
}
