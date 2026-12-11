import { describe, expect, it } from "vitest";
import {
  detectTextLang,
  normalizeMobile,
  resolveAudioType,
  sniffAudio,
  validateSubmission,
} from "../validation";

const base = {
  mode: "text",
  ui_lang: "ta",
  anonymous: true,
  name: "",
  mobile: "",
  place: "",
  age_range: "",
  scam_type: "",
  story_text: "x".repeat(40),
  audio_seconds: null,
  consent_contact: true,
  consent_promo: false,
  source: "direct",
};

describe("normalizeMobile", () => {
  it.each([
    ["9876543210", "+919876543210"],
    ["98765 43210", "+919876543210"],
    ["09876543210", "+919876543210"],
    ["919876543210", "+919876543210"],
    ["+91 98765-43210", "+919876543210"],
    ["+65 9123 4567", "+6591234567"],
    ["0044 7911 123456", "+447911123456"],
    ["", ""],
    ["   ", ""],
  ])("%s → %s", (input, out) => expect(normalizeMobile(input)).toBe(out));

  it.each(["12345", "5876543210", "+91 12345 67890", "abc9876543210", "+1234567", "98765432101"])(
    "rejects %s",
    (input) => expect(normalizeMobile(input)).toBeNull(),
  );
});

describe("validateSubmission", () => {
  it("accepts a text story of 30+ chars", () => {
    const r = validateSubmission(base, false);
    expect(r.ok).toBe(true);
  });

  it("rejects a short text story with no audio", () => {
    const r = validateSubmission({ ...base, story_text: "too short" }, false);
    expect(r).toMatchObject({ ok: false, issues: ["story_text"] });
  });

  it("accepts audio with no text", () => {
    const r = validateSubmission({ ...base, mode: "voice", story_text: "", audio_seconds: 42 }, true);
    expect(r.ok).toBe(true);
  });

  it("requires audio for voice/upload mode", () => {
    expect(validateSubmission({ ...base, mode: "upload" }, false).ok).toBe(false);
  });

  it("requires consent_contact", () => {
    expect(validateSubmission({ ...base, consent_contact: false }, false).ok).toBe(false);
  });

  it("rejects text over 5000 chars", () => {
    expect(validateSubmission({ ...base, story_text: "a".repeat(5001) }, false).ok).toBe(false);
  });

  it("normalises the mobile and rejects bad ones", () => {
    const ok = validateSubmission({ ...base, mobile: "98765 43210" }, false);
    expect(ok.ok && ok.data.mobile).toBe("+919876543210");
    expect(validateSubmission({ ...base, mobile: "12" }, false).ok).toBe(false);
  });

  it("blanks the name when anonymous", () => {
    const r = validateSubmission({ ...base, name: "Ravi" }, false);
    expect(r.ok && r.data.name).toBe("");
    const named = validateSubmission({ ...base, anonymous: false, name: "Ravi", mobile: "98765 43210" }, false);
    expect(named.ok && named.data.name).toBe("Ravi");
  });

  it("requires a mobile number unless anonymous", () => {
    expect(validateSubmission({ ...base, anonymous: false, mobile: "" }, false)).toEqual({ ok: false, reason: "invalid", issues: ["mobile"] });
    expect(validateSubmission({ ...base, anonymous: false, mobile: "   " }, false).ok).toBe(false);
    expect(validateSubmission({ ...base, anonymous: false, mobile: "+91 98765 43210" }, false).ok).toBe(true);
    expect(validateSubmission({ ...base, anonymous: true, mobile: "" }, false).ok).toBe(true);
  });

  it("rejects unknown chips and audio over 200 s", () => {
    expect(validateSubmission({ ...base, scam_type: "crypto" }, false).ok).toBe(false);
    expect(validateSubmission({ ...base, mode: "voice", audio_seconds: 201 }, true).ok).toBe(false);
  });
});

describe("resolveAudioType", () => {
  it("uses the extension first", () => {
    expect(resolveAudioType("PTT-20251201-WA0001.opus", "")).toEqual({ ext: "opus", mime: "audio/ogg" });
    expect(resolveAudioType("note.M4A", "audio/x-m4a")).toEqual({ ext: "m4a", mime: "audio/mp4" });
  });
  it("falls back to the MIME type", () => {
    expect(resolveAudioType("blob", "audio/webm;codecs=opus")).toEqual({ ext: "webm", mime: "audio/webm" });
  });
  it("rejects other types", () => {
    expect(resolveAudioType("x.pdf", "application/pdf")).toBeNull();
    expect(resolveAudioType("x", "")).toBeNull();
  });
});

describe("sniffAudio", () => {
  const bytes = (s: number[] | string, pad = 16) => {
    const arr = typeof s === "string" ? [...s].map((c) => c.charCodeAt(0)) : s;
    return new Uint8Array([...arr, ...new Array(pad).fill(0)]);
  };
  it("recognises containers", () => {
    expect(sniffAudio(bytes("OggS"))).toBe("ogg");
    expect(sniffAudio(bytes([0x1a, 0x45, 0xdf, 0xa3]))).toBe("webm");
    expect(sniffAudio(bytes("\0\0\0\x20ftypM4A "))).toBe("mp4");
    expect(sniffAudio(bytes("RIFF\0\0\0\0WAVE"))).toBe("wav");
    expect(sniffAudio(bytes("ID3"))).toBe("mp3");
    expect(sniffAudio(bytes("%PDF-1.7"))).toBeNull();
  });
});

describe("detectTextLang", () => {
  it("detects ta / en / mixed", () => {
    expect(detectTextLang("ஒரு நாள் எனக்கு ஒரு போன் வந்தது")).toBe("ta");
    expect(detectTextLang("One day I got a call")).toBe("en");
    expect(detectTextLang("ஒரு நாள் bank-ல இருந்து call வந்தது, OTP கேட்டாங்க")).toBe("mixed");
  });
});
