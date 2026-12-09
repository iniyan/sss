"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Hero } from "./Hero";
import { BelowFold } from "./BelowFold";
import { StepIndicator } from "./StepIndicator";
import { StoryStep } from "./StoryStep";
import { DetailsStep } from "./DetailsStep";
import { SendStep, type SubmitError } from "./SendStep";
import { ThankYou } from "./ThankYou";
import { useLang } from "./LangProvider";
import { captureSource, track } from "@/lib/analytics";
import { clearDraft, createDraftSaver, draftHasContent, emptyDraft, loadDraft, type Draft, type StoryMode } from "@/lib/draft";
import type { AudioTake } from "@/lib/audio";
import { gsap, motionOK } from "@/lib/motion";

type Step = 0 | 1 | 2 | 3;
const KNOWN_ERRORS: SubmitError[] = ["network", "save_failed", "turnstile", "rate_limited", "too_fast", "too_large", "invalid"];
const SHEET_MODE = { write: "text", record: "voice", upload: "upload" } as const;

interface Sent {
  status: number;
  body: { ok?: boolean; id?: string; error?: string } | null;
}

/** XHR rather than fetch so voice uploads can show progress. */
function postForm(fd: FormData, onProgress: (p: number) => void): Promise<Sent> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/submit");
    xhr.timeout = 90_000;
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let body: Sent["body"] = null;
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        body = null;
      }
      resolve({ status: xhr.status, body });
    };
    xhr.onerror = () => resolve({ status: 0, body: null });
    xhr.ontimeout = () => resolve({ status: 0, body: null });
    xhr.send(fd);
  });
}

export function Campaign() {
  const { lang } = useLang();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [audio, setAudioState] = useState<AudioTake | null>(null);
  const [step, setStep] = useState<Step>(0);
  const [restored, setRestored] = useState(false);
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<SubmitError | null>(null);
  const [storyId, setStoryId] = useState<string | null>(null);

  const saver = useRef(createDraftSaver());
  const hydrated = useRef(false);
  const mountedAt = useRef(0);
  const source = useRef("direct");
  const honeypot = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const prevStep = useRef<Step>(0);

  // Restore the draft, capture UTM, log the page view.
  useEffect(() => {
    mountedAt.current = Date.now();
    source.current = captureSource();
    track("page_view");
    const saved = loadDraft();
    if (saved && draftHasContent(saved)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after hydration
      setDraft(saved);
      setRestored(true);
    }
    hydrated.current = true;
    const s = saver.current;
    const flush = () => s.flush();
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      s.flush();
    };
  }, []);

  // Debounced autosave of text, chips and details (never audio).
  useEffect(() => {
    if (!hydrated.current || storyId) return;
    saver.current.save(draft);
  }, [draft, storyId]);

  const patch = useCallback((p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p })), []);

  const setAudio = useCallback((next: AudioTake | null) => {
    setAudioState((prev) => {
      if (prev && prev !== next) URL.revokeObjectURL(prev.url);
      return next;
    });
  }, []);

  // Step change: bring the flow into view, move focus to the new heading, slide the panel.
  useEffect(() => {
    const from = prevStep.current;
    prevStep.current = step;
    if (from === step) return;
    const section = document.getElementById("share");
    section?.scrollIntoView({ block: "start", behavior: motionOK() ? "smooth" : "auto" });
    const heading = panel.current?.querySelector<HTMLElement>("[data-step-heading]");
    heading?.focus({ preventScroll: true });
    if (panel.current && motionOK() && step !== 3) {
      gsap.fromTo(
        panel.current,
        { x: step > from ? 28 : -28, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.4, ease: "power3.out", clearProps: "transform,opacity" },
      );
    }
  }, [step]);

  const start = useCallback(
    (mode: "record" | "write") => {
      track("cta_click", { mode });
      patch({ mode });
      if (step === 3) return;
      setStep(0);
      const section = document.getElementById("share");
      section?.scrollIntoView({ block: "start", behavior: motionOK() ? "smooth" : "auto" });
      setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-step-heading]")?.focus({ preventScroll: true }), 400);
    },
    [patch, step],
  );

  const submit = async (token: string): Promise<boolean> => {
    track("submit_clicked");
    setError(null);
    setSending(true);

    const useAudio = draft.mode !== "write" && audio && (draft.mode === "record") === (audio.source === "voice");
    const fields = {
      mode: SHEET_MODE[draft.mode],
      ui_lang: lang,
      anonymous: draft.anonymous,
      name: draft.anonymous ? "" : draft.name,
      mobile: draft.mobile,
      place: draft.place,
      age_range: draft.ageRange,
      scam_type: draft.scamType,
      story_text: draft.text,
      audio_seconds: useAudio ? audio.seconds : null,
      consent_contact: draft.consentContact,
      consent_promo: draft.consentPromo,
      source: source.current,
    };
    const fd = new FormData();
    fd.append("fields", JSON.stringify(fields));
    fd.append("turnstile", token);
    fd.append("elapsed_ms", String(Date.now() - mountedAt.current));
    fd.append("website", honeypot.current?.value ?? "");
    if (useAudio) fd.append("audio", audio.blob, `story.${audio.ext}`);
    setProgress(useAudio ? 0 : null);

    const res = await postForm(fd, setProgress);
    setSending(false);
    setProgress(null);

    if (res.status === 200 && res.body?.ok && res.body.id) {
      track("submit_success", { mode: fields.mode, lang });
      saver.current.cancel();
      clearDraft();
      setStoryId(res.body.id);
      setStep(3);
      return true;
    }
    const reason: SubmitError =
      res.status === 0
        ? "network"
        : KNOWN_ERRORS.includes(res.body?.error as SubmitError)
          ? (res.body!.error as SubmitError)
          : "save_failed";
    track("submit_error", { reason });
    setError(reason);
    return false;
  };

  const another = () => {
    setAudio(null);
    setDraft({ ...emptyDraft(), anonymous: draft.anonymous, mobile: draft.mobile, name: draft.name, place: draft.place });
    setStoryId(null);
    setError(null);
    setRestored(false);
    setStep(0);
  };

  return (
    <>
      <Hero onStart={start} />

      <section id="share" aria-label="#SSS" className="mx-auto max-w-3xl scroll-mt-3 px-4 sm:px-6">
        <div className="rounded-[20px] border border-line bg-ivory p-5 shadow-[var(--shadow-card)] sm:p-8">
          {step < 3 && (
            <div className="mb-7">
              <StepIndicator step={step} />
            </div>
          )}

          {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label htmlFor="website">Website</label>
            <input ref={honeypot} id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>

          <div ref={panel}>
            {step === 0 && (
              <StoryStep
                mode={draft.mode}
                onMode={(m: StoryMode) => patch({ mode: m })}
                text={draft.text}
                onText={(text) => patch({ text })}
                audio={audio}
                onAudio={setAudio}
                onNext={() => setStep(1)}
                restored={restored}
              />
            )}
            {step === 1 && <DetailsStep draft={draft} onChange={patch} onBack={() => setStep(0)} onNext={() => setStep(2)} />}
            {step === 2 && (
              <SendStep
                draft={draft}
                onChange={patch}
                onBack={() => setStep(1)}
                onSubmit={submit}
                sending={sending}
                progress={progress}
                error={error}
              />
            )}
            {step === 3 && storyId && <ThankYou id={storyId} onAnother={another} />}
          </div>
        </div>
      </section>

      <BelowFold />
    </>
  );
}
