"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLang } from "./LangProvider";
import { formatClock, type AudioTake } from "@/lib/audio";
import { MAX_RECORD_SECONDS, MIN_RECORD_SECONDS } from "@/lib/validation";
import { track, trackOnce } from "@/lib/analytics";
import { gsap, motionOK } from "@/lib/motion";
import { toast } from "@/lib/toast";

type State = "idle" | "requesting" | "recording" | "paused" | "recorded" | "denied" | "unsupported" | "error";

const BARS = 32;
const CUE_EVERY = 20; // seconds
const CANVAS_W = 840;
const CANVAS_H = 112;
const MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"];
const INK = "#0d0d0d";
const PARCH_2 = "#b99d62";
const MUTED = "#5f5a52";
const LINE = "#cfc9bd";

function pickMime(): string {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") return "";
  return MIME_CANDIDATES.find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
}

function canRecord(): boolean {
  return typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof window.MediaRecorder !== "undefined";
}

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

/**
 * Voice recorder, as in the prototype: tap to start, tap to stop (10 s minimum),
 * pause/resume, auto-stop at 3:00, playback, two-tap "Re-record" (no browser
 * dialogs), a live 32-bar waveform and a rotating prompt every 20 s.
 * The take is handed up as soon as it exists; "Next" decides whether to go on.
 */
export function Recorder({
  take,
  onTake,
  onSwitch,
}: {
  take: AudioTake | null;
  onTake: (t: AudioTake | null) => void;
  onSwitch: (mode: "write" | "upload") => void;
}) {
  const { d } = useLang();
  const [state, setState] = useState<State>(take ? "recorded" : "idle");
  const [elapsed, setElapsed] = useState(take?.seconds ?? 0);
  const [note, setNote] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const raf = useRef<number | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const cue = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const accum = useRef(0); // ms recorded before the current segment
  const segStart = useRef(0);
  const live = useRef(false); // capturing right now (not paused)
  const autoStopped = useRef(false);
  const askTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clock = useRef<ReturnType<typeof setInterval> | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capability check needs the browser
    if (!take && !canRecord()) setState("unsupported");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on mount
  }, []);

  const drawIdle = useCallback(() => {
    const g = canvas.current?.getContext("2d");
    if (!g) return;
    g.clearRect(0, 0, CANVAS_W, CANVAS_H);
    const w = CANVAS_W / BARS;
    g.fillStyle = LINE;
    for (let i = 0; i < BARS; i++) {
      const h = 6 + Math.sin(i * 0.6) * 3;
      g.fillRect(i * w + w * 0.25, (CANVAS_H - h) / 2, w * 0.5, h);
    }
  }, []);

  useEffect(() => drawIdle(), [drawIdle]);

  const draw = useCallback(() => {
    const g = canvas.current?.getContext("2d");
    const an = analyser.current;
    if (!g) return;
    const data = new Uint8Array(an?.frequencyBinCount ?? 0);
    if (an && live.current) an.getByteFrequencyData(data);
    g.clearRect(0, 0, CANVAS_W, CANVAS_H);
    const w = CANVAS_W / BARS;
    for (let i = 0; i < BARS; i++) {
      const v = data.length ? data[Math.floor((i * data.length) / BARS / 1.6)] / 255 : 0;
      const h = Math.max(6, v * CANVAS_H * 0.95);
      g.fillStyle = live.current ? (i % 2 ? PARCH_2 : INK) : MUTED;
      g.fillRect(i * w + w * 0.25, (CANVAS_H - h) / 2, w * 0.5, h);
    }
  }, []);

  /** Turn the mic off (so the browser's recording indicator goes away) and stop drawing. */
  const release = useCallback(() => {
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
    if (clock.current) clearInterval(clock.current);
    clock.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    analyser.current = null;
    const ctx = ctxRef.current;
    ctxRef.current = null;
    if (ctx && ctx.state !== "closed") ctx.close().catch(() => {});
  }, []);

  const seconds = useCallback(() => (accum.current + (live.current ? performance.now() - segStart.current : 0)) / 1000, []);

  const finish = useCallback(() => {
    const rec = recRef.current;
    if (!rec) return;
    const mimeType = (rec.mimeType || pickMime() || "audio/webm").split(";")[0];
    const ext = mimeType.includes("mp4") ? "m4a" : mimeType.includes("ogg") ? "ogg" : "webm";
    const blob = new Blob(chunks.current, { type: mimeType });
    chunks.current = [];
    recRef.current = null;
    const secs = Math.round(accum.current / 100) / 10;
    onTake({ blob, url: URL.createObjectURL(blob), mimeType, ext, seconds: secs, source: "voice", name: `recording.${ext}` });
    setElapsed(secs);
    setState("recorded");
    drawIdle();
    track("story_completed", { mode: "voice", secs: Math.round(secs) });
    if (autoStopped.current) toast(d.recMax);
    autoStopped.current = false;
  }, [d.recMax, drawIdle, onTake]);

  const stopNow = useCallback(() => {
    const rec = recRef.current;
    if (!rec) return;
    if (live.current) accum.current += performance.now() - segStart.current;
    accum.current = Math.min(accum.current, MAX_RECORD_SECONDS * 1000);
    live.current = false;
    if (rec.state !== "inactive") rec.stop(); // → onstop → finish()
    release();
  }, [release]);

  const shake = (el: Element | null) => {
    if (el && motionOK()) gsap.fromTo(el, { x: -6 }, { x: 0, duration: 0.4, ease: "elastic.out(1,.3)" });
  };

  /** Tap to stop: refuse under 10 s, with a nudge. */
  const stop = () => {
    if (seconds() < MIN_RECORD_SECONDS) {
      setNote(d.recMin);
      shake(status.current);
      return;
    }
    setNote(null);
    stopNow();
  };

  const start = useCallback(async () => {
    if (!canRecord()) return setState("unsupported");
    setNote(null);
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
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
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
    // The recorder may have unmounted while the permission prompt was open
    // (e.g. the person switched to Write): never leave that mic running.
    if (!mounted.current) {
      stream.getTracks().forEach((t) => t.stop());
      ctx?.close().catch(() => {});
      return;
    }
    streamRef.current = stream;
    const mime = pickMime();
    let rec: MediaRecorder;
    try {
      // 32 kbps keeps a 3-minute take around 0.7 MB, far under the 4 MB cap.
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
        const an = ctx.createAnalyser();
        an.fftSize = 256;
        ctx.createMediaStreamSource(stream).connect(an);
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
    rec.start(1000);
    setElapsed(0);
    setState("recording");
    trackOnce("story_started", { mode: "voice" });
    // Clock on an interval: unlike requestAnimationFrame it keeps running in a
    // background tab, so the 3:00 auto-stop always fires. Holds while paused.
    clock.current = setInterval(() => {
      const s = seconds();
      setElapsed((prev) => (Math.floor(prev) === Math.floor(s) ? prev : Math.min(s, MAX_RECORD_SECONDS)));
      if (s >= MAX_RECORD_SECONDS) {
        autoStopped.current = true;
        stopNow();
      }
    }, 250);
    // Waveform only while visible.
    const paint = () => {
      draw();
      raf.current = requestAnimationFrame(paint);
    };
    raf.current = requestAnimationFrame(paint);
  }, [draw, finish, release, seconds, stopNow]);

  const pauseResume = () => {
    const rec = recRef.current;
    if (!rec) return;
    setNote(null);
    if (rec.state === "recording" && typeof rec.pause === "function") {
      rec.pause();
      accum.current += performance.now() - segStart.current;
      live.current = false;
      setState("paused");
    } else if (rec.state === "paused") {
      rec.resume();
      segStart.current = performance.now();
      live.current = true;
      setState("recording");
    }
  };

  /** Two taps: the first asks (for 4 s), the second deletes the take. */
  const redo = () => {
    if (!asking) {
      setAsking(true);
      if (askTimer.current) clearTimeout(askTimer.current);
      askTimer.current = setTimeout(() => setAsking(false), 4000);
      return;
    }
    if (askTimer.current) clearTimeout(askTimer.current);
    setAsking(false);
    onTake(null);
    setElapsed(0);
    setNote(null);
    setState("idle");
  };

  // Breathing record button while idle (GSAP owns its transform).
  useEffect(() => {
    const el = btn.current;
    if (!el || !motionOK() || state !== "idle") return;
    const tw = gsap.to(el, { scale: 1.04, yoyo: true, repeat: -1, duration: 1.4, ease: "sine.inOut" });
    return () => {
      tw.kill();
      gsap.set(el, { clearProps: "transform" });
    };
  }, [state]);

  // Rotating prompt every 20 s of recording.
  const cueIndex = Math.floor(elapsed / CUE_EVERY) % d.cues.length;
  useEffect(() => {
    if (cue.current && motionOK()) gsap.from(cue.current, { y: 8, opacity: 0, duration: 0.4 });
  }, [cueIndex]);

  // Free the mic on unmount (switching tabs mid-recording keeps nothing).
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      live.current = false;
      const rec = recRef.current;
      if (rec) {
        rec.onstop = null;
        if (rec.state !== "inactive") rec.stop();
      }
      release();
      if (askTimer.current) clearTimeout(askTimer.current);
    };
  }, [release]);

  const capturing = state === "recording" || state === "paused";
  const statusText =
    note ??
    (state === "recording" ? d.recLive : state === "paused" ? d.recPaused : state === "recorded" ? d.recDone : state === "idle" ? d.recIdle : "");

  if (state === "denied" || state === "unsupported" || state === "error") {
    return (
      <div className="rec">
        <div className="denied" role="alert">
          {state === "denied" ? (
            <>
              <b>{d.denH}</b>
              <p>{d.denP}</p>
            </>
          ) : (
            <b>{state === "unsupported" ? d.recUnsupported : d.recError}</b>
          )}
          <div className="recrow">
            {state !== "unsupported" && (
              <button type="button" className="mini" onClick={() => void start()}>
                {d.tryAgain}
              </button>
            )}
            <button type="button" className="mini" onClick={() => onSwitch("write")}>
              ✍ {d.writeInstead}
            </button>
            <button type="button" className="mini" onClick={() => onSwitch("upload")}>
              📎 {d.uploadInstead}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`rec${capturing ? " live" : ""}`}>
      <button
        ref={btn}
        type="button"
        className="recbtn"
        disabled={state === "requesting"}
        aria-label={capturing ? d.recStopL : state === "recorded" ? d.recDoneL : d.recStartL}
        onClick={() => {
          if (state === "idle") void start();
          else if (capturing) stop();
          else if (state === "recorded") toast(d.recDone);
        }}
      >
        <span aria-hidden="true">{capturing ? "■" : "🎙"}</span>
      </button>
      <div className="timer">
        <span>{formatClock(elapsed)}</span> <small>/ {formatClock(MAX_RECORD_SECONDS)}</small>
      </div>
      <canvas ref={canvas} className="wave" width={CANVAS_W} height={CANVAS_H} aria-hidden="true" />
      <div className="st" ref={status} aria-live="polite">
        {statusText}
      </div>
      {capturing && (
        <div className="cue" ref={cue}>
          💬 {d.cues[cueIndex]}
        </div>
      )}
      {state === "recorded" && take && <audio controls src={take.url} preload="metadata" />}
      <div className="recrow">
        {capturing && (
          <button type="button" className="mini" onClick={pauseResume}>
            {state === "paused" ? d.resume : d.pause}
          </button>
        )}
        {state === "recorded" && (
          <button type="button" className={`mini${asking ? " warnq" : ""}`} onClick={redo}>
            {asking ? d.redoQ : d.redo}
          </button>
        )}
      </div>
    </div>
  );
}
