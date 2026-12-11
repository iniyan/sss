/**
 * Funnel events (PRD §3). Each one goes to:
 * - Google Tag Manager's dataLayer, where one GTM trigger + GA4 event tag forward
 *   it to Google Analytics (setup in README → Analytics);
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

/**
 * Parameters GA receives. Every push sets all of them (unused ones to undefined)
 * because GTM's data layer remembers keys from earlier pushes: without the reset,
 * a share_clicked could carry the `mode` of an earlier submit_success.
 */
const GA_PARAMS = ["mode", "secs", "step", "reason", "channel", "lang"] as const;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

function pushToDataLayer(event: FunnelEvent, props?: Props): void {
  // GA4 already records page views itself; sending ours too would double-count them.
  if (event === "page_view" || typeof window === "undefined") return;
  const p: Props = { ...props };
  if ("n" in p) {
    p.step = p.n; // clearer than "n" in GA reports
    delete p.n;
  }
  const entry: Record<string, unknown> = { event: `sss_${event}` };
  for (const k of GA_PARAMS) entry[k] = p[k] ?? undefined;
  (window.dataLayer ||= []).push(entry);
}

export function track(event: FunnelEvent, props?: Props): void {
  try {
    if (process.env.NODE_ENV !== "production") console.debug("[track]", event, props ?? {});
    pushToDataLayer(event, props);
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
