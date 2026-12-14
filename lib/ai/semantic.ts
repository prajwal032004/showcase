/**
 * ─────────────────────────────────────────────────────────────
 *  ON-DEVICE LANGUAGE MODEL — sentence understanding for the
 *  assistant and the project estimator.
 *
 *  • Model: all-MiniLM-L6-v2 (quantised, ~23 MB) via transformers.js
 *  • Everything is self-hosted under /public/ai — the model, the
 *    runtime and the WebAssembly engine. No API keys, no servers,
 *    and nothing the visitor types ever leaves their browser.
 *  • Lazy: nothing downloads until the assistant or the estimator is
 *    opened; files are then cached by the browser for later visits.
 *  • The rule-based engine keeps answering instantly while the model
 *    loads (and on browsers that can't run it), so the AI only ever
 *    makes answers better, never slower or broken.
 * ─────────────────────────────────────────────────────────────
 */

export type SemanticStatus = "idle" | "loading" | "ready" | "unavailable";

const BASE = "/ai";
const MODEL = "Xenova/all-MiniLM-L6-v2";

type Extractor = (texts: string[], opts: { pooling: "mean"; normalize: boolean }) => Promise<{ tolist(): number[][] }>;

let status: SemanticStatus = "idle";
let extractor: Extractor | null = null;
let loading: Promise<boolean> | null = null;
const listeners = new Set<(s: SemanticStatus) => void>();
const cache = new Map<string, number[]>();

function setStatus(s: SemanticStatus) {
  status = s;
  listeners.forEach((l) => l(s));
}

export const getSemanticStatus = () => status;
export function onSemanticStatus(cb: (s: SemanticStatus) => void) {
  listeners.add(cb);
  return () => void listeners.delete(cb);
}

/** Load the model once (safe to call many times). Resolves true when ready. */
export function loadSemantic(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (status === "ready") return Promise.resolve(true);
  if (loading) return loading;
  if (typeof WebAssembly !== "object") {
    setStatus("unavailable");
    return Promise.resolve(false);
  }
  setStatus("loading");
  loading = (async () => {
    try {
      // Imported at runtime from our own /public folder (kept out of the JS bundle).
      const importUrl = new Function("u", "return import(u)") as (u: string) => Promise<Record<string, unknown>>;
      const T = (await importUrl(`${BASE}/transformers.min.js`)) as {
        env: Record<string, unknown> & { backends: { onnx: { wasm: Record<string, unknown> } } };
        pipeline: (task: string, model: string, opts: Record<string, unknown>) => Promise<Extractor>;
      };
      Object.assign(T.env, { allowRemoteModels: false, allowLocalModels: true, localModelPath: `${BASE}/models/`, useBrowserCache: true });
      T.env.backends.onnx.wasm.wasmPaths = `${BASE}/ort/`;
      T.env.backends.onnx.wasm.numThreads = 1; // no cross-origin isolation needed
      extractor = await T.pipeline("feature-extraction", MODEL, { dtype: "q8", device: "wasm" });
      setStatus("ready");
      return true;
    } catch (e) {
      console.warn("[tevanza-ai] on-device model unavailable, using rule-based engine.", e);
      setStatus("unavailable");
      return false;
    }
  })();
  return loading;
}

/** Wait for the model up to `ms`; resolves false if it isn't ready in time. */
export async function semanticReady(ms = 0) {
  if (status === "ready") return true;
  if (status === "unavailable") return false;
  const p = loadSemantic();
  if (!ms) return false;
  return Promise.race([p, new Promise<boolean>((r) => setTimeout(() => r(false), ms))]);
}

async function embed(texts: string[]): Promise<number[][]> {
  if (!extractor) throw new Error("model not ready");
  const missing = [...new Set(texts.filter((t) => !cache.has(t)))];
  for (let i = 0; i < missing.length; i += 32) {
    const batch = missing.slice(i, i + 32);
    const out = (await extractor(batch, { pooling: "mean", normalize: true })).tolist();
    batch.forEach((t, j) => cache.set(t, out[j]));
  }
  return texts.map((t) => cache.get(t)!);
}

const dot = (a: number[], b: number[]) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
};

export type Match = { id: string; score: number; margin: number };

/** Best-matching group for a sentence: each group is a set of example phrasings; a group scores by its closest example. */
export async function bestMatch(text: string, groups: Record<string, string[]>): Promise<Match | null> {
  if (status !== "ready") return null;
  const ids = Object.keys(groups);
  const all = ids.flatMap((id) => groups[id]);
  const [[q], vecs] = await Promise.all([embed([text]), embed(all)]);
  let k = 0;
  const scored = ids
    .map((id) => {
      let best = -1;
      for (let i = 0; i < groups[id].length; i++) best = Math.max(best, dot(q, vecs[k++]));
      return { id, score: best };
    })
    .sort((a, b) => b.score - a.score);
  if (!scored.length) return null;
  return { id: scored[0].id, score: scored[0].score, margin: scored[0].score - (scored[1]?.score ?? 0) };
}

/* ───────── Estimator: features described in plain language ───────── */

/** Natural phrasings for each estimator feature (ids match lib/ai/estimator.ts). */
export const FEATURE_PROTOTYPES: Record<string, { examples: string[]; threshold: number }> = {
  shop: { threshold: 0.47, examples: ["sell products online with a shopping cart", "an online store where customers buy items", "ecommerce shop with a product catalogue", "customers can order our products online"] },
  payments: { threshold: 0.5, examples: ["accept online payments by card or UPI", "customers pay online during checkout", "collect payments on the website"] },
  booking: { threshold: 0.5, examples: ["customers can book an appointment online", "people can reserve a table", "let clients schedule a slot or booking", "visitors can book a class or a session"] },
  blog: { threshold: 0.5, examples: ["a blog where we publish articles", "we want to update the content ourselves", "post news and updates on the site"] },
  i18n: { threshold: 0.44, examples: ["the website should be available in multiple languages", "translate the site into Hindi and English", "a regional language version of the site"] },
  gallery: { threshold: 0.5, examples: ["show a gallery of our photos", "display our past work and projects", "a portfolio of images and videos"] },
  accounts: { threshold: 0.66, examples: ["users can sign up and log in to their account", "a members area with a personal dashboard", "customers have profiles and saved data"] },
  motion: { threshold: 0.5, examples: ["premium animations and interactive 3D effects", "a very modern site with smooth motion"] },
  maps: { threshold: 0.52, examples: ["show our location on a map", "list our branches with directions"] },
  testimonials: { threshold: 0.55, examples: ["show what our customers say about us", "display client reviews and ratings", "happy customer stories and feedback"] },
  events: { threshold: 0.55, examples: ["list our upcoming events and dates", "show the class timetable and schedule", "a calendar of festivals and programmes"] },
  careers: { threshold: 0.56, examples: ["post job openings so people can apply", "a careers page for hiring", "we are recruiting and want to list vacancies"] },
  team: { threshold: 0.56, examples: ["introduce our team members with photos", "profiles of our doctors or staff", "meet the people behind the company"] },
  downloads: { threshold: 0.56, examples: ["visitors can download our brochure", "share our company profile as a PDF", "downloadable price list or catalogue"] },
  chat: { threshold: 0.55, examples: ["customers can message us on WhatsApp directly", "a chat button so people can talk to us", "live chat support on the website"] },
  copy: { threshold: 0.58, examples: ["we don't have any content, please write it", "we need someone to write the text for the website", "help with copywriting for every page"] },
  branding: { threshold: 0.58, examples: ["we also need a logo designed", "create our brand identity and colours", "we are a new brand without a logo yet"] },
  donate: { threshold: 0.56, examples: ["people can donate to our cause", "collect donations for the charity", "support our work financially"] },
  countdown: { threshold: 0.56, examples: ["a coming soon page before launch", "collect emails for early access", "a countdown to our launch date"] },
  calculator: { threshold: 0.58, examples: ["visitors can calculate their EMI", "an instant cost calculator on the site", "work out a quote with a calculator"] },
  integrations: { threshold: 0.5, examples: ["connect the website to WhatsApp", "integrate with our CRM or newsletter", "send form entries to Google Sheets"] },
  seo: { threshold: 0.52, examples: ["we want to rank higher on Google", "help people find us in local search results"] },
};

/** Split a description into clauses so each requirement is judged on its own. */
function clauses(text: string) {
  const parts = text
    .split(/[\n.;!?]+|,|\b(?:and|also|plus|as well as|along with)\b/i)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 3);
  return [...new Set([text.trim(), ...parts])].slice(0, 16);
}

/** Feature ids the visitor described in their own words (empty if the model isn't ready). */
export async function detectFeatures(text: string): Promise<string[]> {
  if (status !== "ready" || text.trim().split(/\s+/).length < 4) return [];
  const cl = clauses(text);
  const ids = Object.keys(FEATURE_PROTOTYPES);
  const protoTexts = ids.flatMap((id) => FEATURE_PROTOTYPES[id].examples);
  const [cv, pv] = await Promise.all([embed(cl), embed(protoTexts)]);
  const found: string[] = [];
  let k = 0;
  for (const id of ids) {
    const { examples, threshold } = FEATURE_PROTOTYPES[id];
    let best = -1;
    for (let i = 0; i < examples.length; i++, k++) for (const c of cv) best = Math.max(best, dot(c, pv[k]));
    if (best >= threshold) found.push(id);
  }
  return found;
}
