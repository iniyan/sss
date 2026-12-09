/**
 * GSAP is progressive enhancement only: every component renders its final state
 * without it, and every animation is skipped under prefers-reduced-motion.
 * Rule: never put a CSS `transition` on a property GSAP animates on the same element.
 */
import { gsap } from "gsap";

export { gsap };

export function motionOK(): boolean {
  if (typeof window === "undefined") return false;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Desktop pointer devices only (for magnetic buttons). */
export function finePointer(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/** Chip "snap" on select. */
export function snap(el: Element | null) {
  if (!el || !motionOK()) return;
  gsap.fromTo(el, { scale: 0.9 }, { scale: 1, duration: 0.45, ease: "back.out(4)", clearProps: "scale" });
}
