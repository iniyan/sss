"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Hero, SequelBand } from "./Hero";
import { Dialogues, Faq, HowItWorks } from "./BelowFold";
import { Motion } from "./Motion";
import { StoryStep, storyReady } from "./StoryStep";
import { DetailsStep } from "./DetailsStep";
import { SendStep, type SubmitError } from "./SendStep";
import { ThankYou } from "./ThankYou";
import { useLang } from "./LangProvider";
import { captureSource, track } from "@/lib/analytics";
import { clearDraft, createDraftSaver, draftHasContent, emptyDraft, loadDraft, type Draft } from "@/lib/draft";
import type { AudioTake } from "@/lib/audio";
import { gsap, motionOK } from "@/lib/motion";
import { MIN_TEXT } from "@/lib/validation";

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
  const { lang, d } = useLang();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [audio, setAudioState] = useState<AudioTake | null>(null);
  const [step, setStep] = useState<Step>(0);
  const [storyError, setStoryError] = useState(false);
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
  const body = useRef<HTMLDivElement>(null);
  const prevStep = useRef<Step>(0);

  // Restore the draft, capture UTM, log the page view.
  useEffect(() => {
    mountedAt.current = Date.now();
    source.current = captureSource();
    track("page_view");
    const saved = loadDraft();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after hydration
    if (saved && draftHasContent(saved)) setDraft(saved);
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

  const patch = useCallback((p: Partial<Draft>) => setDraft((x) => ({ ...x, ...p })), []);

  const setAudio = useCallback((next: AudioTake | null) => {
    setAudioState((prev) => {
      if (prev && prev !== next) URL.revokeObjectURL(prev.url);
      return next;
    });
    if (next) setStoryError(false);
  }, []);

  const shake = useCallback((el: Element | null) => {
    if (el && motionOK()) gsap.fromTo(el, { x: -8 }, { x: 0, duration: 0.5, ease: "elastic.out(1,.3)" });
  }, []);

  // Step change: bring the form into view, slide the new step in, hop the piece.
  useEffect(() => {
    const from = prevStep.current;
    prevStep.current = step;
    if (from === step) return;
    const reduce = !motionOK();
    panel.current?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    if (step < 3) body.current?.focus({ preventScroll: true });
    if (reduce) return;
    if (body.current) {
      gsap.fromTo(
        body.current,
        { x: 40 * (step > from ? 1 : -1), opacity: 0 },
        { x: 0, opacity: 1, duration: 0.45, ease: "power3.out", clearProps: "transform,opacity" },
      );
    }
    const pc = panel.current?.querySelector(`.steps li:nth-child(${Math.min(step, 2) + 1}) .pc`);
    if (pc) gsap.fromTo(pc, { y: -14, rotate: -20 }, { y: 0, rotate: 0, duration: 0.6, ease: "bounce.out" });
    if (step < 3) track("step_view", { n: step + 1 });
  }, [step]);

  /** Hero CTAs: open the form with Voice or Write selected. */
  const start = useCallback(
    (mode: "record" | "write") => {
      track("cta_click", { mode });
      patch({ mode });
      setStoryError(false);
      const reduce = !motionOK();
      document.getElementById("share")?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
      if (step !== 0 && step !== 3) setStep(0);
      setTimeout(() => {
        if (mode === "write") document.getElementById("story")?.focus({ preventScroll: true });
        else document.querySelector<HTMLElement>(".recbtn")?.focus({ preventScroll: true });
      }, reduce ? 0 : 600);
    },
    [patch, step],
  );

  const nextFromStory = () => {
    if (!storyReady(draft.mode, draft.text, audio)) {
      setStoryError(true);
      shake(document.querySelector("[data-next]"));
      return;
    }
    setStoryError(false);
    setStep(1);
  };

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
      story_text: draft.mode === "write" ? draft.text : "",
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

  const labels = [d.s1, d.s2, d.s3];

  return (
    <>
      <Hero onStart={start} />
      <SequelBand />

      <section className="share" id="share" aria-labelledby="share-h">
        <div className="wrap">
          <div className="sh-head" data-reveal>
            <h2 id="share-h">{d.shH}</h2>
            <p>{d.shP}</p>
          </div>
          <div className="panel" ref={panel} data-reveal>
            <ol className="steps" aria-label={d.progress}>
              {["♙", "♘", "♔"].map((pc, i) => (
                <li key={pc} className={i === step ? "on" : undefined} aria-current={i === step ? "step" : undefined}>
                  <span className="pc" aria-hidden="true">
                    {pc}
                  </span>
                  <span>{labels[i]}</span>
                </li>
              ))}
            </ol>

            {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor="website">Website</label>
              <input ref={honeypot} id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div
              className="body"
              ref={body}
              tabIndex={-1}
              aria-label={step < 3 ? `${step + 1} / 3 · ${labels[step]}` : undefined}
              style={{ outline: "none" }}
            >
              {step === 0 && (
                <StoryStep
                  mode={draft.mode}
                  onMode={(m) => {
                    patch({ mode: m });
                    setStoryError(false);
                  }}
                  text={draft.text}
                  onText={(text) => {
                    patch({ text });
                    if (storyError && text.trim().length >= MIN_TEXT) setStoryError(false);
                  }}
                  audio={audio}
                  onAudio={setAudio}
                  error={storyError}
                  onNext={nextFromStory}
                />
              )}
              {step === 1 && (
                <DetailsStep draft={draft} onChange={patch} onBack={() => setStep(0)} onNext={() => setStep(2)} shake={shake} />
              )}
              {step === 2 && (
                <SendStep
                  draft={draft}
                  onChange={patch}
                  onBack={() => setStep(1)}
                  onSubmit={submit}
                  sending={sending}
                  progress={progress}
                  error={error}
                  shake={shake}
                />
              )}
              {step === 3 && storyId && <ThankYou id={storyId} />}
            </div>
          </div>
        </div>
      </section>

      <HowItWorks />
      <Dialogues />
      <Faq />
      <Motion />
    </>
  );
}
