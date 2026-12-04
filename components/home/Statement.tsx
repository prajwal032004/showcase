"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/hooks";
import { ScrubText, Reveal } from "@/components/motion/Reveal";
import { SectionLabel, Marquee } from "@/components/ui/Section";
import { MARK } from "@/lib/brand";

/* ─────────────────────────────────────────────────────────────
 *  Icon geometry — every icon is built from the Crafto mark:
 *  the two-piece "C" (split at its diagonal seam) + the gold full stop.
 * ───────────────────────────────────────────────────────────── */
const C = { cx: 60, cy: 60 };
const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  // rounded so server and browser render identical numbers (avoids hydration mismatches)
  const round = (v: number) => Math.round(v * 100) / 100;
  return [round(C.cx + r * Math.cos(a)), round(C.cy - r * Math.sin(a))] as const;
};
/** Arc from a0 → a1 (degrees, counter-clockwise, y-up like the logo). */
const arc = (r: number, a0: number, a1: number) => {
  const [x0, y0] = pt(r, a0);
  const [x1, y1] = pt(r, a1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};
const TOP = (r: number) => arc(r, 38, 213.5);
const BOT = (r: number) => arc(r, 218.5, 322);
const T = "transition-transform duration-700 ease-[var(--ease-out-expo)]";

/** Strategy first — the C as a target; on hover the full stop glides to the centre (taking aim). */
function StrategyIcon() {
  const [dx, dy] = pt(42, -38);
  return (
    <svg viewBox="0 0 120 120" className="size-full" aria-hidden>
      <circle cx="60" cy="60" r="52" fill="none" stroke="#C9A24E" strokeWidth="1" strokeDasharray="2 5" className="origin-center animate-[spin_30s_linear_infinite]" />
      {[0, 90, 180, 270].map((a) => {
        const [x0, y0] = pt(46, a);
        const [x1, y1] = pt(56, a);
        return <line key={a} x1={x0} y1={y0} x2={x1} y2={y1} style={{ stroke: "var(--color-ink)" }} strokeOpacity=".35" strokeWidth="1.5" strokeLinecap="round" />;
      })}
      <path d={TOP(30)} fill="none" style={{ stroke: "var(--color-deep)" }} strokeWidth="11" />
      <path d={BOT(30)} fill="none" style={{ stroke: "var(--color-ink)" }} strokeWidth="11" />
      <line x1="60" y1="52" x2="60" y2="68" stroke="#C9A24E" strokeOpacity=".0" strokeWidth="1" className="transition-[stroke-opacity] duration-500 group-hover:[stroke-opacity:.8]" />
      <line x1="52" y1="60" x2="68" y2="60" stroke="#C9A24E" strokeOpacity=".0" strokeWidth="1" className="transition-[stroke-opacity] duration-500 group-hover:[stroke-opacity:.8]" />
      <g
        className={`${T} group-hover:[transform:translate(var(--tx),var(--ty))]`}
        style={{ "--tx": `${(60 - dx).toFixed(1)}px`, "--ty": `${(60 - dy).toFixed(1)}px` } as React.CSSProperties}
      >
        <circle cx={dx} cy={dy} r="7" fill="url(#iconGold)" />
      </g>
    </svg>
  );
}

/** Crafted, not templated — the two pieces part at the seam to reveal a glowing gold joint. */
function CraftIcon() {
  const [sx0, sy0] = pt(18, 216);
  const [sx1, sy1] = pt(44, 216);
  return (
    <svg viewBox="0 0 120 120" className="size-full overflow-visible" aria-hidden>
      <line x1={sx0} y1={sy0} x2={sx1} y2={sy1} stroke="#E2C276" strokeWidth="3" strokeLinecap="round" className="opacity-60 transition-opacity duration-500 group-hover:opacity-100" />
      <g className={`${T} group-hover:[transform:translate(-4px,-5px)]`}>
        <path d={TOP(31)} fill="none" style={{ stroke: "var(--color-deep)" }} strokeWidth="12" />
      </g>
      <g className={`${T} group-hover:[transform:translate(3px,6px)]`}>
        <path d={BOT(31)} fill="none" style={{ stroke: "var(--color-ink)" }} strokeWidth="12" />
        <circle cx={pt(46, -36)[0]} cy={pt(46, -36)[1]} r="7" fill="url(#iconGold)" />
      </g>
      {[
        [22, 26, 0.9],
        [96, 30, 0.7],
        [92, 94, 0.6],
      ].map(([x, y, s], i) => (
        <path
          key={i}
          d="M0 -6 L1.4 -1.4 L6 0 L1.4 1.4 L0 6 L-1.4 1.4 L-6 0 L-1.4 -1.4Z"
          fill="#C9A24E"
          transform={`translate(${x} ${y}) scale(${s})`}
          className="opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ transitionDelay: `${i * 90}ms` }}
        />
      ))}
    </svg>
  );
}

/** Built to perform — the C as a gauge: a gold arc fills and the needle sweeps up on hover. */
function PerformIcon() {
  const full = arc(36, 38, 322);
  return (
    <svg viewBox="0 0 120 120" className="size-full" aria-hidden>
      {Array.from({ length: 11 }, (_, i) => {
        const a = 218 - i * 25.6;
        const [x0, y0] = pt(46, a);
        const [x1, y1] = pt(i % 5 ? 50 : 53, a);
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} style={{ stroke: "var(--color-ink)" }} strokeOpacity=".35" strokeWidth={i % 5 ? 1.2 : 2} strokeLinecap="round" />;
      })}
      <path d={full} fill="none" style={{ stroke: "var(--color-ink)" }} strokeOpacity=".1" strokeWidth="9" />
      <path
        d={full}
        fill="none"
        stroke="url(#iconGoldLine)"
        strokeWidth="9"
        pathLength={100}
        strokeDasharray="100"
        className="[stroke-dashoffset:72] transition-[stroke-dashoffset] duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:[stroke-dashoffset:0]"
      />
      <g className="origin-center rotate-[-110deg] transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:rotate-[105deg]" style={{ transformBox: "view-box", transformOrigin: "60px 60px" }}>
        <path d="M58.6 60 L60 26 L61.4 60Z" style={{ fill: "var(--color-ink)" }} />
      </g>
      <circle cx="60" cy="60" r="7" fill="url(#iconGold)" />
    </svg>
  );
}

const PILLARS = [
  { t: "Strategy first", d: "Every layout starts with what your visitors need — and what you need from them.", Icon: StrategyIcon },
  { t: "Crafted, not templated", d: "Original design systems built around your brand — never a reskinned theme.", Icon: CraftIcon },
  { t: "Built to perform", d: "Fast, accessible and responsive by default, on every screen.", Icon: PerformIcon },
];

/** Tiny guilloché rosette for card corners (same family as the dial engraving). */
const ROSETTE = Array.from({ length: 14 }, (_, k) => {
  const ph = (k / 14) * Math.PI * 2;
  let d = "";
  for (let i = 0; i <= 120; i++) {
    const t = (i / 120) * Math.PI * 2;
    const r = 34 + 6 * Math.sin(8 * t + ph);
    d += `${i ? "L" : "M"}${(50 + r * Math.cos(t)).toFixed(1)} ${(50 + r * Math.sin(t)).toFixed(1)}`;
  }
  return d + "Z";
});

export function Statement() {
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo("[data-watermark]", { rotate: -24, yPercent: 8 }, { rotate: 18, yPercent: -10, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="statement" aria-labelledby="statement-title" className="panel relative isolate my-3 overflow-hidden bg-paper pb-20 pt-24 ring-1 ring-inset ring-gold/15 sm:pb-28 sm:pt-32">
      {/* Shared gradients for the icons */}
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <radialGradient id="iconGold" cx=".35" cy=".3" r=".8">
            <stop offset="0" stopColor="#FFF6DC" />
            <stop offset=".5" stopColor="#D9B56A" />
            <stop offset="1" stopColor="#8A6A22" />
          </radialGradient>
          <linearGradient id="iconGoldLine" x1="0" x2="1">
            <stop offset="0" stopColor="#B8913F" />
            <stop offset="1" stopColor="#F1D58E" />
          </linearGradient>
        </defs>
      </svg>

      {/* Atmosphere: warm light + an outlined "C." watermark that turns as you scroll */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -right-40 -top-40 size-[44rem] rounded-full bg-[radial-gradient(circle,rgba(226,194,118,.22),transparent_65%)]" />
        <div data-watermark className="absolute -right-[18%] top-[2%] w-[78vw] max-w-[60rem] opacity-60 sm:-right-[8%] sm:w-[58vw] lg:w-[44vw]">
          <svg viewBox={MARK.viewBox} className="w-full overflow-visible">
            {[MARK.top, MARK.bottom].map((d, i) => (
              <g key={i}>
                <path d={d} fill="none" stroke="#C9A24E" strokeOpacity=".45" strokeWidth={MARK.stroke} />
                <path d={d} fill="none" style={{ stroke: "var(--color-lav)" }} strokeWidth={MARK.stroke - 0.35} />
              </g>
            ))}
            <circle {...MARK.dot} fill="none" stroke="#C9A24E" strokeOpacity=".5" strokeWidth=".18" />
          </svg>
        </div>
      </div>

      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <SectionLabel index="01">The studio</SectionLabel>
            <h2 id="statement-title" className="sr-only">
              Why your website matters
            </h2>
          </div>
          <div className="lg:col-span-9">
            <ScrubText
              className="font-display text-[clamp(1.9rem,3.3vw,5rem)] font-light leading-[1.08] tracking-[-0.035em] text-ink"
              text="Your website is more than a digital presence. It's your first impression, your storefront and your opportunity."
              highlight={["first", "impression", "storefront", "opportunity"]}
              highlightClass="font-extralight italic text-gold-deep"
            />
            <p className="mt-8 flex items-center gap-3 text-sm text-ink/55">
              <svg viewBox={MARK.viewBox} className="size-5" aria-hidden>
                <path d={MARK.top} fill="none" style={{ stroke: "var(--color-deep)" }} strokeWidth={MARK.stroke} />
                <path d={MARK.bottom} fill="none" style={{ stroke: "var(--color-ink)" }} strokeWidth={MARK.stroke} />
                <circle {...MARK.dot} fill="#C9A24E" />
              </svg>
              Crafto Studio · design &amp; development, made by hand
            </p>
          </div>
        </div>

        {/* Pillars */}
        <Reveal className="mt-16 grid gap-5 sm:mt-20 md:grid-cols-3 lg:gap-6" stagger={0.12}>
          {PILLARS.map(({ t, d, Icon }, i) => (
            <article
              key={t}
              className="group relative overflow-hidden rounded-[1.75rem] bg-paper p-7 ring-1 ring-gold/25 transition-[transform,box-shadow] duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-1.5 hover:shadow-[0_34px_70px_-34px_rgb(var(--rgb-ink)/.4)] sm:p-8"
            >
              {/* guilloché corner ornament */}
              <svg viewBox="0 0 100 100" className="pointer-events-none absolute -right-10 -top-10 size-44 opacity-[0.16] transition-[opacity,transform] duration-700 group-hover:rotate-12 group-hover:opacity-30" aria-hidden>
                <g fill="none" stroke="#B8913F" strokeWidth=".4">
                  {ROSETTE.map((p, k) => (
                    <path key={k} d={p} />
                  ))}
                </g>
              </svg>
              <div className="pointer-events-none absolute inset-0 rounded-[1.75rem] ring-1 ring-inset ring-gold/0 transition-[box-shadow] duration-500 group-hover:ring-gold/50" />

              <div className="flex items-start justify-between">
                <div className="relative size-24 rounded-full bg-[radial-gradient(circle_at_35%_30%,var(--color-paper),#F3E7C6)] p-3 shadow-[inset_0_0_0_1px_rgba(201,162,78,.35),0_14px_30px_-18px_rgb(var(--rgb-ink)/.35)] sm:size-28">
                  <Icon />
                </div>
                <span className="font-mono text-xs tracking-[0.2em] text-gold-deep">0{i + 1}</span>
              </div>
              <h3 className="mt-8 font-display text-[1.65rem] font-light leading-tight tracking-[-0.03em] text-ink sm:text-3xl">{t}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/60">{d}</p>
              <span className="mt-7 block h-px w-full origin-left scale-x-[0.18] bg-[linear-gradient(90deg,#C9A24E,rgba(201,162,78,.15))] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-x-100" />
            </article>
          ))}
        </Reveal>
      </div>

      {/* Services — two counter-moving rows */}
      <div className="mt-24 space-y-2 border-y hairline py-6 sm:mt-32" aria-hidden>
        <Marquee
          className="font-display text-[clamp(1.8rem,3vw,4.2rem)] font-light tracking-[-0.03em] text-ink"
          items={["Website Design", "Development", "Business Websites", "Landing Pages", "Website Revamps", "Static Websites", "Consultation"]}
        />
        <Marquee
          reverse
          duration={46}
          className="font-display text-[clamp(1.8rem,3vw,4.2rem)] font-extralight italic tracking-[-0.03em] text-transparent [-webkit-text-stroke:1px_rgb(var(--rgb-ink)/.35)]"
          items={["Hand-crafted", "Static & secure", "Fast", "Responsive", "SEO-ready", "Delivered on time"]}
        />
      </div>
    </section>
  );
}
