import "server-only";

/**
 * Server-only client for the Google Apps Script web app (apps-script/Code.gs).
 * Contract: POST JSON {secret, action, ...}; Apps Script 302s to
 * script.googleusercontent.com and fetch follows it to the JSON reply. An HTML
 * reply means the deployment's access isn't "Anyone": treated as a failure.
 * Never log the secret, mobile numbers, names or story/transcript text.
 * Every call carries the shared secret. Set MOCK_BACKEND=1 to log to the
 * console and return fake ids instead (MOCK_BACKEND=down simulates an outage).
 */
import { generateId } from "./id";

export interface SheetFields {
  mode: "text" | "voice" | "upload";
  ui_lang: "ta" | "en";
  anonymous: boolean;
  name: string;
  mobile: string;
  place: string;
  age_range: string;
  scam_type: string;
  story_text: string;
  audio_seconds: number | "";
  detected_lang: string;
  consent_contact: boolean;
  consent_promo: boolean;
  source: string;
  user_agent: string;
}

export interface AudioPayload {
  base64: string;
  mimeType: string;
  filename: string;
}

export type CreateResult =
  | { ok: true; id: string; row: number; audioUrl: string }
  | { ok: false; error: "rate_limited" | "save_failed" };

export interface TranscriptUpdate {
  transcript: string;
  transcript_en: string;
  detected_lang: string;
  status: "done" | "failed";
}

const mock = () => process.env.MOCK_BACKEND;

// In-memory store for the mock backend (per server process).
const g = globalThis as unknown as { __sssMock?: { id: string; fields: SheetFields }[] };
const mockRows = () => (g.__sssMock ??= []);

async function call<T>(body: Record<string, unknown>, timeoutMs: number): Promise<T | null> {
  const url = process.env.APPS_SCRIPT_URL;
  const secret = process.env.APPS_SCRIPT_SECRET;
  if (!url || !secret) {
    console.error("[appsScript] APPS_SCRIPT_URL / APPS_SCRIPT_SECRET not set");
    return null;
  }
  try {
    // Apps Script answers POSTs with a 302 to googleusercontent.com; fetch follows it (as GET).
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, ...body }),
      redirect: "follow",
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
    const text = await res.text();
    if (!res.ok) {
      console.error(`[appsScript] ${String(body.action)} HTTP ${res.status}`);
      return null;
    }
    try {
      return JSON.parse(text) as T;
    } catch {
      console.error(`[appsScript] ${String(body.action)} returned non-JSON (check the deployment's access is "Anyone")`);
      return null;
    }
  } catch (e) {
    console.error(`[appsScript] ${String(body.action)} request failed: ${(e as Error).name}`);
    return null;
  }
}

export async function createRow(fields: SheetFields, audio: AudioPayload | null, ipHash = ""): Promise<CreateResult> {
  if (mock() === "down") return { ok: false, error: "save_failed" };
  if (mock()) {
    const id = generateId();
    mockRows().push({ id, fields });
    console.log(`[mock appsScript] create ${id} mode=${fields.mode}${audio ? ` audio=${audio.mimeType} bytes~${Math.round(audio.base64.length * 0.75)}` : ""}`);
    return { ok: true, id, row: mockRows().length + 1, audioUrl: audio ? `https://drive.google.com/mock/${id}` : "" };
  }
  const r = await call<{ ok: boolean; id?: string; row?: number; audioUrl?: string; error?: string }>(
    // ip_hash (salted, never the raw IP) lets Code.gs apply the 5/hour limit across
    // all serverless instances; scripts that don't use it ignore the key.
    // Timeouts sit above Apps Script's worst case (25 s lock wait + Drive upload),
    // and under maxDuration, so a slow save isn't reported as failed and retried
    // into a duplicate row.
    { action: "create", fields, audio, ip_hash: ipHash },
    audio ? 55_000 : 40_000,
  );
  if (r?.ok && typeof r.id === "string" && /^SSS-[A-Z0-9]{4,}$/.test(r.id)) return { ok: true, id: r.id, row: r.row ?? 0, audioUrl: r.audioUrl ?? "" };
  return { ok: false, error: r?.error === "rate_limited" ? "rate_limited" : "save_failed" };
}

export async function updateRow(id: string, update: TranscriptUpdate): Promise<boolean> {
  if (mock() === "down") return false;
  if (mock()) {
    console.log(`[mock appsScript] update ${id} status=${update.status} lang=${update.detected_lang}`);
    return true;
  }
  const r = await call<{ ok: boolean }>({ action: "update", id, ...update }, 20_000);
  return !!r?.ok;
}

export async function countRows(): Promise<number | null> {
  if (mock() === "down") return null;
  if (mock()) return 1284 + mockRows().length;
  const r = await call<{ ok: boolean; count?: number }>({ action: "count" }, 10_000);
  return r?.ok && typeof r.count === "number" ? r.count : null;
}
