/**
 * Funnel events (PRD §3). Each one goes to:
 * - Google Analytics 4 as `sss_<event>` via gtag('event', …) (gtag.js is loaded in
 *   the root layout, production only);
 * - Vercel Analytics custom events (recorded on Pro/Enterprise plans only).
 * Never put personal data (names, numbers, story text) in event properties.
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

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function sendToGa(event: FunnelEvent, props?: Props): void {
  // GA4 already records page views itself; sending ours too would double-count them.
  if (event === "page_view" || typeof window === "undefined" || !window.gtag) return;
  const params: Props = {};
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v !== null && v !== undefined) params[k === "n" ? "step" : k] = v; // "step" reads better than "n" in GA
  }
  window.gtag("event", `sss_${event}`, params);
}

export function track(event: FunnelEvent, props?: Props): void {
  try {
    if (process.env.NODE_ENV !== "production") console.debug("[track]", event, props ?? {});
    sendToGa(event, props);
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
