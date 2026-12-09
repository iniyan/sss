"use client";

import { useEffect, useState } from "react";
import { useLang } from "./LangProvider";
import { Toggle } from "./Toggle";
import { Chips } from "./Chips";
import { AGE_RANGES, TN_DISTRICTS, type AgeRange } from "@/lib/i18n";
import { normalizeMobile } from "@/lib/validation";
import { trackOnce } from "@/lib/analytics";
import type { Draft } from "@/lib/draft";

type Patch = Partial<Pick<Draft, "anonymous" | "name" | "mobile" | "place" | "ageRange">>;

export function DetailsStep({
  draft,
  onChange,
  onNext,
  onBack,
}: {
  draft: Draft;
  onChange: (p: Patch) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const { d } = useLang();
  const [mobileError, setMobileError] = useState(false);

  useEffect(() => trackOnce("details_viewed"), []);

  const next = () => {
    if (normalizeMobile(draft.mobile) === null) {
      setMobileError(true);
      document.getElementById("mobile")?.focus();
      return;
    }
    onNext();
  };

  return (
    <div>
      <h2 className="text-[length:var(--fs-h2)]" tabIndex={-1} data-step-heading>
        {d.details.title}
      </h2>
      <p className="help mt-1">{d.details.subtitle}</p>

      <div className="mt-5 grid gap-5">
        <Toggle
          id="anon"
          checked={draft.anonymous}
          onChange={(v) => onChange({ anonymous: v })}
          label={d.details.anon}
          description={draft.anonymous ? d.details.anonOn : undefined}
        />

        {!draft.anonymous && (
          <div>
            <label htmlFor="name" className="label">
              {d.details.name}
            </label>
            <input
              id="name"
              className="field"
              autoComplete="name"
              maxLength={80}
              value={draft.name}
              onChange={(e) => onChange({ name: e.target.value })}
            />
          </div>
        )}

        <div>
          <label htmlFor="mobile" className="label">
            {d.details.mobile}
          </label>
          <input
            id="mobile"
            className="field"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={24}
            placeholder="98765 43210"
            value={draft.mobile}
            aria-invalid={mobileError || undefined}
            aria-describedby="mobile-help"
            onChange={(e) => {
              onChange({ mobile: e.target.value });
              if (mobileError && normalizeMobile(e.target.value) !== null) setMobileError(false);
            }}
            onBlur={() => setMobileError(normalizeMobile(draft.mobile) === null)}
          />
          <p id="mobile-help" className={mobileError ? "error-text mt-1" : "help mt-1"} role={mobileError ? "alert" : undefined}>
            {mobileError ? d.details.mobileInvalid : d.details.mobileHelp}
          </p>
        </div>

        <div>
          <label htmlFor="place" className="label">
            {d.details.place}
          </label>
          <input
            id="place"
            className="field"
            list="tn-districts"
            autoComplete="address-level2"
            maxLength={80}
            placeholder={d.details.placePlaceholder}
            value={draft.place}
            onChange={(e) => onChange({ place: e.target.value })}
          />
          <datalist id="tn-districts">
            {TN_DISTRICTS.map((x) => (
              <option key={x} value={x} />
            ))}
          </datalist>
        </div>

        <Chips<AgeRange>
          id="age-label"
          label={d.details.age}
          value={draft.ageRange}
          onChange={(v) => onChange({ ageRange: v })}
          options={AGE_RANGES.map((a) => ({ value: a, label: d.details.ages[a] }))}
        />
      </div>

      <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button type="button" onClick={onBack} className="btn btn-ghost">
          <span aria-hidden="true">←</span> {d.steps.back}
        </button>
        <button type="button" onClick={next} className="btn btn-primary sm:min-w-[200px]">
          {d.steps.next} <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
