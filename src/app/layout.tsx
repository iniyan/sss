import type { Metadata, Viewport } from "next";
import { Manrope, Noto_Sans_Tamil } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { LangProvider } from "@/components/LangProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Toast } from "@/components/Toast";
import { dictionaries, LANG_STORAGE_KEY } from "@/lib/i18n";
import "./globals.css";

// The design's two families only (design/reference.html).
const sansTa = Noto_Sans_Tamil({ subsets: ["tamil"], weight: ["400", "700", "900"], variable: "--font-sans-ta", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], weight: ["400", "700", "800"], variable: "--font-manrope", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://shareyourscamstory.com";
const ta = { title: dictionaries.ta.metaTitle, description: dictionaries.ta.metaDesc };
const en = { title: dictionaries.en.metaTitle, description: dictionaries.en.metaDesc };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${ta.title} | ${en.title}`,
  description: `${ta.description} ${en.description}`,
  openGraph: {
    title: en.title,
    description: en.description,
    url: siteUrl,
    siteName: "Share Your Scam Story",
    locale: "ta_IN",
    alternateLocale: ["en_IN"],
    type: "website",
  },
  twitter: { card: "summary_large_image", title: en.title, description: en.description },
};

export const viewport: Viewport = {
  themeColor: "#d9d6cf",
  width: "device-width",
  initialScale: 1,
};

/**
 * Runs before first paint: applies the remembered language to <html lang> and
 * turns on the intro animation only when motion is allowed. Tiny and inline on
 * purpose, so there is no flash of hidden or wrong-language content styling.
 */
const bootScript = `(function(){try{var d=document.documentElement;var l=localStorage.getItem(${JSON.stringify(
  LANG_STORAGE_KEY,
)});if(l==="en"||l==="ta")d.lang=l;if(!matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("motion")}catch(e){}})();`;

/**
 * Google Tag Manager (Google Analytics runs inside it). Production builds only, so
 * local dev visits don't count. Loaded after hydration to keep it off the LCP path.
 * The `gtm.start` push is the standard GTM init that lets Page View triggers fire.
 */
const GTM_ID = "GTM-TLFBNMRD";
const loadGtm = process.env.NODE_ENV === "production";
const gtmInit = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ta"
      suppressHydrationWarning
      className={`${sansTa.variable} ${manrope.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        {loadGtm && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
              title="Google Tag Manager"
            />
          </noscript>
        )}
        <LangProvider>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <Toast />
        </LangProvider>
        <Analytics />
        {loadGtm && (
          <>
            <Script id="gtm-init" strategy="afterInteractive">{gtmInit}</Script>
            <Script id="gtm" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
          </>
        )}
      </body>
    </html>
  );
}
