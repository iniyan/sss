"use client";

import { useState } from "react";
import { useLang } from "./LangProvider";
import { formatBytes, formatClock, type AudioTake } from "@/lib/audio";
import { MAX_AUDIO_BYTES, MAX_AUDIO_SECONDS, resolveAudioType, sniffAudio, UPLOAD_ACCEPT } from "@/lib/validation";
import { trackOnce } from "@/lib/analytics";
import { toast } from "@/lib/toast";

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

/** "Attachment" mode: pick a WhatsApp voice note or other audio file. */
export function Uploader({ take, onTake }: { take: AudioTake | null; onTake: (t: AudioTake | null) => void }) {
  const { d } = useLang();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [playable, setPlayable] = useState(true);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    trackOnce("story_started", { mode: "upload" });
    if (file.size > MAX_AUDIO_BYTES) {
      toast(d.upBig);
      return setError(d.upBig);
    }
    const type = resolveAudioType(file.name, file.type);
    if (!type) return setError(d.upBad);
    setBusy(true);
    // Same magic-byte check as the server, so a renamed non-audio file fails here, clearly.
    const head = new Uint8Array(await file.slice(0, 32).arrayBuffer());
    if (!sniffAudio(head)) {
      setBusy(false);
      return setError(d.upBad);
    }
    const url = URL.createObjectURL(file);
    const seconds = await readDuration(url);
    setBusy(false);
    if (seconds !== null && seconds > MAX_AUDIO_SECONDS) {
      URL.revokeObjectURL(url);
      return setError(d.upLong);
    }
    setPlayable(seconds !== null);
    onTake({
      blob: file,
      url,
      mimeType: type.mime,
      ext: type.ext,
      seconds: seconds === null ? null : Math.round(seconds * 10) / 10,
      source: "upload",
      name: file.name,
    });
    trackOnce("story_completed", { mode: "upload" });
  };

  return (
    <div aria-busy={busy}>
      <input
        id="fileIn"
        type="file"
        accept={UPLOAD_ACCEPT}
        className="sr-only"
        onChange={(e) => {
          void pick(e.target.files?.[0]);
          e.target.value = ""; // allow choosing the same file again
        }}
      />
      <label htmlFor="fileIn" className={`drop${take ? " on" : ""}`}>
        <b>{d.upB}</b>
        <span>{d.upS}</span>
      </label>
      {error && (
        <p className="err" role="alert">
          {error}
        </p>
      )}
      {take && (
        <div className="file">
          🎧 {take.name} · {formatBytes(take.blob.size)}
          {take.seconds !== null && <> · {formatClock(take.seconds)}</>}
          {playable ? (
            <audio controls src={take.url} preload="metadata" onError={() => setPlayable(false)} />
          ) : (
            <p className="hint">{d.upNoPlay}</p>
          )}
        </div>
      )}
    </div>
  );
}
