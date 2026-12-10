"use client";

import Image from "next/image";
import { useLang } from "./LangProvider";
import { dialogues } from "@/content/dialogues";

export function HowItWorks() {
  const { d } = useLang();
  const cards = [
    { pc: "♙", t: d.h1t, p: d.h1p },
    { pc: "♘", t: d.h2t, p: d.h2p },
    { pc: "♔", t: d.h3t, p: d.h3p },
  ];
  return (
    <section className="how grain" aria-labelledby="how-h">
      <div className="wrap">
        <span className="spaced" style={{ display: "block", marginBottom: 10 }} aria-hidden="true">
          how it works
        </span>
        <h2 id="how-h" data-reveal>
          {d.howH}
        </h2>
        <div className="grid3">
          {cards.map((c) => (
            <div className="c" key={c.pc} data-reveal>
              <div className="pc" aria-hidden="true">
                {c.pc}
              </div>
              <h3>{c.t}</h3>
              <p>{c.p}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Dialogue cards: edit src/content/dialogues.ts to add or change them. */
export function Dialogues() {
  const { lang, d } = useLang();
  if (!dialogues.length) return null;
  return (
    <section className="dlg" aria-labelledby="dlg-h">
      <div className="wrap">
        <h2 id="dlg-h" data-reveal>
          {d.dlgH}
        </h2>
        <div className="board">
          {dialogues.map((x, i) => (
            <figure className={x.image ? "pol" : "pol txt"} key={i} data-reveal>
              {x.image ? (
                <Image
                  src={x.image}
                  alt={x[lang]}
                  width={x.width ?? 1080}
                  height={x.height ?? 1350}
                  sizes="(max-width: 600px) 86vw, (max-width: 900px) 44vw, 360px"
                />
              ) : (
                <q>{x[lang]}</q>
              )}
              <figcaption>{d.dlgFrom}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  const { d } = useLang();
  const qa = [
    [d.q1, d.a1],
    [d.q2, d.a2],
    [d.q3, d.a3],
    [d.q4, d.a4],
  ];
  return (
    <section className="faq grain" aria-labelledby="faq-h">
      <div className="wrap">
        <h2 id="faq-h" style={{ textAlign: "center" }} data-reveal>
          {d.faqH}
        </h2>
        <div className="list">
          {qa.map(([q, a]) => (
            <details key={q} data-reveal>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
