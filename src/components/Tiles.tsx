"use client";

import { useEffect, useRef } from "react";
import { useLang } from "./LangProvider";
import { gsap, motionOK } from "@/lib/motion";

const PIECES = "♜♞♝♛♚♝♞♜♟♟♟";

/**
 * The poster title in chessboard tiles. The name comes pre-split into grapheme
 * clusters (T.ta.tiles: ["கா","ந்","தி"],["பா","பு"]); never split Tamil with
 * .split(""), which breaks vowel signs off their consonants.
 * Tiles alternate parch/ink with a chess glyph on every third one. They are
 * aria-hidden; the h1 carries the name as visually hidden text.
 */
export function Tiles() {
  const { lang, d } = useLang();
  const box = useRef<HTMLSpanElement>(null);
  const first = useRef(true);

  // First paint: the CSS intro flips the tiles in after the headline. On a later
  // language switch the new tiles flip in at once (no intro delay).
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    box.current?.style.setProperty("--t0", "0s");
  }, [lang]);

  // Hover: a tile hops like a chess piece being picked up (mouse only).
  useEffect(() => {
    const el = box.current;
    if (!el || !motionOK()) return;
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const tile = (e.target as Element).closest(".tile");
      if (tile && !gsap.isTweening(tile)) gsap.fromTo(tile, { y: 0 }, { y: -8, yoyo: true, repeat: 1, duration: 0.18, ease: "power2.out" });
    };
    el.addEventListener("pointerover", over);
    return () => el.removeEventListener("pointerover", over);
  }, []);

  let n = 0;
  return (
    <span className="tiles" ref={box} aria-hidden="true" key={lang}>
      {d.tiles.map((word, wi) => (
        <span className="w" key={wi}>
          {word.map((g) => {
            const i = n++;
            const glyph = (i + 1) % 3 === 0 ? PIECES[i % PIECES.length] : "";
            return (
              <span key={i} className={`tile${i % 2 === 1 ? " k" : ""}`} style={{ "--i": i } as React.CSSProperties}>
                {g}
                <i>{glyph}</i>
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}
