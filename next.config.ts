import type { NextConfig } from "next";

/**
 * The site's one official address: used for canonical links, Open Graph images, the sitemap and
 * JSON-LD. Set here on purpose rather than read from the host, so old or preview deployment
 * domains can never become the canonical one. Change this line when a custom domain goes live.
 */
const OFFICIAL_URL = "https://crafto-official.vercel.app";
const siteUrl = process.env.NODE_ENV === "production" ? OFFICIAL_URL : "http://localhost:3000";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 90] },
  // Earlier design concepts are no longer shown; send old links to the work page.
  // Contact, terms and the privacy policy live on the main Tevanza site.
  redirects: async () => [
    { source: "/contact", destination: "https://tevanza-portfolio.vercel.app/#contact", permanent: false },
    ...["/terms", "/terms-and-conditions", "/privacy-policy"].map((source) => ({
      source,
      destination: "https://tevanza-portfolio.vercel.app/terms/",
      permanent: false,
    })),
    ...["maison-aurelle", "flowboard", "ember-roast", "arden-residences", "studio-noor", "kinetic-labs"].map((slug) => ({
      source: `/showcase/${slug}`,
      destination: "/showcase",
      permanent: false,
    })),
  ],
  env: { SITE_URL_RESOLVED: siteUrl },
};

export default nextConfig;
