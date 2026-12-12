/**
 * ─────────────────────────────────────────────────────────────
 *  CRAFTO ASSISTANT — a lightweight, on-device conversational engine.
 *  • Normalises text (synonyms, light stemming, typo tolerance)
 *  • Scores intents with weighted keywords + phrase similarity
 *  • Keeps short-term context (follow-ups, pending questions)
 *  • Hands project descriptions to the analyzer for estimates
 *  • Understands meaning, not just keywords, with an on-device
 *    sentence model (lib/ai/semantic.ts) once it has loaded
 *  • Declines abusive messages politely (lib/ai/moderation.ts)
 *  No network calls, no API keys — everything runs in the browser.
 * ─────────────────────────────────────────────────────────────
 */
import { site, offer, nav } from "@/lib/site";
import { services, faqs, process } from "@/lib/services";
import { projects } from "@/lib/projects";
import { founders } from "@/lib/founders";
import { analyzeProject, estimateToText, hasProjectSignal, type Estimate, nextIdeas } from "./estimator";
import { SYNONYMS as DICT_SYNONYMS, KNOWLEDGE } from "./dictionary";
import { moderate, boundaryReply } from "./moderation";
import { bestMatch, detectFeatures, getSemanticStatus } from "./semantic";

export type ChatAction =
  | { kind: "navigate"; label: string; href: string }
  | { kind: "preview"; label: string; slug: string }
  | { kind: "prefill"; label: string; estimate: Estimate; description: string }
  | { kind: "copy"; label: string; text: string }
  | { kind: "link"; label: string; href: string };

export type BotReply = { text: string; actions?: ChatAction[]; chips?: string[]; estimate?: Estimate; /** Project slugs to show as cards */ projects?: string[] };

export type Context = {
  lastIntent?: string;
  awaiting?: "description";
  lastEstimate?: Estimate;
  lastDescription?: string;
  name?: string;
  turns: number;
  /** Times the visitor sent abusive messages */
  strikes?: number;
};

/** What the on-device model understood (optional — the engine works without it). */
export type Hint = { intent?: string; sim?: number; features?: string[]; /** Best guess, even when unsure */ near?: string };

/* ───────── text normalisation ───────── */

const BASE_SYNONYMS: Record<string, string> = {
  cost: "price", costs: "price", pricing: "price", prices: "price", charge: "price", charges: "price", fee: "price", fees: "price",
  rate: "price", rates: "price", expensive: "price", cheap: "price", affordable: "price", budget: "price", quote: "price", quotation: "price", much: "price",
  rupees: "price", inr: "price", "₹": "price", money: "price", pay: "payment", paying: "payment", advance: "payment", installment: "payment", invoice: "payment",
  long: "time", duration: "time", weeks: "time", week: "time", days: "time", deadline: "time", fast: "time", quick: "time", quickly: "time", soon: "time", timeline: "time", delivery: "time",
  ecommerce: "ecommerce", "e-commerce": "ecommerce", shop: "ecommerce", store: "ecommerce", shopify: "ecommerce", woocommerce: "ecommerce", cart: "ecommerce", sell: "ecommerce", products: "ecommerce",
  redesign: "revamp", redo: "revamp", refresh: "revamp", outdated: "revamp", rebuild: "revamp", revamping: "revamp",
  landing: "landing", campaign: "landing", squeeze: "landing",
  examples: "work", portfolio: "work", showcase: "work", projects: "work", samples: "work", previous: "work", clients: "work",
  founders: "team", founder: "team", people: "team", owner: "team", owners: "team", who: "team", team: "team",
  mobile: "responsive", phone: "responsive", phones: "responsive", tablet: "responsive", responsive: "responsive", ipad: "responsive",
  host: "hosting", hosting: "hosting", server: "hosting", domain: "domain", domains: "domain", godaddy: "domain",
  maintain: "maintenance", maintenance: "maintenance", support: "maintenance", updates: "maintenance", update: "maintenance",
  seo: "seo", google: "seo", ranking: "seo", rank: "seo", search: "seo",
  revision: "revisions", revisions: "revisions", changes: "revisions", edits: "revisions",
  hi: "hello", hey: "hello", hello: "hello", hola: "hello", namaste: "hello", yo: "hello",
  thanks: "thanks", thank: "thanks", thx: "thanks", ty: "thanks", great: "thanks", awesome: "thanks", cool: "thanks",
  bye: "bye", goodbye: "bye", later: "bye",
  contact: "contact", email: "contact", mail: "contact", call: "contact", talk: "contact", human: "contact", reach: "contact", whatsapp: "contact", hire: "contact",
  process: "process", steps: "process", workflow: "process", collaborate: "process", collaboration: "process", approach: "process",
  include: "included", includes: "included", included: "included", deliverables: "included", package: "included", get: "included",
  tech: "stack", technology: "stack", technologies: "stack", stack: "stack", react: "stack", nextjs: "stack", next: "stack", wordpress: "stack", framework: "stack", tailwind: "stack",
  abroad: "international", outside: "international", international: "international", usa: "international", uk: "international", country: "international", countries: "international", overseas: "international",
  estimate: "estimate", estimation: "estimate", calculate: "estimate", calculator: "estimate", analyse: "estimate", analyze: "estimate", plan: "estimate",
};

const SYNONYMS: Record<string, string> = { ...BASE_SYNONYMS, ...DICT_SYNONYMS };

const STOP = new Set("a an the is are am be to of for in on at it i me my we our you your can could would should do does did with and or about please tell what how which this that there have has will just".split(" "));

function stem(w: string) {
  if (w.length <= 4) return w;
  return w.replace(/(ings|ing|edly|ed|ies|es|s|ly)$/, (m) => (m === "ies" ? "y" : ""));
}

function canon(w: string) {
  return SYNONYMS[w] ?? SYNONYMS[stem(w)] ?? stem(w);
}

let VOCAB: string[] | null = null;
const knownWord = new Set<string>();
function vocab() {
  if (VOCAB) return VOCAB;
  const words = new Set<string>(Object.keys(SYNONYMS));
  INTENTS.forEach((i) => {
    Object.keys(i.keys).forEach((k) => words.add(k));
    i.examples.forEach((e) => e.toLowerCase().split(/[^a-z0-9]+/).forEach((w) => w && words.add(w)));
  });
  words.forEach((w) => knownWord.add(w));
  VOCAB = [...words].filter((w) => w.length >= 3);
  return VOCAB;
}

/** Typo correction against everything the assistant knows ("pirce" → "price"). */
function correct(w: string) {
  if (w.length < 4 || /\d/.test(w)) return w;
  const v = vocab();
  if (knownWord.has(w) || knownWord.has(stem(w))) return w;
  const max = w.length >= 7 ? 2 : 1;
  let best = w,
    bestD = max + 1;
  for (const cand of v) {
    if (Math.abs(cand.length - w.length) > max) continue;
    const d = lev(w, cand);
    if (d < bestD) {
      bestD = d;
      best = cand;
      if (d === 1 && max === 1) break;
    }
  }
  return bestD <= max ? best : w;
}

export function tokens(text: string) {
  return text
    .toLowerCase()
    .replace(/\b(kitna|kitne|kitni)\s+(time|samay|din|hafte|weeks?|days?)\b|\bkab tak\b/g, " how long ")
    .replace(/\bbreak(ing)?[\s-]*(down|up)\b|\bbreakup\b/g, " breakdown ")
    .replace(/\b(business|professional|company|domain|custom)\s+e-?mails?\b|\be-?mail\s+(setup|set up|account|id|manag\w*|hosting)\b|\bset\s*up\s+(an?\s+)?e-?mail\b/g, " workspace ")
    .replace(/₹/g, " ₹ ")
    .replace(/[^a-z0-9₹\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => canon(correct(w)));
}

function lev(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      // swapped letters ("pirce" → "price") count as one edit
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
    }
  return dp[a.length][b.length];
}

/* ───────── intents ───────── */

type Intent = {
  id: string;
  keys: Record<string, number>;
  examples: string[];
  reply: (ctx: Context, input: string) => BotReply;
};

/** One intent per client project, written from lib/projects.ts, so new work is known automatically. */
const projectIntent = (p: (typeof projects)[number]): Intent => {
  const name = p.short.toLowerCase();
  return {
    id: `client-${p.slug}`,
    keys: { [name.split(" ")[0]]: 9 },
    examples: [`tell me about ${name}`, `what did you build for ${name}`, `${name} website`],
    reply: () => ({
      text: `**${p.title}**, ${p.client.location}\n${p.client.intro}\n\nWhat we focused on:\n${p.designNotes.map((d) => `• ${d}`).join("\n")}`,
      projects: [p.slug],
      actions: [
        { kind: "link", label: "Visit the live site", href: p.liveUrl },
        { kind: "preview", label: "Quick preview", slug: p.slug },
      ],
      chips: ["I want something similar", "Show me your work", "Plan my project"],
    }),
  };
};

const svc = (slug: string) => services.find((s) => s.slug === slug)!;
const svcReply = (slug: string): BotReply => {
  const s = svc(slug);
  return {
    text: `**${s.title}** — ${s.intro}\n\nWhat's covered:\n${s.points.slice(0, 5).map((p) => `• ${p.title}: ${p.text}`).join("\n")}${s.note ? `\n\nNote: ${s.note}` : ""}`,
    actions: [{ kind: "navigate", label: `Read more about ${s.title}`, href: `/services#${s.slug}` }],
    chips: ["How do quotes work?", "How long does it take?", "Plan my project"],
  };
};

const INTENTS: Intent[] = [
  {
    id: "greeting",
    keys: { hello: 3, morning: 2, evening: 2 },
    examples: ["hi", "hello there", "hey", "good morning"],
    reply: (ctx) => ({
      text: ctx.turns > 1 ? "Hey again! What else can I help you with?" : `Hi! I'm the ${site.shortName} assistant. Tell me about your business and I'll suggest the pages, features and timeline for your website. You can also ask me anything about the studio.`,
      chips: ["Plan my project", "What do you offer?", "How do quotes work?", "Show me your work"],
    }),
  },
  {
    id: "capabilities",
    keys: { assistant: 3, bot: 3, ai: 3, you: 1, capable: 2, help: 2 },
    examples: ["what can you do", "who are you", "are you a bot", "are you ai", "how can you help"],
    reply: () => ({
      text: `I'm an AI assistant that runs inside your browser, so nothing you type is sent anywhere. I can:\n• Turn a rough idea into a website plan, and change it as you go\n• Answer questions about our services, process and timelines\n• Show you the websites we've built\n• Fill in the contact form for you\nYou can type in English or Hinglish.`,
      chips: ["Plan my project", "How do quotes work?", "Contact the team"],
    }),
  },
  {
    id: "pricing",
    keys: { price: 4, starting: 2, minimum: 2, "₹": 2 },
    examples: ["how do quotes work", "how much does a website cost", "what is your price", "what are your rates", "what is the starting price", "is it expensive"],
    reply: (ctx) =>
      ctx.lastEstimate
        ? {
            text: `The team quotes that one for you, because a number guessed in a chat wouldn't be fair to you. Your plan is ready to send: **${ctx.lastEstimate.summary}**\n\nAfter a short conversation you get the scope, timeline and cost in writing.`,
            actions: [{ kind: "prefill", label: "Send my plan for a quote", estimate: ctx.lastEstimate, description: ctx.lastDescription ?? "" }],
            chips: ["What's included?", "How long will it take?", "How do payments work?"],
          }
        : {
            text: `Every project is quoted individually, so there's no fixed price list. It depends on how many pages you need, which features, and whether your content is ready.\n\nAfter one short conversation you get the scope, timeline and cost **in writing**, and nothing starts until you agree. If we plan your project here first, the quote comes quicker.`,
            actions: [{ kind: "navigate", label: "Ask for a quote", href: "/contact" }],
            chips: ["Plan my project", "What's included?", "What's not included?"],
          },
  },
  {
    id: "included",
    keys: { included: 4, starter: 2, basic: 1 },
    examples: ["what is included", "what do i get", "what's in the package", "deliverables"],
    reply: () => ({
      text: `Every website includes:\n${offer.included.map((i) => `• ${i}`).join("\n")}\n\nWe confirm the exact list in writing before we begin.`,
      actions: [{ kind: "navigate", label: "See it on the services page", href: "/services#included" }],
      chips: ["What's not included?", "Plan my project", "How long does it take?"],
    }),
  },
  {
    id: "excluded",
    keys: { not: 2, excluded: 4, extra: 3, separately: 3, hidden: 3, additional: 2 },
    examples: ["what is not included", "any extra charges", "hidden costs", "what costs extra"],
    reply: () => ({
      text: `These are arranged separately:\n${offer.notIncluded.map((i) => `• ${i}`).join("\n")}\n\nAnything that applies to you is listed in your quote, so there are no surprises later.`,
      chips: ["Do you provide hosting?", "Plan my project"],
    }),
  },
  {
    id: "timeline",
    keys: { time: 4, take: 2, ready: 2, launch: 2 },
    examples: ["how long does a website take", "how fast can you deliver", "when will it be ready", "what is the timeline"],
    reply: (ctx) => ({
      text: ctx.lastEstimate
        ? `For the project you described, a typical timeline is **${ctx.lastEstimate.weeks[0]}–${ctx.lastEstimate.weeks[1]} weeks**, depending on how quickly content and feedback come in.`
        : `A focused starter website usually takes **2–4 weeks**. Landing pages can be quicker (around 1–2 weeks); larger sites or extra integrations take a little longer. The biggest factor is usually how quickly content and feedback arrive.`,
      chips: ctx.lastEstimate ? ["Send this to the team", "How do quotes work?"] : ["Plan my project", "What's your process?"],
    }),
  },
  {
    id: "services",
    keys: { service: 4, offer: 3, do: 1, provide: 2, build: 1 },
    examples: ["what services do you offer", "what do you do", "what can you build", "your services"],
    reply: () => ({
      text: `We offer:\n${services.map((s) => `• **${s.title}** — ${s.short}`).join("\n")}`,
      actions: [{ kind: "navigate", label: "Explore services", href: "/services" }],
      chips: ["Business websites", "Landing pages", "Website revamp", "How do quotes work?"],
    }),
  },
  { id: "svc-design", keys: { design: 3, ui: 2, ux: 2, figma: 2, layout: 1 }, examples: ["website design", "do you do ui ux design"], reply: () => svcReply("website-design") },
  { id: "svc-dev", keys: { development: 3, develop: 3, code: 2, coding: 2, developer: 2 }, examples: ["website development", "do you code websites"], reply: () => svcReply("website-development") },
  { id: "svc-landing", keys: { landing: 5 }, examples: ["landing page", "do you make landing pages"], reply: () => svcReply("landing-pages") },
  {
    id: "svc-ecom",
    keys: { ecommerce: 5, online: 1 },
    examples: ["ecommerce website", "online store", "can you build a shop"],
    reply: () => ({
      text: "We build **static websites only** — fast, secure and low-maintenance — so we don't build online stores, carts or payment checkouts.\n\nWhat we can do for products:\n• A beautiful product **showcase or catalogue site** with enquiry or WhatsApp buttons\n• Link out to your existing store or marketplace listing\n• A launch landing page that drives orders to your sales channel",
      actions: [{ kind: "navigate", label: "Business websites", href: "/services#business-websites" }],
      chips: ["Product catalogue for my brand", "What's included?", "Plan my project"],
    }),
  },
  { id: "svc-revamp", keys: { revamp: 5, existing: 2, old: 2 }, examples: ["redesign my website", "revamp old site"], reply: () => svcReply("website-revamp") },
  { id: "svc-business", keys: { business: 3, company: 2, corporate: 2, small: 1 }, examples: ["business website", "company website"], reply: () => svcReply("business-websites") },
  {
    id: "process",
    keys: { process: 5, work: 1, start: 1, how: 1 },
    examples: ["what is your process", "how do you work", "how does it work", "what are the steps"],
    reply: () => ({
      text: `Our process is simple:\n${process.map((p) => `**${p.step} ${p.title}** — ${p.text}`).join("\n")}`,
      actions: [{ kind: "navigate", label: "See the full collaboration journey", href: "/services#collaboration" }],
      chips: ["What happens after I contact you?", "How long does it take?"],
    }),
  },
  {
    id: "work",
    keys: { work: 4, see: 1, show: 2, case: 2, study: 1 },
    examples: ["show me your work", "do you have examples", "portfolio", "previous projects", "who have you worked for", "who are your clients"],
    reply: () => ({
      text: `We've designed and built ${projects.length === 2 ? "two" : projects.length} client websites, ${projects.length === 2 ? "both" : "all"} live right now:`,
      projects: projects.map((p) => p.slug),
      actions: [{ kind: "navigate", label: "See all work", href: "/showcase" }],
      chips: [...projects.map((p) => `Tell me about ${p.short}`), "Plan my project"],
    }),
  },
  {
    id: "team",
    keys: { team: 4, about: 2, studio: 2, behind: 2 },
    examples: ["who are the founders", "who is behind this studio", "about you", "who runs this"],
    reply: () => ({
      text: `${site.name} is an independent studio founded by **${founders.map((f) => f.name).join("** and **")}**. You work directly with the people designing and building your site — no middlemen.`,
      actions: [{ kind: "navigate", label: "Meet the founders", href: "/about" }],
      chips: ["What makes you different?", "Contact the team"],
    }),
  },
  {
    id: "different",
    keys: { different: 4, why: 3, choose: 3, better: 2, unique: 2 },
    examples: ["why should i choose you", "what makes you different", "why you"],
    reply: () => ({
      text: `What sets us apart:\n• Direct collaboration with the founders\n• Custom design for your brand, never a template\n• Scope, timeline and cost agreed in writing\n• Fast, accessible, modern development\n• Attention to detail in every state and screen`,
      chips: ["Show me your work", "How do quotes work?"],
    }),
  },
  {
    id: "hosting",
    keys: { hosting: 5, domain: 4 },
    examples: ["do you provide hosting", "do i need a domain", "can you help with domain"],
    reply: () => ({ text: faqs.find((f) => f.q.includes("hosting"))!.a + " We can help connect your domain during launch.", chips: ["What's not included?", "Maintenance"] }),
  },
  { id: "maintenance", keys: { maintenance: 5, later: 1 }, examples: ["do you provide maintenance", "can i update later", "support after launch"], reply: () => ({ text: `${faqs.find((f) => f.q.includes("maintenance"))!.a} ${faqs.find((f) => f.q.includes("update the website"))!.a}`, chips: ["How do quotes work?", "Contact the team"] }) },
  { id: "responsive", keys: { responsive: 5, work: 1 }, examples: ["will it work on mobile", "is it responsive"], reply: () => ({ text: "Yes — every site we build is designed and tested for phones, tablets, laptops and large screens. Mobile layouts are designed intentionally, not just shrunk down.", chips: ["SEO", "How do quotes work?"] }) },
  { id: "seo", keys: { seo: 5 }, examples: ["do you do seo", "will i rank on google"], reply: () => ({ text: "Every website includes a basic SEO setup: semantic markup, page titles and descriptions, sitemap, robots, social previews and fast performance. Ongoing SEO campaigns or advanced strategy can be scoped separately. No one can honestly guarantee rankings, but we give you a strong technical foundation.", chips: ["What's included?", "Plan my project"] }) },
  { id: "revisions", keys: { revisions: 5 }, examples: ["how many revisions", "can i request changes"], reply: () => ({ text: "Revisions are included within the agreed scope — the number of rounds is stated in your proposal. We collect consolidated, structured feedback at each milestone so changes are efficient. We don't promise unlimited revisions, but we do promise to listen.", chips: ["What's your process?"] }) },
  { id: "payment", keys: { payment: 5 }, examples: ["how do payments work", "do you take advance", "payment terms"], reply: () => ({ text: "Typically an advance confirms the project slot, with the balance due at agreed milestones or before launch. Exact terms are written into your proposal before work starts.", actions: [{ kind: "navigate", label: "Read terms", href: "/terms-and-conditions" }], chips: ["How do quotes work?"] }) },
  { id: "international", keys: { international: 5, india: 1 }, examples: ["do you work with clients outside india", "can you work with international clients"], reply: () => ({ text: faqs.find((f) => f.q.includes("outside India"))!.a, chips: ["Contact the team", "How do quotes work?"] }) },
  { id: "stack", keys: { stack: 5 }, examples: ["what technology do you use", "do you use wordpress", "react or wordpress"], reply: () => ({ text: "We usually build with modern, well-supported tools — Next.js, React, TypeScript and Tailwind CSS — with motion via GSAP/Framer Motion and 3D via Three.js where it adds value. Every site we deliver is a static website — fast, secure and cheap to host. We recommend whatever fits your goals.", chips: ["Plan my project", "Show me your work"] }) },
  {
    id: "contact",
    keys: { contact: 5, start: 2, project: 1, hire: 3 },
    examples: ["how can i contact you", "i want to talk to someone", "start a project", "what's your email"],
    reply: () => ({
      text: `You can reach us at **${site.email}**, or use the contact form — it prepares a ready-to-send email in Gmail for you. After you get in touch, we'll reply to arrange a short call and then share a written scope and quote.`,
      actions: [
        { kind: "navigate", label: "Open the contact form", href: "/contact" },
        { kind: "copy", label: "Copy email address", text: site.email },
      ],
      chips: ["Plan my project first"],
    }),
  },
  {
    id: "after-contact",
    keys: { after: 3, happens: 3, next: 2 },
    examples: ["what happens after i contact you", "what are the next steps"],
    reply: () => ({ text: faqs.find((f) => f.q.startsWith("What happens"))!.a, actions: [{ kind: "navigate", label: "Contact us", href: "/contact" }] }),
  },
  {
    id: "estimate",
    keys: { estimate: 5, need: 1, want: 1, idea: 2, similar: 5 },
    examples: ["plan my project", "estimate my project", "can you plan my website", "i want something similar", "i have a project idea"],
    reply: () => ({
      text: "Happy to. What does your business do, and what should the website help with? One sentence is enough, for example: *A website for my bakery with a menu, WhatsApp orders and a gallery.*",
      chips: ["Product catalogue for my clothing brand", "Landing page for a SaaS launch", "Redesign my clinic website with bookings"],
    }),
  },
  { id: "thanks", keys: { thanks: 5 }, examples: ["thank you", "thanks a lot", "great"], reply: () => ({ text: "You're welcome! Anything else I can help with?", chips: ["Plan my project", "Contact the team"] }) },
  { id: "bye", keys: { bye: 5 }, examples: ["bye", "see you"], reply: () => ({ text: "Thanks for stopping by — whenever you're ready, we'd love to hear about your project. 👋", actions: [{ kind: "navigate", label: "Start a project", href: "/contact" }] }) },
];

projects.forEach((p) => INTENTS.push(projectIntent(p)));
KNOWLEDGE.forEach((k) =>
  INTENTS.push({
    id: k.id,
    keys: k.keys,
    examples: k.examples,
    reply: () => ({
      text: k.answer,
      chips: k.chips ?? ["Plan my project", "Contact the team"],
      actions: k.link ? [{ kind: "navigate", label: k.link.label, href: k.link.href }] : undefined,
    }),
  })
);

/* ───────── navigation intent ───────── */
function navigationReply(input: string): BotReply | null {
  const t = input.toLowerCase();
  if (!/\b(go|take|open|navigate|show|visit|bring)\b/.test(t)) return null;
  const target = [...nav, { label: "Privacy", href: "/privacy-policy" }, { label: "Terms", href: "/terms-and-conditions" }].find((n) =>
    t.includes(n.label.toLowerCase())
  );
  if (target) return { text: `Sure — taking you to **${target.label}**.`, actions: [{ kind: "navigate", label: `Go to ${target.label}`, href: target.href }] };
  const proj = projects.find((p) => t.includes(p.short.toLowerCase().split(" ")[0]));
  if (proj) return { text: `Here's **${proj.title}**. ${proj.summary}`, projects: [proj.slug], chips: ["I want something similar", "Plan my project"], actions: [{ kind: "link", label: "Visit the live site", href: proj.liveUrl }, { kind: "preview", label: "Quick preview", slug: proj.slug }, { kind: "navigate", label: "Open case study", href: `/showcase/${proj.slug}` }] };
  return null;
}

/* ───────── scoring ───────── */
const exampleTokens = INTENTS.map((i) => i.examples.map((e) => new Set(tokens(e).filter((w) => !STOP.has(w)))));

function score(input: string) {
  const tk = tokens(input).filter((w) => !STOP.has(w));
  const set = new Set(tk);
  return INTENTS.map((intent, idx) => {
    let s = 0;
    for (const [k, w] of Object.entries(intent.keys)) {
      if (set.has(k)) s += w;
      else if (k.length >= 5 && tk.some((t) => t.length >= 4 && lev(t, k) <= 1)) s += w * 0.7; // typo tolerance
    }
    let best = 0;
    for (const ex of exampleTokens[idx]) {
      if (!ex.size) continue;
      let inter = 0;
      ex.forEach((w) => set.has(w) && inter++);
      best = Math.max(best, inter / (ex.size + set.size - inter || 1));
    }
    return { intent, s: s + best * 6 };
  }).sort((a, b) => b.s - a.s);
}

/* ───────── on-device understanding ───────── */

/** Extra natural phrasings per intent (the model generalises from these). */
const PARAPHRASES: Record<string, string[]> = {
  greeting: ["hi there", "good morning", "hello, anyone here?"],
  pricing: ["how much will it cost me", "what's your rate for a website", "what's the damage for a small site", "is it expensive", "what do you charge"],
  timeline: ["how long will it take", "how quickly can you deliver", "when will my site be ready", "can you finish it in a week"],
  services: ["what kind of work do you do", "what can you build for me", "which services do you provide"],
  process: ["how do you work with clients", "what happens after I contact you", "walk me through the steps"],
  work: ["can I see some examples", "show me sites you have made", "do you have a portfolio"],
  team: ["who runs this studio", "who will build my website", "tell me about the founders"],
  contact: ["how can I reach you", "I want to talk to someone", "give me your email or phone"],
  estimate: ["help me plan my site", "i have an idea for a website", "work out what my website needs"],
  included: ["what do I get with a website", "what comes in the starting package"],
  excluded: ["what is not part of the price", "are there any hidden costs"],
  hosting: ["do you host the website", "who pays for the domain and hosting"],
  maintenance: ["can you look after the site after launch", "do you offer support later"],
  responsive: ["will it look good on phones", "does it work on mobile"],
  seo: ["will people find me on google", "do you do search engine optimisation"],
  payment: ["do I need to pay upfront", "how do payments work"],
  meeting: ["can we meet in person", "do you offer offline consultation", "can I visit your office", "can we have a call"],
  thanks: ["thank you so much", "that was helpful"],
  bye: ["see you later", "goodbye"],
};

let GROUPS: Record<string, string[]> | null = null;
function intentGroups() {
  if (GROUPS) return GROUPS;
  GROUPS = {};
  for (const i of INTENTS) GROUPS[i.id] = [...new Set([...i.examples, ...(PARAPHRASES[i.id] ?? [])])].slice(0, 10);
  return GROUPS;
}

/**
 * The assistant's main entry point: moderation → on-device understanding (when loaded) → engine.
 * Always resolves quickly — if the model isn't ready, the rule-based engine answers on its own.
 */
export async function respondSmart(input: string, ctx: Context): Promise<{ reply: BotReply; ctx: Context }> {
  const text = input.trim();
  const mod = moderate(text);
  if (mod.flagged) {
    const strikes = (ctx.strikes ?? 0) + 1;
    return {
      reply: { text: boundaryReply(strikes), chips: ["Plan my project", "How do quotes work?", "What do you offer?"] },
      ctx: { ...ctx, turns: ctx.turns + 1, strikes, awaiting: undefined },
    };
  }
  let hint: Hint | undefined;
  if (getSemanticStatus() === "ready" && text.length > 2) {
    try {
      const [m, features] = await Promise.all([bestMatch(text, intentGroups()), detectFeatures(text)]);
      hint = { features, near: m && m.score >= 0.3 ? m.id : undefined };
      if (m && m.score >= 0.45 && m.margin >= 0.04) Object.assign(hint, { intent: m.id, sim: m.score });
    } catch {
      hint = undefined;
    }
  }
  return respond(text, ctx, hint);
}

/* ───────── planning ───────── */

const QUESTION = /^(how|what|who|why|when|where|which|do|does|can|could|is|are|will|would|should)\b/i;

/** Is this message adjusting the plan on screen rather than asking a new question? */
function isPlanChange(text: string) {
  if (/\?\s*$/.test(text) || QUESTION.test(text)) return false;
  const opener = text.match(/^(?:please\s+|and\s+|ok(?:ay)?,?\s+)*(add|include|also|plus|with|without|no|remove|skip|drop|make it|change|i also|we also|i want|we want|don'?t)\b/i);
  if (opener) return /\bpages?\b/i.test(text) || analyzeProject(text).features.length > 0 || /^(remove|skip|drop|without|no|don'?t)$/i.test(opener[1]);
  return /\b\d{1,2}\s*pages?\b/i.test(text) && text.split(/\s+/).length <= 6;
}

function planReply(description: string, next: Context, hint?: Hint, before?: Estimate): { reply: BotReply; ctx: Context } {
  const est = analyzeProject(description, [...(hint?.features ?? []), ...(before?.features.map((f) => f.id) ?? [])]);
  let text = estimateToText(est);
  if (before) {
    const had = new Set(before.features.map((f) => f.id));
    const has = new Set(est.features.map((f) => f.id));
    const added = est.features.filter((f) => !had.has(f.id)).map((f) => f.label);
    const removed = before.features.filter((f) => !has.has(f.id)).map((f) => f.label);
    const pages = est.pageCount !== before.pageCount ? `now ${est.pageCount} page${est.pageCount === 1 ? "" : "s"}` : "";
    const changes = [added.length ? `added **${added.join(", ")}**` : "", removed.length ? `removed **${removed.join(", ")}**` : "", pages].filter(Boolean).join("; ");
    text = changes ? `Done: ${changes}. That comes to about **${est.weeks[0]}–${est.weeks[1]} weeks**.` : "That's already covered, so the plan stays the same.";
  } else if (next.name) text = `Thanks, ${next.name}. ${text}`;
  next.awaiting = undefined;
  next.lastEstimate = est;
  next.lastDescription = description;
  next.lastIntent = "analysis";
  return {
    reply: {
      text,
      estimate: est,
      actions: [{ kind: "prefill", label: "Send this to the team", estimate: est, description }],
      chips: [...nextIdeas(est), "How do quotes work?"],
    },
    ctx: next,
  };
}

/* ───────── public API ───────── */
export function respond(input: string, ctx: Context, hint?: Hint): { reply: BotReply; ctx: Context } {
  const text = input.trim();
  const next: Context = { ...ctx, turns: ctx.turns + 1 };
  if (!text) return { reply: { text: "Ask me anything about websites or your project." }, ctx: next };

  const nameMatch = text.match(/\b(?:i'?m|i am|my name is|this is)\s+([A-Z][a-z]+)/);
  if (nameMatch) next.name = nameMatch[1];

  // 1) Changes to a plan we already made: "add a blog", "no animations", "make it 8 pages"
  if (ctx.lastEstimate && ctx.lastDescription && isPlanChange(text)) {
    return planReply(`${ctx.lastDescription}\n${text}`, next, hint, ctx.lastEstimate);
  }

  // 2) Project description → planner (explicit wait state or strong signal)
  const asksSomething = /\?\s*$/.test(text) || QUESTION.test(text);
  const strong = score(text)[0];
  const waiting = next.awaiting === "description" && !((asksSomething || text.split(/\s+/).length <= 4) && strong.s >= 4);
  if (strong.intent.id.startsWith("client-") === false && (waiting || hasProjectSignal(text, hint?.features?.length ?? 0))) {
    const est = analyzeProject(text, hint?.features);
    const thin = !est.features.length && !est.industry && est.type === "Business website";
    if (thin && (!waiting || text.split(/\s+/).length < 3)) {
      next.awaiting = "description";
      next.lastIntent = "estimate";
      return {
        reply: {
          text: "Good start. What does the business do, and what should visitors be able to do on the site? For example: see your work, book a visit, or message you on WhatsApp.",
          chips: ["A café website with a menu and reservations", "A portfolio for a photographer", "A company site with WhatsApp enquiries"],
        },
        ctx: next,
      };
    }
    if (waiting || text.split(/\s+/).length >= 3) return planReply(text, next, hint);
  }

  // 3) Navigation commands
  const navR = navigationReply(text);
  if (navR) return { reply: navR, ctx: { ...next, lastIntent: "navigate" } };

  // 4) Intent classification
  if (/^refine/i.test(text)) {
    next.awaiting = "description";
    return { reply: { text: "Sure — tell me more: number of pages, must-have features, languages, integrations or anything else, and I'll recalculate." }, ctx: next };
  }
  // Two questions in one message get two answers
  const parts = text
    .split(/\?+\s*|\b(?:and|also|plus|aur)\s+(?=(?:how|what|who|why|when|where|do|does|can|is|are|will|kitna|kitne)\b)/i)
    .map((p) => p.trim())
    .filter((p) => p.split(/\s+/).length >= 2);
  if (parts.length > 1) {
    const found = [...new Set(parts.map((p) => score(p)[0]).filter((r) => r.s >= 3 && r.intent.id !== "estimate").map((r) => r.intent))].slice(0, 3);
    if (found.length > 1) {
      const replies = found.map((i) => i.reply(next, text));
      next.lastIntent = found[found.length - 1].id;
      return {
        reply: {
          text: replies.map((r) => r.text).join("\n\n"),
          projects: replies.flatMap((r) => r.projects ?? []),
          actions: replies.flatMap((r) => r.actions ?? []).slice(0, 3),
          chips: [...new Set(replies.flatMap((r) => r.chips ?? []))].slice(0, 4),
        },
        ctx: next,
      };
    }
  }

  const ranked = score(text);
  let top = ranked[0];
  // The sentence model understands paraphrases the keywords miss ("what's the damage for 5 pages?"):
  // use it when keywords are unsure, or when it is confident and the keywords disagree.
  const sem = hint?.intent ? INTENTS.find((i) => i.id === hint.intent) : undefined;
  if (sem && sem !== top.intent && (top.s < 2.2 || ((hint?.sim ?? 0) >= 0.62 && top.s < 4))) top = { intent: sem, s: 99 };
  if (top.s >= 2.2) {
    next.awaiting = top.intent.id === "estimate" ? "description" : undefined;
    next.lastIntent = top.intent.id;
    return { reply: top.intent.reply(next, text), ctx: next };
  }

  // 5) Short follow-ups that rely on context
  if (/^(and|what about|how about|also)\b/i.test(text) && ctx.lastIntent) {
    const again = INTENTS.find((i) => i.id === ctx.lastIntent);
    if (again) return { reply: again.reply(next, text), ctx: next };
  }

  // 6) Fallback with helpful suggestions (closest intents)
  const near = INTENTS.find((i) => i.id === hint?.near);
  const close = ranked.slice(0, 3).filter((r) => r.s > 0.5).map((r) => r.intent);
  const suggestions = [...new Set(near ? [near, ...close] : close)]
    .slice(0, 3)
    .map((i) => i.examples[0])
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1));
  return {
    reply: {
      text: `I didn't quite catch that, and I'd rather not guess. I know our services, work, process and timelines, and I can plan your website with you. ${
        suggestions.length ? "Did you mean one of these?" : "Try one of these:"
      }`,
      chips: suggestions.length ? suggestions : ["Plan my project", "How do quotes work?", "What do you offer?"],
      actions: [{ kind: "navigate", label: "Talk to a human", href: "/contact" }],
    },
    ctx: next,
  };
}

export const welcome: BotReply = {
  text: `Hi, I'm the ${site.shortName} assistant. Tell me about your business and I'll plan your website with you, or pick a place to start.`,
  chips: ["Plan my project", "Show me your work", "What's included?", "How long does it take?"],
};
