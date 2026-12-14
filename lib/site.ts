/**
 * ─────────────────────────────────────────────────────────────
 *  STUDIO IDENTITY — change the brand here and it updates everywhere.
 * ─────────────────────────────────────────────────────────────
 */
export const site = {
  name: "Tevanza",
  shortName: "Tevanza",
  /** Used in the logo wordmark */
  wordmark: "TEVANZA",
  /** One-line description of the studio */
  kind: "Founder-led digital studio",
  /** Primary brand line — loader, hero, footer */
  tagline: "The Craftsmanship You Deserve.",
  /** Supporting lines */
  promise: "What We Promise, We Deliver.",
  craft: "The tech that moves your business ahead.",
  description:
    "Tevanza is a founder-led digital development and creative studio. Two founders, a structured process, transparent communication and clear accountability from first discussion to handover.",
  /** Set in next.config.ts (OFFICIAL_URL; localhost in development) */
  url: (process.env.SITE_URL_RESOLVED || "http://localhost:3000").replace(/\/$/, ""),
  email: "tevanza@zohomail.in",
  /** Every "contact" and "start a project" link on this site goes to the enquiry form here */
  contactUrl: "https://tevanza-portfolio.vercel.app/#contact",
  /** The studio's work page: the home page's "Our work" section links here */
  workUrl: "https://tevanza-portfolio.vercel.app/work/",
  /** The studio's terms of service and privacy policy */
  termsUrl: "https://tevanza-portfolio.vercel.app/terms/",
  phone: "", // e.g. "+91 00000 00000" — leave empty to hide
  location: "Bengaluru, India · Working worldwide",
  locale: "en_IN",
  themeColor: "#161616",
  availability: "Available for select projects",
  founded: "2026",
} as const;

/** Client websites linked from the menus and footer */
export const websites = [
  { label: "Synkyn Studios", href: "https://synkynstudios.com/" },
  { label: "BSM Security", href: "https://bsmsecurityagency.com/" },
] as const;

export const nav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Showcase", href: "/showcase" },
  { label: "Contact", href: site.contactUrl },
] as const;

export const legalNav = [
  { label: "Terms & Policy", href: site.termsUrl },
] as const;

/** What a Tevanza website includes. No amounts here on purpose: every project gets its own written quote. */
export const offer = {
  summary: "Design, build and launch, handled by the same two people. You get a clear written quote after one short conversation.",
  included: [
    "A custom design made for your brand",
    "Around five core pages, planned with you",
    "Layouts for mobile, tablet and desktop",
    "Enquiry form that reaches your inbox",
    "Basic on-page SEO setup",
    "Smooth, lightweight animation",
    "Domain and business email guidance",
    "Social links and share previews",
    "Launch on your own domain",
  ],
  notIncluded: [
    "Domain registration and renewal",
    "Hosting plans",
    "Paid fonts, stock assets or third-party tools",
    "Online stores, carts and payment checkouts",
    "Backend work: servers, databases, logins, dashboards, APIs",
    "Pages or features beyond the agreed scope",
  ],
  fineprint:
    "Exact deliverables, page count, integrations and scope are confirmed in writing before work begins. Hosting, domain and paid third-party services are paid directly by you. We build static websites — we do not build online stores or backend services.",
  noBackend:
    "We build static websites — fast, secure, affordable to host and easy to maintain. We don't build online stores, carts or payment checkouts, user logins, databases, admin dashboards or custom backends. Where a site needs something like bookings, forms or chat, we connect trusted third-party tools to your static site.",
  /** How a quote happens */
  quote: [
    { title: "Tell us the idea", text: "A few lines are enough. The AI planner can help you put it into words." },
    { title: "We plan it together", text: "One short conversation about pages, features and dates." },
    { title: "You get a written quote", text: "One document with the scope, the timeline and the cost. Nothing starts until you agree." },
  ],
  /** Every stage of a project, in order */
  stages: [
    {
      id: "consult",
      label: "Discovery and consultation",
      details: ["Kick-off call to understand your business and goals", "Sitemap and page plan", "Written scope and timeline"],
    },
    {
      id: "domain",
      label: "Domain guidance",
      provider: "GoDaddy",
      details: [
        "Help choosing a short, brandable name and the right extension (.com / .in)",
        "Step-by-step walkthrough to buy it in your own name",
        "Which add-ons you can safely skip",
        "Secure access setup so we can connect it without your password",
      ],
    },
    {
      id: "design",
      label: "Design",
      details: ["Layout and content hierarchy for each page", "Visual design matched to your brand", "Mobile, tablet and desktop layouts"],
    },
    {
      id: "build",
      label: "Development",
      details: ["Fast, modern frontend build", "Enquiry form and social links", "Lightweight animation", "Testing across browsers and devices"],
    },
    {
      id: "email",
      label: "Business email setup",
      details: ["Professional address on your domain (e.g. hello@yourbrand.com)", "DNS records configured (MX, SPF, DKIM) for reliable delivery", "Mailbox handed over with login guidance for phone and desktop"],
    },
    {
      id: "seo",
      label: "Basic SEO",
      details: ["Page titles, descriptions and social previews", "Sitemap and robots", "Google Search Console submission"],
    },
    {
      id: "launch",
      label: "Launch and handover",
      details: ["Deployment to your hosting", "Domain connection and SSL check", "Final review and handover"],
    },
  ],
  thirdParty: [
    { label: "Domain name", note: "Bought yearly from the registrar, in your own name." },
    { label: "Email mailbox plan", note: "Only if you choose a paid mailbox provider." },
    { label: "Hosting", note: "Many small sites run on free or low-cost hosting. We advise on the best fit." },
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
  status: "Founder-led digital studio",
  /** Hero headline, split into display lines.
   *  (The tagline itself lives in the "Our promise" section right below.) */
  headline: [
    { text: "Websites" },
    { text: "crafted" },
    { text: "to stand out." },
  ],
  sub: "Hands-on technical expertise with a structured approach. Every website is managed with clarity, accountability and attention to detail.",
} as const;

export function absoluteUrl(path = "/") {
  return `${site.url}${path === "/" ? "" : path}`;
}
