"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/hooks";
import { consultation, process } from "@/lib/services";
import { SectionLabel } from "@/components/ui/Section";
import { MARK } from "@/lib/brand";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ─────────────────────────────────────────────────────────────
 *  The process travels the logo: Discover at the C's top opening,
 *  Design around the upper curve, Develop along the lower curve,
 *  and Deliver lands on the gold full stop.
 * ───────────────────────────────────────────────────────────── */
const onC = (deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [Math.round((20.8 + 13 * Math.cos(a)) * 100) / 100, Math.round((24 - 13 * Math.sin(a)) * 100) / 100] as const;
};
const NODES = [onC(38), onC(125), onC(270), [MARK.dot.cx, MARK.dot.cy] as const];
/** Scroll progress at which each step is reached (top arc = 0→.6, bottom arc = .6→.9, full stop ≈ .95) */
const AT = [0, 0.3, 0.75, 0.95];
/** Label offsets (in % of the dial box) so titles sit outside the rail */
/** Label anchor points outside the logo band (grid units) */
const LABEL = [
  { x: 38.2, y: 9.6, align: "left" },
  { x: 7.6, y: 5.8, align: "right" },
  { x: 20.8, y: 44.2, align: "center" },
  { x: 40.4, y: 44.2, align: "center" },
] as const;

const DELIVERABLES = [
  ["Consultation — offline or online", "Goals & audience", "Sitemap & scope"],
  ["Wireframes", "Visual direction", "Key page designs"],
  ["Responsive build", "Performance", "SEO setup"],
  ["Testing & QA", "Launch", "Full handover"],
];

/** Gold line icons for each step (shown inside the C). */
function StepIcon({ i, className }: { i: number; className?: string }) {
  const s = { fill: "none", stroke: "url(#procGold)", strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      {i === 0 && (
        <>
          <circle cx="27" cy="27" r="14" {...s} />
          <path d="M37.5 37.5 L50 50" {...s} strokeWidth={3.4} />
          <path d="M27 19 v4 M27 31 v4 M19 27 h4 M31 27 h4" {...s} strokeWidth={1.6} />
        </>
      )}
      {i === 1 && (
        <>
          {/* the designer's pen tool: a bezier curve with anchors and handles */}
          <path d="M11 46 C 20 14, 44 14, 53 30" {...s} />
          <path d="M11 46 L20 16 M53 30 L44 16" {...s} strokeWidth={1.4} strokeDasharray="2.5 2.5" />
          <circle cx="20" cy="16" r="2.6" {...s} strokeWidth={1.8} />
          <circle cx="44" cy="16" r="2.6" {...s} strokeWidth={1.8} />
          <rect x="7.5" y="42.5" width="7" height="7" rx="1" {...s} strokeWidth={2} />
          <rect x="49.5" y="26.5" width="7" height="7" rx="1" {...s} strokeWidth={2} />
          <path d="M30 40 l8 16 l2.6 -6.4 l6.4 -2.6 Z" {...s} strokeWidth={2} />
        </>
      )}
      {i === 2 && (
        <>
          <path d="M22 20 L10 32 L22 44" {...s} />
          <path d="M42 20 L54 32 L42 44" {...s} />
          <path d="M36 14 L28 50" {...s} />
        </>
      )}
      {i === 3 && (
        <>
          <circle cx="32" cy="32" r="20" {...s} />
          <path d="M22.5 32.5 L29 39 L42 25" {...s} strokeWidth={3} />
          <path d="M32 4 v4 M32 56 v4 M4 32 h4 M56 32 h4 M12 12 l3 3 M49 49 l3 3 M52 12 l-3 3 M12 52 l3 -3" {...s} strokeWidth={1.4} />
        </>
      )}
    </svg>
  );
}

export function Process() {
  const section = useRef<HTMLElement>(null);
  const topRail = useRef<SVGPathElement>(null);
  const botRail = useRef<SVGPathElement>(null);
  const topSeam = useRef<SVGPathElement>(null);
  const botSeam = useRef<SVGPathElement>(null);
  const finalDot = useRef<SVGCircleElement>(null);
  const mobileFill = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  useIsoLayoutEffect(() => {
    const mm = gsap.matchMedia();
    // Desktop: pin and travel the C
    mm.add("(min-width: 1024px)", () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const st = ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: "+=2700",
        pin: true,
        // follow the scroll exactly (Lenis smooths it); the last ~12% is a hold on "Deliver"
        scrub: reduce ? false : true,
        onUpdate: (self) => {
          const p = Math.min(1, self.progress / 0.88);
          const k1 = Math.min(1, p / 0.6);
          const k2 = Math.min(1, Math.max(0, (p - 0.6) / 0.3));
          // each piece stays fully hidden until it starts (no anti-aliased sliver at 0%)
          const draw = (el: SVGPathElement | null, k: number) => {
            if (!el) return;
            el.style.strokeDashoffset = String(1 - k);
            el.style.opacity = k > 0.001 ? "1" : "0";
          };
          draw(topRail.current, k1);
          draw(botRail.current, k2);
          draw(topSeam.current, k1);
          draw(botSeam.current, k2);
          if (finalDot.current) finalDot.current.style.transform = `scale(${p >= AT[3] ? 1 : 0})`;
          let a = 0;
          AT.forEach((t, i) => p >= t && (a = i));
          setActive((cur) => (cur === a ? cur : a));
        },
      });
      stRef.current = st;
      return () => (stRef.current = null);
    });
    // Phones & tablets: a vertical gold rail fills as you scroll
    mm.add("(max-width: 1023px)", () => {
      gsap.fromTo(
        mobileFill.current,
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-proc-list]", start: "top 70%", end: "bottom 65%", scrub: true } }
      );
    });
    return () => mm.revert();
  }, []);

  /** Jump to a step (desktop): scroll to the point where that step is reached. */
  const goTo = (i: number) => {
    const st = stRef.current;
    if (!st) return;
    window.scrollTo({ top: st.start + (st.end - st.start) * 0.88 * Math.min(0.999, AT[i] + 0.01), behavior: "smooth" });
  };

  const step = process[active];

  return (
    <section ref={section} id="process" aria-labelledby="process-title" className="panel relative isolate overflow-hidden bg-paper py-20 ring-1 ring-inset ring-gold/15 sm:py-28 lg:flex lg:h-[100svh] lg:items-center lg:pb-6 lg:pt-[var(--nav-safe)]">
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <radialGradient id="procDot" cx=".35" cy=".3" r=".8">
            <stop offset="0" stopColor="#FFF6DC" />
            <stop offset=".5" stopColor="#D9B56A" />
            <stop offset="1" stopColor="#8A6A22" />
          </radialGradient>
          <linearGradient id="procGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E2C276" />
            <stop offset=".55" stopColor="#C9A24E" />
            <stop offset="1" stopColor="#9A7628" />
          </linearGradient>
        </defs>
      </svg>
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute right-[-10%] top-1/2 size-[56rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(226,194,118,.2),transparent_62%)]" />
      </div>

      <div className="container-x w-full lg:grid lg:grid-cols-12 lg:items-center lg:gap-10">
        {/* ── Left: heading + the active step ── */}
        <div className="lg:col-span-5">
          <SectionLabel index="04">Our process</SectionLabel>
          <h2 id="process-title" className="display-md mt-6">
            Four clear steps. <span className="font-extralight italic text-gold-deep">Zero guesswork.</span>
          </h2>
          <p className="mt-6 inline-flex max-w-full items-center gap-2.5 rounded-full border border-gold/30 bg-paper py-2 pl-2 pr-4 text-sm text-ink/75">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-deep text-lav">
              <MapPin className="size-3.5" aria-hidden />
            </span>
            <span>
              <span className="font-medium text-ink">{consultation.badge}.</span> <span className="hidden xs:inline">{consultation.note}</span>
            </span>
          </p>

          {/* Desktop: the active step, animated */}
          <div className="relative mt-12 hidden min-h-[17rem] lg:block" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div key={active} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.6, ease: EASE }}>
                <div className="flex items-baseline gap-5">
                  <span className="font-display text-[5.5rem] font-extralight leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(154,118,40,.7)]">{step.step}</span>
                  <h3 className="font-display text-5xl font-light tracking-[-0.04em] text-ink">{step.title}</h3>
                </div>
                <p className="mt-5 max-w-md text-lg leading-relaxed text-ink/65">{step.text}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {DELIVERABLES[active].map((d) => (
                    <li key={d} className="rounded-full bg-paper px-3.5 py-1.5 text-sm text-ink/70 ring-1 ring-gold/30">
                      {d}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-10 hidden items-center gap-2 lg:flex">
            {process.map((p, i) => (
              <button
                key={p.step}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Go to step ${p.step}: ${p.title}`}
                aria-current={active === i}
                className={cn("h-1.5 rounded-full transition-all duration-500", active === i ? "w-10 bg-gold" : active > i ? "w-4 bg-deep/60" : "w-4 bg-ink/15")}
              />
            ))}
            <span className="eyebrow ml-3 text-ink/40">Scroll to travel the C.</span>
          </div>
        </div>

        {/* ── Right (desktop): the C. as the journey ── */}
        <div className="relative hidden lg:col-span-7 lg:flex lg:justify-center">
          <div className="relative aspect-square w-[min(42vw,calc(100svh-var(--nav-safe)-11rem))]">
            <svg viewBox={MARK.viewBox} className="absolute inset-0 size-full overflow-visible" aria-hidden>
              {/* the real logo, ghosted */}
              <path d={MARK.top} fill="none" stroke="#EFE3C2" strokeWidth={MARK.stroke} />
              <path d={MARK.bottom} fill="none" stroke="#EFE3C2" strokeWidth={MARK.stroke} />
              <circle {...MARK.dot} fill="#EFE3C2" />
              {/* the logo builds itself in logo order: royal top piece, navy lower piece… */}
              <path ref={topRail} d={MARK.top} fill="none" strokeWidth={MARK.stroke} pathLength={1} strokeDasharray="1" style={{ stroke: "var(--color-deep)", strokeDashoffset: 1, opacity: 0 }} />
              <path ref={botRail} d={MARK.bottom} fill="none" strokeWidth={MARK.stroke} pathLength={1} strokeDasharray="1" style={{ stroke: "var(--color-ink)", strokeDashoffset: 1, opacity: 0 }} />
              {/* …with a fine gold seam tracing the centre as it goes */}
              <path ref={topSeam} d={MARK.top} fill="none" stroke="url(#procGold)" strokeWidth=".45" strokeLinecap="round" pathLength={1} strokeDasharray="1" style={{ strokeDashoffset: 1, opacity: 0 }} />
              <path ref={botSeam} d={MARK.bottom} fill="none" stroke="url(#procGold)" strokeWidth=".45" strokeLinecap="round" pathLength={1} strokeDasharray="1" style={{ strokeDashoffset: 1, opacity: 0 }} />
              {/* …and the gold full stop lands on "Deliver" */}
              <circle
                ref={finalDot}
                {...MARK.dot}
                fill="url(#procDot)"
                style={{ transform: "scale(0)", transformOrigin: `${MARK.dot.cx}px ${MARK.dot.cy}px`, transition: "transform .6s cubic-bezier(.34,1.5,.64,1)" }}
              />
              {/* step nodes */}
              {NODES.slice(0, 3).map(([x, y], i) => (
                <g key={i}>
                  <circle cx={x} cy={y} r="1.8" fill={active >= i ? "url(#procDot)" : "var(--color-lav)"} stroke={active >= i ? "#FFF3CF" : "#C9A24E"} strokeWidth=".35" style={{ transition: "fill .5s, stroke .5s" }} />
                  {active === i && <circle cx={x} cy={y} r="1.8" fill="none" stroke="#E2C276" strokeWidth=".3" className="animate-ping origin-center [transform-box:fill-box]" />}
                </g>
              ))}
            </svg>

            {/* node labels */}
            {NODES.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                className={cn(
                  "absolute flex flex-col whitespace-nowrap transition-colors duration-500",
                  LABEL[i].align === "left" && "-translate-y-1/2",
                  LABEL[i].align === "right" && "-translate-x-full -translate-y-1/2 items-end text-right",
                  LABEL[i].align === "center" && "-translate-x-1/2 items-center text-center"
                )}
                style={{ left: `${(LABEL[i].x / 48) * 100}%`, top: `${(LABEL[i].y / 48) * 100}%` }}
              >
                <span className={cn("font-mono text-[0.68rem] tracking-[0.2em]", active >= i ? "text-gold-deep" : "text-ink/35")}>{process[i].step}</span>
                <span className={cn("font-display text-xl font-light tracking-[-0.02em]", active >= i ? "text-ink" : "text-ink/35")}>{process[i].title}</span>
              </button>
            ))}

            {/* the step icon, inside the C */}
            <div className="absolute grid size-[24%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-paper shadow-[0_24px_50px_-26px_rgb(var(--rgb-ink)/.45),inset_0_0_0_1px_rgba(201,162,78,.35)]" style={{ left: `${(20.8 / 48) * 100}%`, top: "50%" }}>
              <AnimatePresence mode="wait">
                <motion.div key={active} className="size-[58%]" initial={{ opacity: 0, scale: 0.7, rotate: -20 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.8, rotate: 15 }} transition={{ duration: 0.55, ease: EASE }}>
                  <StepIcon i={active} className="size-full" />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* ── Phones & tablets: vertical timeline ── */}
        <ol data-proc-list className="relative mt-14 space-y-5 pl-12 lg:hidden">
          <li className="absolute bottom-10 left-[1.15rem] top-6 w-px bg-ink/10" aria-hidden>
            <div ref={mobileFill} className="h-full w-full origin-top bg-[linear-gradient(180deg,#E2C276,#9A7628)]" />
          </li>
          {process.map((p, i) => (
            <li key={p.step} className="relative">
              <span className="absolute -left-12 top-6 grid size-9 place-items-center rounded-full bg-paper font-mono text-xs text-gold-deep ring-1 ring-gold/40">{p.step}</span>
              <article className="overflow-hidden rounded-[1.5rem] bg-paper p-6 ring-1 ring-gold/25">
                <div className="flex items-center gap-4">
                  <span className="grid size-14 shrink-0 place-items-center rounded-full bg-lav ring-1 ring-gold/30">
                    <StepIcon i={i} className="size-8" />
                  </span>
                  <h3 className="font-display text-[1.75rem] font-light tracking-[-0.03em] text-ink">{p.title}</h3>
                </div>
                <p className="mt-4 leading-relaxed text-ink/65">{p.text}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {DELIVERABLES[i].map((d) => (
                    <li key={d} className="rounded-full bg-lav px-3 py-1 text-xs text-ink/70 ring-1 ring-gold/25">
                      {d}
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
          <li className="relative flex items-center gap-3 pt-2">
            <span className="absolute -left-12 grid size-9 place-items-center">
              <span className="size-4 rounded-full bg-[radial-gradient(circle_at_35%_30%,#FFF6DC,#C9A24E_55%,#8A6A22)]" />
            </span>
            <span className="font-display text-xl font-light italic text-gold-deep">Delivered.</span>
          </li>
        </ol>
      </div>
    </section>
  );
}
