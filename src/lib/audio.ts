/** An audio story held in memory only (never in localStorage). */
export interface AudioTake {
  blob: Blob;
  /** Object URL for playback; revoke when replaced. */
  url: string;
  mimeType: string;
  ext: string;
  /** null when the browser couldn't read the duration (server decides). */
  seconds: number | null;
  source: "voice" | "upload";
  name: string;
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function formatBytes(n: number): string {
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
