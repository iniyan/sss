"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLang } from "./LangProvider";
import { MagneticButton } from "./MagneticButton";
import { deadlineLine, fmt, prizeLine } from "@/lib/i18n";
import { gsap, motionOK } from "@/lib/motion";

/*
 * IMAGE SLOT: public/images/hero.webp (film still or poster, portrait 4:5, ~1200×1500).
 * A placeholder ships in the repo; replace the file, keep the name.
 */
const HERO_IMAGE = "/images/hero.webp";

export function Hero({ onStart }: { onStart: (mode: "record" | "write") => void }) {
  const { lang, d } = useLang();
  const root = useRef<HTMLElement>(null);
  const [count, setCount] = useState<number | null>(null);

  // Live counter (cached server-side for 5 minutes). Hidden until we have a number.
  useEffect(() => {
    let alive = true;
    fetch("/api/count")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => alive && typeof j?.count === "number" && j.count > 0 && setCount(j.count))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // Page load: words rise and the rest fades up in CSS from first paint (see
  // globals.css, total < 1.2 s); once hydrated, GSAP moves the pawn one square.
  useEffect(() => {
    const el = root.current;
    if (!el || !motionOK()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-pawn]",
        { xPercent: -100 },
        { xPercent: 0, duration: 0.6, ease: "power2.inOut", delay: 0.15 },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  const deadline = deadlineLine(lang, d);
  const words = d.hero.headline.split(" ");
  const counterText = count ? fmt(d.hero.counter, { n: count.toLocaleString(lang === "ta" ? "ta-IN" : "en-IN") }) : null;

  return (
    <section ref={root} aria-labelledby="hero-title" className="relative overflow-x-clip">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-14 pt-1 sm:px-6 md:grid-cols-[1.15fr_0.85fr] md:items-center md:gap-14 md:pb-20 md:pt-8">
        <div>
          {/* The one chequer strip: the pawn has made its first move. */}
          <div className="mb-4 flex items-center gap-3 md:mb-6" aria-hidden="true">
            <div className="relative grid h-7 w-[168px] grid-cols-6 overflow-hidden rounded-[4px] border border-ink">
              {Array.from({ length: 6 }).map((_, i) => (
                <span key={i} className={i % 2 ? "bg-ink" : "bg-ivory"} />
              ))}
              <span
                data-pawn
                className="absolute top-0 grid h-7 w-7 place-items-center text-[20px] leading-none"
                style={{ left: 28 }}
              >
                <span className="grid h-6 w-6 place-items-center rounded-full bg-rupee text-ivory">♙</span>
              </span>
            </div>
            <span className="text-[13px] font-bold uppercase tracking-[0.14em] text-muted">#SSS</span>
          </div>

          <p data-intro style={{ "--i": 0 } as React.CSSProperties} className="mb-2 text-[14px] font-semibold text-muted md:text-[15px]">
            {d.hero.kicker}
          </p>

          <h1 id="hero-title" className="text-[length:var(--fs-h1)]" key={lang}>
            {words.map((w, i) => (
              <span key={i} data-word className="inline-block" style={{ "--i": i + 1 } as React.CSSProperties}>
                {w}
                {i < words.length - 1 ? " " : ""}
              </span>
            ))}
          </h1>

          <p data-intro style={{ "--i": 6 } as React.CSSProperties} className="mt-3 max-w-xl text-[17px] text-ink/85 md:text-[19px]">
            {d.hero.sub}
          </p>
          <p data-intro style={{ "--i": 7 } as React.CSSProperties} className="mt-2 flex items-start gap-2 text-[16px] font-semibold text-rupee md:text-[17px]">
            <span aria-hidden="true">✓</span>
            <span>{d.hero.permission}</span>
          </p>

          {/* Reward, with the "con" tell: a stamp insisting it isn't a scam. */}
          <div
            data-intro
            style={{ "--i": 8 } as React.CSSProperties}
            className="relative mt-5 max-w-xl rounded-[var(--radius)] border-2 border-dashed border-ink/25 bg-board/70 px-4 pb-3 pt-4 md:px-5 md:pb-4 md:pt-5"
          >
            <span aria-hidden="true" className="pointer-events-none absolute -right-1 bottom-1 font-display text-[64px] leading-none text-ink/[0.06]">
              ₹
            </span>
            <p className="font-semibold">🎟️ {prizeLine(lang, d)}</p>
            {deadline && <p className="mt-1 text-[15px] text-muted">{deadline}</p>}
            <span
              className="absolute -top-3.5 right-4 rotate-[6deg] rounded-[4px] border-2 border-alert bg-ivory px-1.5 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-alert"
              style={{ lineHeight: 1.4 }}
            >
              {d.hero.stamp}
            </span>
          </div>

          {/* Two equal primary actions. Record first on mobile; Write first on wider screens. */}
          <div data-intro style={{ "--i": 9 } as React.CSSProperties} className="mt-5 flex flex-col gap-3 sm:flex-row md:mt-7">
            <MagneticButton
              type="button"
              onClick={() => onStart("record")}
              className="btn btn-primary min-h-[60px] flex-1 text-[18px] sm:order-2"
            >
              <span aria-hidden="true">🎙</span> {d.hero.record}
            </MagneticButton>
            <MagneticButton
              type="button"
              onClick={() => onStart("write")}
              className="btn btn-ink min-h-[60px] flex-1 text-[18px] sm:order-1"
            >
              <span aria-hidden="true">✍</span> {d.hero.write}
            </MagneticButton>
          </div>

          <ul data-intro style={{ "--i": 10 } as React.CSSProperties} className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-[15px] text-muted">
            {d.hero.trust.map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-rupee" />
                {t}
              </li>
            ))}
          </ul>

          <p data-intro style={{ "--i": 11 } as React.CSSProperties} className="mt-4 min-h-[1.7em] text-[15px] font-semibold" aria-live="polite">
            {counterText && (
              <>
                <span aria-hidden="true" className="mr-2 inline-block h-2 w-2 rounded-full bg-rupee align-middle" />
                {counterText}
              </>
            )}
          </p>
        </div>

        <figure data-intro style={{ "--i": 6 } as React.CSSProperties} className="relative mx-auto w-full max-w-[420px] md:max-w-none">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[18px] bg-ink shadow-[var(--shadow-card)]">
            <Image
              src={HERO_IMAGE}
              alt={d.hero.imageAlt}
              fill
              sizes="(min-width: 768px) 40vw, 90vw"
              className="object-cover"
            />
          </div>
          <div aria-hidden="true" className="chequer absolute -bottom-3 -left-3 -z-10 h-24 w-24 rounded-md opacity-90" />
        </figure>
      </div>
    </section>
  );
}
