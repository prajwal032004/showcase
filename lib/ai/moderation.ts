/**
 * ─────────────────────────────────────────────────────────────
 *  MODERATION — keeps the assistant, the estimator and the contact
 *  form free of abuse. Runs locally; nothing is sent anywhere.
 *  • Normalises disguises: leetspeak (sh1t, @ss), symbols (f*ck),
 *    spacing (f u c k / f.u.c.k) and stretched letters (fuuuck)
 *  • Matches whole words (so "class", "Scunthorpe", "assessment"
 *    stay clean) plus a few unambiguous roots inside words
 *  • English + common Hindi / Hinglish abuse
 * ─────────────────────────────────────────────────────────────
 */

/** Whole-word matches (after normalisation). */
const WORDS = new Set(
  [
    // English
    "fuck", "fucks", "fucked", "fucker", "fuckers", "fucking", "fuckin", "fck", "fk", "fuk", "fking", "wtf", "stfu", "gtfo",
    "shit", "shits", "shitty", "bullshit", "crap", "bitch", "bitches", "bastard", "bastards", "asshole", "assholes", "arse", "arsehole",
    "dick", "dickhead", "dicks", "cock", "cocks", "pussy", "cunt", "cunts", "twat", "wanker", "prick", "slut", "sluts", "whore", "whores",
    "motherfucker", "motherfucking", "mf", "mofo", "jackass", "dumbass", "douche", "douchebag", "retard", "retarded",
    "porn", "porno", "nude", "nudes", "sex", "sexy", "boobs", "tits",
    "idiot", "idiots", "stupid", "moron", "morons", "loser", "losers", "dumb", "useless", "trash", "garbage",
    "nigger", "nigga", "faggot", "fag",
    // Hindi / Hinglish (romanised)
    "chutiya", "chutiye", "chutia", "chu", "madarchod", "mc", "behenchod", "bhenchod", "bc", "bsdk", "bhosdike", "bhosdi", "bhosda",
    "gandu", "gaandu", "gand", "gaand", "lund", "lauda", "lavda", "loda", "lode", "randi", "raand", "harami", "haramkhor", "kamina", "kamine",
    "kutta", "kutte", "kutti", "saala", "saale", "sala", "suar", "ullu", "bakwas", "tatti", "jhatu", "chod", "chodu",
  ].map((w) => w.toLowerCase())
);

/** Roots that are never innocent inside a longer word. */
const ROOTS = ["fuck", "motherf", "bitch", "asshole", "chutiy", "madarch", "behench", "bhench", "bhosd", "nigger", "faggot"];

/** Short ambiguous words that only count as abuse when they stand alone as an insult ("you mc", "bc yaar"). */
const AMBIGUOUS = new Set(["dick", "mc", "bc", "mf", "chu", "sala", "gand", "nude", "nudes", "lode", "bakwas", "ullu", "dumb", "useless", "trash", "garbage", "stupid", "idiot", "sex", "sexy"]);

/** Threats / self-harm baiting. */
const PHRASES = [/\bkill (yo)?u(rself)?\b/, /\bkys\b/, /\bgo die\b/, /\bi will (hack|kill|destroy) (you|u)\b/];

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "@": "a", $: "s", "!": "i", "|": "i", "€": "e" };

function normalise(input: string) {
  let t = input.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
  // f*ck / sh!t / f#ck → treat masking symbols as a wildcard letter we can recover
  t = t.replace(/(?<=[a-z])[*#%]+(?=[a-z])/g, "u");
  t = t.replace(/[0134578@$!|€]/g, (c) => LEET[c] ?? c);
  // join spaced / dotted single letters: "f u c k", "f.u.c.k", "f-u-c-k"
  t = t.replace(/\b(?:[a-z][\s._-]){2,}[a-z]\b/g, (m) => m.replace(/[\s._-]/g, ""));
  // collapse stretched letters: "fuuuuck" → "fuck", "shiiit" → "shit"
  t = t.replace(/([a-z])\1{2,}/g, "$1");
  return t;
}

export type Moderation = { flagged: boolean; kind?: "profanity" | "abuse" | "threat" };

export function moderate(input: string): Moderation {
  if (!input) return { flagged: false };
  const t = normalise(input);
  if (PHRASES.some((re) => re.test(t))) return { flagged: true, kind: "threat" };
  const words = t.split(/[^a-z]+/).filter(Boolean);
  const collapsed = words.map((w) => w.replace(/([a-z])\1+/g, "$1"));
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const c = collapsed[i];
    if (AMBIGUOUS.has(w) || AMBIGUOUS.has(c)) {
      // "this is dumb" is an opinion; "you dumb" / "dumb bot" is aimed at someone
      const near = words.slice(Math.max(0, i - 3), i + 3).join(" ");
      if (/\b(you|u|ur|your|youre|bot|assistant|crafto|team|tum|tu|tera|teri|tere|yaar|bhai|abe|kya|hai|kyu|kyun|saale)\b/.test(near) || words.length <= 2) return { flagged: true, kind: "abuse" };
      continue;
    }
    if (WORDS.has(w) || WORDS.has(c)) return { flagged: true, kind: "profanity" };
  }
  const joined = words.join(" ");
  if (ROOTS.some((r) => joined.includes(r))) return { flagged: true, kind: "profanity" };
  return { flagged: false };
}

/** Polite, non-engaging boundary replies (the offending text is never echoed back). */
export function boundaryReply(strikes: number) {
  if (strikes >= 3)
    return "I'll pause here. If you'd like help with a website, pricing or your project, I'm happy to continue — just keep it respectful.";
  if (strikes === 2) return "Let's keep this respectful, please. Ask me about services, pricing or your project and I'll gladly help.";
  return "I'm here to help with websites, pricing and project planning — and I keep conversations respectful. How can I help with your project?";
}

export const FORM_MODERATION_MESSAGE = "Please keep it professional — remove any offensive language and try again.";
