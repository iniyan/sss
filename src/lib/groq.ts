import "server-only";

/**
 * Groq Speech-to-Text (OpenAI-compatible) via plain fetch.
 * whisper-large-v3 for both transcription (original language) and translation (→ English).
 * MOCK_GROQ=down simulates an outage; MOCK_GROQ=1 returns a fake transcript.
 */
const BASE = "https://api.groq.com/openai/v1/audio";
const MODEL = "whisper-large-v3";
const TIMEOUT_MS = 25_000;

/** Groq accepts flac mp3 mp4 mpeg mpga m4a ogg opus wav webm. */
function groqFilename(ext: string): string {
  const map: Record<string, string> = { oga: "ogg" }; // raw .aac is not on Groq's list: it may fail and stay "failed" (audio is still saved)
  return `audio.${map[ext] ?? ext}`;
}

async function post(path: string, file: Blob, ext: string, fields: Record<string, string>) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY not set");
  const fd = new FormData();
  fd.append("file", file, groqFilename(ext));
  fd.append("model", MODEL);
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  const res = await fetch(`${BASE}/${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: fd,
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Groq ${path} HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

/** Whisper reports language names ("tamil", "english"); map to our codes. */
export function langCode(language: string | undefined, text: string): "ta" | "en" | "mixed" | "" {
  const l = (language || "").toLowerCase();
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  const tamil = (text.match(/[஀-௿]/g) || []).length;
  if (l === "english" || l === "en") return tamil > latin * 0.15 ? "mixed" : "en";
  if (l === "tamil" || l === "ta") return latin > (tamil + latin) * 0.2 ? "mixed" : "ta";
  return l ? "mixed" : "";
}

export async function transcribe(file: Blob, ext: string): Promise<{ text: string; lang: "ta" | "en" | "mixed" | "" }> {
  if (process.env.MOCK_GROQ === "down") throw new Error("mock Groq down");
  if (process.env.MOCK_GROQ) return { text: "(mock transcript) ஒரு நாள் எனக்கு ஒரு போன் வந்தது…", lang: "ta" };
  const j = (await post("transcriptions", file, ext, { response_format: "verbose_json", temperature: "0" })) as {
    text?: string;
    language?: string;
  };
  const text = (j.text || "").trim();
  return { text, lang: langCode(j.language, text) };
}

export async function translate(file: Blob, ext: string): Promise<string> {
  if (process.env.MOCK_GROQ === "down") throw new Error("mock Groq down");
  if (process.env.MOCK_GROQ) return "(mock translation) One day I got a call…";
  const j = (await post("translations", file, ext, { response_format: "json", temperature: "0" })) as { text?: string };
  return (j.text || "").trim();
}
