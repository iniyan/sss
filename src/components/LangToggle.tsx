"use client";

import { useLang } from "./LangProvider";
import type { Lang } from "@/lib/i18n";

const OPTIONS: { value: Lang; label: string; full: string }[] = [
  { value: "ta", label: "தமிழ்", full: "தமிழ்" },
  { value: "en", label: "EN", full: "English" },
];

export function LangToggle() {
  const { lang, setLang, d } = useLang();
  return (
    <div role="group" aria-label={d.header.langLabel} className="inline-flex rounded-full border border-ink/80 p-1 bg-paper">
      {OPTIONS.map((o) => {
        const active = o.value === lang;
        return (
          <button
            key={o.value}
            type="button"
            lang={o.value}
            aria-pressed={active}
            aria-label={o.full}
            onClick={() => setLang(o.value)}
            className={`min-h-[40px] min-w-[52px] rounded-full px-3 text-[15px] font-bold transition-colors ${
              active ? "bg-ink text-ivory" : "text-ink hover:bg-ink/5"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
