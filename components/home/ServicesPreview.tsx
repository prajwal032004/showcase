"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { featuredServices } from "@/lib/services";
import { MARK } from "@/lib/brand";
import { SectionLabel } from "@/components/ui/Section";
import { SplitReveal, Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/**
 * Bento layout — sizes and tones per service (desktop 12-col):
 * Website Design is the hero tile; the rest alternate onyx, fog and grey.
 */
const LAYOUT: Record<string, { span: string; tone: "onyx" | "fog" | "grey" }> = {
  "website-design": { span: "md:col-span-2 lg:col-span-7 lg:row-span-2", tone: "onyx" },
  "website-development": { span: "lg:col-span-5", tone: "onyx" },
  "landing-pages": { span: "lg:col-span-5", tone: "fog" },
  "business-websites": { span: "lg:col-span-4", tone: "fog" },
  "website-revamp": { span: "lg:col-span-4", tone: "grey" },
  consultation: { span: "md:col-span-2 lg:col-span-4", tone: "onyx" },
};

const TONE = {
  onyx: "bg-night text-lav ring-night",
  fog: "bg-fog text-ink ring-fog",
  grey: "bg-[#D9D7DB] text-ink ring-[#D9D7DB]",
};

export function ServicesPreview() {
  // A soft spotlight follows the cursor inside each tile
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const card = (e.target as HTMLElement).closest<HTMLElement>("[data-tile]");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <section id="what-we-do" aria-labelledby="services-title" className="panel relative bg-paper py-20 sm:py-28 lg:flex lg:min-h-svh lg:flex-col lg:pb-8 lg:pt-[calc(var(--header-h)+2.5rem)]">
      <div className="container-x lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <SectionLabel>What we do</SectionLabel>
            <SplitReveal id="services-title" as="h2" text="Services shaped around outcomes." className="display-lg mt-6 max-w-4xl lg:mt-4 lg:max-w-none lg:text-[clamp(2.4rem,3.6vw,6rem)]" />
          </div>
          <ButtonLink href="/services" variant="secondary" icon>
            All services
          </ButtonLink>
        </div>

        <div onPointerMove={onMove} className="lg:flex lg:flex-1 lg:flex-col">
          <Reveal className="mt-14 grid auto-rows-[minmax(21rem,auto)] gap-4 sm:mt-16 md:grid-cols-2 lg:mt-8 lg:flex-1 lg:grid-cols-12 lg:grid-rows-[repeat(3,minmax(17rem,1fr))] lg:gap-4" stagger={0.08}>
            {featuredServices.map((s) => {
              const l = LAYOUT[s.slug] ?? { span: "lg:col-span-4", tone: "fog" as const };
              const dark = l.tone === "onyx";
              const hero = s.slug === "website-design";
              return (
                <Link
                  key={s.slug}
                  href={`/services#${s.slug}`}
                  data-tile
                  className={cn(
                    "group relative isolate flex min-h-0 flex-col overflow-hidden p-6 ring-1 transition-[transform,box-shadow] duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:shadow-[0_40px_80px_-40px_rgb(var(--rgb-ink)/.55)] sm:p-8 lg:p-6 xl:p-7",
                    TONE[l.tone],
                    l.span
                  )}
                >
                  {/* cursor spotlight + edge on hover */}
                  <span
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100",
                      dark
                        ? "bg-[radial-gradient(26rem_circle_at_var(--mx,50%)_var(--my,30%),rgba(255,255,255,.09),transparent_60%)]"
                        : "bg-[radial-gradient(26rem_circle_at_var(--mx,50%)_var(--my,30%),rgba(255,255,255,.7),transparent_60%)]"
                    )}
                  />
                  <span aria-hidden className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-transparent transition-[box-shadow] duration-500 group-hover:ring-lav/30" />

                  <div className="flex items-center justify-between">
                    <span className={cn("poster", hero ? "text-5xl" : "text-5xl lg:text-4xl")}>{s.index}</span>
                    <span
                      className={cn(
                        "grid size-10 place-items-center rounded-full ring-1 transition-all duration-500 group-hover:rotate-45",
                        dark ? "ring-lav/20 group-hover:bg-white group-hover:text-ink" : "ring-ink/15 group-hover:bg-deep group-hover:text-lav"
                      )}
                    >
                      <ArrowUpRight className="size-4" aria-hidden />
                    </span>
                  </div>

                  <div className={cn("relative my-5 flex flex-1 items-center justify-center", hero ? "min-h-[15rem] lg:min-h-0" : "min-h-[9rem] lg:pointer-events-none lg:absolute lg:bottom-6 lg:right-5 lg:top-16 lg:my-0 lg:w-[46%] lg:min-h-0")}>
                    <Scene slug={s.slug} />
                  </div>

                  <h3 className={cn("font-display font-medium leading-[1.02] tracking-[-0.035em]", !hero && "lg:mt-auto lg:max-w-[50%]", hero ? "text-[clamp(2rem,3.2vw,3.4rem)] lg:text-[3.4rem]" : "text-[1.7rem] sm:text-[1.9rem] lg:text-[2rem]")}>{s.title}</h3>
                  <p className={cn("mt-2.5 max-w-md text-[0.95rem] leading-relaxed", "shrink-0", !hero && "lg:line-clamp-2 lg:max-w-[50%]", dark ? "text-lav/65" : "text-ink/60")}>{s.short}</p>
                  <span className={cn("mt-5 inline-flex items-center gap-1.5 text-sm font-medium", dark ? "text-lav" : "text-ink")}>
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
const EMBER = "#FF6436",
  CANVAS = "var(--color-lav)",
  ONYX = "var(--color-ink)",
  GRAPHITE = "var(--color-graphite)";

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

/** Browser layout + brand palette + type specimen; the cursor glides to the button on hover. */
function DesignScene() {
  return (
    <svg viewBox="0 0 520 330" className="h-auto w-full max-w-[44rem] lg:absolute lg:inset-0 lg:m-auto lg:h-full lg:max-h-full lg:w-auto lg:max-w-full" aria-hidden>
      {/* faint layout grid */}
      <g stroke="rgb(var(--rgb-lav)/.06)">
        {Array.from({ length: 13 }, (_, i) => (
          <line key={i} x1={i * 40 + 20} y1="0" x2={i * 40 + 20} y2="330" />
        ))}
      </g>
      {/* browser (shifted right so the type card stays fully visible) */}
      <g transform="translate(46 0)">
      <g className={`${E} group-hover:[transform:translate(-6px,-6px)]`}>
        <rect x="70" y="40" width="330" height="230" rx="16" fill={CANVAS} />
        <rect x="70" y="40" width="330" height="26" rx="16" fill="#E4E3DE" />
        <rect x="70" y="56" width="330" height="10" fill="#E4E3DE" />
        {["#e8a39b", "#ecd28f", "#a7d4a7"].map((c, i) => (
          <circle key={c} cx={88 + i * 13} cy="53" r="4" fill={c} />
        ))}
        <rect x="94" y="92" width="150" height="16" rx="8" fill={ONYX} />
        <rect x="94" y="116" width="112" height="16" rx="8" fill={ONYX} />
        <rect x="94" y="142" width="128" height="7" rx="3.5" fill="rgb(var(--rgb-ink)/.2)" />
        <rect x="94" y="156" width="96" height="7" rx="3.5" fill="rgb(var(--rgb-ink)/.2)" />
        <rect x="94" y="180" width="90" height="28" rx="14" fill={EMBER} />
        <rect x="262" y="88" width="118" height="122" rx="12" fill={GRAPHITE} />
        {/* the T. mark as hero art */}
        <g transform="translate(296 124) scale(1.1)">
          <path d={MARK.top} fill="none" stroke={CANVAS} strokeWidth="9.5" />
          <path d={MARK.bottom} fill="none" style={{ stroke: "var(--color-mist)" }} strokeWidth="9.5" />
          <circle cx="40.4" cy="37.15" r="4.6" fill={EMBER} />
        </g>
        {[0, 1, 2].map((i) => (
          <rect key={i} x={94 + i * 98} y="226" width="88" height="28" rx="8" fill="rgb(var(--rgb-ink)/.07)" />
        ))}
      </g>
      </g>
      {/* brand palette */}
      <g className={`${E} group-hover:[transform:translate(8px,-10px)]`}>
        <rect x="380" y="186" width="122" height="62" rx="14" fill="rgb(var(--rgb-lav)/.1)" stroke="rgba(255,255,255,.35)" />
        {[ONYX, GRAPHITE, EMBER, CANVAS].map((c, i) => (
          <circle key={c} cx={402 + i * 26} cy="217" r="10" fill={c} stroke="rgb(var(--rgb-lav)/.4)" />
        ))}
      </g>
      {/* type specimen */}
      <g className={`${E} group-hover:[transform:translate(-10px,8px)]`}>
        <rect x="14" y="196" width="96" height="96" rx="16" fill="rgb(var(--rgb-lav)/.08)" stroke="rgba(255,255,255,.35)" />
        <text x="62" y="258" textAnchor="middle" fontSize="44" fontWeight="500" fill={CANVAS} fontFamily="var(--font-display), sans-serif">
          Aa
        </text>
      </g>
      {/* cursor glides to the CTA */}
      <g transform="translate(46 0)">
      <g className="transition-transform duration-[1100ms] ease-[var(--ease-out-expo)] [transform:translate(150px,10px)] group-hover:[transform:translate(0px,0px)]">
        <path d="M150 186 L150 214 L157 207 L163 220 L168 218 L162 205 L172 205 Z" fill={ONYX} stroke={CANVAS} strokeWidth="2" strokeLinejoin="round" />
      </g>
      </g>
    </svg>
  );
}

/** Code editor with syntax colours, a </> and a 100 score; the caret types on hover. */
function DevScene() {
  const rows = [
    [0, [[EMBER, 70], ["var(--color-peri)", 90]]],
    [1, [["var(--color-muted)", 50], [CANVAS, 110]]],
    [2, [["var(--color-peri)", 60], [EMBER, 70], [CANVAS, 40]]],
    [3, [[CANVAS, 120]]],
    [2, [["var(--color-peri)", 80], [EMBER, 50]]],
    [1, [["var(--color-muted)", 60]]],
  ] as const;
  return (
    <svg viewBox="0 0 400 220" className="h-full max-h-[13rem] w-full" aria-hidden>
      <rect x="10" y="10" width="300" height="200" rx="14" fill="rgb(var(--rgb-lav)/.05)" stroke="rgba(255,255,255,.25)" />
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
      <rect x="160" y="190" width="3" height="12" fill={EMBER} className="animate-pulse" />
      <g className={`${E} group-hover:[transform:translate(-6px,-6px)_rotate(-4deg)]`} style={{ transformOrigin: "345px 70px" }}>
        <rect x="300" y="30" width="90" height="80" rx="16" fill={CANVAS} />
        <text x="345" y="83" textAnchor="middle" fontSize="34" fontWeight="600" fill={ONYX} fontFamily="var(--font-mono), monospace">
          {"</>"}
        </text>
      </g>
      <g className={`${E} group-hover:[transform:translateY(-6px)]`}>
        <circle cx="352" cy="166" r="34" fill="none" stroke="rgb(var(--rgb-lav)/.12)" strokeWidth="6" />
        <circle cx="352" cy="166" r="34" fill="none" stroke={EMBER} strokeWidth="6" strokeLinecap="round" pathLength={100} strokeDasharray="100" className="[stroke-dashoffset:30] transition-[stroke-dashoffset] duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:[stroke-dashoffset:0]" transform="rotate(-90 352 166)" />
        <text x="352" y="173" textAnchor="middle" fontSize="20" fill={CANVAS} fontFamily="var(--font-display), sans-serif">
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
      <rect x="20" y="14" width="240" height="192" rx="16" fill="#EEEDE8" />
      <rect x="44" y="44" width="150" height="14" rx="7" fill={ONYX} />
      <rect x="44" y="66" width="110" height="14" rx="7" fill={ONYX} />
      <rect x="44" y="92" width="130" height="6" rx="3" fill="rgb(var(--rgb-ink)/.2)" />
      <rect x="44" y="124" width="104" height="34" rx="17" fill={GRAPHITE} />
      <text x="96" y="146" textAnchor="middle" fontSize="12" fill={CANVAS} fontFamily="var(--font-body), sans-serif">
        Get started
      </text>
      <circle cx="96" cy="141" r="20" fill="none" stroke={EMBER} strokeWidth="2" className="origin-[96px_141px] scale-50 opacity-0 transition-[transform,opacity] duration-[900ms] ease-out group-hover:scale-[2.2] group-hover:opacity-60" />
      {/* conversion chart */}
      <rect x="276" y="44" width="110" height="140" rx="14" style={{ fill: "var(--color-paper)" }} stroke="rgba(23,23,23,.4)" />
      <path d="M290 160 L312 146 L332 150 L352 118 L372 92" fill="none" stroke={EMBER} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" pathLength={100} strokeDasharray="100" className="[stroke-dashoffset:55] transition-[stroke-dashoffset] duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:[stroke-dashoffset:0]" />
      <circle cx="372" cy="92" r="5" fill={EMBER} className="opacity-0 transition-opacity delay-500 duration-300 group-hover:opacity-100" />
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
      <rect x="16" y="14" width="232" height="172" rx="14" style={{ fill: "var(--color-paper)" }} stroke="rgba(23,23,23,.4)" />
      <rect x="34" y="34" width="120" height="12" rx="6" fill={ONYX} />
      <rect x="34" y="54" width="86" height="12" rx="6" fill={ONYX} />
      <rect x="34" y="76" width="110" height="6" rx="3" fill="rgb(var(--rgb-ink)/.2)" />
      {[0, 1, 2].map((i) => (
        <g key={i} className={`${E} group-hover:[transform:translateY(-6px)]`} style={{ transitionDelay: `${i * 70}ms` }}>
          <rect x={34 + i * 70} y="100" width="60" height="52" rx="10" fill={i === 1 ? GRAPHITE : "#EEEDE8"} />
          <circle cx={64 + i * 70} cy="118" r="7" fill={i === 1 ? EMBER : GRAPHITE} />
          <rect x={46 + i * 70} y="134" width="36" height="5" rx="2.5" fill={i === 1 ? "rgb(var(--rgb-lav)/.6)" : "rgb(var(--rgb-ink)/.25)"} />
        </g>
      ))}
      <rect x="34" y="162" width="72" height="12" rx="6" fill={EMBER} />
      {/* testimonial card */}
      <g className={`${E} group-hover:[transform:translate(-6px,-4px)]`}>
        <rect x="222" y="40" width="124" height="74" rx="12" fill={ONYX} />
        <text x="236" y="64" fontSize="18" fill={EMBER} fontFamily="var(--font-display), serif">“</text>
        <rect x="236" y="70" width="92" height="6" rx="3" fill="rgb(var(--rgb-lav)/.5)" />
        <rect x="236" y="82" width="70" height="6" rx="3" fill="rgb(var(--rgb-lav)/.3)" />
      </g>
      {/* WhatsApp-style enquiry bubble */}
      <g className={`${E} group-hover:[transform:translateY(-8px)]`}>
        <rect x="262" y="132" width="84" height="40" rx="20" fill={EMBER} />
        <text x="304" y="157" textAnchor="middle" fontSize="11" fontWeight="600" fill={ONYX} fontFamily="var(--font-body), sans-serif">Enquire</text>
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
      <rect width="360" height="200" fill="#E4E3DE" />
      <rect x="20" y="20" width="320" height="22" fill="#C9C7CC" />
      <rect x="20" y="54" width="150" height="100" fill="#D6D4D8" />
      <rect x="182" y="54" width="158" height="12" fill="#C9C7CC" />
      <rect x="182" y="74" width="120" height="12" fill="#C9C7CC" />
      <rect x="20" y="166" width="320" height="16" fill="#C9C7CC" />
      {/* after: crafted */}
      <g clipPath="url(#revampAfter)">
        <rect width="360" height="200" fill={ONYX} />
        <rect x="28" y="44" width="140" height="14" rx="7" fill={CANVAS} />
        <rect x="28" y="66" width="104" height="14" rx="7" fill={CANVAS} />
        <rect x="28" y="96" width="84" height="26" rx="13" fill={EMBER} />
        <rect x="196" y="36" width="140" height="128" rx="14" fill={GRAPHITE} />
        <circle cx="266" cy="100" r="22" fill={EMBER} />
      </g>
      <line x1="200" y1="0" x2="120" y2="200" stroke={EMBER} strokeWidth="3" className="transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover:[transform:translateX(-90px)]" />
      <text x="18" y="194" fontSize="10" fill="rgb(var(--rgb-ink)/.5)" fontFamily="var(--font-mono), monospace">
        BEFORE
      </text>
      <text x="342" y="194" textAnchor="end" fontSize="10" fill="rgb(var(--rgb-lav)/.7)" fontFamily="var(--font-mono), monospace">
        AFTER
      </text>
    </svg>
  );
}

/** Chat + map pin with pulse rings — offline or online. */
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
        <rect x="70" y="84" width="220" height="52" rx="20" fill={CANVAS} />
        <text x="90" y="115" fontSize="14" fontWeight="600" fill={ONYX} fontFamily="var(--font-body), sans-serif">
          Of course — offline or online.
        </text>
      </g>
      <g transform="translate(318 120)">
        <circle r="26" fill="none" stroke={EMBER} strokeOpacity=".5" className="animate-ping [animation-duration:2.4s]" />
        <path d="M0 -40 a22 22 0 0 1 22 22 c0 18 -22 40 -22 40 s-22 -22 -22 -40 a22 22 0 0 1 22 -22z" fill={EMBER} className={`${E} group-hover:[transform:translateY(-6px)]`} />
        <circle cy="-18" r="8" fill={ONYX} className={`${E} group-hover:[transform:translateY(-6px)]`} />
      </g>
      <text x="10" y="186" fontSize="10" letterSpacing="2" fill="rgba(255,255,255,.8)" fontFamily="var(--font-mono), monospace">
        OFFLINE · ONLINE
      </text>
    </svg>
  );
}
