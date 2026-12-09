"use client";

import { useLang } from "./LangProvider";
import { Tiles } from "./Tiles";
import { prizeLine } from "@/lib/i18n";

/** Gandhi Babu's moves, arriving as phone notifications (intro animation in globals.css). */
function Moves() {
  const { d } = useLang();
  return (
    <div className="moves" role="group" aria-label={d.movesK}>
      <span className="spaced" aria-hidden="true">
        {d.movesK}
      </span>
      <div className="note" style={{ "--n": 0 } as React.CSSProperties}>
        <span className="ic" style={{ background: "#c5221f" }} aria-hidden="true">✉</span>
        <div>
          <div className="hd"><span>{d.n1a}</span><span>{d.now}</span></div>
          <q>{d.n1q}</q>
          <p>{d.n1p}</p>
        </div>
        <span className="x">SCAM</span>
      </div>
      <div className="note" style={{ "--n": 1 } as React.CSSProperties}>
        <span className="ic" style={{ background: "#1a73e8" }} aria-hidden="true">✉</span>
        <div>
          <div className="hd"><span>{d.n2a}</span><span>{d.now}</span></div>
          <q>{d.n2q}</q>
          <p>{d.n2p}</p>
        </div>
        <span className="x">SCAM</span>
      </div>
      <div className="note call" style={{ "--n": 2 } as React.CSSProperties}>
        <span className="ic" style={{ background: "#2f6b4f" }} aria-hidden="true">✆</span>
        <div>
          <div className="hd"><span>{d.n3a}</span><span>+91 9XXXX XXXXX</span></div>
          <q>{d.n3q}</q>
          <p>{d.n3p}</p>
          <div className="ans" aria-hidden="true">
            <span style={{ background: "#b3261e" }}>{d.decline}</span>
            <span style={{ background: "#2f6b4f" }}>{d.accept}</span>
          </div>
        </div>
        <span className="x">SCAM</span>
      </div>
      <div className="note" style={{ "--n": 3 } as React.CSSProperties}>
        <span className="ic" style={{ background: "#e37400" }} aria-hidden="true">📦</span>
        <div>
          <div className="hd"><span>{d.n4a}</span><span>{d.now}</span></div>
          <q>{d.n4q}</q>
          <p>{d.n4p}</p>
        </div>
        <span className="x">SCAM</span>
      </div>
    </div>
  );
}

export function Hero({ onStart }: { onStart: (mode: "record" | "write") => void }) {
  const { lang, d } = useLang();
  return (
    <section className="hero grain">
      <div className="wrap">
        <div>
          <span className="spaced a1" aria-hidden="true">
            s a t h u r a n g a &nbsp; v e t t a i &nbsp;·&nbsp; thematic sequel
          </span>
          <h1>
            <span className="pre a2">{d.h1pre}</span>
            <Tiles />
            <span className="sr-only">{d.h1name}</span>
            <span className="post a3">{d.h1post}</span>
          </h1>
          <p className="lead a4">{d.lead}</p>
          <div className="prize a4">
            <span>{prizeLine(lang, d)}</span>
          </div>
          <div className="ctas">
            <a
              className="btn pri mag a5"
              href="#share"
              onClick={(e) => {
                e.preventDefault();
                onStart("record");
              }}
            >
              <span aria-hidden="true">🎙</span>
              <span>{d.ctaRec}</span>
            </a>
            <a
              className="btn sec mag a5"
              href="#share"
              onClick={(e) => {
                e.preventDefault();
                onStart("write");
              }}
            >
              <span aria-hidden="true">✍</span>
              <span>{d.ctaWrite}</span>
            </a>
          </div>
          <div className="trust a5">
            <span>{d.t1}</span>
            <span>{d.t2}</span>
            <span>{d.t3}</span>
          </div>
          <div className="notscam a6">{d.notscam}</div>
        </div>
        <Moves />
      </div>
      <div className="hero-foot" />
    </section>
  );
}

/** Black sequel band under the hero. `seq` holds one <b> for the highlighted words. */
export function SequelBand() {
  const { d } = useLang();
  const [before, bold, after] = d.seq.split(/<b>|<\/b>/);
  return (
    <section className="seq">
      <div className="wrap">
        <p>
          {before}
          <b>{bold}</b>
          {after}
        </p>
        <span className="spaced">aspire ubuntu films &nbsp;·&nbsp; h. vinoth</span>
      </div>
    </section>
  );
}
