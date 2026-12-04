"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import { useIntro } from "./Providers";
import { site } from "@/lib/site";
import { MARK } from "@/lib/brand";

const EASE = [0.16, 1, 0.3, 1] as const;
const CURTAIN = [0.83, 0, 0.17, 1] as const;
const MIN_MS = 2100; // long enough to savour the mark and read the tagline
const HOLD_MS = 620; // the gold seam draws across the screen before it splits
const PHASES = ["Discover", "Design", "Develop", "Deliver"];
// Keep the last two words together so the line never ends on a lone word ("You / Deserve.")
const TAGLINE = site.tagline.replace(/ (\S+)$/, "\u00a0$1").split(" ");

/** Smooth ease-in-out so the counter accelerates then settles instead of ticking linearly. */
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * First-visit intro, on midnight: the "C." is drawn in gold, the wordmark settles from
 * wide tracking, the tagline rises, a gold line tracks real page load. At 100% a gold
 * seam is drawn along the logo's diagonal joint and the screen splits open along it to
 * reveal the site. Progress runs on motion values (no re-render per frame).
 * Skipped on repeat visits (per session) and for reduced motion.
 */
export function Loader() {
  const { setReady } = useIntro();
  const [visible, setVisible] = useState(true);
  const [skip, setSkip] = useState(false);
  const [phase, setPhase] = useState(0);
  const progress = useMotionValue(0); // 0..100
  const pct = useTransform(progress, (v) => Math.round(v));
  const bar = useTransform(progress, (v) => v / 100);
  const done = useRef(false);
  const [sealed, setSealed] = useState(false); // 100% reached → draw the seam

  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.introSkip || html.dataset.intro === "seen") {
      setSkip(true);
      return;
    }
    // Every full load gets the intro; repeat loads in the same session play a quicker cut.
    let repeat = false;
    try {
      repeat = !!sessionStorage.getItem("crafto-intro");
    } catch {}
    const minMs = repeat ? 1400 : MIN_MS;
    const start = performance.now();
    let loaded = document.readyState === "complete";
    const onLoad = () => (loaded = true);
    window.addEventListener("load", onLoad);
    let value = 0;
    let prev = start;
    let raf = 0;
    let lastPhase = 0;
    let hold: ReturnType<typeof setTimeout> | undefined;

    const tick = (now: number) => {
      // rAF timestamps can precede performance.now() taken in the effect (background tabs, slow devices):
      // clamp so a negative step can never blow the smoothing up.
      const dt = Math.max(0, Math.min(64, now - prev));
      prev = now;
      const t = Math.max(0, Math.min(1, (now - start) / minMs));
      // Eased time curve; stall softly at 88% until the page has actually loaded.
      const target = loaded ? 100 * easeInOut(t) : Math.min(88, 100 * easeInOut(t));
      // Frame-rate independent smoothing (same feel at 60Hz and 144Hz).
      value = Math.min(100, Math.max(0, value + (target - value) * (1 - Math.exp(-dt / 70))));
      if (loaded && t === 1 && value > 99.6) value = 100;
      progress.set(value);

      const p = Math.min(PHASES.length - 1, Math.floor(value / 25.01));
      if (p !== lastPhase) {
        lastPhase = p;
        setPhase(p);
      }

      if (value >= 100) {
        if (!done.current) {
          done.current = true;
          setSealed(true);
          hold = setTimeout(() => {
            setVisible(false);
            setReady();
          }, HOLD_MS);
        }
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const safety = setTimeout(() => (loaded = true), 3500);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(safety);
      if (hold) clearTimeout(hold);
      window.removeEventListener("load", onLoad);
    };
  }, [setReady, progress]);

  if (skip) return null;

  // The split follows the logo's seam: a diagonal from 66% on the left to 40% on the right
  const halves = [
    { key: "a", clip: "polygon(0 0, 100% 0, 100% 40.6%, 0 66.6%)", /* overlaps b slightly: no hairline gap */ exit: { x: "-6%", y: "-105%" } },
    { key: "b", clip: "polygon(0 66%, 100% 40%, 100% 100%, 0 100%)", exit: { x: "6%", y: "105%" } },
  ];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div data-loader className="fixed inset-0 z-[150]" role="status" aria-label={`Loading ${site.name}`}>
          {/* Two midnight halves that part along the seam */}
          {halves.map((h) => (
            <motion.div
              key={h.key}
              className="absolute inset-0 overflow-hidden bg-night will-change-transform"
              style={{ clipPath: h.clip }}
              exit={h.exit}
              transition={{ duration: 1.15, ease: CURTAIN, delay: 0.12 }}
              aria-hidden
            >
              <div className="absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_44%,rgb(var(--rgb-deep)/.6),transparent_72%)]" />
              <div className="absolute inset-0 bg-[radial-gradient(30%_25%_at_50%_42%,rgba(226,194,118,.12),transparent_70%)]" />
              <div className="absolute inset-0 bg-[repeating-linear-gradient(115deg,rgb(var(--rgb-lav)/.018)_0_1px,transparent_1px_10px)]" />
            </motion.div>
          ))}

          {/* The gold seam, drawn at 100% just before the split */}
          <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <defs>
              <linearGradient id="seamGold" x1="0" x2="1">
                <stop offset="0" stopColor="#E2C276" stopOpacity="0" />
                <stop offset=".5" stopColor="#FFF3CF" />
                <stop offset="1" stopColor="#E2C276" stopOpacity="0" />
              </linearGradient>
            </defs>
            <motion.line
              x1="0"
              y1="66"
              x2="100"
              y2="40"
              stroke="url(#seamGold)"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={sealed ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
              transition={{ duration: 0.55, ease: EASE }}
            />
          </svg>

          <motion.div className="absolute inset-0 flex flex-col text-lav" exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.4, ease: EASE }}>
            {/* Top bar */}
            <motion.div
              className="container-x flex items-center justify-between pt-6 sm:pt-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, ease: EASE, delay: 0.2 }}
            >
              <span className="eyebrow text-lav/45">{site.domain}</span>
              <span className="eyebrow text-lav/45">Est. {site.founded}</span>
            </motion.div>

            {/* Centre */}
            <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
              <div className="relative">
                {/* soft gold bloom behind the mark */}
                <motion.div
                  className="absolute -inset-[60%] rounded-full bg-[radial-gradient(circle,rgba(226,194,118,.28),transparent_62%)]"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1.6, ease: EASE, delay: 0.5 }}
                />
                <svg viewBox={MARK.viewBox} className="relative size-24 sm:size-28 lg:size-36" aria-hidden>
                  <defs>
                    <linearGradient id="loaderGold" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#FFF3CF" />
                      <stop offset=".45" stopColor="#E2C276" />
                      <stop offset="1" stopColor="#9A7628" />
                    </linearGradient>
                    <radialGradient id="loaderDot" cx=".35" cy=".3" r=".8">
                      <stop offset="0" stopColor="#FFF6DC" />
                      <stop offset=".5" stopColor="#E2C276" />
                      <stop offset="1" stopColor="#8A6A22" />
                    </radialGradient>
                  </defs>
                  {[MARK.top, MARK.bottom].map((d, i) => (
                    <motion.path
                      key={i}
                      d={d}
                      fill="none"
                      stroke="url(#loaderGold)"
                      strokeWidth={MARK.stroke}
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.15, ease: EASE, delay: 0.15 + i * 0.25 }}
                    />
                  ))}
                  <motion.circle
                    {...MARK.dot}
                    fill="url(#loaderDot)"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.8, ease: [0.34, 1.5, 0.64, 1], delay: 0.85 }}
                    style={{ transformOrigin: `${MARK.dot.cx}px ${MARK.dot.cy}px` }}
                  />
                </svg>
              </div>

              {/* Wordmark settles from wide tracking */}
              <motion.p
                className="mt-8 flex items-baseline font-display text-xl font-medium text-lav sm:text-2xl lg:mt-10 lg:text-3xl"
                initial={{ opacity: 0, letterSpacing: "0.9em" }}
                animate={{ opacity: 1, letterSpacing: "0.22em" }}
                transition={{ duration: 1.6, ease: EASE, delay: 0.35 }}
              >
                {site.wordmark}
                <span className="font-mono text-[0.5em] font-medium tracking-[0.18em] text-gold-soft">{site.wordmarkSuffix}</span>
              </motion.p>

              {/* Tagline */}
              <p className="mt-6 font-display text-[clamp(1.9rem,7.5vw,4.6rem)] font-light leading-[0.98] tracking-[-0.045em] text-lav">
                {TAGLINE.map((word, i) => (
                  <span key={i} className={`inline-block overflow-hidden pb-[0.1em] align-bottom ${i < TAGLINE.length - 1 ? "mr-[0.24em]" : ""}`}>
                    <motion.span
                      className={`inline-block ${i === 1 ? "bg-[linear-gradient(100deg,#FFF3CF,#E2C276_55%,#B8913F)] bg-clip-text pr-[0.06em] font-extralight italic text-transparent" : ""}`}
                      initial={{ y: "105%", rotate: 3 }}
                      animate={{ y: 0, rotate: 0 }}
                      transition={{ duration: 1.1, ease: EASE, delay: 0.7 + i * 0.09 }}
                      style={{ transformOrigin: "0% 100%" }}
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </p>

              {/* Gold progress line */}
              <motion.div
                className="relative mt-10 h-px w-44 overflow-hidden rounded-full bg-lav/12 sm:w-64"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.4 }}
              >
                <motion.div className="absolute inset-0 origin-left bg-[linear-gradient(90deg,#9A7628,#E2C276,#FFF3CF)]" style={{ scaleX: bar }} />
              </motion.div>
            </div>

            {/* Bottom row */}
            <div className="container-x flex items-end justify-between pb-6 sm:pb-8">
              <div className="overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={phase}
                    className="eyebrow block text-gold-soft"
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: "-100%", opacity: 0 }}
                    transition={{ duration: 0.5, ease: EASE }}
                  >
                    {PHASES[phase]}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="font-display text-[clamp(2.6rem,8vw,6rem)] font-extralight leading-[0.8] tracking-[-0.06em] text-lav tabular-nums">
                <motion.span>{pct}</motion.span>
                <span className="text-[0.35em] text-gold-soft">%</span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
