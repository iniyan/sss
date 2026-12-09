"use client";

import { snap } from "@/lib/motion";

interface Option<T extends string> {
  value: T;
  label: string;
}

/** Single-select chips. Tapping the selected chip again clears it (all chips are optional). */
export function Chips<T extends string>({
  label,
  options,
  value,
  onChange,
  id,
}: {
  label: string;
  options: Option<T>[];
  value: T | "";
  onChange: (v: T | "") => void;
  id: string;
}) {
  return (
    <fieldset>
      <legend id={id} className="label">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2" role="group" aria-labelledby={id}>
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={active}
              onClick={(e) => {
                onChange(active ? "" : o.value);
                if (!active) snap(e.currentTarget);
              }}
              className={`min-h-[44px] rounded-full border-[1.5px] px-4 py-1.5 text-[15px] font-semibold transition-colors ${
                active
                  ? "border-ink bg-ink text-ivory"
                  : "border-line bg-paper text-ink hover:border-ink/60"
              }`}
            >
              {active && <span aria-hidden="true">✓ </span>}
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
