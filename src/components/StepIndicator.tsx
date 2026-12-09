"use client";

import { useEffect, useRef } from "react";
import { useLang } from "./LangProvider";
import { fmt } from "@/lib/i18n";
import { gsap, motionOK } from "@/lib/motion";

const PIECES = ["♙", "♘", "♔"];

/** Three squares, three moves: ♙ → ♘ → ♔. The current piece hops to its square. */
export function StepIndicator({ step }: { step: number }) {
  const { d } = useLang();
  const piece = useRef<HTMLSpanElement>(null);
  const prev = useRef(step);

  useEffect(() => {
    const from = prev.current;
    prev.current = step;
    if (from === step || !piece.current || !motionOK()) return;
    gsap
      .timeline()
      .fromTo(piece.current, { xPercent: (from - step) * 100 }, { xPercent: 0, duration: 0.5, ease: "power2.inOut" }, 0)
      .fromTo(piece.current, { y: 0 }, { y: -10, duration: 0.25, ease: "power1.out", yoyo: true, repeat: 1 }, 0);
  }, [step]);

  return (
    <div>
      <p className="sr-only" aria-live="polite">
        {fmt(d.steps.of, { n: step + 1 })}: {d.steps.labels[step]}
      </p>
      <div className="relative grid grid-cols-3 overflow-hidden rounded-md border border-ink" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className={`h-11 ${i % 2 ? "bg-board" : "bg-ivory"}`}>
            {i < step && <span className="grid h-full place-items-center text-[15px] font-bold text-rupee">✓</span>}
          </span>
        ))}
        <span
          ref={piece}
          className="absolute top-0 grid h-11 w-1/3 place-items-center"
          style={{ left: `${(step * 100) / 3}%` }}
        >
          <span className="grid h-9 w-9 place-items-center rounded-md bg-ink text-[22px] leading-none text-ivory">
            {PIECES[step]}
          </span>
        </span>
      </div>
      <ol className="mt-2 grid grid-cols-3 text-center text-[13px] font-semibold" aria-hidden="true">
        {d.steps.labels.map((l, i) => (
          <li key={l} className={i === step ? "text-ink" : "text-muted"}>
            {l}
          </li>
        ))}
      </ol>
    </div>
  );
}
