/**
 * Shared validation for the client (step checks) and /api/submit (the real check).
 * Keep this file free of browser- or Node-only APIs.
 */
import { z } from "zod";
import { AGE_RANGES, SCAM_TYPES } from "./i18n";

export const MAX_TEXT = 5000;
export const MIN_TEXT = 30;
/** Soft target for "story_completed" and the "Add a bit more?" hint. */
export const GOOD_TEXT = 80;
export const MAX_AUDIO_BYTES = 4_000_000;
/** Vercel's default function body limit is 4.5 MB; leave room for the other fields. */
export const MAX_BODY_BYTES = 4_400_000;
export const MAX_RECORD_SECONDS = 180;
export const MIN_RECORD_SECONDS = 10;
export const MAX_AUDIO_SECONDS = 200;
export const GOOD_AUDIO_SECONDS = 15;
export const MIN_FORM_MS = 8000;

/** Extension → canonical MIME type sent to Drive and Groq. */
export const AUDIO_TYPES: Record<string, string> = {
  opus: "audio/ogg",
  ogg: "audio/ogg",
  oga: "audio/ogg",
  m4a: "audio/mp4",
  mp4: "audio/mp4",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  webm: "audio/webm",
  aac: "audio/aac",
};
export const UPLOAD_ACCEPT = ".opus,.ogg,.oga,.m4a,.mp3,.wav,.webm,.aac,audio/*";

const MIME_TO_EXT: Record<string, string> = {
  "audio/ogg": "ogg",
  "audio/opus": "opus",
  "application/ogg": "ogg",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/m4a": "m4a",
  "audio/aac": "aac",
  "audio/x-aac": "aac",
  "audio/aacp": "aac",
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/wave": "wav",
  "audio/vnd.wave": "wav",
  "audio/webm": "webm",
  "video/webm": "webm", // some browsers label audio-only webm files as video
};

/**
 * Work out the extension + canonical MIME from a filename and a (possibly empty
 * or wrong) browser MIME type. Returns null when neither is an allowed audio type.
 */
export function resolveAudioType(filename: string, mime: string): { ext: string; mime: string } | null {
  const ext = (filename.split(".").pop() || "").toLowerCase();
  if (ext && AUDIO_TYPES[ext]) return { ext, mime: AUDIO_TYPES[ext] };
  const base = (mime || "").split(";")[0].trim().toLowerCase();
  const fromMime = MIME_TO_EXT[base];
  if (fromMime) return { ext: fromMime, mime: AUDIO_TYPES[fromMime] };
  return null;
}

/** Recognise the container from the first bytes, so renamed non-audio files are rejected. */
export function sniffAudio(b: Uint8Array): "ogg" | "webm" | "mp4" | "mp3" | "wav" | "aac" | null {
  if (b.length < 12) return null;
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (ascii(0, 4) === "OggS") return "ogg";
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return "webm";
  if (ascii(4, 8) === "ftyp") return "mp4";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WAVE") return "wav";
  if (ascii(0, 3) === "ID3") return "mp3";
  if (b[0] === 0xff && (b[1] & 0xf6) === 0xf0) return "aac"; // ADTS
  if (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) return "mp3"; // MPEG frame sync
  return null;
}

/**
 * Normalise a phone number to E.164.
 * "" → "" (not given). Invalid → null.
 * Accepts Indian 10-digit mobiles (with or without 0 / 91 / +91) and
 * international numbers written with + or 00.
 */
export function normalizeMobile(raw: string): string | null {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  if (/[^\d\s+().-]/.test(trimmed)) return null;
  let s = trimmed.replace(/[\s().-]/g, "");
  if (s.startsWith("00")) s = "+" + s.slice(2);
  if (s.startsWith("+")) {
    const digits = s.slice(1);
    if (!/^\d{8,15}$/.test(digits)) return null;
    if (digits.startsWith("91") && !/^91[6-9]\d{9}$/.test(digits)) return null;
    return "+" + digits;
  }
  if (!/^\d+$/.test(s)) return null;
  if (/^0?[6-9]\d{9}$/.test(s)) return "+91" + s.slice(-10);
  if (/^91[6-9]\d{9}$/.test(s)) return "+" + s;
  return null;
}

/** ta / en / mixed, from Unicode ranges. Used for text-only stories. */
export function detectTextLang(text: string): "ta" | "en" | "mixed" | "" {
  const tamil = (text.match(/[஀-௿]/g) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  if (!tamil && !latin) return "";
  if (!tamil) return "en";
  if (!latin) return "ta";
  const share = latin / (tamil + latin);
  if (share < 0.15) return "ta";
  if (share > 0.85) return "en";
  return "mixed";
}

const optionalEnum = <T extends readonly [string, ...string[]]>(values: T) =>
  z.union([z.enum(values), z.literal("")]);

/** Fields as they are written to the Sheet (minus server-generated ones). */
export const fieldsSchema = z.object({
  mode: z.enum(["text", "voice", "upload"]),
  ui_lang: z.enum(["ta", "en"]),
  anonymous: z.boolean(),
  name: z.string().trim().max(80),
  mobile: z
    .string()
    .max(30)
    .transform((v, ctx) => {
      const n = normalizeMobile(v);
      if (n === null) {
        ctx.addIssue({ code: "custom", message: "mobile" });
        return z.NEVER;
      }
      return n;
    }),
  place: z.string().trim().max(80),
  age_range: optionalEnum(AGE_RANGES),
  scam_type: optionalEnum(SCAM_TYPES),
  story_text: z.string().trim().max(MAX_TEXT),
  audio_seconds: z.number().min(0).max(MAX_AUDIO_SECONDS).nullable(),
  consent_contact: z.literal(true),
  consent_promo: z.boolean(),
  source: z.string().trim().max(200),
});

export type SubmissionFields = z.infer<typeof fieldsSchema>;
export type SubmissionInput = z.input<typeof fieldsSchema>;

export type ValidationResult =
  | { ok: true; data: SubmissionFields }
  | { ok: false; reason: "invalid"; issues: string[] };

/** Full check: field shapes + "a story of ≥ 30 chars or an audio file". */
export function validateSubmission(input: unknown, hasAudio: boolean): ValidationResult {
  const parsed = fieldsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, reason: "invalid", issues: parsed.error.issues.map((i) => i.path.join(".") || i.message) };
  }
  const data = parsed.data;
  if (!hasAudio && data.story_text.length < MIN_TEXT) {
    return { ok: false, reason: "invalid", issues: ["story_text"] };
  }
  if (hasAudio && data.mode === "text") {
    return { ok: false, reason: "invalid", issues: ["mode"] };
  }
  if (!hasAudio && data.mode !== "text") {
    return { ok: false, reason: "invalid", issues: ["audio"] };
  }
  // A named story needs a mobile number; only anonymous stories may leave it out.
  if (!data.anonymous && !data.mobile) {
    return { ok: false, reason: "invalid", issues: ["mobile"] };
  }
  if (data.anonymous) data.name = "";
  return { ok: true, data };
}
