/**
 * ─────────────────────────────────────────────────────────────
 *  ON-DEVICE LANGUAGE UNDERSTANDING — for the assistant and the
 *  project planner.
 *
 *  A small concept-aware matcher that runs instantly in the browser:
 *  • words are stemmed and mapped to shared concepts, so "reserve a
 *    table", "book a slot" and "schedule appointments" all mean booking
 *  • weighted by rarity (TF-IDF) and compared by cosine similarity
 *  • character trigrams catch typos ("apointment", "ecomerce")
 *
 *  It replaces a 42 MB neural model: nothing to download, answers in
 *  under a millisecond, works offline and on every phone, and nothing
 *  the visitor types ever leaves their browser.
 * ─────────────────────────────────────────────────────────────
 */

export type SemanticStatus = "idle" | "loading" | "ready" | "unavailable";

const listeners = new Set<(s: SemanticStatus) => void>();
export const getSemanticStatus = (): SemanticStatus => "ready";
export function onSemanticStatus(cb: (s: SemanticStatus) => void) {
  listeners.add(cb);
  return () => void listeners.delete(cb);
}
/** Kept for compatibility: the matcher is always ready. */
export const loadSemantic = () => Promise.resolve(true);
export const semanticReady = async (_ms = 0) => true;

/* ───────── text → features ───────── */

const STOP = new Set(
  "a an the and or but of to for in on at by with from as is are was were be been am i we our us my me you your it its this that these those there here do does did can could would should will shall may might must have has had want wants need needs like just also really very so some any all please kindly get got make made into about up out than then them they their what which who whom how when where why yes ok okay".split(" ")
);

/** Words that mean the same thing for a website brief. Each line: concept → words (already lower case). */
const CONCEPTS: Record<string, string> = {
  commerce: "shop store ecommerce e-commerce sell selling sale sales buy buying purchase order ordering cart checkout product products catalogue catalog inventory merchandise shopify woocommerce",
  pay: "pay payment payments paying card upi razorpay stripe paypal gateway checkout transaction billing invoice",
  booking: "book booking bookings reserve reservation reservations appointment appointments schedule scheduling slot slots session sessions consult consultation calendar seat table",
  content: "blog article articles post posts news update updates publish publishing write cms editorial story stories journal",
  language: "language languages multilingual translate translation hindi kannada tamil telugu marathi arabic french bilingual regional",
  visual: "gallery photo photos picture pictures image images portfolio showcase lookbook video videos album work projects",
  account: "login log signin sign signup register account accounts member members membership portal dashboard password",
  motion: "animation animations animated motion 3d interactive parallax smooth modern premium effect effects",
  place: "map maps location locations branch branches direction directions address outlet outlets near nearby",
  review: "review reviews testimonial testimonials rating ratings feedback customers clients say happy trust",
  event: "event events timetable agenda upcoming calendar programme program festival fixture fixtures dates",
  career: "career careers job jobs hiring hire vacancy vacancies recruit recruiting opening openings apply resume",
  people: "team staff doctor doctors member people faculty founder founders profile profiles behind",
  file: "download downloads brochure pdf pdfs catalogue file files",
  chat: "chat whatsapp message messaging talk live support helpdesk widget bot",
  writing: "copy copywriting content text write writing words wording",
  brand: "logo brand branding identity colours colors rebrand visual",
  give: "donate donation donations charity fundraise fundraising cause support contribute",
  launch: "countdown coming soon waitlist waiting early access prelaunch launch",
  calc: "calculator calculate calculation emi estimate compute quote",
  connect: "integrate integration integrations connect crm newsletter mailchimp hubspot zoho sheets api sync",
  search: "seo google rank ranking search found visible visibility traffic",
  price: "price prices pricing cost costs charge charges rate rates fee fees budget expensive cheap afford quote amount money",
  time: "long time timeline deliver delivery ready quickly fast soon week weeks days finish deadline",
  service: "service services offer provide build kind work",
  process: "process steps step workflow happen happens approach method",
  contact: "contact reach email phone call talk number",
  greet: "hi hello hey morning evening afternoon namaste",
  thank: "thanks thank appreciate helpful grateful",
  bye: "bye goodbye later cya",
  host: "host hosting server domain",
  maintain: "maintain maintenance support after care update look",
  mobile: "mobile phone phones responsive tablet device devices",
  meet: "meet meeting office visit person offline call",
};

const CONCEPT_OF = new Map<string, string[]>();
for (const [c, words] of Object.entries(CONCEPTS))
  for (const w of words.split(" ")) {
    const s = stem(w);
    CONCEPT_OF.set(s, [...(CONCEPT_OF.get(s) ?? []), c]);
  }

function stem(w: string) {
  if (w.length <= 3) return w;
  return w
    .replace(/'s$/, "")
    .replace(/ies$/, "y")
    .replace(/(ss)es$/, "$1")
    .replace(/([^s])s$/, "$1")
    .replace(/(ing|ed)$/, (m, _s, i) => (i > 3 ? "" : m))
    .replace(/(ation|ment|ly)$/, (m, _s, i) => (i > 3 ? "" : m));
}

function words(text: string) {
  return text
    .toLowerCase()
    .replace(/e-commerce/g, "ecommerce")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !STOP.has(w));
}

type Vec = Map<string, number>;

/** Raw term counts: stems, the concepts they belong to (weighted up), and char trigrams for typos. */
function terms(text: string): Vec {
  const v: Vec = new Map();
  const add = (k: string, n: number) => v.set(k, (v.get(k) ?? 0) + n);
  for (const w of words(text)) {
    const s = stem(w);
    add(`w:${s}`, 1);
    for (const c of CONCEPT_OF.get(s) ?? fuzzyConcepts(s)) add(`c:${c}`, 1.6);
    if (s.length >= 5) {
      const g = `#${s}#`;
      for (let i = 0; i + 3 <= g.length; i++) add(`g:${g.slice(i, i + 3)}`, 0.18);
    }
  }
  return v;
}

/** Misspelt words ("apointment") borrow concepts from the closest known word (edit distance ≤ 2). */
const fuzzyCache = new Map<string, string[]>();
function fuzzyConcepts(s: string): string[] {
  if (s.length < 5) return [];
  const hit = fuzzyCache.get(s);
  if (hit) return hit;
  let best: string[] = [];
  let bestD = s.length >= 8 ? 3 : 2;
  for (const [k, cs] of CONCEPT_OF) {
    if (Math.abs(k.length - s.length) > 2 || k[0] !== s[0]) continue;
    const d = editDistance(s, k, bestD);
    if (d < bestD) {
      bestD = d;
      best = cs;
    }
  }
  fuzzyCache.set(s, best);
  return best;
}

function editDistance(a: string, b: string, cap: number) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin >= cap) return cap;
    prev = cur;
  }
  return prev[b.length];
}

/* ───────── corpus weighting ───────── */

/** A set of example sentences, weighted so rare, telling words count for more than common ones. */
class Corpus {
  private idf = new Map<string, number>();
  private n: number;
  constructor(docs: string[]) {
    const df = new Map<string, number>();
    const seen = docs.map(terms);
    seen.forEach((v) => v.forEach((_, k) => df.set(k, (df.get(k) ?? 0) + 1)));
    this.n = docs.length;
    df.forEach((d, k) => this.idf.set(k, Math.log(1 + this.n / d)));
  }
  vec(text: string): Vec {
    const raw = terms(text);
    const out: Vec = new Map();
    let norm = 0;
    raw.forEach((tf, k) => {
      const w = (1 + Math.log(tf)) * (this.idf.get(k) ?? Math.log(1 + this.n));
      out.set(k, w);
      norm += w * w;
    });
    norm = Math.sqrt(norm) || 1;
    out.forEach((w, k) => out.set(k, w / norm));
    return out;
  }
}

function cosine(a: Vec, b: Vec) {
  const [s, l] = a.size < b.size ? [a, b] : [b, a];
  let d = 0;
  s.forEach((w, k) => {
    const o = l.get(k);
    if (o) d += w * o;
  });
  return d;
}

const corpora = new WeakMap<object, { corpus: Corpus; vecs: Vec[][] }>();
function indexGroups(groups: Record<string, string[]>) {
  let hit = corpora.get(groups);
  if (!hit) {
    const ids = Object.keys(groups);
    const corpus = new Corpus(ids.flatMap((id) => groups[id]));
    hit = { corpus, vecs: ids.map((id) => groups[id].map((e) => corpus.vec(e))) };
    corpora.set(groups, hit);
  }
  return hit;
}

export type Match = { id: string; score: number; margin: number };

/** Best-matching group for a sentence: each group is a set of example phrasings; a group scores by its closest example. */
export async function bestMatch(text: string, groups: Record<string, string[]>): Promise<Match | null> {
  const ids = Object.keys(groups);
  if (!ids.length || !words(text).length) return null;
  const { corpus, vecs } = indexGroups(groups);
  const q = corpus.vec(text);
  const scored = ids
    .map((id, i) => ({ id, score: Math.max(0, ...vecs[i].map((v) => cosine(q, v))) }))
    .sort((a, b) => b.score - a.score);
  return { id: scored[0].id, score: scored[0].score, margin: scored[0].score - (scored[1]?.score ?? 0) };
}

/* ───────── Planner: features described in plain language ───────── */

/** Natural phrasings for each planner feature (ids match lib/ai/estimator.ts). */
export const FEATURE_PROTOTYPES: Record<string, { examples: string[]; threshold: number }> = {
  shop: { threshold: 0.42, examples: ["sell products online with a shopping cart", "an online store where customers buy items", "ecommerce shop with a product catalogue", "customers can order our products online", "show our products so people can buy"] },
  payments: { threshold: 0.45, examples: ["accept online payments by card or upi", "customers pay online during checkout", "collect payments on the website"] },
  booking: { threshold: 0.4, examples: ["customers can book an appointment online", "people can reserve a table", "let clients schedule a slot or booking", "visitors can book a class or a session", "patients book consultations"] },
  blog: { threshold: 0.42, examples: ["a blog where we publish articles", "we want to update the content ourselves", "post news and updates on the site"] },
  i18n: { threshold: 0.4, examples: ["the website should be available in multiple languages", "translate the site into hindi and english", "a regional language version of the site"] },
  gallery: { threshold: 0.42, examples: ["show a gallery of our photos", "display our past work and projects", "a portfolio of images and videos"] },
  accounts: { threshold: 0.5, examples: ["users can sign up and log in to their account", "a members area with a personal dashboard", "customers have profiles and saved data"] },
  motion: { threshold: 0.45, examples: ["premium animations and interactive 3d effects", "a very modern site with smooth motion"] },
  maps: { threshold: 0.42, examples: ["show our location on a map", "list our branches with directions"] },
  testimonials: { threshold: 0.45, examples: ["show what our customers say about us", "display client reviews and ratings", "happy customer stories and feedback"] },
  events: { threshold: 0.45, examples: ["list our upcoming events and dates", "show the class timetable and schedule", "a calendar of festivals and programmes"] },
  careers: { threshold: 0.45, examples: ["post job openings so people can apply", "a careers page for hiring", "we are recruiting and want to list vacancies"] },
  team: { threshold: 0.48, examples: ["introduce our team members with photos", "profiles of our doctors or staff", "meet the people behind the company"] },
  downloads: { threshold: 0.45, examples: ["visitors can download our brochure", "share our company profile as a pdf", "downloadable price list or catalogue"] },
  chat: { threshold: 0.45, examples: ["customers can message us on whatsapp directly", "a chat button so people can talk to us", "live chat support on the website"] },
  copy: { threshold: 0.5, examples: ["we don't have any content please write it", "we need someone to write the text for the website", "help with copywriting for every page"] },
  branding: { threshold: 0.42, examples: ["need a logo", "logo design", "we also need a logo designed", "create our brand identity and colours", "we are a new brand without a logo yet"] },
  donate: { threshold: 0.45, examples: ["people can donate to our cause", "collect donations for the charity", "support our work financially"] },
  countdown: { threshold: 0.45, examples: ["a coming soon page before launch", "collect emails for early access", "a countdown to our launch date"] },
  calculator: { threshold: 0.48, examples: ["visitors can calculate their emi", "an instant cost calculator on the site", "work out a quote with a calculator"] },
  integrations: { threshold: 0.45, examples: ["connect the website to our crm", "integrate with our newsletter", "send form entries to google sheets"] },
  seo: { threshold: 0.45, examples: ["we want to rank higher on google", "help people find us in local search results"] },
};

const FEATURE_GROUPS: Record<string, string[]> = Object.fromEntries(Object.entries(FEATURE_PROTOTYPES).map(([id, p]) => [id, p.examples]));

/** Split a description into clauses so each requirement is judged on its own. */
function clauses(text: string) {
  const parts = text
    .split(/[\n.;!?]+|,|\b(?:and|also|plus|as well as|along with|where|so that|so)\b/i)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 2);
  return [...new Set(parts.length ? parts : [text.trim()])].slice(0, 20);
}

/** Feature ids the visitor described in their own words. */
export async function detectFeatures(text: string): Promise<string[]> {
  if (text.trim().split(/\s+/).length < 3) return [];
  const { corpus, vecs } = indexGroups(FEATURE_GROUPS);
  const ids = Object.keys(FEATURE_GROUPS);
  const cv = clauses(text).map((c) => corpus.vec(c));
  return ids.filter((id, i) => {
    let best = 0;
    for (const p of vecs[i]) for (const c of cv) best = Math.max(best, cosine(c, p));
    return best >= FEATURE_PROTOTYPES[id].threshold;
  });
}
