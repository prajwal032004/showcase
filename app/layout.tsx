import type { Metadata, Viewport } from "next";
import { Anton, IBM_Plex_Mono, Inter_Tight } from "next/font/google";
import "./globals.css";
import { site, absoluteUrl } from "@/lib/site";
import { keywords, organizationJsonLd } from "@/lib/seo";
import { Providers } from "@/components/layout/Providers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Loader } from "@/components/layout/Loader";
import { ContextMenu } from "@/components/layout/ContextMenu";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { JsonLd } from "@/components/ui/JsonLd";
import { PreviewModal } from "@/components/showcase/PreviewModal";
import { ChatLauncher } from "@/components/ai/ChatLauncher";
import { RouteTransition } from "@/components/layout/RouteTransition";
import { FaviconMotion } from "@/components/layout/FaviconMotion";

const display = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-display",
  display: "swap",
});
const body = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["500"], variable: "--font-mono", display: "swap" });
/** Poster type: the wordmark, page headlines and big numbers */
const logo = Anton({ subsets: ["latin"], weight: "400", variable: "--font-logo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — Founder-Led Digital Studio`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  keywords,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  alternates: { canonical: absoluteUrl("/") },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: site.locale,
    url: site.url,
    title: `${site.name} — Founder-Led Digital Studio`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — Founder-Led Digital Studio`,
    description: site.description,
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: site.themeColor,
  width: "device-width",
  initialScale: 1,
};

/**
 * Runs before first paint (inline, first thing in <head>). The intro loader plays on every full
 * page load; only visitors who prefer reduced motion skip it. `data-intro-skip` is permanent for
 * that page view so the loader can never flash while React takes over.
 */
const introScript = `try{var d=document.documentElement;if(matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.intro='seen';d.dataset.introSkip='1'}}catch(e){var h=document.documentElement;h.dataset.intro='seen';h.dataset.introSkip='1'}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} ${logo.variable}`} suppressHydrationWarning>
      <head>
        <script id="intro-gate" dangerouslySetInnerHTML={{ __html: introScript }} />
        <noscript>
          <style>{`[data-loader]{display:none!important}body{overflow:visible!important}[data-part]{translate:none!important}main>div{opacity:1!important}`}</style>
        </noscript>
        <JsonLd data={organizationJsonLd()} />
      </head>
      <body className="bg-lav text-graphite">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-deep focus:px-4 focus:py-2 focus:text-lav"
        >
          Skip to content
        </a>
        <Providers>
          <Loader />
          <Navbar />
          <main id="main">{children}</main>
          <Footer />
          <ContextMenu />
          <ScrollToTop />
          <PreviewModal />
          <ChatLauncher />
          <RouteTransition />
          <FaviconMotion />
        </Providers>
      </body>
    </html>
  );
}
