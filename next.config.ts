import type { NextConfig } from "next";

/**
 * The site's one official address: used for canonical links, Open Graph images, the sitemap and
 * JSON-LD. Set here on purpose rather than read from the host, so old or preview deployment
 * domains can never become the canonical one. Change this line when a custom domain goes live.
 */
const OFFICIAL_URL = "https://about.tevanza.com";
const siteUrl = process.env.NODE_ENV === "production" ? OFFICIAL_URL : "http://localhost:3000";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 90] },
  // Contact, terms and the privacy policy live on the main Tevanza site.
  redirects: async () => [
    { source: "/contact", destination: "https://tevanza.com/#contact", permanent: false },
    ...["/terms", "/terms-and-conditions", "/privacy-policy"].map((source) => ({
      source,
      destination: "https://tevanza.com/terms/",
      permanent: false,
    })),
    // Our work lives on the main site now.
    { source: "/showcase", destination: "https://tevanza-portfolio.vercel.app/work/", permanent: false },
    { source: "/showcase/:path*", destination: "https://tevanza-portfolio.vercel.app/work/", permanent: false },
  ],
  env: { SITE_URL_RESOLVED: siteUrl },
};

export default nextConfig;
