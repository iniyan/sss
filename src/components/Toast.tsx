"use client";

import { useEffect, useState } from "react";

export function Toast() {
  const [msg, setMsg] = useState("");
  const [on, setOn] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const show = (e: Event) => {
      setMsg((e as CustomEvent<string>).detail);
      setOn(true);
      clearTimeout(t);
      t = setTimeout(() => setOn(false), 2600);
    };
    window.addEventListener("sss-toast", show);
    return () => {
      window.removeEventListener("sss-toast", show);
      clearTimeout(t);
    };
  }, []);
  return (
    <div className={`toast${on ? " on" : ""}`} role="status">
      {msg}
    </div>
  );
}
