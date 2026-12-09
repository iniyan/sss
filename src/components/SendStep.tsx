"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { useLang } from "./LangProvider";
import { fmt, SCAM_TYPES, type Dict, type ScamType } from "@/lib/i18n";
import { snap } from "@/lib/motion";
import type { Draft } from "@/lib/draft";

export type SubmitError = "network" | "save_failed" | "turnstile" | "rate_limited" | "too_fast" | "too_large" | "invalid";

const ERROR_KEY: Record<SubmitError, keyof Dict> = {
  network: "errNetwork",
  save_failed: "errSave",
  turnstile: "errTurnstile",
  rate_limited: "errRate",
  too_fast: "errFast",
  too_large: "errLarge",
  invalid: "errInvalid",
};

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

type Patch = Partial<Pick<Draft, "scamType" | "consentContact" | "consentPromo">>;

export function SendStep({
  draft,
  onChange,
  onBack,
  onSubmit,
  sending,
  progress,
  error,
  shake,
}: {
  draft: Draft;
  onChange: (p: Patch) => void;
  onBack: () => void;
  /** Resolves true on success. On failure the Turnstile token is spent, so we fetch a new one. */
  onSubmit: (turnstileToken: string) => Promise<boolean>;
  sending: boolean;
  progress: number | null;
  error: SubmitError | null;
  shake: (el: Element | null) => void;
}) {
  const { lang, d } = useLang();
  const ts = useRef<TurnstileInstance>(null);
  const sendBtn = useRef<HTMLButtonElement>(null);
  const [token, setToken] = useState<string>(SITE_KEY ? "" : "dev-no-turnstile");
  const [consentError, setConsentError] = useState(false);
  // The widget failed to load or run (blocked script, in-app browser…): say so and
  // let the person retry instead of leaving Send disabled on "verifying".
  const [tsFailed, setTsFailed] = useState(false);

  const submit = async () => {
    if (!draft.consentContact) {
      setConsentError(true);
      shake(sendBtn.current);
      document.getElementById("c1")?.focus();
      return;
    }
    if (tsFailed) {
      setTsFailed(false);
      ts.current?.reset();
      return;
    }
    if (!token) return;
    const ok = await onSubmit(token);
    if (!ok && SITE_KEY) {
      setToken("");
      ts.current?.reset();
    }
  };

  // If the script is blocked outright no callback ever fires: give up after 30 s.
  useEffect(() => {
    if (!SITE_KEY || token || tsFailed) return;
    const t = setTimeout(() => setTsFailed(true), 30_000);
    return () => clearTimeout(t);
  }, [token, tsFailed]);

  const waiting = !!SITE_KEY && !token && !tsFailed;
  const label = sending
    ? progress !== null && progress < 100
      ? fmt(d.uploading, { p: progress })
      : d.sending
    : error || tsFailed
      ? d.retry
      : waiting
        ? d.verifying
        : d.send;
  const message = consentError ? d.e3 : tsFailed ? d.errTurnstile : error ? (d[ERROR_KEY[error]] as string) : "";

  return (
    <div>
      <div className="field">
        <div className="lbl" id="type-l">
          {d.typeL}
        </div>
        <div className="chips" role="group" aria-labelledby="type-l">
          {SCAM_TYPES.map((id, i) => {
            const on = draft.scamType === id;
            return (
              <button
                key={id}
                type="button"
                className="chip"
                aria-pressed={on}
                onClick={(e) => {
                  onChange({ scamType: on ? "" : (id as ScamType) });
                  if (!on) snap(e.currentTarget);
                }}
              >
                {d.types[i]}
              </button>
            );
          })}
        </div>
      </div>

      <label className="check">
        <input
          type="checkbox"
          id="c1"
          checked={draft.consentContact}
          aria-invalid={consentError || undefined}
          onChange={(e) => {
            onChange({ consentContact: e.target.checked });
            if (e.target.checked) setConsentError(false);
          }}
        />
        <span>{d.c1}</span>
      </label>
      <label className="check">
        <input type="checkbox" id="c2" checked={draft.consentPromo} onChange={(e) => onChange({ consentPromo: e.target.checked })} />
        <span>{d.c2}</span>
      </label>
      <p className="hint">
        <Link href="/terms" target="_blank" className="underline underline-offset-4">
          {d.terms}
        </Link>{" "}
        ·{" "}
        <Link href="/privacy" target="_blank" className="underline underline-offset-4">
          {d.privacy}
        </Link>
      </p>

      {/* The real Turnstile widget, in the prototype's "verified" spot. Managed mode:
          most people never see a challenge. */}
      <div className="ts">
        {SITE_KEY && (
          <Turnstile
            ref={ts}
            siteKey={SITE_KEY}
            onSuccess={(t) => {
              setTsFailed(false);
              setToken(t);
            }}
            onExpire={() => setToken("")}
            onError={() => {
              setToken("");
              setTsFailed(true);
            }}
            onUnsupported={() => setTsFailed(true)}
            onTimeout={() => setTsFailed(true)}
            options={{ language: lang, appearance: "interaction-only", size: "flexible", theme: "light" }}
          />
        )}
      </div>

      <div className="err" role="alert">
        {message}
      </div>
      {sending && progress !== null && (
        <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label={fmt(d.uploading, { p: progress })}>
          <i style={{ width: `${progress}%` }} />
        </div>
      )}
      <div className="nav">
        <button type="button" className="back" onClick={onBack} disabled={sending}>
          ← <span>{d.back}</span>
        </button>
        <button ref={sendBtn} type="button" className="btn pri mag" onClick={submit} disabled={sending || waiting} aria-busy={sending}>
          <span>{label}</span>
        </button>
      </div>
    </div>
  );
}
