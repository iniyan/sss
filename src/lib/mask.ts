/**
 * Masks sensitive numbers in a written story before it is saved (PRD §7.6).
 *
 * - Card / account-number-like runs of 12–19 digits, either contiguous
 *   ("123456789012") or in card groups of 4 ("1234 5678 9012 3456"), keep
 *   only their last 4 digits: "XXXXXXXX9012".
 * - OTP-like 4–6 digit codes that follow the word OTP (English or Tamil) are
 *   replaced with "[OTP removed]".
 *
 * Indian mobile numbers ("98765 43210", "+91 98765 43210", "+919876543210",
 * "919876543210") are left alone:
 * stories often name the scammer's number, and that is useful to the team.
 */

const CONTIGUOUS = /(?<!\d)\d{12,19}(?!\d)/g;
const CARD_GROUPS = /(?<!\d)\d{4}(?:[ -]\d{4}){2,3}(?:[ -]\d{1,3})?(?!\d)/g;
const OTP = /(\b(?:otp|one[\s-]?time[\s-]?password|pin)\b|ஓடிபி|ஓ\.டி\.பி)([^\d\n]{0,24}?)(?<!\d)(\d{4,6})(?!\d)/giu;

/** 91 + a 10-digit Indian mobile: 12 digits, but a phone number, not an account. */
const INDIAN_MOBILE = /^91[6-9]\d{9}$/;

function keepLast4(run: string): string {
  const digits = run.replace(/\D/g, "");
  if (INDIAN_MOBILE.test(digits) && /^\d+$/.test(run)) return run;
  return "X".repeat(digits.length - 4) + digits.slice(-4);
}

export function maskSensitive(text: string): string {
  if (!text) return text;
  return text
    .replace(OTP, (_m, word: string, gap: string) => `${word}${gap}[OTP removed]`)
    .replace(CARD_GROUPS, keepLast4)
    .replace(CONTIGUOUS, keepLast4);
}
