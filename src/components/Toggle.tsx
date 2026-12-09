"use client";

import { useEffect, useRef } from "react";
import { gsap, motionOK } from "@/lib/motion";

/**
 * Accessible switch. The knob's resting place is set with `left` (works without
 * GSAP); GSAP only springs it in from the old position via `x`.
 */
export function Toggle({
  checked,
  onChange,
  label,
  description,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
  id: string;
}) {
  const knob = useRef<HTMLSpanElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!knob.current || !motionOK()) return;
    gsap.fromTo(
      knob.current,
      { x: checked ? -24 : 24 },
      { x: 0, duration: 0.55, ease: "elastic.out(1, 0.55)", clearProps: "x" },
    );
  }, [checked]);

  return (
    <div className="flex items-start justify-between gap-4 rounded-[var(--radius)] border border-line bg-paper p-4">
      <div>
        <label htmlFor={id} className="block font-bold">
          {label}
        </label>
        {description && (
          <p id={`${id}-desc`} className="help mt-0.5">
            {description}
          </p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? `${id}-desc` : undefined}
        onClick={() => onChange(!checked)}
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${checked ? "bg-rupee" : "bg-ink/30"}`}
      >
        <span
          ref={knob}
          aria-hidden="true"
          className="absolute top-1 h-6 w-6 rounded-full bg-white shadow"
          style={{ left: checked ? 28 : 4 }}
        />
      </button>
    </div>
  );
}
