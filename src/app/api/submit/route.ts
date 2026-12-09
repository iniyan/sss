import { after, NextResponse } from "next/server";
import { createRow, updateRow, type AudioPayload, type SheetFields } from "@/lib/appsScript";
import { transcribe, translate } from "@/lib/groq";
import { maskSensitive } from "@/lib/mask";
import { clientIp, hashIp, isRateLimited, recordHit } from "@/lib/rateLimit";
import { verifyTurnstile } from "@/lib/turnstile";
import {
  AUDIO_TYPES,
  detectTextLang,
  MAX_AUDIO_BYTES,
  MAX_BODY_BYTES,
  MIN_FORM_MS,
  resolveAudioType,
  sniffAudio,
  validateSubmission,
} from "@/lib/validation";

// Runs on the Node.js runtime (the default; an explicit `runtime` export is not allowed with cacheComponents).
export const maxDuration = 60;

type Reason = "invalid" | "too_large" | "too_fast" | "rate_limited" | "turnstile" | "save_failed";

function fail(error: Reason, status: number) {
  return NextResponse.json({ ok: false, error }, { status, headers: { "Cache-Control": "no-store" } });
}

/** Which extensions belong to each sniffed container. */
const FAMILY: Record<string, string[]> = {
  ogg: ["ogg", "opus", "oga"],
  webm: ["webm"],
  mp4: ["m4a", "mp4", "aac"],
  mp3: ["mp3"],
  wav: ["wav"],
  aac: ["aac"],
};
const FAMILY_DEFAULT: Record<string, string> = { ogg: "ogg", webm: "webm", mp4: "m4a", mp3: "mp3", wav: "wav", aac: "aac" };

function shortUserAgent(ua: string): string {
  const os = /Android/.test(ua) ? "Android" : /iPhone|iPad|iPod/.test(ua) ? "iOS" : /Mac OS X/.test(ua) ? "macOS" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "Other";
  const browser = /SamsungBrowser/.test(ua)
    ? "Samsung"
    : /Edg\//.test(ua)
      ? "Edge"
      : /Firefox|FxiOS/.test(ua)
        ? "Firefox"
        : /CriOS|Chrome/.test(ua)
          ? "Chrome"
          : /Safari/.test(ua)
            ? "Safari"
            : "Other";
  const inApp = /FBAN|FBAV|Instagram|WhatsApp|Line\//.test(ua) ? " (in-app)" : "";
  return `${os} ${browser}${inApp}`;
}

export async function POST(req: Request) {
  // 1. Size guard before reading the body.
  const declared = Number(req.headers.get("content-length") || 0);
  if (declared > MAX_BODY_BYTES) return fail("too_large", 413);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("invalid", 400);
  }

  // 2. Bot checks: honeypot, time on form, rate limit, Turnstile.
  if (String(form.get("website") || "").trim()) return fail("invalid", 400);
  const elapsed = Number(form.get("elapsed_ms"));
  if (!Number.isFinite(elapsed) || elapsed < MIN_FORM_MS) return fail("too_fast", 400);

  const ip = clientIp(req.headers);
  const ipHash = hashIp(ip);
  if (isRateLimited(ipHash)) return fail("rate_limited", 429);

  if (!(await verifyTurnstile(String(form.get("turnstile") || ""), ip === "unknown" ? null : ip))) {
    return fail("turnstile", 403);
  }

  // 3. Audio checks: size, allowed type, and that the bytes really are audio.
  const file = form.get("audio");
  let audio: { bytes: Buffer; ext: string; mime: string } | null = null;
  if (file && typeof file !== "string" && file.size > 0) {
    if (file.size > MAX_AUDIO_BYTES) return fail("too_large", 413);
    const type = resolveAudioType(file.name || "", file.type || "");
    if (!type) return fail("invalid", 400);
    const bytes = Buffer.from(await file.arrayBuffer());
    const kind = sniffAudio(bytes.subarray(0, 32));
    if (!kind) return fail("invalid", 400);
    const ext = FAMILY[kind].includes(type.ext) ? type.ext : FAMILY_DEFAULT[kind];
    audio = { bytes, ext, mime: AUDIO_TYPES[ext] };
  }

  // 4. Field validation (shared zod schema).
  let raw: unknown;
  try {
    raw = JSON.parse(String(form.get("fields") || ""));
  } catch {
    return fail("invalid", 400);
  }
  const v = validateSubmission(raw, !!audio);
  if (!v.ok) {
    console.warn("[submit] invalid", v.issues.join(", "));
    return fail("invalid", 400);
  }
  const f = v.data;

  // 5. Mask card/account numbers and OTPs before anything is stored.
  const storyText = maskSensitive(f.story_text);

  const fields: SheetFields = {
    mode: f.mode,
    ui_lang: f.ui_lang,
    anonymous: f.anonymous,
    name: f.name,
    mobile: f.mobile,
    place: f.place,
    age_range: f.age_range,
    scam_type: f.scam_type,
    story_text: storyText,
    audio_seconds: audio && f.audio_seconds != null ? Math.round(f.audio_seconds) : "",
    detected_lang: audio ? "" : detectTextLang(storyText),
    consent_contact: f.consent_contact,
    consent_promo: f.consent_promo,
    source: f.source,
    user_agent: shortUserAgent(req.headers.get("user-agent") || ""),
  };

  // 6. Save to the Sheet (and Drive). If this fails the story is NOT saved: tell the user.
  const payload: AudioPayload | null = audio
    ? { base64: audio.bytes.toString("base64"), mimeType: audio.mime, filename: `story.${audio.ext}` }
    : null;
  const created = await createRow(fields, payload, ipHash);
  if (!created.ok) {
    return created.error === "rate_limited" ? fail("rate_limited", 429) : fail("save_failed", 502);
  }
  recordHit(ipHash);
  console.info(`[submit] saved ${created.id} mode=${fields.mode}${audio ? ` bytes=${audio.bytes.length}` : ""}`);

  // 7. Transcribe after the response is sent: the story is already safe, so the
  //    person sees success right away. Failures are retried by Apps Script.
  if (audio) {
    const { id } = created;
    const blob = new Blob([new Uint8Array(audio.bytes)], { type: audio.mime });
    const ext = audio.ext;
    after(async () => {
      try {
        const t = await transcribe(blob, ext);
        const en = t.lang === "en" ? t.text : await translate(blob, ext);
        const saved = await updateRow(id, { transcript: t.text, transcript_en: en, detected_lang: t.lang, status: "done" });
        console.info(`[submit] ${id} transcription ${saved ? "saved" : "update failed"} lang=${t.lang}`);
      } catch (e) {
        console.error(`[submit] ${id} transcription failed: ${(e as Error).message}`);
        await updateRow(id, { transcript: "", transcript_en: "", detected_lang: "", status: "failed" });
      }
    });
  }

  return NextResponse.json({ ok: true, id: created.id }, { headers: { "Cache-Control": "no-store" } });
}
