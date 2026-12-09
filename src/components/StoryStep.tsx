"use client";

import { useRef } from "react";
import { useLang } from "./LangProvider";
import { Recorder } from "./Recorder";
import { Uploader } from "./Uploader";
import { GOOD_TEXT, MAX_TEXT, MIN_RECORD_SECONDS, MIN_TEXT } from "@/lib/validation";
import { trackOnce } from "@/lib/analytics";
import type { AudioTake } from "@/lib/audio";
import type { StoryMode } from "@/lib/draft";

/** Option order and default from the design: Write | Voice | Attachment, Write first. */
const MODES: { value: StoryMode; icon: string; key: "mWrite" | "mRec" | "mUp" }[] = [
  { value: "write", icon: "✍", key: "mWrite" },
  { value: "record", icon: "🎙", key: "mRec" },
  { value: "upload", icon: "📎", key: "mUp" },
];

/** Whether step 1 has enough to move on. */
export function storyReady(mode: StoryMode, text: string, audio: AudioTake | null): boolean {
  if (mode === "write") return text.trim().length >= MIN_TEXT;
  if (mode === "record") return audio?.source === "voice" && (audio.seconds ?? 0) >= MIN_RECORD_SECONDS;
  return audio?.source === "upload";
}

export function StoryStep({
  mode,
  onMode,
  text,
  onText,
  audio,
  onAudio,
  error,
  onNext,
}: {
  mode: StoryMode;
  onMode: (m: StoryMode) => void;
  text: string;
  onText: (t: string) => void;
  audio: AudioTake | null;
  onAudio: (a: AudioTake | null) => void;
  error: boolean;
  onNext: () => void;
}) {
  const { d } = useLang();
  const area = useRef<HTMLTextAreaElement>(null);
  const len = text.trim().length;

  const choose = (m: StoryMode) => {
    onMode(m);
    if (m === "write") setTimeout(() => area.current?.focus({ preventScroll: true }), 50);
  };

  return (
    <div>
      <div className="seg" role="group" aria-label={d.modesLabel}>
        {MODES.map((m) => (
          <button key={m.value} type="button" aria-pressed={m.value === mode} onClick={() => choose(m.value)}>
            <span aria-hidden="true">{m.icon}</span> <span>{d[m.key]}</span>
          </button>
        ))}
      </div>

      <div className="prompts">
        <h3>{d.pH}</h3>
        <ol>
          <li>{d.p1}</li>
          <li>{d.p2}</li>
          <li>{d.p3}</li>
          <li>{d.p4}</li>
          <li>{d.p5}</li>
        </ol>
      </div>

      {mode === "record" && (
        <Recorder take={audio?.source === "voice" ? audio : null} onTake={onAudio} onSwitch={choose} />
      )}

      {mode === "write" && (
        <div>
          <label className="sr-only" htmlFor="story">
            {d.storyLabel}
          </label>
          <textarea
            ref={area}
            id="story"
            value={text}
            maxLength={MAX_TEXT}
            placeholder={d.storyPh}
            aria-invalid={error && len < MIN_TEXT ? true : undefined}
            aria-describedby="story-meta"
            onChange={(e) => {
              const v = e.target.value.slice(0, MAX_TEXT);
              onText(v);
              trackOnce("story_started", { mode: "text" });
              if (v.trim().length >= GOOD_TEXT) trackOnce("story_completed", { mode: "text" });
            }}
          />
          <div className="meta" id="story-meta">
            <span>{len === 0 ? "" : len < GOOD_TEXT ? d.nudgeShort : d.nudgeOk}</span>
            <span>
              <span>{text.length}</span> / {MAX_TEXT}
            </span>
          </div>
        </div>
      )}

      {mode === "upload" && <Uploader take={audio?.source === "upload" ? audio : null} onTake={onAudio} />}

      <div className="warn">
        <span aria-hidden="true">🔒</span>
        <span>{d.warn}</span>
      </div>
      <div className="err" role="alert">
        {error ? d.e1 : ""}
      </div>
      <div className="nav">
        <span />
        <button type="button" className="btn pri mag" data-next onClick={onNext}>
          <span>{d.next}</span> →
        </button>
      </div>
    </div>
  );
}
