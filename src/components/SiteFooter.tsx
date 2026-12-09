"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";

export function SiteFooter() {
  const { d } = useLang();
  return (
    <footer className="site">
      <div className="wrap">
        <p className="sos">
          <span>{d.sos1}</span> <b>1930</b> <span>{d.sos2}</span>{" "}
          <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">
            cybercrime.gov.in
          </a>
        </p>
        <div className="bot">
          <span>
            © 2026 Aspire Ubuntu Films Private Limited ·{" "}
            <a href="https://www.aspireubuntufilms.com/" target="_blank" rel="noopener noreferrer">
              aspireubuntufilms.com
            </a>{" "}
            ·{" "}
            <a href="https://www.hvinoth.com/" target="_blank" rel="noopener noreferrer">
              hvinoth.com
            </a>
          </span>
          <span>
            <Link href="/terms">{d.terms}</Link> · <Link href="/privacy">{d.privacy}</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
