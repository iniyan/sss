import "server-only";

/** Server-side Cloudflare Turnstile verification. */
export async function verifyTurnstile(token: string, ip: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    // Skipped until TURNSTILE_SECRET_KEY is set, so the first deploy works before
    // Turnstile is configured. The honeypot, timing check and rate limit still apply.
    if (process.env.NODE_ENV === "production") console.warn("[turnstile] TURNSTILE_SECRET_KEY not set: check skipped");
    return true;
  }
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip) body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    const j = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!j.success) console.warn("[turnstile] failed", j["error-codes"]);
    return !!j.success;
  } catch (e) {
    console.error("[turnstile]", (e as Error).message);
    return false;
  }
}
