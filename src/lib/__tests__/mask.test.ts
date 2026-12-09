import { describe, expect, it } from "vitest";
import { maskSensitive } from "../mask";

describe("maskSensitive", () => {
  it("masks contiguous 12–19 digit runs, keeping the last 4", () => {
    expect(maskSensitive("acc 123456789012 done")).toBe("acc XXXXXXXX9012 done");
    expect(maskSensitive("card 4111111111111111")).toBe("card XXXXXXXXXXXX1111");
    expect(maskSensitive("x 1234567890123456789 y")).toBe("x XXXXXXXXXXXXXXX6789 y");
  });

  it("masks card numbers written in groups of 4", () => {
    expect(maskSensitive("4111 1111 1111 1111")).toBe("XXXXXXXXXXXX1111");
    expect(maskSensitive("4111-1111-1111-1111 was used")).toBe("XXXXXXXXXXXX1111 was used");
  });

  it("leaves short numbers, phone numbers and amounts alone", () => {
    const s = "He called from 98765 43210 and +91 98765 43210, took ₹25,000 on 12/03/2025. Ref 12345678901";
    expect(maskSensitive(s)).toBe(s);
  });

  it("keeps Indian mobiles written without spaces, but still masks 12-digit accounts", () => {
    const s = "the scammer called from +919876543210, then from 919123456789";
    expect(maskSensitive(s)).toBe(s);
    expect(maskSensitive("acc 912345678901")).toBe("acc XXXXXXXX8901");
  });

  it("does not touch runs longer than 19 digits' worth of masking boundary", () => {
    expect(maskSensitive("12345678901234567890")).toBe("12345678901234567890");
  });

  it("strips OTP-like codes after the word OTP (English and Tamil)", () => {
    expect(maskSensitive("I told him the OTP 482913 quickly")).toBe("I told him the OTP [OTP removed] quickly");
    expect(maskSensitive("otp was 4829")).toBe("otp was [OTP removed]");
    expect(maskSensitive("அவங்க கேட்ட ஓடிபி 123456 சொன்னேன்")).toBe("அவங்க கேட்ட ஓடிபி [OTP removed] சொன்னேன்");
  });

  it("does not strip numbers far away from OTP", () => {
    const s = "OTP came. Later, much much later that evening, I paid 5000";
    expect(maskSensitive(s)).toBe(s);
  });

  it("keeps Tamil text intact", () => {
    const s = "ஒரு நாள் எனக்கு ஒரு போன் வந்தது";
    expect(maskSensitive(s)).toBe(s);
  });
});
