"use client";

import { useEffect, useState } from "react";
import { useLang } from "./LangProvider";
import { AGE_LABELS, AGE_RANGES, PLACES, type AgeRange } from "@/lib/i18n";
import { normalizeMobile } from "@/lib/validation";
import { trackOnce } from "@/lib/analytics";
import { snap } from "@/lib/motion";
import type { Draft } from "@/lib/draft";

type Patch = Partial<Pick<Draft, "anonymous" | "name" | "mobile" | "place" | "ageRange">>;

export function DetailsStep({
  draft,
  onChange,
  onNext,
  onBack,
  shake,
}: {
  draft: Draft;
  onChange: (p: Patch) => void;
  onNext: () => void;
  onBack: () => void;
  shake: (el: Element | null) => void;
}) {
  const { d } = useLang();
  const [mobileError, setMobileError] = useState(false);

  useEffect(() => trackOnce("details_viewed"), []);

  // The mobile number is required unless the story is sent without a name.
  const mobileOk = (v: string) => {
    const n = normalizeMobile(v);
    return n !== null && (draft.anonymous || n !== "");
  };

  const next = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!mobileOk(draft.mobile)) {
      setMobileError(true);
      shake(e.currentTarget);
      document.getElementById("ph")?.focus();
      return;
    }
    setMobileError(false);
    onNext();
  };

  return (
    <div>
      <button
        type="button"
        className="tog"
        role="switch"
        aria-checked={draft.anonymous}
        onClick={() => {
          onChange({ anonymous: !draft.anonymous });
          setMobileError(false);
        }}
      >
        <span>
          <b>{d.anonB}</b>
          <span>{d.anonS}</span>
        </span>
        <span className="sw" aria-hidden="true" />
      </button>

      {!draft.anonymous && (
        <div className="field">
          <label htmlFor="nm">
            <span>{d.nm}</span> <small>{d.opt}</small>
          </label>
          <input type="text" id="nm" autoComplete="name" maxLength={80} value={draft.name} onChange={(e) => onChange({ name: e.target.value })} />
        </div>
      )}

      <div className="field">
        <label htmlFor="ph">
          <span>{d.ph}</span>
          {draft.anonymous && (
            <>
              {" "}
              <small>{d.opt}</small>
            </>
          )}
        </label>
        <input
          type="tel"
          id="ph"
          inputMode="tel"
          autoComplete="tel"
          maxLength={24}
          placeholder="98765 43210"
          value={draft.mobile}
          required={!draft.anonymous}
          aria-invalid={mobileError || undefined}
          aria-describedby="ph-hint"
          onChange={(e) => {
            onChange({ mobile: e.target.value });
            if (mobileError && mobileOk(e.target.value)) setMobileError(false);
          }}
        />
        <div className="hint" id="ph-hint">
          {d.phH}
        </div>
      </div>

      <div className="field">
        <label htmlFor="pl">
          <span>{d.pl}</span> <small>{d.opt}</small>
        </label>
        <input
          type="text"
          id="pl"
          list="dist"
          autoComplete="address-level2"
          maxLength={80}
          placeholder={d.plPh}
          value={draft.place}
          onChange={(e) => onChange({ place: e.target.value })}
        />
        <datalist id="dist">
          {PLACES.map((x) => (
            <option key={x} value={x} />
          ))}
        </datalist>
      </div>

      <div className="field">
        <div className="lbl" id="age-l">
          <span>{d.age}</span> <small>{d.opt}</small>
        </div>
        <div className="chips" role="group" aria-labelledby="age-l">
          {AGE_RANGES.map((a) => {
            const on = draft.ageRange === a;
            return (
              <button
                key={a}
                type="button"
                className="chip"
                aria-pressed={on}
                onClick={(e) => {
                  onChange({ ageRange: on ? "" : (a as AgeRange) });
                  if (!on) snap(e.currentTarget);
                }}
              >
                {AGE_LABELS[a]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="err" role="alert">
        {mobileError ? d.e2 : ""}
      </div>
      <div className="nav">
        <button type="button" className="back" onClick={onBack}>
          ← <span>{d.back}</span>
        </button>
        <button type="button" className="btn pri mag" onClick={next}>
          <span>{d.next}</span> →
        </button>
      </div>
    </div>
  );
}
