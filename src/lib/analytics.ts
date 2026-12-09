/**
 * Funnel events (PRD §3). Sent to Vercel Analytics custom events.
 * Note: Vercel custom events need a Pro or Enterprise plan; on Hobby only page
 * views are recorded and these calls are no-ops.
 */
import { track as vercelTrack } from "@vercel/analytics";

export type FunnelEvent =
  | "page_view"
  | "cta_click"
  | "story_started"
  | "story_completed"
  | "step_view"
  | "details_viewed"
  | "submit_clicked"
  | "submit_success"
  | "submit_error"
  | "share_clicked"
  | "mic_denied";

type Props = Record<string, string | number | boolean | null>;

export function track(event: FunnelEvent, props?: Props): void {
  try {
    if (process.env.NODE_ENV !== "production") console.debug("[track]", event, props ?? {});
    vercelTrack(event, props);
  } catch {
    // Analytics must never break the form.
  }
}

/** Fire an event only once per page load (e.g. story_started). */
const fired = new Set<string>();
export function trackOnce(event: FunnelEvent, props?: Props): void {
  const key = event + JSON.stringify(props ?? {});
  if (fired.has(key)) return;
  fired.add(key);
  track(event, props);
}

const UTM_KEY = "sss-source";

/**
 * Capture utm_source/medium/campaign (or the referrer host) once per session.
 * Returns e.g. "instagram / social / sv2_dialogue1" or "ref:google.com".
 */
export function captureSource(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = ["utm_source", "utm_medium", "utm_campaign"]
      .map((k) => (params.get(k) || "").trim().slice(0, 60))
      .filter(Boolean);
    if (utm.length) {
      const v = utm.join(" / ");
      sessionStorage.setItem(UTM_KEY, v);
      return v;
    }
    const stored = sessionStorage.getItem(UTM_KEY);
    if (stored) return stored;
    if (document.referrer) {
      const host = new URL(document.referrer).hostname;
      if (host && host !== window.location.hostname) {
        const v = `ref:${host}`;
        sessionStorage.setItem(UTM_KEY, v);
        return v;
      }
    }
  } catch {
    /* ignore */
  }
  return "direct";
}
