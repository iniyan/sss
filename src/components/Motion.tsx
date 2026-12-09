"use client";

import { useEffect } from "react";
import { finePointer, gsap, motionOK } from "@/lib/motion";

/**
 * Page-wide motion from the prototype, after hydration:
 * - scroll reveals for [data-reveal] blocks (rise + fade, once);
 * - magnetic .mag buttons, mouse only (event delegation, so buttons that mount
 *   later work too). GSAP owns transform on .mag; CSS only transitions colours.
 * Everything is skipped under prefers-reduced-motion.
 */
export function Motion() {
  useEffect(() => {
    if (!motionOK()) return;

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          gsap.fromTo(en.target, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "expo.out", clearProps: "transform" });
        }),
      { threshold: 0.15 },
    );
    const seen = new WeakSet<Element>();
    const observe = () =>
      document.querySelectorAll("[data-reveal]").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        // Only hide what is still below the fold; anything already on screen stays put.
        if (el.getBoundingClientRect().top > window.innerHeight) {
          gsap.set(el, { opacity: 0 });
          io.observe(el);
        }
      });
    observe();
    const mo = new MutationObserver(observe);
    mo.observe(document.getElementById("main") ?? document.body, { childList: true, subtree: true });

    let off = () => {};
    if (finePointer()) {
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const el = (e.target as Element).closest?.(".mag") as HTMLElement | null;
        if (!el || (el as HTMLButtonElement).disabled) return;
        const r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.25, duration: 0.4 });
      };
      const out = (e: PointerEvent) => {
        const el = (e.target as Element).closest?.(".mag");
        if (!el || (e.relatedTarget instanceof Node && el.contains(e.relatedTarget))) return;
        gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1,.4)" });
      };
      document.addEventListener("pointermove", move);
      document.addEventListener("pointerout", out);
      off = () => {
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerout", out);
      };
    }
    return () => {
      io.disconnect();
      mo.disconnect();
      off();
    };
  }, []);
  return null;
}
