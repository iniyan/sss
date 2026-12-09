"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { useLang } from "./LangProvider";
import { Chips } from "./Chips";
import { MagneticButton } from "./MagneticButton";
import { fmt, SCAM_TYPES, type ScamType } from "@/lib/i18n";
import type { Draft } from "@/lib/draft";

export type SubmitError =
  | "network"
  | "save_failed"
  | "turnstile"
  | "rate_limited"
  | "too_fast"
  | "too_large"
  | "invalid";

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
}: {
  draft: Draft;
  onChange: (p: Patch) => void;
  onBack: () => void;
  /** Resolves true on success. On failure the Turnstile token is spent, so we fetch a new one. */
  onSubmit: (turnstileToken: string) => Promise<boolean>;
  sending: boolean;
  progress: number | null;
  error: SubmitError | null;
}) {
  const { lang, d } = useLang();
  const ts = useRef<TurnstileInstance>(null);
  const [token, setToken] = useState<string>(SITE_KEY ? "" : "dev-no-turnstile");
  const [consentError, setConsentError] = useState(false);

  const submit = async () => {
    if (!draft.consentContact) {
      setConsentError(true);
      document.getElementById("consent-contact")?.focus();
      return;
    }
    if (!token) return;
    const ok = await onSubmit(token);
    if (!ok && SITE_KEY) {
      setToken("");
      ts.current?.reset();
    }
  };

  const waitingForCheck = !!SITE_KEY && !token;
  const label = sending
    ? progress !== null && progress < 100
      ? fmt(d.send.uploading, { p: progress })
      : d.send.sending
    : error
      ? d.send.retry
      : d.send.submit;

  return (
    <div>
      <h2 className="text-[length:var(--fs-h2)]" tabIndex={-1} data-step-heading>
        {d.send.title}
      </h2>

      <div className="mt-5 grid gap-6">
        <Chips<ScamType>
          id="scam-label"
          label={d.send.scamType}
          value={draft.scamType}
          onChange={(v) => onChange({ scamType: v })}
          options={SCAM_TYPES.map((s) => ({ value: s, label: d.send.scamTypes[s] }))}
        />

        <div className="grid gap-3">
          <label className="flex cursor-pointer items-start gap-3 rounded-[var(--radius)] border border-line bg-paper p-4">
            <input
              id="consent-contact"
              type="checkbox"
              className="mt-1 h-6 w-6 shrink-0 accent-[var(--rupee)]"
              checked={draft.consentContact}
              aria-invalid={consentError || undefined}
              aria-describedby={consentError ? "consent-error" : undefined}
              onChange={(e) => {
                onChange({ consentContact: e.target.checked });
                if (e.target.checked) setConsentError(false);
              }}
            />
            <span>
              {d.send.consentContact}{" "}
              <span className="text-[13px] font-bold uppercase tracking-[0.06em] text-alert">({d.send.required})</span>
            </span>
          </label>
          {consentError && (
            <p id="consent-error" role="alert" className="error-text -mt-1">
              {d.send.consentNeeded}
            </p>
          )}
          <label className="flex cursor-pointer items-start gap-3 rounded-[var(--radius)] border border-line bg-paper p-4">
            <input
              type="checkbox"
              className="mt-1 h-6 w-6 shrink-0 accent-[var(--rupee)]"
              checked={draft.consentPromo}
              onChange={(e) => onChange({ consentPromo: e.target.checked })}
            />
            <span>{d.send.consentPromo}</span>
          </label>
          <p className="help flex gap-4">
            <Link href="/terms" target="_blank" className="underline underline-offset-4">
              {d.send.terms}
            </Link>
            <Link href="/privacy" target="_blank" className="underline underline-offset-4">
              {d.send.privacy}
            </Link>
          </p>
        </div>

        {SITE_KEY && (
          <div className="min-h-0">
            <Turnstile
              ref={ts}
              siteKey={SITE_KEY}
              onSuccess={setToken}
              onExpire={() => setToken("")}
              onError={() => setToken("")}
              options={{ language: lang, appearance: "interaction-only", size: "flexible", theme: "light" }}
            />
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-5 rounded-[var(--radius-sm)] border-2 border-alert/50 bg-paper px-4 py-3 font-semibold text-alert">
          {d.send.errors[error]}
        </p>
      )}

      {sending && progress !== null && (
        <div
          className="mt-5 h-2 overflow-hidden rounded-full bg-board"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-label={fmt(d.send.uploading, { p: progress })}
        >
          <div className="h-full bg-rupee" style={{ width: `${progress}%` }} />
        </div>
      )}

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button type="button" onClick={onBack} disabled={sending} className="btn btn-ghost">
          <span aria-hidden="true">←</span> {d.steps.back}
        </button>
        <MagneticButton
          type="button"
          onClick={submit}
          disabled={sending || waitingForCheck}
          aria-busy={sending}
          className="btn btn-primary min-h-[60px] text-[18px] sm:min-w-[260px]"
        >
          {sending && (
            <span aria-hidden="true" className="inline-block text-[20px] leading-none motion-safe:animate-spin">
              ♞
            </span>
          )}
          {label}
        </MagneticButton>
      </div>
      {waitingForCheck && !sending && (
        <p className="help mt-2 text-right" aria-live="polite">
          {d.send.verifying}
        </p>
      )}
    </div>
  );
}
