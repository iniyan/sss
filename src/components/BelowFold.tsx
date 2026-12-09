"use client";

import Image from "next/image";
import { useLang } from "./LangProvider";
import { fmt } from "@/lib/i18n";

/*
 * IMAGE SLOTS: public/images/dialogue-1.webp … dialogue-3.webp
 * (the client's film-dialogue cards, 4:5, ~1080×1350). Placeholders ship in the
 * repo; replace the files, keep the names.
 */
const DIALOGUES = [1, 2, 3].map((n) => `/images/dialogue-${n}.webp`);
const PIECES = ["♙", "♘", "♔"];

export function BelowFold() {
  const { d } = useLang();
  return (
    <>
      <section aria-labelledby="how-title" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 id="how-title" className="text-[length:var(--fs-h2)]">
          {d.how.title}
        </h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {d.how.steps.map((s, i) => (
            <li key={i} className="rounded-[var(--radius)] border border-line bg-paper p-5">
              <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-md bg-ink text-[24px] leading-none text-ivory">
                {PIECES[i]}
              </span>
              <h3 className="mt-3 text-[20px]">{s.t}</h3>
              <p className="mt-1 text-muted">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="dialogue-title" className="bg-ink py-14 text-ivory">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 id="dialogue-title" className="text-[length:var(--fs-h2)]">
            {d.dialogues.title}
          </h2>
          <ul className="-mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
            {DIALOGUES.map((src, i) => (
              <li key={src} className="w-[72%] shrink-0 snap-center sm:w-auto">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius)] bg-board">
                  <Image
                    src={src}
                    alt={fmt(d.dialogues.alt, { n: i + 1 })}
                    fill
                    sizes="(min-width: 640px) 30vw, 72vw"
                    className="object-cover"
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h2 id="faq-title" className="text-[length:var(--fs-h2)]">
          {d.faq.title}
        </h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {d.faq.items.map((f) => (
            <details key={f.q} className="group py-2">
              <summary className="flex min-h-[var(--tap)] cursor-pointer list-none items-center justify-between gap-4 py-2 font-bold">
                {f.q}
                <span aria-hidden="true" className="text-[22px] leading-none text-muted group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="pb-3 text-ink/80">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
