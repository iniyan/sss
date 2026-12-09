"use client";

import { useCallback, useEffect } from "react";
import { Hero } from "./Hero";
import { BelowFold } from "./BelowFold";
import { track } from "@/lib/analytics";

export function Campaign() {
  useEffect(() => {
    track("page_view");
  }, []);

  const start = useCallback((mode: "record" | "write") => {
    track("cta_click", { mode });
    document.getElementById("share")?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <>
      <Hero onStart={start} />
      <section id="share" className="mx-auto max-w-3xl scroll-mt-4 px-4 sm:px-6">
        {/* The 3-step flow mounts here (step 2 of the build). */}
      </section>
      <BelowFold />
    </>
  );
}
