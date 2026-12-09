"use client";

import { useEffect, useRef } from "react";
import { useLang } from "./LangProvider";
import { track } from "@/lib/analytics";
import { gsap, motionOK } from "@/lib/motion";
import { toast } from "@/lib/toast";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://shareyourscamstory.com").replace(/\/$/, "");
const shareUrl = (channel: string) => `${SITE}/?utm_source=${channel}&utm_medium=share&utm_campaign=sss`;

export function ThankYou({ id }: { id: string }) {
  const { d } = useLang();
  const king = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // Focus the heading; then the chess-piece burst from the king.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    const k = king.current;
    if (!k || !motionOK()) return;
    const spans: HTMLSpanElement[] = [];
    const t = setTimeout(() => {
      const r = k.getBoundingClientRect();
      "♟♞♝♜♛♙♘♗".split("").forEach((g, i) => {
        const s = document.createElement("span");
        s.className = "burst";
        s.setAttribute("aria-hidden", "true");
        s.textContent = g;
        s.style.left = `${r.left + r.width / 2}px`;
        s.style.top = `${r.top + r.height / 2}px`;
        s.style.color = i % 2 ? "#b99d62" : "#0d0d0d";
        document.body.append(s);
        spans.push(s);
        const a = (i / 8) * Math.PI * 2;
        gsap.to(s, {
          x: Math.cos(a) * 120,
          y: Math.sin(a) * 90 - 30,
          rotate: gsap.utils.random(-90, 90),
          opacity: 0,
          duration: 1.3,
          ease: "power3.out",
          onComplete: () => s.remove(),
        });
      });
      gsap.from(k, { scale: 0, rotate: -30, duration: 0.9, ease: "back.out(2.5)" });
    }, 450); // after the scroll back to the form settles
    return () => {
      clearTimeout(t);
      spans.forEach((s) => s.remove());
    };
  }, []);

  const msg = (channel: string) => encodeURIComponent(`${d.waTxt} ${shareUrl(channel)}`);

  const copy = async () => {
    track("share_clicked", { channel: "copy" });
    const url = shareUrl("copy");
    try {
      await navigator.clipboard.writeText(url);
      toast(d.copied);
    } catch {
      toast(url);
    }
  };

  return (
    <div className="thanks">
      <div className="king" ref={king} aria-hidden="true">
        ♔
      </div>
      <h3 ref={heading} tabIndex={-1}>
        {d.tyH}
      </h3>
      <p>{d.tyP}</p>
      <div className="sid">{id}</div>
      <div className="sharebtns">
        <a
          className="btn wa mag"
          href={`https://wa.me/?text=${msg("whatsapp")}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("share_clicked", { channel: "whatsapp" })}
        >
          WhatsApp
        </a>
        <a
          className="btn sec mag"
          href={`https://x.com/intent/post?text=${msg("x")}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("share_clicked", { channel: "x" })}
        >
          X
        </a>
        <button type="button" className="btn sec mag" onClick={copy}>
          {d.copy}
        </button>
      </div>
      <div className="safe">{d.safe}</div>
    </div>
  );
}
