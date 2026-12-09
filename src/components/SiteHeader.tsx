"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";
import type { Lang } from "@/lib/i18n";

const LANGS: { value: Lang; label: string; title: string }[] = [
  { value: "ta", label: "தமிழ்", title: "தமிழ்" },
  { value: "en", label: "EN", title: "English" },
];

export function SiteHeader() {
  const { lang, setLang, d } = useLang();
  return (
    <header className="top">
      <Link href="/#share" className="skip">
        {d.skip}
      </Link>
      <div className="wrap">
        <Link className="logo" href="/">
          <span className="mk" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span>
            <b>#SSS</b>
            <small>{d.brandSub}</small>
          </span>
        </Link>
        <div className="lang" role="group" aria-label={d.langLabel}>
          {LANGS.map((o) => (
            <button
              key={o.value}
              type="button"
              lang={o.value}
              title={o.title}
              aria-pressed={lang === o.value}
              onClick={() => setLang(o.value)}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
