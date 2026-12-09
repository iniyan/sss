"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "./LangProvider";
import { SafetyStrip } from "./SafetyStrip";
import { track } from "@/lib/analytics";
import { gsap, motionOK } from "@/lib/motion";

const GLYPHS = ["♙", "♘", "♗", "♖", "♕", "♔"];
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://shareyourscamstory.com").replace(/\/$/, "");

function shareUrl(channel: string) {
  return `${SITE}/?utm_source=${channel}&utm_medium=share&utm_campaign=sss`;
}

export function ThankYou({ id, onAnother }: { id: string; onAnother: () => void }) {
  const { d } = useLang();
  const root = useRef<HTMLDivElement>(null);
  const burst = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  // A brief burst of chess pieces, then the content settles in.
  useEffect(() => {
    if (!motionOK() || !burst.current || !root.current) return;
    const host = burst.current;
    const ctx = gsap.context(() => {
      const pieces = Array.from({ length: 14 }, (_, i) => {
        const s = document.createElement("span");
        s.textContent = GLYPHS[i % GLYPHS.length];
        s.className = "absolute left-1/2 top-10 text-[22px] leading-none";
        s.style.color = i % 3 === 0 ? "var(--rupee)" : "var(--ink)";
        host.appendChild(s);
        return s;
      });
      const tl = gsap.timeline({ onComplete: () => pieces.forEach((p) => p.remove()) });
      pieces.forEach((p, i) => {
        const a = (i / pieces.length) * Math.PI * 2;
        const r = 90 + Math.random() * 70;
        tl.fromTo(
          p,
          { x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 },
          {
            x: Math.cos(a) * r,
            y: Math.sin(a) * r * 0.7 + 30,
            scale: 1,
            rotate: (Math.random() - 0.5) * 90,
            opacity: 0,
            duration: 1.1,
            ease: "power3.out",
          },
          0,
        );
      });
      tl.from("[data-ty]", { y: 16, opacity: 0, duration: 0.5, stagger: 0.07, ease: "power3.out" }, 0.15);
    }, root.current);
    return () => ctx.revert();
  }, []);

  const share = (channel: "whatsapp" | "x" | "copy") => {
    track("share_clicked", { channel });
    const text = d.thanks.shareText;
    if (channel === "whatsapp") {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${shareUrl("whatsapp")}`)}`, "_blank", "noopener");
    } else if (channel === "x") {
      window.open(
        `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl("x"))}`,
        "_blank",
        "noopener",
      );
    } else {
      const url = shareUrl("copy");
      const done = () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      };
      const fallback = () => {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          if (document.execCommand("copy")) done();
        } finally {
          ta.remove();
        }
      };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, fallback);
      else fallback();
    }
  };

  return (
    <div ref={root} className="relative text-center">
      <div ref={burst} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-0" />
      <div data-ty className="mx-auto grid h-16 w-16 place-items-center rounded-xl bg-rupee text-[34px] leading-none text-white">
        ♔
      </div>
      <h2 data-ty className="mt-4 text-[length:var(--fs-h2)]" tabIndex={-1} data-step-heading>
        {d.thanks.title}
      </h2>

      <div data-ty className="mx-auto mt-5 inline-block rounded-[var(--radius)] border-2 border-dashed border-ink/30 bg-board/60 px-6 py-3">
        <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-muted">{d.thanks.idLabel}</p>
        <p className="font-mono text-[30px] font-bold tracking-[0.08em]" style={{ lineHeight: 1.3 }}>
          {id}
        </p>
      </div>
      <p data-ty className="help mt-2">
        {d.thanks.keepId}
      </p>

      <div data-ty className="mt-8">
        <p className="font-bold">{d.thanks.shareTitle}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <button type="button" onClick={() => share("whatsapp")} className="btn bg-[#1f8f4e] text-white hover:bg-[#187a42]">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
            </svg>
            {d.thanks.whatsapp}
          </button>
          <button type="button" onClick={() => share("x")} className="btn btn-ink">
            <span aria-hidden="true" className="font-bold">𝕏</span> {d.thanks.x}
          </button>
          <button type="button" onClick={() => share("copy")} className="btn btn-ghost" aria-live="polite">
            {copied ? `✓ ${d.thanks.copied}` : `🔗 ${d.thanks.copy}`}
          </button>
        </div>
      </div>

      <div data-ty className="mt-8 text-left">
        <SafetyStrip />
      </div>

      <button data-ty type="button" onClick={onAnother} className="btn btn-quiet mt-6">
        {d.thanks.another}
      </button>
    </div>
  );
}
