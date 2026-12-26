import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import "../site.css";

import { Header } from "@/components/site/header";
import { JsonLd } from "@/components/site/json-ld";
import { Shell } from "@/components/site/shell";
import { copy } from "@/lib/site/copy";
import { isLocale } from "@/lib/site/i18n";
import { opens } from "@/lib/site/quiet";

const display = localFont({ src: "../fonts/full-colour.woff2", variable: "--font-display", weight: "900", display: "block", adjustFontFallback: false, declarations: [{ prop: "font-stretch", value: "50% 150%" }] });
const text = localFont({
  src: [
    { path: "../fonts/text.woff2", weight: "400 800", style: "normal" },
    { path: "../fonts/text-italic.woff2", weight: "400 800", style: "italic" },
  ],
  variable: "--font-text",
  adjustFontFallback: false, // "Text waits" in site.css
  preload: false,
});

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export const metadata: Metadata = {
  metadataBase: new URL("https://berkay.se"),
  authors: [{ name: "Berkay Orhan" }],
  creator: "Berkay Orhan",
  formatDetection: { email: false, address: false, telephone: false },
};

export const generateStaticParams = () => [{ lang: "en" }, { lang: "sv" }];
export const dynamicParams = false;

// Before anything is painted: the colour one stood in when the page was loaded again (shell.tsx keeps it), so no other colour comes first.
const was = `try{let w=JSON.parse(sessionStorage.getItem("was")||"0"),s=JSON.parse(sessionStorage.getItem("scene")||"0"),n=performance.getEntriesByType("navigation")[0],h=document.documentElement,p=location.pathname;if(n&&n.type!=="navigate"){if(w&&w[0]===p){h.dataset.was=w[2];h.style.setProperty("--was",w[1])}else if(s&&s[0]===p)h.dataset.scene=s[3]}}catch{}`;

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html className={`${display.variable} ${text.variable}`} suppressHydrationWarning lang={lang}>
      <head>
        <JsonLd lang={lang} />
        <script dangerouslySetInnerHTML={{ __html: was }} />
      </head>
      <body>
        <a className="skip" href="#main">{copy.skip[lang]}</a>
        <Header lang={lang} />
        {children}
        <Shell fields={opens} />
      </body>
    </html>
  );
}
