"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { finePointer, gsap, motionOK } from "@/lib/motion";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { strength?: number };

/** A button that leans toward the pointer on desktop. Plain button everywhere else. */
export const MagneticButton = forwardRef<HTMLButtonElement, Props>(function MagneticButton(
  { strength = 0.25, className = "", children, ...rest },
  ref,
) {
  const el = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => el.current as HTMLButtonElement);

  useEffect(() => {
    const node = el.current;
    if (!node || !finePointer() || !motionOK()) return;
    const xTo = gsap.quickTo(node, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(node, "y", { duration: 0.5, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = node.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerleave", leave);
    return () => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", leave);
      gsap.killTweensOf(node);
    };
  }, [strength]);

  return (
    <button ref={el} className={className} {...rest}>
      {children}
    </button>
  );
});
