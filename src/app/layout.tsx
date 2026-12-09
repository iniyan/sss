import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope, Noto_Sans_Tamil, Noto_Serif_Tamil } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { LangProvider } from "@/components/LangProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { dictionaries, LANG_STORAGE_KEY } from "@/lib/i18n";
import "./globals.css";

// Tamil is the default language, so only the Tamil faces are preloaded.
const serifTa = Noto_Serif_Tamil({ subsets: ["tamil"], variable: "--font-serif-ta", display: "swap" });
const sansTa = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--font-sans-ta", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", preload: false });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://shareyourscamstory.com";
const ta = dictionaries.ta.meta;
const en = dictionaries.en.meta;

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
  themeColor: "#F5F0E6",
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ta"
      suppressHydrationWarning
      className={`${serifTa.variable} ${sansTa.variable} ${fraunces.variable} ${manrope.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="min-h-dvh flex flex-col">
        <LangProvider>
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </LangProvider>
        <Analytics />
      </body>
    </html>
  );
}
