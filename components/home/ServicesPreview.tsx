"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { featuredServices } from "@/lib/services";
import { SectionLabel } from "@/components/ui/Section";
import { SplitReveal, Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/**
 * Bento layout — sizes and tones per service (desktop 12-col):
 * Website Design is the hero tile; the rest alternate ivory / navy / gold.
 */
const LAYOUT: Record<string, { span: string; tone: "navy" | "ivory" | "gold" | "night" }> = {
  "website-design": { span: "md:col-span-2 lg:col-span-7 lg:row-span-2", tone: "navy" },
  "website-development": { span: "lg:col-span-5", tone: "night" },
  "landing-pages": { span: "lg:col-span-5", tone: "ivory" },
  "business-websites": { span: "lg:col-span-4", tone: "ivory" },
  "website-revamp": { span: "lg:col-span-4", tone: "gold" },
  consultation: { span: "md:col-span-2 lg:col-span-4", tone: "night" },
};

const TONE = {
  navy: "bg-[linear-gradient(155deg,var(--color-deep),var(--color-ink)_62%,var(--color-night))] text-lav ring-gold-soft/20",
  night: "bg-[linear-gradient(160deg,var(--color-ink),var(--color-night))] text-lav ring-gold-soft/15",
  ivory: "bg-paper text-ink ring-gold/30",
  gold: "bg-[linear-gradient(150deg,#FBF1D6,#F1DFAF)] text-ink ring-gold/40",
};

export function ServicesPreview() {
  // Gold spotlight follows the cursor inside each tile
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const card = (e.target as HTMLElement).closest<HTMLElement>("[data-tile]");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <section id="what-we-do" aria-labelledby="services-title" className="panel relative my-3 bg-paper py-20 ring-1 ring-inset ring-gold/15 sm:py-28">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <SectionLabel index="02">What we do</SectionLabel>
            <SplitReveal id="services-title" as="h2" text="Services shaped around outcomes." className="display-lg mt-6 max-w-4xl" />
          </div>
          <ButtonLink href="/services" variant="secondary" icon>
            All services
          </ButtonLink>
        </div>

        <div onPointerMove={onMove}>
          <Reveal className="mt-14 grid auto-rows-[minmax(21rem,auto)] gap-4 sm:mt-16 md:grid-cols-2 lg:grid-cols-12 lg:gap-5" stagger={0.08}>
            {featuredServices.map((s) => {
              const l = LAYOUT[s.slug] ?? { span: "lg:col-span-4", tone: "ivory" as const };
              const dark = l.tone === "navy" || l.tone === "night";
              const hero = s.slug === "website-design";
              return (
                <Link
                  key={s.slug}
                  href={`/services#${s.slug}`}
                  data-tile
                  className={cn(
                    "group relative isolate flex flex-col overflow-hidden rounded-[2rem] p-6 ring-1 transition-[transform,box-shadow] duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:shadow-[0_40px_80px_-40px_rgb(var(--rgb-ink)/.55)] sm:p-8",
                    TONE[l.tone],
                    l.span
                  )}
                >
                  {/* cursor spotlight + gold edge on hover */}
                  <span
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100",
                      dark
                        ? "bg-[radial-gradient(26rem_circle_at_var(--mx,50%)_var(--my,30%),rgba(226,194,118,.18),transparent_60%)]"
                        : "bg-[radial-gradient(26rem_circle_at_var(--mx,50%)_var(--my,30%),rgba(201,162,78,.16),transparent_60%)]"
                    )}
                  />
                  <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[2rem] ring-1 ring-inset ring-transparent transition-[box-shadow] duration-500 group-hover:ring-gold-soft/60" />

                  <div className="flex items-center justify-between">
                    <span className={cn("font-mono text-xs tracking-[0.2em]", dark ? "text-gold-soft" : "text-gold-deep")}>{s.index}</span>
                    <span
                      className={cn(
                        "grid size-10 place-items-center rounded-full ring-1 transition-all duration-500 group-hover:rotate-45",
                        dark ? "ring-lav/20 group-hover:bg-gold-soft group-hover:text-ink" : "ring-ink/15 group-hover:bg-deep group-hover:text-lav"
                      )}
                    >
                      <ArrowUpRight className="size-4" aria-hidden />
                    </span>
                  </div>

                  <div className={cn("relative my-5 flex flex-1 items-center justify-center", hero ? "min-h-[15rem] lg:min-h-0" : "min-h-[9rem]")}>
                    <Scene slug={s.slug} />
                  </div>

                  <h3 className={cn("font-display font-light leading-[1.02] tracking-[-0.035em]", hero ? "text-[clamp(2rem,3.2vw,3.4rem)]" : "text-[1.7rem] sm:text-[1.9rem]")}>{s.title}</h3>
                  <p className={cn("mt-2.5 max-w-md text-[0.95rem] leading-relaxed", dark ? "text-lav/65" : "text-ink/60")}>{s.short}</p>
                  <span className={cn("mt-5 inline-flex items-center gap-1.5 text-sm font-medium", dark ? "text-gold-soft" : "text-deep")}>
                    Learn more
                    <span className="inline-block transition-transform duration-500 group-hover:translate-x-1">→</span>
                  </span>
                </Link>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Scenes: hand-built SVGs per service ───────────────────────── */

const E = "transition-transform duration-700 ease-[var(--ease-out-expo)]";
const GOLD = "#C9A24E",
  GOLD_SOFT = "#E2C276",
  CREAM = "var(--color-lav)",
  NAVY = "var(--color-ink)",
  ROYAL = "var(--color-deep)";

function Scene({ slug }: { slug: string }) {
  switch (slug) {
    case "website-design":
      return <DesignScene />;
    case "website-development":
      return <DevScene />;
    case "landing-pages":
      return <LandingScene />;
    case "business-websites":
      return <BusinessScene />;
    case "website-revamp":
      return <RevampScene />;
    default:
      return <ConsultScene />;
  }
}

/** Browser layout + brand palette + type specimen; the cursor glides to the gold button on hover. */
function DesignScene() {
  return (
    <svg viewBox="0 0 520 330" className="h-auto w-full max-w-[44rem]" aria-hidden>
      {/* faint layout grid */}
      <g stroke="rgb(var(--rgb-lav)/.06)">
        {Array.from({ length: 13 }, (_, i) => (
          <line key={i} x1={i * 40 + 20} y1="0" x2={i * 40 + 20} y2="330" />
        ))}
      </g>
      {/* browser (shifted right so the type card stays fully visible) */}
      <g transform="translate(46 0)">
      <g className={`${E} group-hover:[transform:translate(-6px,-6px)]`}>
        <rect x="70" y="40" width="330" height="230" rx="16" fill={CREAM} />
        <rect x="70" y="40" width="330" height="26" rx="16" fill="#F1E3BD" />
        <rect x="70" y="56" width="330" height="10" fill="#F1E3BD" />
        {["#e8a39b", "#ecd28f", "#a7d4a7"].map((c, i) => (
          <circle key={c} cx={88 + i * 13} cy="53" r="4" fill={c} />
        ))}
        <rect x="94" y="92" width="150" height="16" rx="8" fill={NAVY} />
        <rect x="94" y="116" width="112" height="16" rx="8" fill={NAVY} />
        <rect x="94" y="142" width="128" height="7" rx="3.5" fill="rgb(var(--rgb-ink)/.2)" />
        <rect x="94" y="156" width="96" height="7" rx="3.5" fill="rgb(var(--rgb-ink)/.2)" />
        <rect x="94" y="180" width="90" height="28" rx="14" fill={GOLD} className="transition-[fill] duration-500 group-hover:fill-[#B8913F]" />
        <rect x="262" y="88" width="118" height="122" rx="12" fill={ROYAL} />
        {/* the C. mark as hero art */}
        <g transform="translate(296 124) scale(1.1)">
          <path d="M31.04 16A13 13 0 0 0 9.96 31.18" fill="none" stroke={CREAM} strokeWidth="9.5" />
          <path d="M10.63 32.09A13 13 0 0 0 31.04 32" fill="none" style={{ stroke: "var(--color-mist)" }} strokeWidth="9.5" />
          <circle cx="40.4" cy="37.15" r="4.6" fill={GOLD_SOFT} />
        </g>
        {[0, 1, 2].map((i) => (
          <rect key={i} x={94 + i * 98} y="226" width="88" height="28" rx="8" fill="rgb(var(--rgb-ink)/.07)" />
        ))}
      </g>
      </g>
      {/* brand palette */}
      <g className={`${E} group-hover:[transform:translate(8px,-10px)]`}>
        <rect x="380" y="186" width="122" height="62" rx="14" fill="rgb(var(--rgb-lav)/.1)" stroke="rgba(226,194,118,.35)" />
        {[NAVY, ROYAL, GOLD, CREAM].map((c, i) => (
          <circle key={c} cx={402 + i * 26} cy="217" r="10" fill={c} stroke="rgb(var(--rgb-lav)/.4)" />
        ))}
      </g>
      {/* type specimen */}
      <g className={`${E} group-hover:[transform:translate(-10px,8px)]`}>
        <rect x="14" y="196" width="96" height="96" rx="16" fill="rgb(var(--rgb-lav)/.08)" stroke="rgba(226,194,118,.35)" />
        <text x="62" y="258" textAnchor="middle" fontSize="44" fontWeight="300" fill={CREAM} fontFamily="var(--font-display), sans-serif">
          Aa
        </text>
      </g>
      {/* cursor glides to the CTA */}
      <g transform="translate(46 0)">
      <g className="transition-transform duration-[1100ms] ease-[var(--ease-out-expo)] [transform:translate(150px,10px)] group-hover:[transform:translate(0px,0px)]">
        <path d="M150 186 L150 214 L157 207 L163 220 L168 218 L162 205 L172 205 Z" fill={NAVY} stroke={CREAM} strokeWidth="2" strokeLinejoin="round" />
      </g>
      </g>
    </svg>
  );
}

/** Code editor with syntax colours, a gold </> and a 100 score; the caret types on hover. */
function DevScene() {
  const rows = [
    [0, [[GOLD_SOFT, 70], ["var(--color-peri)", 90]]],
    [1, [["var(--color-muted)", 50], [CREAM, 110]]],
    [2, [["var(--color-peri)", 60], [GOLD_SOFT, 70], [CREAM, 40]]],
    [3, [[CREAM, 120]]],
    [2, [["var(--color-peri)", 80], [GOLD_SOFT, 50]]],
    [1, [["var(--color-muted)", 60]]],
  ] as const;
  return (
    <svg viewBox="0 0 400 220" className="h-full max-h-[13rem] w-full" aria-hidden>
      <rect x="10" y="10" width="300" height="200" rx="14" fill="rgb(var(--rgb-lav)/.05)" stroke="rgba(226,194,118,.25)" />
      {rows.map(([indent, segs], r) => {
        let x = 46 + indent * 18;
        return (
          <g key={r} className={`${E} group-hover:[transform:translateX(4px)]`} style={{ transitionDelay: `${r * 40}ms` }}>
            <text x="24" y={48 + r * 26} fontSize="10" fill="rgb(var(--rgb-lav)/.3)" fontFamily="var(--font-mono), monospace">
              {r + 1}
            </text>
            {segs.map(([c, w], k) => {
              const el = <rect key={k} x={x} y={40 + r * 26} width={w} height="9" rx="4.5" fill={c} opacity=".85" />;
              x += w + 8;
              return el;
            })}
          </g>
        );
      })}
      <rect x="160" y="190" width="3" height="12" fill={GOLD_SOFT} className="animate-pulse" />
      <g className={`${E} group-hover:[transform:translate(-6px,-6px)_rotate(-4deg)]`} style={{ transformOrigin: "345px 70px" }}>
        <rect x="300" y="30" width="90" height="80" rx="16" fill={GOLD} />
        <text x="345" y="83" textAnchor="middle" fontSize="34" fontWeight="600" fill={NAVY} fontFamily="var(--font-mono), monospace">
          {"</>"}
        </text>
      </g>
      <g className={`${E} group-hover:[transform:translateY(-6px)]`}>
        <circle cx="352" cy="166" r="34" fill="none" stroke="rgb(var(--rgb-lav)/.12)" strokeWidth="6" />
        <circle cx="352" cy="166" r="34" fill="none" stroke={GOLD_SOFT} strokeWidth="6" strokeLinecap="round" pathLength={100} strokeDasharray="100" className="[stroke-dashoffset:30] transition-[stroke-dashoffset] duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:[stroke-dashoffset:0]" transform="rotate(-90 352 166)" />
        <text x="352" y="173" textAnchor="middle" fontSize="20" fill={CREAM} fontFamily="var(--font-display), sans-serif">
          100
        </text>
      </g>
    </svg>
  );
}

/** Hero + CTA; a click ripple spreads and a conversion line rises on hover. */
function LandingScene() {
  return (
    <svg viewBox="0 0 400 220" className="h-full max-h-[13rem] w-full" aria-hidden>
      <rect x="20" y="14" width="240" height="192" rx="16" fill="#F6EBCB" />
      <rect x="44" y="44" width="150" height="14" rx="7" fill={NAVY} />
      <rect x="44" y="66" width="110" height="14" rx="7" fill={NAVY} />
      <rect x="44" y="92" width="130" height="6" rx="3" fill="rgb(var(--rgb-ink)/.2)" />
      <rect x="44" y="124" width="104" height="34" rx="17" fill={ROYAL} />
      <text x="96" y="146" textAnchor="middle" fontSize="12" fill={CREAM} fontFamily="var(--font-body), sans-serif">
        Get started
      </text>
      <circle cx="96" cy="141" r="20" fill="none" stroke={GOLD} strokeWidth="2" className="origin-[96px_141px] scale-50 opacity-0 transition-[transform,opacity] duration-[900ms] ease-out group-hover:scale-[2.2] group-hover:opacity-60" />
      {/* conversion chart */}
      <rect x="276" y="44" width="110" height="140" rx="14" style={{ fill: "var(--color-paper)" }} stroke="rgba(201,162,78,.4)" />
      <path d="M290 160 L312 146 L332 150 L352 118 L372 92" fill="none" stroke={GOLD} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" pathLength={100} strokeDasharray="100" className="[stroke-dashoffset:55] transition-[stroke-dashoffset] duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:[stroke-dashoffset:0]" />
      <circle cx="372" cy="92" r="5" fill={GOLD} className="opacity-0 transition-opacity delay-500 duration-300 group-hover:opacity-100" />
      <text x="290" y="70" fontSize="11" fill="rgb(var(--rgb-ink)/.55)" fontFamily="var(--font-mono), monospace">
        CONVERSIONS
      </text>
    </svg>
  );
}

/** A static business site: trust stats, a testimonial and a WhatsApp enquiry; the stats rise on hover. */
function BusinessScene() {
  return (
    <svg viewBox="0 0 360 200" className="h-full max-h-[12rem] w-full" aria-hidden>
      <rect x="16" y="14" width="232" height="172" rx="14" style={{ fill: "var(--color-paper)" }} stroke="rgba(201,162,78,.4)" />
      <rect x="34" y="34" width="120" height="12" rx="6" fill={NAVY} />
      <rect x="34" y="54" width="86" height="12" rx="6" fill={NAVY} />
      <rect x="34" y="76" width="110" height="6" rx="3" fill="rgb(var(--rgb-ink)/.2)" />
      {[0, 1, 2].map((i) => (
        <g key={i} className={`${E} group-hover:[transform:translateY(-6px)]`} style={{ transitionDelay: `${i * 70}ms` }}>
          <rect x={34 + i * 70} y="100" width="60" height="52" rx="10" fill={i === 1 ? ROYAL : "#F6EBCB"} />
          <text x={64 + i * 70} y="130" textAnchor="middle" fontSize="15" fontWeight="600" fill={i === 1 ? CREAM : NAVY} fontFamily="var(--font-display), sans-serif">
            {["12+", "4.9", "100"][i]}
          </text>
          <text x={64 + i * 70} y="144" textAnchor="middle" fontSize="7" letterSpacing="1" fill={i === 1 ? "rgb(var(--rgb-lav)/.7)" : "rgb(var(--rgb-ink)/.5)"} fontFamily="var(--font-mono), monospace">
            {["YEARS", "RATING", "SPEED"][i]}
          </text>
        </g>
      ))}
      <rect x="34" y="162" width="72" height="12" rx="6" fill={GOLD} />
      {/* testimonial card */}
      <g className={`${E} group-hover:[transform:translate(-6px,-4px)]`}>
        <rect x="222" y="40" width="124" height="74" rx="12" fill={NAVY} />
        <text x="236" y="64" fontSize="18" fill={GOLD_SOFT} fontFamily="var(--font-display), serif">“</text>
        <rect x="236" y="70" width="92" height="6" rx="3" fill="rgb(var(--rgb-lav)/.5)" />
        <rect x="236" y="82" width="70" height="6" rx="3" fill="rgb(var(--rgb-lav)/.3)" />
        <text x="236" y="102" fontSize="9" fill={GOLD_SOFT} fontFamily="var(--font-body), sans-serif">★★★★★</text>
      </g>
      {/* WhatsApp-style enquiry bubble */}
      <g className={`${E} group-hover:[transform:translateY(-8px)]`}>
        <rect x="262" y="132" width="84" height="40" rx="20" fill={GOLD} />
        <text x="304" y="157" textAnchor="middle" fontSize="11" fontWeight="600" fill={NAVY} fontFamily="var(--font-body), sans-serif">Enquire</text>
      </g>
    </svg>
  );
}

/** Before / after split along the logo's diagonal seam; the seam slides on hover. */
function RevampScene() {
  return (
    <svg viewBox="0 0 360 200" className="h-full max-h-[12rem] w-full overflow-hidden rounded-2xl" aria-hidden>
      <defs>
        <clipPath id="revampAfter">
          <polygon points="200,0 360,0 360,200 120,200" className="transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover:[transform:translateX(-90px)]" />
        </clipPath>
      </defs>
      {/* before: dated wireframe */}
      <rect width="360" height="200" fill="#E9E2CB" />
      <rect x="20" y="20" width="320" height="22" fill="#cfc6ad" />
      <rect x="20" y="54" width="150" height="100" fill="#d8cfb6" />
      <rect x="182" y="54" width="158" height="12" fill="#cfc6ad" />
      <rect x="182" y="74" width="120" height="12" fill="#cfc6ad" />
      <rect x="20" y="166" width="320" height="16" fill="#cfc6ad" />
      {/* after: crafted */}
      <g clipPath="url(#revampAfter)">
        <rect width="360" height="200" fill={NAVY} />
        <rect x="28" y="44" width="140" height="14" rx="7" fill={CREAM} />
        <rect x="28" y="66" width="104" height="14" rx="7" fill={CREAM} />
        <rect x="28" y="96" width="84" height="26" rx="13" fill={GOLD} />
        <rect x="196" y="36" width="140" height="128" rx="14" fill={ROYAL} />
        <circle cx="266" cy="100" r="22" fill={GOLD_SOFT} />
      </g>
      <line x1="200" y1="0" x2="120" y2="200" stroke={GOLD_SOFT} strokeWidth="3" className="transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover:[transform:translateX(-90px)]" />
      <text x="18" y="194" fontSize="10" fill="rgb(var(--rgb-ink)/.5)" fontFamily="var(--font-mono), monospace">
        BEFORE
      </text>
      <text x="342" y="194" textAnchor="end" fontSize="10" fill="rgb(var(--rgb-lav)/.7)" fontFamily="var(--font-mono), monospace">
        AFTER
      </text>
    </svg>
  );
}

/** Chat + gold map pin with pulse rings — offline or online. */
function ConsultScene() {
  return (
    <svg viewBox="0 0 380 200" className="h-full max-h-[12rem] w-full" aria-hidden>
      <g className={`${E} group-hover:[transform:translateY(-4px)]`}>
        <rect x="10" y="22" width="190" height="46" rx="20" fill="rgb(var(--rgb-lav)/.1)" />
        <text x="30" y="50" fontSize="14" fill="rgb(var(--rgb-lav)/.85)" fontFamily="var(--font-body), sans-serif">
          Can we meet in person?
        </text>
      </g>
      <g className={`${E} group-hover:[transform:translateY(-8px)]`} style={{ transitionDelay: "80ms" }}>
        <rect x="70" y="84" width="220" height="52" rx="20" fill={CREAM} />
        <text x="90" y="115" fontSize="14" fontWeight="600" fill={NAVY} fontFamily="var(--font-body), sans-serif">
          Of course — offline or online.
        </text>
      </g>
      <g transform="translate(318 120)">
        <circle r="26" fill="none" stroke={GOLD_SOFT} strokeOpacity=".5" className="animate-ping [animation-duration:2.4s]" />
        <path d="M0 -40 a22 22 0 0 1 22 22 c0 18 -22 40 -22 40 s-22 -22 -22 -40 a22 22 0 0 1 22 -22z" fill={GOLD} className={`${E} group-hover:[transform:translateY(-6px)]`} />
        <circle cy="-18" r="8" fill={NAVY} className={`${E} group-hover:[transform:translateY(-6px)]`} />
      </g>
      <text x="10" y="186" fontSize="10" letterSpacing="2" fill="rgba(226,194,118,.8)" fontFamily="var(--font-mono), monospace">
        OFFLINE · ONLINE
      </text>
    </svg>
  );
}
