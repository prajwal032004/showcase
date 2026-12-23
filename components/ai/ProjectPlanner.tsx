"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Sparkles, Wand2 } from "lucide-react";
import { analyzeProject, type Estimate } from "@/lib/ai/estimator";
import { planText } from "@/lib/ai/planText";
import { site } from "@/lib/site";
import { useToast } from "@/components/layout/Providers";
import { cn, copyText } from "@/lib/utils";
import { moderate, FORM_MODERATION_MESSAGE } from "@/lib/ai/moderation";
import { detectFeatures } from "@/lib/ai/semantic";

const EASE = [0.16, 1, 0.3, 1] as const;
const EXAMPLES = [
  "A website for my bakery with an online menu, WhatsApp orders and a photo gallery",
  "A catalogue site for our clothing brand with WhatsApp enquiries in Hindi and English",
  "Landing page for our SaaS launch with a waitlist form and animations",
  "Redesign our dental clinic website with appointment booking",
];
const STAGES = ["Reading your description", "Detecting features & industry", "Mapping pages & scope", "Working out the timeline"];

/** Describe a project in plain words → instant on-device pages, features and timeline. */
export function ProjectPlanner() {
  const [text, setText] = useState("");
  const [stage, setStage] = useState(-1);
  const [result, setResult] = useState<Estimate | null>(null);
  const [copied, setCopied] = useState(false);
  const [placeholder, setPlaceholder] = useState("");
  const toast = useToast();
  const timers = useRef<number[]>([]);
  const [live, setLive] = useState<string[]>([]);
  const [aiIds, setAiIds] = useState<Set<string>>(new Set());

  // Live understanding: as the visitor types, show which features the model picked up
  useEffect(() => {
    const desc = text.trim();
    if (desc.split(/\s+/).length < 4 || moderate(desc).flagged) {
      setLive([]);
      return;
    }
    let cancelled = false;
    const t = window.setTimeout(async () => {
      const ids = await detectFeatures(desc);
      if (cancelled) return;
      setLive(analyzeProject(desc, ids).features.filter((f) => f.id !== "forms").map((f) => f.label));
    }, 650);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [text]);

  // Typewriter placeholder cycling through examples
  useEffect(() => {
    if (text) return;
    let ex = 0,
      i = 0,
      dir = 1,
      t = 0;
    const tick = () => {
      const s = EXAMPLES[ex];
      i += dir;
      setPlaceholder(s.slice(0, i));
      if (dir === 1 && i >= s.length) {
        dir = -1;
        t = window.setTimeout(tick, 2200);
        return;
      }
      if (dir === -1 && i <= 0) {
        dir = 1;
        ex = (ex + 1) % EXAMPLES.length;
      }
      t = window.setTimeout(tick, dir === 1 ? 32 : 12);
    };
    t = window.setTimeout(tick, 600);
    return () => clearTimeout(t);
  }, [text]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const run = async () => {
    const desc = text.trim();
    if (desc.length < 12) {
      toast("Describe your project in a few more words", "error");
      return;
    }
    if (moderate(desc).flagged) {
      toast(FORM_MODERATION_MESSAGE, "error");
      return;
    }
    timers.current.forEach(clearTimeout);
    setResult(null);
    setCopied(false);
    setStage(0);
    STAGES.forEach((_, i) => timers.current.push(window.setTimeout(() => setStage(i), i * 380)));
    // Understand the description with the on-device model (waits briefly if it is still loading)
    const minDelay = new Promise((r) => timers.current.push(window.setTimeout(r, STAGES.length * 380 + 150)));
    const ids = await detectFeatures(desc).catch(() => []);
    await minDelay;
    const est = analyzeProject(desc, ids);
    const keywordOnly = new Set(analyzeProject(desc).features.map((f) => f.id));
    setAiIds(new Set(est.features.map((f) => f.id).filter((id) => !keywordOnly.has(id))));
    setResult(est);
    setStage(-1);
  };

  const send = async () => {
    if (!result) return;
    const ok = await copyText(planText(result, text));
    setCopied(ok);
    toast(ok ? "Plan copied. Paste it into the enquiry form." : "Couldn't copy the plan", ok ? "ok" : "error");
    if (ok) window.open(site.contactUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section aria-labelledby="planner-title" className="relative overflow-hidden bg-deep p-6 text-lav sm:p-9">
      <div className="relative">
        <p className="eyebrow flex items-center gap-2 text-lav/60">
          <Sparkles className="size-3.5" aria-hidden /> AI project planner
        </p>
        <h2 id="planner-title" className="mt-3 font-display text-2xl font-medium tracking-[-0.03em] sm:text-3xl">
          Describe your idea and get a website plan.
        </h2>
        <p className="mt-2 max-w-lg text-sm text-lav/65">Runs privately in your browser. Copy the plan and send it to us for a written quote.</p>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-lav/10 px-3 py-1 text-[0.7rem] text-lav/70">
          <span className="size-1.5 rounded-full bg-ember" aria-hidden />
          On-device AI, instant and private: just write naturally
        </p>

        <div className="mt-6 rounded-2xl bg-lav/10 p-1.5 ring-1 ring-lav/15 focus-within:ring-2 focus-within:ring-ember">
          <label htmlFor="planner-input" className="sr-only">
            Describe your project
          </label>
          <textarea
            id="planner-input"
            rows={3}
            value={text}
            data-lenis-prevent
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) run();
            }}
            placeholder={placeholder || "Describe your project…"}
            className="block w-full resize-none bg-transparent px-3 py-2.5 text-[0.95rem] text-lav outline-none placeholder:text-lav/55"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-1">
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLES.slice(0, 2).map((ex) => (
                <button key={ex} type="button" onClick={() => setText(ex)} className="rounded-full bg-lav/10 px-3 py-1 text-xs text-lav/75 hover:bg-lav/20">
                  {ex.split(" ").slice(0, 4).join(" ")}…
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={run}
              disabled={stage >= 0}
              className="inline-flex items-center gap-2 rounded-full bg-lav px-5 py-2.5 text-sm font-medium text-deep transition-transform hover:scale-[1.03] active:scale-95 disabled:opacity-60"
            >
              <Wand2 className="size-4" aria-hidden /> Analyse
            </button>
          </div>
        </div>

        <AnimatePresence>
          {live.length > 0 && stage < 0 && !result && (
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 flex flex-wrap items-center gap-1.5 text-xs" aria-live="polite">
              <span className="text-lav/55">Understood so far:</span>
              {live.map((f) => (
                <span key={f} className="rounded-full bg-ember/15 px-2.5 py-1 text-ember ring-1 ring-lav/15">
                  {f}
                </span>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div aria-live="polite">
          <AnimatePresence mode="wait">
            {stage >= 0 && (
              <motion.ul key="stages" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6 space-y-2 text-sm">
                {STAGES.map((s, i) => (
                  <li key={s} className={cn("flex items-center gap-2.5 transition-opacity duration-300", i <= stage ? "opacity-100" : "opacity-30")}>
                    {i < stage ? (
                      <Check className="size-4 text-ember" aria-hidden />
                    ) : (
                      <span className={cn("size-4 rounded-full border-2 border-lav/30", i === stage && "animate-spin border-t-lav")} />
                    )}
                    {s}
                  </li>
                ))}
              </motion.ul>
            )}
            {result && (
              <motion.div key="result" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: EASE }} className="mt-6">
                <p className="text-sm text-lav/70">{result.summary}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <Stat label="Pages" value={result.pageCount === 1 ? "One focused page" : `Around ${result.pageCount}`} />
                  <Stat label="Timeline" value={`${result.weeks[0]}–${result.weeks[1]} weeks`} />
                  <Stat label="Scope" value={`${result.tier} · ${result.complexityLabel}`} bar={result.complexity} />
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-lav/70">Suggested pages</p>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {result.pages.map((p, i) => (
                        <motion.li key={p} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 + i * 0.04 }} className="rounded-full bg-lav/10 px-2.5 py-1 text-xs">
                          {p}
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm text-lav/70">Detected features</p>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {(result.features.length ? result.features : [{ id: "core", label: "Core website essentials" }]).map((f, i) => (
                        <motion.li
                          key={f.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.2 + i * 0.05 }}
                          title={aiIds.has(f.id) ? "Understood by the on-device AI from your wording" : undefined}
                          className={cn("rounded-full px-2.5 py-1 text-xs", aiIds.has(f.id) ? "bg-ember/20 text-ember ring-1 ring-lav/15" : "bg-ember/30")}
                        >
                          {aiIds.has(f.id) && <span aria-hidden>✦ </span>}
                          {f.label}
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="mt-5">
                  <p className="text-sm text-lav/70">How the timeline is made up</p>
                  <div className="mt-2 flex h-9 w-full overflow-hidden rounded-full ring-1 ring-lav/15">
                    {result.phases.map((p, i) => (
                      <motion.div
                        key={p.id}
                        initial={{ flexGrow: 0.001 }}
                        animate={{ flexGrow: p.days }}
                        transition={{ duration: 0.9, ease: EASE, delay: 0.15 + i * 0.08 }}
                        className={cn("flex min-w-0 basis-0 items-center justify-center px-2 text-[0.68rem]", i % 2 ? "bg-lav/10" : "bg-lav/20", i === 2 && "bg-ember/30")}
                        title={`${p.label}: about ${p.days} working days`}
                      >
                        <span className="truncate">{p.label} · {p.days}d</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-lav/70">What shapes your quote</p>
                    <ul className="mt-2 space-y-1.5 text-xs text-lav/85">
                      {result.drivers.map((d) => (
                        <li key={d} className="flex gap-2"><span className="mt-1.5 size-1 shrink-0 rounded-full bg-ember" aria-hidden />{d}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm text-lav/70">Good to decide before the call</p>
                    <ul className="mt-2 space-y-1.5 text-xs text-lav/85">
                      {result.questions.map((q) => (
                        <li key={q} className="flex gap-2"><span className="mt-1.5 size-1 shrink-0 rounded-full bg-lav/50" aria-hidden />{q}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                {aiIds.size > 0 && <p className="mt-3 text-[0.7rem] text-ember/80">✦ understood from your wording by the on-device AI</p>}
                {result.notes.length > 0 && <p className="mt-4 text-xs leading-relaxed text-lav/55">{result.notes.join(" ")}</p>}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button type="button" onClick={send} className="inline-flex items-center gap-2 rounded-full bg-lav px-5 py-2.5 text-sm font-medium text-deep hover:bg-paper">
                    {copied ? <Check className="size-4" aria-hidden /> : <Sparkles className="size-4" aria-hidden />}
                    {copied ? "Copied, paste it into the form" : "Copy plan and contact us"}
                  </button>
                  <p className="text-xs text-lav/70">A starting point. Your written quote follows a short conversation.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value, bar }: { label: string; value: string; bar?: number }) {
  return (
    <div className="rounded-2xl bg-lav/10 p-4 ring-1 ring-lav/10">
      <p className="text-xs text-lav/70">{label}</p>
      <p className="mt-1 font-display text-lg font-normal tracking-[-0.02em]">{value}</p>
      {bar !== undefined && (
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-lav/15">
          <motion.div className="h-full rounded-full bg-ember" initial={{ width: 0 }} animate={{ width: `${bar}%` }} transition={{ duration: 1, ease: EASE }} />
        </div>
      )}
    </div>
  );
}
