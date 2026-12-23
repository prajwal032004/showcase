/**
 * ═════════════════════════════════════════════════════════════
 *  TEVANZA ASSISTANT DICTIONARY — edit freely.
 *
 *  1. SYNONYMS  → maps many words/typos onto one canonical token.
 *                 Canonical tokens are what `keys` below match on.
 *  2. KNOWLEDGE → question/answer entries. Each entry needs:
 *       id        unique name
 *       keys      canonical tokens → weight (higher = stronger)
 *       examples  a few ways people ask it (used for similarity)
 *       answer    the reply (supports **bold**, *italic*, "• " bullets)
 *       chips     optional follow-up suggestions
 *       link      optional button { label, href }
 *  Add an entry, save, and the assistant learns it immediately.
 * ═════════════════════════════════════════════════════════════
 */
import { site } from "@/lib/site";


export const SYNONYMS: Record<string, string> = {
  // ── money
  cost: "price", costs: "price", costing: "price", pricing: "price", prices: "price", charge: "price", charges: "price", fee: "price", fees: "price",
  rate: "price", rates: "price", expensive: "price", cheap: "price", cheaper: "price", affordable: "price", budget: "price", budgets: "price", quote: "price",
  quotation: "price", much: "price", rupees: "price", rupee: "price", rs: "price", inr: "price", "₹": "price", money: "price", tariff: "price", package: "included",
  packages: "included", plans: "included", discount: "discount", discounts: "discount", offer: "service", offers: "service", coupon: "discount",
  negotiate: "discount", negotiable: "discount", student: "discount", startup: "startup", startups: "startup",
  pay: "payment", paying: "payment", payment: "payment", payments: "payment", advance: "payment", installment: "payment", installments: "payment", emi: "payment",
  invoice: "payment", invoices: "payment", gst: "tax", tax: "tax", taxes: "tax", refund: "refund", refunds: "refund", cancel: "refund", cancellation: "refund",
  // ── Hinglish
  kitna: "price", kitne: "price", kitni: "price", paisa: "price", paise: "price", kharcha: "price", daam: "price", kimat: "price", keemat: "price",
  din: "time", samay: "time", jaldi: "time", kaam: "work", dikhao: "work", kaun: "team", kahan: "location", kaha: "location", sampark: "contact", baat: "contact",
  dhanyavaad: "thanks", shukriya: "thanks", namaskar: "hello",
  // ── time
  long: "time", duration: "time", weeks: "time", week: "time", days: "time", day: "time", month: "time", months: "time", deadline: "time", fast: "time",
  quick: "time", quickly: "time", soon: "time", timeline: "time", delivery: "time", deliver: "time", turnaround: "time", urgent: "urgent", asap: "urgent",
  rush: "urgent", emergency: "urgent", tomorrow: "urgent",
  // ── services & types
  ecommerce: "ecommerce", "e-commerce": "ecommerce", ecom: "ecommerce", shop: "ecommerce", store: "ecommerce", shopify: "shopify", woocommerce: "ecommerce",
  cart: "ecommerce", sell: "ecommerce", selling: "ecommerce", products: "ecommerce", product: "ecommerce", checkout: "ecommerce", catalog: "ecommerce",
  redesign: "revamp", redo: "revamp", refresh: "revamp", outdated: "revamp", rebuild: "revamp", revamping: "revamp", makeover: "revamp", update: "maintenance",
  landing: "landing", campaign: "landing", squeeze: "landing", waitlist: "landing", "one-page": "landing", onepage: "landing",
  portfolio: "work", showcase: "work", projects: "work", samples: "work", sample: "work", previous: "work", clients: "work", examples: "work", example: "work",
  case: "work", studies: "work", demo: "work", demos: "work",
  app: "app", apps: "app", android: "app", ios: "app", mobileapp: "app", application: "webapp", webapp: "webapp", saas: "webapp", dashboard: "webapp", portal: "webapp",
  logo: "branding", branding: "branding", brand: "branding", identity: "branding", "brand-identity": "branding",
  content: "content", copy: "content", copywriting: "content", writing: "content", text: "content", blog: "cms", cms: "cms", wordpress: "wordpress", wp: "wordpress",
  webflow: "nocode", wix: "nocode", squarespace: "nocode", framer: "nocode",
  photo: "media", photos: "media", photography: "media", images: "media", image: "media", video: "media", videos: "media", stock: "media",
  // ── people
  founders: "team", founder: "team", people: "team", owner: "team", owners: "team", who: "team", team: "team", prajwal: "team", pratik: "team", members: "team",
  // ── devices & quality
  mobile: "responsive", phone: "responsive", phones: "responsive", tablet: "responsive", responsive: "responsive", ipad: "responsive", devices: "responsive",
  speed: "performance", fast_loading: "performance", performance: "performance", slow: "performance", lighthouse: "performance", vitals: "performance",
  accessible: "accessibility", accessibility: "accessibility", a11y: "accessibility", wcag: "accessibility", disabled: "accessibility",
  secure: "security", security: "security", ssl: "security", https: "security", hack: "security", hacked: "security", backup: "security", backups: "security",
  backend: "backend", "back-end": "backend", database: "database", databases: "database", db: "database", api: "api", apis: "api", login: "login", logins: "login", signin: "login",
  breakdown: "breakdown", "break-down": "breakdown", split: "split", itemized: "breakdown", itemised: "breakdown", buy: "buy", purchase: "buy", register: "buy",
  // ── infra
  host: "hosting", hosting: "hosting", server: "hosting", servers: "hosting", vercel: "hosting", netlify: "hosting", aws: "hosting", hostinger: "hosting",
  domain: "domain", domains: "domain", godaddy: "domain", namecheap: "domain", dns: "domain", ".com": "domain", ".in": "domain",
  email: "contact", mail: "contact", gmail: "contact", inbox: "contact", businessemail: "workspace", workspace: "workspace", zoho: "workspace",
  maintain: "maintenance", maintenance: "maintenance", support: "maintenance", updates: "maintenance", amc: "maintenance", bug: "maintenance", bugs: "maintenance",
  seo: "seo", google: "seo", ranking: "seo", rank: "seo", search: "seo", keywords: "seo", traffic: "seo", visibility: "seo",
  analytics: "analytics", tracking: "analytics", visitors: "analytics", metrics: "analytics", "google-analytics": "analytics", ga4: "analytics",
  marketing: "marketing", ads: "marketing", advertising: "marketing", instagram: "marketing", facebook: "marketing", social: "marketing", smm: "marketing",
  whatsapp: "whatsapp", chat: "chatbot", chatbot: "chatbot", bot: "chatbot", ai: "ai", gpt: "ai", chatgpt: "ai", openai: "ai", automation: "ai",
  map: "maps", maps: "maps", location: "location", located: "location", where: "location", city: "location", office: "location", based: "location",
  booking: "booking", bookings: "booking", appointment: "booking", appointments: "booking", reservation: "booking", reservations: "booking", calendar: "booking",
  language: "multilingual", languages: "multilingual", multilingual: "multilingual", hindi: "multilingual", kannada: "multilingual", translate: "multilingual",
  // ── process / legal
  revision: "revisions", revisions: "revisions", changes: "revisions", edits: "revisions", feedback: "revisions", iterations: "revisions",
  process: "process", steps: "process", workflow: "process", collaborate: "process", collaboration: "process", approach: "process", method: "process",
  contract: "legal", agreement: "legal", nda: "legal", terms: "legal", privacy: "privacy", gdpr: "privacy", data: "privacy",
  own: "ownership", ownership: "ownership", source: "ownership", sourcecode: "ownership", rights: "ownership", copyright: "ownership",
  meet: "meeting", meeting: "meeting", consult: "meeting", consultation: "meeting", consultations: "meeting", offline: "meeting", visit: "meeting", zoom: "meeting", "google-meet": "meeting", call: "meeting", calls: "meeting", video_call: "meeting",
  hours: "hours", available: "hours", availability: "hours", weekend: "hours", weekends: "hours", timezone: "hours", online: "hours",
  train: "training", training: "training", teach: "training", tutorial: "training", handover: "training",
  migrate: "migration", migration: "migration", move: "migration", transfer: "migration", switch: "migration",
  // ── tech
  tech: "stack", technology: "stack", technologies: "stack", stack: "stack", react: "stack", nextjs: "stack", next: "stack", framework: "stack",
  tailwind: "stack", typescript: "stack", javascript: "stack", html: "stack", css: "stack", gsap: "stack", threejs: "stack", "3d": "motion3d",
  animation: "motion3d", animations: "motion3d", animated: "motion3d", interactive: "motion3d", parallax: "motion3d",
  // ── geography
  abroad: "international", outside: "international", international: "international", usa: "international", us: "international", uk: "international",
  dubai: "international", uae: "international", canada: "international", australia: "international", europe: "international", country: "international",
  countries: "international", overseas: "international", foreign: "international", dollars: "international", usd: "international",
  // ── conversation
  hi: "hello", hey: "hello", hello: "hello", hola: "hello", namaste: "hello", yo: "hello", hii: "hello", hiii: "hello", heyy: "hello", sup: "hello",
  thanks: "thanks", thank: "thanks", thx: "thanks", ty: "thanks", great: "thanks", awesome: "thanks", cool: "thanks", nice: "thanks", perfect: "thanks", helpful: "thanks",
  bye: "bye", goodbye: "bye", later: "bye", cya: "bye", ok: "ok", okay: "ok", fine: "ok", sure: "ok", yes: "yes", yeah: "yes", yep: "yes", no: "no", nope: "no",
  contact: "contact", talk: "contact", human: "contact", reach: "contact", hire: "contact", agent: "contact", someone: "contact", person: "contact",
  include: "included", includes: "included", included: "included", deliverables: "included", get: "included", receive: "included",
  estimate: "estimate", estimation: "estimate", calculate: "estimate", calculator: "estimate", analyse: "estimate", analyze: "estimate", evaluate: "estimate",
  joke: "joke", funny: "joke", laugh: "joke",
  // ── more topics
  static: "static", statically: "static", jamstack: "static", industry: "industry", industries: "industry", niche: "industry", sector: "industry", sectors: "industry", warranty: "warranty", guarantee: "warranty", guaranteed: "warranty", submissions: "forms", submission: "forms", form: "forms", forms: "forms", newsletter: "newsletter", subscribe: "newsletter", subscribers: "newsletter", mailing: "newsletter", donate: "donate", donation: "donate", donations: "donate", fundraising: "donate", brochure: "brochure", brochures: "brochure", pdf: "brochure", pdfs: "brochure", downloadable: "brochure", careers: "careers", career: "careers", jobs: "careers", vacancy: "careers", vacancies: "careers", hiring: "careers", testimonials: "testimonials", testimonial: "testimonials", reviews: "testimonials", review: "testimonials", ratings: "testimonials", events: "events", event: "events", festival: "events", festivals: "events", timetable: "events", menu: "menu", menus: "menu", listings: "listings", listing: "listings", filter: "listings", filters: "listings", dark: "darkmode", darkmode: "darkmode", gmb: "gbp", gbp: "gbp", reply: "reply", respond: "reply", response: "reply", "360": "tour", virtual: "tour", walkthrough: "tour", countdown: "countdown", pwa: "pwa", installable: "pwa", qr: "qr", feed: "social", reels: "social", freelancer: "compare", freelancers: "compare",
};

export type KnowledgeEntry = {
  id: string;
  keys: Record<string, number>;
  examples: string[];
  answer: string;
  chips?: string[];
  link?: { label: string; href: string };
};

export const KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: "fit",
    keys: { small: 2, suitable: 4, right: 2 },
    examples: ["do you work with small businesses", "am i too small for you", "is this right for my business", "i am just starting a business"],
    answer:
      "Yes, small and new businesses are welcome. A focused site of about five pages is often plenty to begin with, and it can grow later. Describe what you do and I'll suggest the right pages.",
    chips: ["Plan my project", "Show me your work"],
  },
  {
    id: "prepare",
    keys: { prepare: 5 },
    examples: ["what do you need from me", "what should i prepare", "what do i have to provide before we start"],
    answer:
      "Four things help most:\n• What your business does and who it is for\n• Your logo and brand colours, if you have them\n• Photos of your work, team or place\n• Two or three websites you like, and why\nDon't wait until it's all perfect. We can start planning without it.",
    chips: ["Plan my project", "What's your process?"],
  },
  {
    id: "domain-existing",
    keys: { domain: 2, already: 4 },
    examples: ["i already have a domain", "can you use my existing domain"],
    answer: "Good, we'll connect the one you have. It stays registered in your name, and we take care that your email keeps working while the site is switched over.",
    chips: ["Can you set up business email?", "Plan my project"],
  },
  {
    id: "backend",
    keys: { backend: 5, database: 4, server: 2, api: 3, login: 3 },
    examples: ["do you provide backend", "can you build a database", "do you do backend development", "can you make login system"],
    answer:
      "We **don't provide backend services** — no custom servers, databases, logins, admin dashboards or APIs. We specialise in design and frontend development, and can recommend third-party tools when a project needs that functionality.",
    link: { label: "See what's included", href: "/services#stages" },
  },
  {
    id: "breakdown",
    keys: { breakdown: 9, split: 4, price: 1, domain: 1, email: 1 },
    examples: ["break down the cost", "how is the price split", "cost breakdown", "what stages are there"],
    answer:
      "The cost is set out in your written quote once we know the scope. This is the work it covers:\n• Discovery and consultation\n• Domain guidance\n• Design\n• Development\n• Business email setup\n• Basic SEO\n• Launch and handover\nThe domain itself, hosting and any paid mailbox are bought directly from the provider, in your name.",
    link: { label: "See every stage", href: "/services#stages" },
  },
  {
    id: "godaddy",
    keys: { godaddy: 5, domain: 3, buy: 2 },
    examples: ["how do i buy a domain", "how to buy domain on godaddy", "help me get a domain"],
    answer:
      "We guide you through it. In short:\n• Search your name on godaddy.com\n• Pick .com or .in, without hyphens or numbers\n• Skip the extra add-ons at checkout\n• Buy it in your own name\n• Invite us with delegate access, and never share your password",
    link: { label: "Full step-by-step guide", href: "/services#stages" },
  },
  {
    id: "smalltalk-howareyou",
    keys: { how: 1, doing: 3, going: 2 },
    examples: ["how are you", "how is it going", "how are you doing"],
    answer: "Doing great, thanks for asking! Ready to help you plan a brilliant website. What are you working on?",
    chips: ["Plan my project", "What do you offer?"],
  },
  {
    id: "smalltalk-joke",
    keys: { joke: 5 },
    examples: ["tell me a joke", "make me laugh"],
    answer: "Why did the designer break up with the template? It had no *character*. 😄\nNow — want a website with plenty of it?",
    chips: ["Show me your work", "Plan my project"],
  },
  {
    id: "smalltalk-ok",
    keys: { ok: 3, yes: 2 },
    examples: ["ok", "okay", "sure", "yes"],
    answer: "Great! What would you like to do next?",
    chips: ["Plan my project", "How do quotes work?", "Contact the team"],
  },
  {
    id: "discount",
    keys: { discount: 10, startup: 2, price: 1 },
    examples: ["do you give discounts", "any student discount", "is the price negotiable", "startup pricing"],
    answer:
      "We quote each project on its scope, so the best way to keep it lean is to launch with the essentials and add more later. Tell us what you are working with and we will suggest a sensible first version.",
    chips: ["Plan my project", "Contact the team"],
  },
  {
    id: "tax",
    keys: { tax: 5 },
    examples: ["is gst included", "do prices include tax"],
    answer: "Any applicable taxes are stated clearly on your proposal and invoice so there are no surprises.",
  },
  {
    id: "refund",
    keys: { refund: 5 },
    examples: ["what is your refund policy", "can i cancel the project"],
    answer: "You can cancel in writing at any time, and pay for the work done up to that date. The advance is adjusted against it. Once work has started, the advance itself is non-refundable.",
    link: { label: "Read the terms", href: site.termsUrl },
  },
  {
    id: "urgent",
    keys: { urgent: 5, time: 1 },
    examples: ["i need it urgently", "can you deliver asap", "i need a website by tomorrow"],
    answer:
      "We'll always try to help with tight deadlines. A focused landing page can sometimes be turned around in about a week; larger sites need more time. Tell us your date and we'll be honest about what's realistic.",
    chips: ["Contact the team", "Plan my project"],
  },
  {
    id: "app",
    keys: { app: 5 },
    examples: ["do you make mobile apps", "can you build an android app", "ios app development"],
    answer:
      "We focus on websites and web experiences rather than native Android/iOS apps. A fast, mobile-first static website — which can even be installed on a phone like an app (PWA) — is often the best first step. Happy to advise.",
    chips: ["Can it be installed like an app?", "Plan my project"],
  },
  {
    id: "webapp",
    keys: { webapp: 5 },
    examples: ["can you build a web app", "do you build dashboards", "saas development"],
    answer:
      "We focus on design and frontend — we **do not provide backend services** (servers, databases, logins, admin dashboards or APIs). If you need that functionality, we can recommend trusted third-party tools and build a great frontend around them.",
    chips: ["Plan my project"],
  },
  {
    id: "branding",
    keys: { branding: 5 },
    examples: ["do you design logos", "can you do branding", "brand identity"],
    answer:
      "Our core focus is website design and development. If you already have a logo and colours, we carry them faithfully across the site. If you need light visual direction for the web, we can discuss it as part of scope.",
  },
  {
    id: "content",
    keys: { content: 5 },
    examples: ["do you write the content", "who writes the text", "copywriting"],
    answer:
      "Usually you provide the core content (you know your business best), and we help structure it so it reads well on the web. If you need more help with copy, we can discuss it during planning.",
  },
  {
    id: "media",
    keys: { media: 5 },
    examples: ["do you provide images", "where do photos come from", "stock photos"],
    answer: "We can use your own photos, carefully chosen stock imagery or designed visuals. Any paid stock or licences are listed transparently.",
  },
  {
    id: "wordpress",
    keys: { wordpress: 5 },
    examples: ["do you use wordpress", "can you build on wordpress", "wordpress or custom"],
    answer:
      "We primarily build custom sites with modern tools (Next.js, React, Tailwind) for speed and flexibility. If you specifically need a CMS so you can edit content, we'll recommend a setup that suits you.",
    chips: ["Can I update the website myself?"],
  },
  {
    id: "nocode",
    keys: { nocode: 5 },
    examples: ["do you use wix", "webflow or framer", "squarespace"],
    answer: "We build custom-coded websites, which gives you better performance and full control. If a no-code platform fits your needs better, we'll say so honestly.",
  },
  {
    id: "cms",
    keys: { cms: 5, edit: 2, myself: 2 },
    examples: ["can i update the website myself", "do you add a blog", "can i edit content"],
    answer:
      "Yes — if you'll update content regularly (like a blog or menu), we can set up an easy editing workflow. It's discussed during planning so the setup matches how often you'll make changes.",
    chips: ["How do quotes work?", "Plan my project"],
  },
  {
    id: "performance",
    keys: { performance: 5 },
    examples: ["will my website be fast", "page speed", "core web vitals"],
    answer: "Speed is part of the design. We optimise images, fonts and scripts and keep animations lightweight so pages load quickly on real phones and networks.",
  },
  {
    id: "accessibility",
    keys: { accessibility: 5 },
    examples: ["is the website accessible", "do you follow wcag"],
    answer: "We build with semantic HTML, keyboard support, visible focus states, labels, contrast and reduced-motion support in mind.",
  },
  {
    id: "security",
    keys: { security: 5 },
    examples: ["is the website secure", "do you provide ssl", "what about backups"],
    answer:
      "Sites are served over HTTPS (SSL is typically free with modern hosting). Simple, static-first builds also reduce attack surface. Ongoing backups and monitoring can be part of a maintenance arrangement.",
  },
  {
    id: "workspace",
    keys: { workspace: 5 },
    examples: ["can you set up business email", "email with my domain"],
    answer:
      "Yes, business email setup is part of the project. We create a professional address on your domain (like hello@yourbrand.com), configure the DNS records for reliable delivery and hand it over with login guidance. A paid mailbox plan, if you choose one, is bought directly from the provider.",
    link: { label: "See how it works", href: "/services#stages" },
  },
  {
    id: "analytics",
    keys: { analytics: 5 },
    examples: ["can you add google analytics", "will i see visitor stats"],
    answer: "Yes, we can add analytics (including privacy-friendly options) so you can see visitors and conversions. It's set up only if you want it, and your privacy policy is updated to match.",
  },
  {
    id: "marketing",
    keys: { marketing: 5 },
    examples: ["do you do social media marketing", "can you run ads", "instagram marketing"],
    answer:
      "We don't run ads or social media management. We focus on building a website that converts the traffic your marketing brings — and we're happy to make it campaign-ready (landing pages, tracking, fast load times).",
    chips: ["Landing pages", "SEO"],
  },
  {
    id: "whatsapp",
    keys: { whatsapp: 5 },
    examples: ["can you add whatsapp button", "whatsapp integration", "orders on whatsapp"],
    answer: "Absolutely — a WhatsApp click-to-chat button or pre-filled order message is a simple, popular addition. Deeper WhatsApp Business API integrations are scoped separately.",
  },
  {
    id: "chatbot",
    keys: { chatbot: 4, ai: 3 },
    examples: ["can you add a chatbot to my website", "can you build an ai assistant like this", "ai features"],
    answer:
      "Yes. We can add an assistant like this one to your site. It runs in the visitor's browser, so it is fast and private.",
    chips: ["Plan my project"],
  },
  {
    id: "booking",
    keys: { booking: 5 },
    examples: ["can you add appointment booking", "online reservations", "booking system"],
    answer: "Yes, from a simple booking form to calendar scheduling through a trusted tool such as Calendly. Tell me how your customers book today and I can plan around it.",
    chips: ["Plan my project"],
  },
  {
    id: "multilingual",
    keys: { multilingual: 5 },
    examples: ["can the website be in hindi", "multiple languages", "bilingual website"],
    answer: "Yes, we can build in more than one language, for example English with Hindi or Kannada. You usually provide the translations and we set up the language switch.",
  },
  {
    id: "maps",
    keys: { maps: 5 },
    examples: ["can you add google maps", "show our location on a map"],
    answer: "Sure — an embedded map with directions is a quick addition, and is included in most business sites' contact page.",
  },
  {
    id: "shopify",
    keys: { shopify: 5 },
    examples: ["do you work with shopify", "shopify store design"],
    answer: "We build static websites only, so we don't set up Shopify or other online stores. We can design a static product showcase that links to your existing store, or a catalogue site with enquiry and WhatsApp buttons.",
    chips: ["Business websites", "Plan my project"],
  },
  {
    id: "legal",
    keys: { legal: 5 },
    examples: ["do you sign a contract", "will you sign an nda", "agreement"],
    answer: "Yes. Every project has a written agreement covering scope, timeline and payments, and we are happy to sign a reasonable NDA.",
    link: { label: "Read our terms", href: site.termsUrl },
  },
  {
    id: "privacy",
    keys: { privacy: 5 },
    examples: ["what do you do with my data", "privacy policy", "is my data safe"],
    answer: "This website doesn't track you or store form submissions. This chat runs in your browser and nothing you type is sent to a server.",
    link: { label: "Privacy policy", href: site.termsUrl },
  },
  {
    id: "ownership",
    keys: { ownership: 5 },
    examples: ["will i own the website", "do i get the source code", "who owns the design"],
    answer: "Once the project is paid in full, the final website and its design are yours. Third-party components keep their own licences. Details are in the agreement.",
  },
  {
    id: "meeting",
    keys: { meeting: 5 },
    examples: ["can we have a call", "schedule a meeting", "google meet", "do you offer offline consultation", "can we meet in person"],
    answer: "Of course — offline consultation is available. We can meet in person, or set up a video or phone call if that's easier. Send us a quick message with your project details and preferred times.",
    link: { label: "Contact us", href: site.contactUrl },
  },
  {
    id: "hours",
    keys: { hours: 5 },
    examples: ["what are your working hours", "are you available on weekends", "when do you reply"],
    answer: "We work Monday to Saturday, 10 AM to 7 PM IST, except public holidays. For a tight deadline, mention the date in your message.",
  },
  {
    id: "location",
    keys: { location: 5 },
    examples: ["where are you located", "where is your office", "which city are you in", "can I come to your office"],
    answer: "We're based in Bengaluru, India, and work with clients everywhere. Offline consultation is available — we're happy to meet in person, or over a video or phone call if that's easier.",
    link: { label: "Book a consultation", href: site.contactUrl },
    chips: ["Do you work with international clients?"],
  },
  {
    id: "training",
    keys: { training: 5 },
    examples: ["will you teach me to use the website", "handover training"],
    answer: "Yes — at handover we walk you through anything you'll manage yourself and share the relevant project details as agreed.",
  },
  {
    id: "migration",
    keys: { migration: 5 },
    examples: ["can you move my website from wix", "migrate my old site"],
    answer: "Yes. We can rebuild and migrate content from your current platform, keeping important URLs in mind so you don't lose search visibility.",
    chips: ["Website revamp"],
  },
  {
    id: "motion3d",
    keys: { motion3d: 5 },
    examples: ["can you add 3d animations", "interactive website", "animations like this site"],
    answer: "Yes — tasteful motion, scroll animations and even 3D (like this homepage) are our speciality. We keep them performance-friendly and respect reduced-motion settings.",
    chips: ["Plan my project", "Show me your work"],
  },
  {
    id: "static",
    keys: { static: 6 },
    examples: ["what is a static website", "why do you only build static sites", "is a static website good enough"],
    answer: "A **static website** is pre-built into fast, secure pages served from a global CDN — no server or database to hack, crash or maintain. That means:\n• Near-instant load times (excellent speed scores)\n• Very low hosting cost\n• Excellent SEO and reliability\nForms, bookings, payments links and chat are added with trusted third-party tools.",
    chips: ["What's included?", "Plan my project"],
  },
  {
    id: "industries",
    keys: { industry: 6 },
    examples: ["do you work with my industry", "have you built for restaurants", "can you make a site for a clinic"],
    answer: "Yes — we design for almost any business: clinics, restaurants, real estate, schools, salons, gyms, law and CA firms, manufacturers, NGOs, hotels, creators and startups. Every site is crafted around your audience, not a template.",
    chips: ["Plan my project", "Show me your work"],
    link: { label: "See our work", href: site.workUrl },
  },
  {
    id: "warranty",
    keys: { warranty: 6 },
    examples: ["do you fix bugs after launch", "is there a warranty", "what if something breaks"],
    answer: "Yes. For **30 days after launch** we fix defects in our own work at no cost. That covers anything that doesn't work as agreed. New features and content changes are quoted separately.",
    chips: ["Maintenance", "What's included?"],
  },
  {
    id: "forms",
    keys: { forms: 6 },
    examples: ["where do form submissions go", "how will i get enquiries", "contact form emails"],
    answer: "Enquiry forms deliver straight to your **email** (and optionally WhatsApp or a Google Sheet) through a trusted form service — no backend needed. You get every lead instantly.",
    chips: ["Can you add WhatsApp?"],
  },
  {
    id: "newsletter",
    keys: { newsletter: 6 },
    examples: ["can people subscribe to a newsletter", "email signup form", "mailing list"],
    answer: "Yes — we add a signup form connected to Mailchimp, Brevo, ConvertKit or similar, so subscribers land directly in your mailing list.",
  },
  {
    id: "donate",
    keys: { donate: 6 },
    examples: ["can people donate on the website", "donation page for ngo", "fundraising"],
    answer: "Yes — we design a clear donate page and link it to your payment provider (Razorpay, PayPal, UPI or a fundraising platform). The payment itself happens securely on their side.",
    chips: ["Plan my project"],
  },
  {
    id: "brochure",
    keys: { brochure: 6 },
    examples: ["can visitors download our brochure", "add pdf downloads", "company profile pdf"],
    answer: "Yes — brochures, price lists, menus or company profiles can be added as fast, trackable PDF downloads.",
  },
  {
    id: "careers",
    keys: { careers: 6 },
    examples: ["can we add a careers page", "job openings listing", "we are hiring"],
    answer: "Yes — a careers page with open roles and an application form (or a link to your hiring tool) is a simple static addition.",
    chips: ["Plan my project"],
  },
  {
    id: "testimonials",
    keys: { testimonials: 6 },
    examples: ["show customer reviews", "add google reviews", "testimonials section"],
    answer: "Yes — we design testimonial sections and can embed your Google reviews or ratings, which builds trust and helps conversions.",
  },
  {
    id: "events",
    keys: { events: 6 },
    examples: ["can i list upcoming events", "class timetable on the site", "festival calendar"],
    answer: "Yes — events, schedules and timetables are designed as clean listings that are easy to update (via a simple CMS if you'd like to edit them yourself).",
    chips: ["Can I edit content myself?"],
  },
  {
    id: "menu",
    keys: { menu: 6 },
    examples: ["can you add our restaurant menu", "digital menu with qr", "food menu page"],
    answer: "Yes — a beautiful, mobile-first menu page (plus a QR code for tables) that you can update via a simple CMS. Ordering can link out to Swiggy, Zomato or WhatsApp.",
    chips: ["Plan my project"],
  },
  {
    id: "listings",
    keys: { listings: 6 },
    examples: ["can you show property listings with filters", "product listing with filter", "search and filter"],
    answer: "Yes — static sites can still have listings with fast filtering and sorting (properties, products, courses). Content is managed via a CMS or a simple file.",
    chips: ["Plan my project"],
  },
  {
    id: "darkmode",
    keys: { darkmode: 6 },
    examples: ["can the site have dark mode", "light and dark theme"],
    answer: "Yes — we can add a dark/light theme toggle that respects the visitor's system setting.",
  },
  {
    id: "gbp",
    keys: { gbp: 6, seo: 1 },
    examples: ["can you set up google business profile", "google my business listing"],
    answer: "We connect your website to your **Google Business Profile** and set up local SEO basics (schema, map, consistent NAP) so you show up in local searches.",
    chips: ["Advanced SEO"],
  },
  {
    id: "reply",
    keys: { reply: 6 },
    examples: ["how soon will you reply", "how fast do you respond"],
    answer: "We usually reply within a couple of working days. If you have a deadline, mention it in your message.",
    chips: ["Contact you"],
    link: { label: "Start a project", href: site.contactUrl },
  },
  {
    id: "tour",
    keys: { tour: 6 },
    examples: ["can you add a 360 virtual tour", "property walkthrough video"],
    answer: "Yes — 360° and virtual tours (Matterport, Google Street View or a video walkthrough) embed smoothly into a static site.",
  },
  {
    id: "countdown",
    keys: { countdown: 6 },
    examples: ["coming soon page with countdown", "collect emails before launch", "waitlist page"],
    answer: "Yes — a launch or coming-soon page with a countdown and waitlist signup is one of our quickest builds, often ready within a week.",
    chips: ["Landing pages"],
  },
  {
    id: "pwa",
    keys: { pwa: 6 },
    examples: ["can the website be installed like an app", "progressive web app"],
    answer: "Yes — we can make your static site an installable **PWA** with an app icon and offline-friendly pages. For native app-store apps, we can recommend partners.",
    chips: ["Do you build apps?"],
  },
  {
    id: "qr",
    keys: { qr: 6 },
    examples: ["can you give a qr code for my website", "qr code for brochure"],
    answer: "Of course — we'll hand over high-resolution QR codes for your site or specific pages, ready for print.",
  },
  {
    id: "social",
    keys: { social: 6 },
    examples: ["can you show our instagram feed", "add social media links", "embed reels"],
    answer: "Yes — we can embed your Instagram feed or reels and add social links, styled to match your site and lazy-loaded so they don't slow it down.",
  },
  {
    id: "compare",
    keys: { compare: 6 },
    examples: ["why choose you over a freelancer", "why not use wix", "are you better than squarespace"],
    answer: "Website builders give you a template that many other businesses also use. We design yours from scratch and code it by hand, so it loads fast and looks like your brand. You also deal directly with the two people making it, with the scope agreed in writing.",
    chips: ["What's included?", "Show me your work"],
  },
];
