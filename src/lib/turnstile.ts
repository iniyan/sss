/** Server-side Cloudflare Turnstile verification. */
export async function verifyTurnstile(token: string, ip: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === "production" && !process.env.MOCK_BACKEND) {
      console.error("[turnstile] TURNSTILE_SECRET_KEY missing in production: rejecting");
      return false;
    }
    return true; // local development without keys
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
