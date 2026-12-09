"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "./LangProvider";
import { formatBytes, formatClock, type AudioTake } from "@/lib/audio";
import { MAX_AUDIO_BYTES, MAX_AUDIO_SECONDS, resolveAudioType, sniffAudio, UPLOAD_ACCEPT } from "@/lib/validation";
import { trackOnce } from "@/lib/analytics";

/** Read the duration with an <audio> element. Resolves null when the browser can't
 *  decode it (e.g. .opus on iOS Safari); the server then decides. */
function readDuration(url: string): Promise<number | null> {
  return new Promise((resolve) => {
    const a = document.createElement("audio");
    let done = false;
    const end = (v: number | null) => {
      if (done) return;
      done = true;
      a.removeAttribute("src");
      resolve(v);
    };
    a.preload = "metadata";
    a.onloadedmetadata = () => {
      if (Number.isFinite(a.duration) && a.duration > 0) return end(a.duration);
      // Some files (webm) report Infinity until you seek to the end.
      a.ontimeupdate = () => end(Number.isFinite(a.duration) && a.duration > 0 ? a.duration : null);
      a.currentTime = 1e7;
    };
    a.onerror = () => end(null);
    setTimeout(() => end(null), 4000);
    a.src = url;
  });
}

export function Uploader({ initial, onUse }: { initial: AudioTake | null; onUse: (t: AudioTake) => void }) {
  const { d } = useLang();
  const input = useRef<HTMLInputElement>(null);
  const [take, setTake] = useState<AudioTake | null>(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [playable, setPlayable] = useState(true);
  const handedOver = useRef<AudioTake | null>(initial);
  const takeRef = useRef(take);

  useEffect(() => {
    takeRef.current = take;
  }, [take]);
  useEffect(
    () => () => {
      const t = takeRef.current;
      if (t && t !== handedOver.current) URL.revokeObjectURL(t.url);
    },
    [],
  );

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    trackOnce("story_started", { mode: "upload" });
    const type = resolveAudioType(file.name, file.type);
    if (!type) return setError(d.uploader.badType);
    if (file.size > MAX_AUDIO_BYTES) return setError(d.uploader.tooBig);
    setBusy(true);
    // Same magic-byte check as the server, so a renamed non-audio file fails here, clearly.
    const head = new Uint8Array(await file.slice(0, 32).arrayBuffer());
    if (!sniffAudio(head)) {
      setBusy(false);
      return setError(d.uploader.badType);
    }
    const url = URL.createObjectURL(file);
    const seconds = await readDuration(url);
    setBusy(false);
    if (seconds !== null && seconds > MAX_AUDIO_SECONDS) {
      URL.revokeObjectURL(url);
      return setError(d.uploader.tooLong);
    }
    if (take && take !== handedOver.current) URL.revokeObjectURL(take.url);
    setPlayable(seconds !== null);
    setTake({
      blob: file,
      url,
      mimeType: type.mime,
      ext: type.ext,
      seconds: seconds === null ? null : Math.round(seconds * 10) / 10,
      source: "upload",
      name: file.name,
    });
  };

  return (
    <div className="rounded-[var(--radius)] border border-line bg-paper p-5">
      <p className="font-display text-[20px] font-semibold">{d.uploader.title}</p>
      <p id="upload-help" className="help mt-1">
        {d.uploader.help}
      </p>

      <input
        ref={input}
        id="upload-input"
        type="file"
        accept={UPLOAD_ACCEPT}
        className="sr-only"
        aria-describedby="upload-help"
        onChange={(e) => {
          void pick(e.target.files?.[0]);
          e.target.value = ""; // allow choosing the same file again
        }}
      />
      <label
        htmlFor="upload-input"
        className={`btn mt-4 w-full cursor-pointer ${take ? "btn-ghost" : "btn-ink"} ${busy ? "opacity-60" : ""}`}
      >
        <span aria-hidden="true">📎</span> {take ? d.uploader.change : d.uploader.choose}
      </label>

      {error && (
        <p role="alert" className="error-text mt-3">
          {error}
        </p>
      )}

      {take && (
        <div className="mt-4">
          <p className="label break-all">
            {take.name} · {formatBytes(take.blob.size)}
            {take.seconds !== null && <> · {formatClock(take.seconds)}</>}
          </p>
          {playable ? (
            <audio controls src={take.url} className="w-full" preload="metadata" onError={() => setPlayable(false)} />
          ) : (
            <p className="help">{d.uploader.noPreview}</p>
          )}
          <button
            type="button"
            className="btn btn-primary mt-4 w-full"
            onClick={() => {
              handedOver.current = take;
              onUse(take);
            }}
          >
            {d.uploader.useThis} <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </div>
  );
}
