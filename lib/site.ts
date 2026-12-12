/**
 * ─────────────────────────────────────────────────────────────
 *  STUDIO IDENTITY — change the brand here and it updates everywhere.
 * ─────────────────────────────────────────────────────────────
 */
export const site = {
  name: "Crafto",
  shortName: "Crafto",
  /** Public domain — shown in the logo suffix, mockups and social cards */
  domain: "crafto.in",
  /** Used in the logo wordmark */
  wordmark: "CRAFTO",
  wordmarkSuffix: ".IN",
  /** Primary brand line — loader, hero, footer */
  tagline: "The Craftsmanship You Deserve.",
  /** Supporting lines */
  promise: "What We Promise, We Deliver.",
  craft: "Your Vision. Our Craft.",
  description:
    "Crafto is an independent web design & development studio crafting custom, high-performance static websites — fast, secure and low-maintenance — that help brands stand out, build trust and turn visitors into customers.",
  /** Resolved in next.config.ts (NEXT_PUBLIC_SITE_URL → Vercel domain → localhost) */
  url: (process.env.SITE_URL_RESOLVED || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  /** Set NEXT_PUBLIC_STUDIO_EMAIL — the contact form opens Gmail addressed to this inbox */
  email: process.env.NEXT_PUBLIC_STUDIO_EMAIL || "crafto@zohomail.in",
  phone: "", // e.g. "+91 00000 00000" — leave empty to hide
  location: "India · Working worldwide", // placeholder
  locale: "en_IN",
  themeColor: "#22396F",
  availability: "Available for select projects",
  founded: "2026",
  legal: {
    effectiveDate: "[EFFECTIVE DATE]",
    jurisdiction: "[JURISDICTION]",
    entityName: "[LEGAL ENTITY NAME]",
  },
} as const;

export const socials = [
  { label: "Instagram", short: "IG", href: "https://instagram.com/" },
  { label: "LinkedIn", short: "IN", href: "https://www.linkedin.com/" },
  { label: "Dribbble", short: "DR", href: "https://dribbble.com/" },
  { label: "GitHub", short: "GH", href: "https://github.com/" },
] as const;

export const nav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Showcase", href: "/showcase" },
  { label: "Contact", href: "/contact" },
] as const;

export const legalNav = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
] as const;

export const pricing = {
  currency: "INR",
  symbol: "₹",
  startingPrice: 15000,
  startingPriceLabel: "₹15,000",
  summary: "Thoughtfully designed and professionally built websites starting at ₹15,000.",
  included: [
    "A professionally designed, custom website",
    "Up to approximately 5 core pages, depending on scope",
    "Homepage, About, Services and Contact pages",
    "Responsive layouts for mobile, tablet and desktop",
    "Basic on-page SEO setup",
    "Working contact form",
    "Social media links",
    "Tasteful, performance-friendly animations",
    "Deployment assistance",
  ],
  notIncluded: [
    "Domain registration and renewal",
    "Hosting plans and server costs",
    "Paid themes, plugins, fonts or stock assets",
    "Paid third-party integrations and platform fees",
    "Online stores, carts and payment checkouts (we build static websites)",
    "Backend development of any kind (servers, databases, logins, dashboards, APIs)",
    "Additional pages or features beyond the agreed scope",
  ],
  fineprint:
    "Exact deliverables, page count, integrations and scope are confirmed in writing before work begins. Hosting, domain and paid third-party services are paid directly by you. We build static websites — we do not build online stores or backend services.",
  noBackend:
    "We build static websites — fast, secure, affordable to host and easy to maintain. We don't build online stores, carts or payment checkouts, user logins, databases, admin dashboards or custom backends. Where a site needs something like bookings, forms or chat, we connect trusted third-party tools to your static site.",
  /** Dummy breakdown — edit amounts freely; they should add up to startingPrice. */
  breakdown: [
    {
      id: "consult",
      label: "Discovery & consultation",
      amount: 1000,
      color: "#F1D58E",
      details: ["Kick-off call to understand your business and goals", "Sitemap and page plan", "Written scope and timeline"],
    },
    {
      id: "domain",
      label: "Domain consultation & GoDaddy guidance",
      amount: 1500,
      color: "#E2C276",
      provider: "GoDaddy",
      details: [
        "Help choosing a short, brandable name and the right extension (.com / .in)",
        "Step-by-step walkthrough to buy it on GoDaddy in your own name",
        "Which add-ons you can safely skip",
        "Secure access setup so we can connect it without your password",
      ],
    },
    {
      id: "email",
      label: "Business email setup & handover",
      amount: 2000,
      color: "#C9A24E",
      details: ["Professional address on your domain (e.g. hello@yourbrand.com)", "DNS records configured (MX, SPF, DKIM) for reliable delivery", "Mailbox handed over with login guidance for phone and desktop"],
    },
    {
      id: "design",
      label: "UI/UX design (up to ~5 pages)",
      amount: 4000,
      color: "#9A7628",
      details: ["Layout and content hierarchy for each page", "Visual design matched to your brand", "Mobile, tablet and desktop layouts"],
    },
    {
      id: "build",
      label: "Frontend development & responsive build",
      amount: 4500,
      color: "#22396F",
      details: ["Fast, modern frontend build", "Contact form and social links", "Tasteful animations", "Cross-browser and device testing"],
    },
    {
      id: "seo",
      label: "Basic SEO setup",
      amount: 1000,
      color: "#010736",
      details: ["Page titles, descriptions and social previews", "Sitemap and robots", "Google Search Console submission"],
    },
    {
      id: "launch",
      label: "Deployment & launch",
      amount: 1000,
      color: "#0D1C42",
      details: ["Deployment to your hosting", "Domain connection and SSL check", "Final review and handover"],
    },
  ],
  thirdParty: [
    { label: "Domain name", note: "Paid directly to GoDaddy (yearly). Price depends on the name and extension." },
    { label: "Email mailbox plan", note: "Paid directly to your email provider if a paid plan is chosen." },
    { label: "Hosting", note: "Many small sites can run on free or low-cost hosting tiers; we advise on the best fit." },
  ],
  domainGuide: [
    { title: "Search your name", text: "Go to godaddy.com and search for the name you want. Try a couple of variations." },
    { title: "Pick the extension", text: "Choose .com for global reach or .in for an Indian audience. Avoid hyphens and numbers." },
    { title: "Skip the extras", text: "You usually don't need extra add-ons offered at checkout. We'll tell you exactly which ones to skip." },
    { title: "Buy in your name", text: "Create the account with your own email and pay. The domain is always registered to you." },
    { title: "Share access safely", text: "Use GoDaddy's delegate access to invite us. Never share your password." },
  ],
} as const;

export const hero = {
  status: "Independent web design & development studio",
  /** Hero headline, split into display lines. `accent` lines render in italic royal.
   *  (The tagline itself lives in the "Our promise" section right below.) */
  headline: [
    { text: "Websites", accent: false },
    { text: "crafted", accent: true },
    { text: "to stand out.", accent: false },
  ],
  sub: "Crafto designs and builds fast, secure static websites that help businesses stand out, build trust and turn visitors into customers.",
} as const;

export function absoluteUrl(path = "/") {
  return `${site.url}${path === "/" ? "" : path}`;
}
