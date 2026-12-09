"use client";

import { useState } from "react";
import { useLang } from "./LangProvider";
import { Recorder } from "./Recorder";
import { Uploader } from "./Uploader";
import { fmt } from "@/lib/i18n";
import { GOOD_AUDIO_SECONDS, GOOD_TEXT, MAX_TEXT, MIN_TEXT } from "@/lib/validation";
import { trackOnce } from "@/lib/analytics";
import type { AudioTake } from "@/lib/audio";
import type { StoryMode } from "@/lib/draft";

const MODES: { value: StoryMode; icon: string }[] = [
  { value: "record", icon: "🎙" },
  { value: "write", icon: "✍" },
  { value: "upload", icon: "📎" },
];

export function StoryStep({
  mode,
  onMode,
  text,
  onText,
  audio,
  onAudio,
  onNext,
  restored,
}: {
  mode: StoryMode;
  onMode: (m: StoryMode) => void;
  text: string;
  onText: (t: string) => void;
  audio: AudioTake | null;
  onAudio: (a: AudioTake | null) => void;
  onNext: () => void;
  restored: boolean;
}) {
  const { d } = useLang();
  const [error, setError] = useState<string | null>(null);
  const len = text.trim().length;

  const useAudio = (a: AudioTake) => {
    onAudio(a);
    if ((a.seconds ?? GOOD_AUDIO_SECONDS) >= GOOD_AUDIO_SECONDS) trackOnce("story_completed", { mode: a.source });
    setError(null);
    onNext();
  };

  const next = () => {
    if (mode === "write") {
      if (len < MIN_TEXT) return setError(d.story.needMore);
    } else if (!audio || (mode === "record") !== (audio.source === "voice")) {
      return setError(d.story.needAudio);
    }
    setError(null);
    onNext();
  };

  const hint = len === 0 ? null : len < GOOD_TEXT ? d.story.addMore : len < 400 ? d.story.good : d.story.great;
  // The uploader and recorder hold one take between them: show it in the matching tab only.
  const recorderTake = audio?.source === "voice" ? audio : null;
  const uploadTake = audio?.source === "upload" ? audio : null;

  return (
    <div>
      <h2 className="text-[length:var(--fs-h2)]" tabIndex={-1} data-step-heading>
        {d.story.title}
      </h2>
      {restored && <p className="help mt-1">{d.story.draftRestored}</p>}

      {/* Segmented Write | Record | Upload switch */}
      <div role="tablist" aria-label={d.story.modesLabel} className="mt-5 grid grid-cols-3 gap-1 rounded-full bg-board p-1">
        {MODES.map((m) => {
          const active = m.value === mode;
          return (
            <button
              key={m.value}
              type="button"
              role="tab"
              id={`tab-${m.value}`}
              aria-selected={active}
              aria-controls={`panel-${m.value}`}
              onClick={() => {
                onMode(m.value);
                setError(null);
              }}
              className={`min-h-[48px] rounded-full px-2 text-[15px] font-bold transition-colors ${
                active ? "bg-ink text-ivory shadow" : "text-ink hover:bg-ink/5"
              }`}
            >
              <span aria-hidden="true" className="hidden min-[400px]:inline">{m.icon} </span>
              <span className="whitespace-nowrap">{d.story.modes[m.value]}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5" role="tabpanel" id={`panel-${mode}`} aria-labelledby={`tab-${mode}`}>
        {mode === "write" && (
          <div>
            <div className="rounded-[var(--radius)] bg-board/60 px-4 py-3">
              <p className="text-[14px] font-bold uppercase tracking-[0.06em] text-muted">{d.story.promptsTitle}</p>
              <ol className="mt-1 grid gap-x-4 text-[15px] sm:grid-cols-2">
                {d.story.prompts.map((p, i) => (
                  <li key={p}>
                    <span className="font-bold text-rupee">{i + 1}.</span> {p}
                  </li>
                ))}
              </ol>
            </div>
            <label htmlFor="story-text" className="label mt-4">
              {d.story.textLabel}
            </label>
            <textarea
              id="story-text"
              className="field min-h-[220px] resize-y"
              value={text}
              maxLength={MAX_TEXT}
              placeholder={d.story.placeholder}
              aria-describedby="story-safety story-count"
              aria-invalid={error ? true : undefined}
              onChange={(e) => {
                const v = e.target.value;
                onText(v);
                trackOnce("story_started", { mode: "text" });
                if (v.trim().length >= GOOD_TEXT) trackOnce("story_completed", { mode: "text" });
                if (error && v.trim().length >= MIN_TEXT) setError(null);
              }}
            />
            <div className="mt-1.5 flex items-start justify-between gap-3">
              <p id="story-safety" className="help">
                <span aria-hidden="true">🔒 </span>
                {d.story.safety}
              </p>
              <p id="story-count" className="help shrink-0 tabular-nums">
                {fmt(d.story.count, { n: text.length })}
              </p>
            </div>
            {hint && (
              <p className={`mt-1 text-[15px] font-semibold ${len < GOOD_TEXT ? "text-muted" : "text-rupee"}`}>{hint}</p>
            )}
          </div>
        )}

        {mode === "record" && (
          <Recorder
            initial={recorderTake}
            onUse={useAudio}
            onDiscard={() => recorderTake && onAudio(null)}
            onSwitch={(m) => onMode(m)}
          />
        )}

        {mode === "upload" && <Uploader initial={uploadTake} onUse={useAudio} />}
      </div>

      {error && (
        <p role="alert" className="error-text mt-4">
          {error}
        </p>
      )}

      {/* Record and Upload move on with their own "Use this" button. */}
      {mode === "write" && (
        <div className="mt-6 flex justify-end">
          <button type="button" onClick={next} className="btn btn-primary w-full sm:w-auto sm:min-w-[200px]">
            {d.steps.next} <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </div>
  );
}
