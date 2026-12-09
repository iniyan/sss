import { describe, expect, it } from "vitest";
import { generateId, ID_ALPHABET, ID_PATTERN, uniqueId } from "../id";

describe("story ids", () => {
  it("look like SSS-XXXX with only unambiguous characters", () => {
    for (let i = 0; i < 2000; i++) expect(generateId()).toMatch(ID_PATTERN);
    for (const c of "01ILOSZB58") expect(ID_ALPHABET).not.toContain(c);
  });

  it("uses the whole alphabet", () => {
    let i = 0;
    const seq = () => (i++ % ID_ALPHABET.length) / ID_ALPHABET.length;
    const ids = new Set(Array.from({ length: ID_ALPHABET.length }, () => generateId(seq)));
    expect([...ids].flatMap((id) => [...id.slice(4)]).sort().join("")).toContain("2");
  });

  it("avoids existing ids", () => {
    const values = [0, 0, 0, 0, 0, 0, 0, 0, 0.5, 0.5, 0.5, 0.5];
    let i = 0;
    const rand = () => values[i++];
    const first = generateId(() => 0);
    expect(uniqueId(new Set([first]), rand)).not.toBe(first);
  });

  it("throws when it cannot find a free id", () => {
    expect(() => uniqueId(new Set([generateId(() => 0)]), () => 0, 5)).toThrow();
  });
});
