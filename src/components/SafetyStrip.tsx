"use client";

import { useLang } from "./LangProvider";
import { fmt } from "@/lib/i18n";

/** "Lost money just now? Call 1930 or report at cybercrime.gov.in." (PRD §7.6) */
export function SafetyStrip({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const { d } = useLang();
  const dark = tone === "dark";
  return (
    <p
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[var(--radius)] px-4 py-3 text-[15px] ${
        dark ? "bg-ink text-ivory" : "bg-board text-ink"
      }`}
    >
      <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full bg-alert" />
      <strong>{d.safety.lead}</strong>
      <a href="tel:1930" className="font-bold underline underline-offset-4">
        {fmt(d.safety.call, { n: "1930" })}
      </a>
      <span>{d.safety.or}</span>
      <a
        href="https://cybercrime.gov.in"
        target="_blank"
        rel="noopener noreferrer"
        className="font-bold underline underline-offset-4"
      >
        cybercrime.gov.in
      </a>
    </p>
  );
}
