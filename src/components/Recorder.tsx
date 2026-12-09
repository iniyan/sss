"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLang } from "./LangProvider";
import { fmt } from "@/lib/i18n";
import { formatClock, type AudioTake } from "@/lib/audio";
import { MAX_RECORD_SECONDS, MIN_RECORD_SECONDS } from "@/lib/validation";
import { track, trackOnce } from "@/lib/analytics";
import { gsap, motionOK } from "@/lib/motion";

type State = "idle" | "requesting" | "recording" | "paused" | "recorded" | "denied" | "unsupported" | "error";

const BARS = 28;
const PROMPT_EVERY = 20;
const MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"];

function pickMime(): string {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") return "";
  return MIME_CANDIDATES.find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
}

function canRecord(): boolean {
  return (
    typeof window !== "undefined" &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof window.MediaRecorder !== "undefined"
  );
}

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

export function Recorder({
  initial,
  onUse,
  onDiscard,
  onSwitch,
}: {
  initial: AudioTake | null;
  onUse: (take: AudioTake) => void;
  onDiscard: () => void;
  onSwitch: (mode: "write" | "upload") => void;
}) {
  const { d } = useLang();
  const [state, setState] = useState<State>(initial ? "recorded" : "idle");
  const [elapsed, setElapsed] = useState(initial?.seconds ?? 0);
  const [take, setTake] = useState<AudioTake | null>(initial);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const raf = useRef<number | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  const promptCard = useRef<HTMLDivElement>(null);
  const accum = useRef(0); // ms recorded before the current segment
  const segStart = useRef(0);
  const live = useRef(false); // true while actually capturing (not paused)
  const autoStopped = useRef(false);
  const handedOver = useRef<AudioTake | null>(initial); // the take the parent owns

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capability check needs the browser
    if (!initial && !canRecord()) setState("unsupported");
  }, [initial]);

  /** Turn the mic off (so the browser's recording indicator goes away) and stop drawing. */
  const release = useCallback(() => {
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    analyser.current = null;
    const ctx = ctxRef.current;
    ctxRef.current = null;
    if (ctx && ctx.state !== "closed") ctx.close().catch(() => {});
  }, []);

  const seconds = useCallback(
    () => (accum.current + (live.current ? performance.now() - segStart.current : 0)) / 1000,
    [],
  );

  const draw = useCallback(() => {
    const c = canvas.current;
    if (!c) return;
    const g = c.getContext("2d");
    if (!g) return;
    const dpr = window.devicePixelRatio || 1;
    const w = c.clientWidth;
    const h = c.clientHeight;
    if (c.width !== w * dpr) {
      c.width = w * dpr;
      c.height = h * dpr;
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const data = new Uint8Array(analyser.current?.frequencyBinCount ?? 0);
    if (analyser.current && live.current) analyser.current.getByteFrequencyData(data);
    const gap = 3;
    const bw = (w - gap * (BARS - 1)) / BARS;
    // Voice energy sits in the lower bins; spread those across the bars.
    const usable = Math.max(1, Math.floor(data.length * 0.6));
    g.fillStyle = live.current ? "#C8372D" : "#6B655B";
    for (let i = 0; i < BARS; i++) {
      const v = data.length ? data[Math.floor((i / BARS) * usable)] / 255 : 0;
      const bh = Math.max(4, v * h);
      g.beginPath();
      g.roundRect(i * (bw + gap), (h - bh) / 2, bw, bh, bw / 2);
      g.fill();
    }
  }, []);

  const finish = useCallback(() => {
    const rec = recRef.current;
    if (!rec) return;
    const mimeType = (rec.mimeType || pickMime() || "audio/webm").split(";")[0];
    const ext = mimeType.includes("mp4") ? "m4a" : mimeType.includes("ogg") ? "ogg" : "webm";
    const blob = new Blob(chunks.current, { type: mimeType });
    chunks.current = [];
    recRef.current = null;
    const secs = Math.round(accum.current / 100) / 10;
    const t: AudioTake = {
      blob,
      url: URL.createObjectURL(blob),
      mimeType,
      ext,
      seconds: secs,
      source: "voice",
      name: `recording.${ext}`,
    };
    setTake(t);
    setElapsed(secs);
    setState("recorded");
    if (autoStopped.current) setNotice(d.recorder.autoStopped);
    autoStopped.current = false;
  }, [d.recorder.autoStopped]);

  const stop = useCallback(() => {
    const rec = recRef.current;
    if (!rec) return;
    if (live.current) accum.current += performance.now() - segStart.current;
    live.current = false;
    if (rec.state !== "inactive") rec.stop(); // → onstop → finish()
    release();
  }, [release]);

  const start = useCallback(async () => {
    if (!canRecord()) return setState("unsupported");
    setNotice(null);
    setState("requesting");
    // Create the AudioContext inside the tap (iOS needs a user gesture for it).
    let ctx: AudioContext | null = null;
    try {
      const AC = window.AudioContext || (window as WebkitWindow).webkitAudioContext;
      if (AC) ctx = new AC();
    } catch {
      ctx = null;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
    } catch (e) {
      ctx?.close().catch(() => {});
      const name = (e as DOMException)?.name;
      if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") {
        track("mic_denied");
        setState("denied");
      } else {
        setState("error");
      }
      return;
    }
    streamRef.current = stream;
    const mime = pickMime();
    let rec: MediaRecorder;
    try {
      rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : { audioBitsPerSecond: 32000 });
    } catch {
      ctx?.close().catch(() => {});
      release();
      setState("error");
      return;
    }
    recRef.current = rec;
    chunks.current = [];
    rec.ondataavailable = (ev) => {
      if (ev.data && ev.data.size) chunks.current.push(ev.data);
    };
    rec.onstop = finish;
    if (ctx) {
      try {
        const src = ctx.createMediaStreamSource(stream);
        const an = ctx.createAnalyser();
        an.fftSize = 128;
        an.smoothingTimeConstant = 0.75;
        src.connect(an);
        analyser.current = an;
        ctxRef.current = ctx;
        ctx.resume().catch(() => {});
      } catch {
        ctx.close().catch(() => {});
      }
    }
    accum.current = 0;
    segStart.current = performance.now();
    live.current = true;
    rec.start();
    setElapsed(0);
    setState("recording");
    trackOnce("story_started", { mode: "voice" });
    // Timer + waveform. Keeps running while paused (bars go flat, time holds).
    const tick = () => {
      const s = seconds();
      setElapsed((prev) => (Math.floor(prev * 10) === Math.floor(s * 10) ? prev : s));
      draw();
      if (s >= MAX_RECORD_SECONDS) {
        autoStopped.current = true;
        stop();
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [draw, finish, release, seconds, stop]);

  const pause = () => {
    const rec = recRef.current;
    if (!rec || rec.state !== "recording" || typeof rec.pause !== "function") return;
    rec.pause();
    accum.current += performance.now() - segStart.current;
    live.current = false;
    setState("paused");
  };

  const resume = () => {
    const rec = recRef.current;
    if (!rec || rec.state !== "paused") return;
    rec.resume();
    segStart.current = performance.now();
    live.current = true;
    setState("recording");
  };

  const discardAndRestart = () => {
    setConfirming(false);
    if (take && take !== handedOver.current) URL.revokeObjectURL(take.url);
    if (handedOver.current) {
      handedOver.current = null;
      onDiscard();
    }
    setTake(null);
    void start();
  };

  // Pulse ring while recording.
  useEffect(() => {
    const el = ring.current;
    if (!el || state !== "recording" || !motionOK()) return;
    const tw = gsap.fromTo(el, { scale: 1, opacity: 0.55 }, { scale: 1.45, opacity: 0, duration: 1.3, ease: "power2.out", repeat: -1 });
    return () => {
      tw.kill();
      gsap.set(el, { clearProps: "transform,opacity" });
    };
  }, [state]);

  // Rotating guided prompt every 20 s while recording.
  const promptIndex = Math.floor(elapsed / PROMPT_EVERY) % d.story.prompts.length;
  useEffect(() => {
    if (!promptCard.current || !motionOK()) return;
    gsap.fromTo(promptCard.current, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" });
  }, [promptIndex]);

  // Auto-hide the notice.
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 8000);
    return () => clearTimeout(t);
  }, [notice]);

  // Always free the mic on unmount; drop a take the parent never received.
  const takeRef = useRef(take);
  useEffect(() => {
    takeRef.current = take;
  }, [take]);
  useEffect(
    () => () => {
      live.current = false;
      const rec = recRef.current;
      if (rec) {
        rec.onstop = null;
        if (rec.state !== "inactive") rec.stop();
      }
      release();
      const t = takeRef.current;
      if (t && t !== handedOver.current) URL.revokeObjectURL(t.url);
    },
    [release],
  );

  const capturing = state === "recording" || state === "paused";
  const tooShort = take ? (take.seconds ?? 0) < MIN_RECORD_SECONDS : false;
  const left = Math.ceil(MAX_RECORD_SECONDS - elapsed);
  const statusText =
    state === "requesting"
      ? d.recorder.requesting
      : state === "recording"
        ? d.recorder.recording
        : state === "paused"
          ? d.recorder.paused
          : state === "recorded"
            ? d.recorder.recorded
            : "";

  if (state === "denied" || state === "unsupported" || state === "error") {
    return (
      <div className="rounded-[var(--radius)] border-2 border-alert/40 bg-paper p-5" role="alert">
        {state === "denied" ? (
          <>
            <p className="font-bold text-alert">{d.recorder.deniedTitle}</p>
            <ul className="mt-2 grid gap-2 text-[15px]">
              <li>{d.recorder.deniedAndroid}</li>
              <li>{d.recorder.deniedIos}</li>
            </ul>
          </>
        ) : (
          <p className="font-bold">{state === "unsupported" ? d.recorder.unsupported : d.recorder.micError}</p>
        )}
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {state !== "unsupported" && (
            <button type="button" className="btn btn-ghost" onClick={() => void start()}>
              {d.recorder.tryAgain}
            </button>
          )}
          <button type="button" className="btn btn-ink" onClick={() => onSwitch("write")}>
            ✍ {d.recorder.writeInstead}
          </button>
          <button type="button" className="btn btn-ink" onClick={() => onSwitch("upload")}>
            📎 {d.recorder.uploadInstead}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[var(--radius)] border border-line bg-paper p-5">
      <p className="sr-only" aria-live="assertive">
        {statusText}
      </p>

      {notice && (
        <p role="status" className="mb-4 rounded-[var(--radius-sm)] bg-rupee px-4 py-3 text-[15px] font-semibold text-white">
          {notice}
        </p>
      )}

      {state !== "recorded" && (
        <div className="flex flex-col items-center text-center">
          <div className="flex items-baseline gap-2 tabular-nums" aria-hidden={!capturing}>
            <span className="font-display text-[44px] font-semibold" style={{ lineHeight: 1.1 }}>
              {formatClock(elapsed)}
            </span>
            <span className="text-muted">/ {formatClock(MAX_RECORD_SECONDS)}</span>
          </div>
          <p className={`mt-1 min-h-[1.6em] text-[15px] font-semibold ${state === "recording" ? "text-alert" : "text-muted"}`}>
            {state === "recording" && (
              <span aria-hidden="true" className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-alert align-middle" />
            )}
            {capturing ? statusText : state === "requesting" ? d.recorder.requesting : d.recorder.limit}
            {state === "recording" && left <= 20 && <> · {fmt(d.recorder.secondsLeft, { s: left })}</>}
          </p>

          <canvas
            ref={canvas}
            aria-hidden="true"
            className={`mt-3 h-14 w-full max-w-[320px] ${capturing ? "" : "opacity-40"}`}
          />

          <div className="mt-5 flex items-center justify-center gap-5">
            {capturing && (
              <button
                type="button"
                onClick={state === "paused" ? resume : pause}
                className="grid h-14 w-14 place-items-center rounded-full border-[1.5px] border-ink bg-ivory text-[20px]"
                aria-label={state === "paused" ? d.recorder.resume : d.recorder.pause}
              >
                <span aria-hidden="true">{state === "paused" ? "▶" : "❚❚"}</span>
              </button>
            )}
            <span className="relative grid place-items-center">
              <span
                ref={ring}
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-full border-4 border-alert ${
                  state === "recording" ? "" : "opacity-0"
                }`}
              />
              <button
                type="button"
                onClick={capturing ? stop : () => void start()}
                disabled={state === "requesting"}
                aria-label={capturing ? d.recorder.stop : d.recorder.tapToStart}
                className="relative grid h-[84px] w-[84px] place-items-center rounded-full bg-alert text-white shadow-[0_10px_24px_-10px_rgb(200_55_45/0.9)] transition-colors hover:bg-[#b02f26] disabled:opacity-60"
              >
                {capturing ? (
                  <span aria-hidden="true" className="h-7 w-7 rounded-[5px] bg-white" />
                ) : (
                  <svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
                    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
                  </svg>
                )}
              </button>
            </span>
            {capturing && <span className="h-14 w-14" aria-hidden="true" />}
          </div>
          <p className="mt-3 text-[15px] font-semibold">
            {capturing ? d.recorder.stop : state === "idle" ? d.recorder.tapToStart : ""}
          </p>

          {capturing && (
            <div
              ref={promptCard}
              key={promptIndex}
              className="mt-5 w-full rounded-[var(--radius-sm)] bg-board px-4 py-3 text-left"
            >
              <p className="text-[13px] font-bold uppercase tracking-[0.06em] text-muted">
                {d.recorder.sayNow} {promptIndex + 1}/5
              </p>
              <p className="font-display text-[20px]">{d.story.prompts[promptIndex]}</p>
            </div>
          )}

          {state === "idle" && (
            <div className="mt-5 w-full rounded-[var(--radius-sm)] bg-board/60 px-4 py-3 text-left">
              <p className="text-[13px] font-bold uppercase tracking-[0.06em] text-muted">{d.story.promptsTitle}</p>
              <ol className="mt-1 text-[15px]">
                {d.story.prompts.map((p, i) => (
                  <li key={p}>
                    <span className="font-bold text-rupee">{i + 1}.</span> {p}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}

      {state === "recorded" && take && (
        <div>
          <p className="label">
            {d.recorder.playback} · <span className="tabular-nums">{formatClock(take.seconds ?? 0)}</span>
          </p>
          <audio controls src={take.url} className="w-full" preload="metadata" />
          {tooShort && (
            <p role="alert" className="error-text mt-3">
              {d.recorder.tooShort}
            </p>
          )}

          {confirming ? (
            <div className="mt-4 rounded-[var(--radius-sm)] border-2 border-alert/40 p-4" role="alertdialog" aria-labelledby="rr-q">
              <p id="rr-q" className="font-semibold">
                {d.recorder.confirmRerecord}
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <button type="button" className="btn btn-ghost" onClick={() => setConfirming(false)} autoFocus>
                  {d.recorder.confirmNo}
                </button>
                <button type="button" className="btn bg-alert text-white" onClick={discardAndRestart}>
                  {d.recorder.confirmYes}
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => (tooShort ? discardAndRestart() : setConfirming(true))}
              >
                ↺ {d.recorder.rerecord}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={tooShort}
                onClick={() => {
                  handedOver.current = take;
                  onUse(take);
                }}
              >
                {d.recorder.useThis} <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
