"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/hooks";
import { ScrubText, SplitReveal } from "@/components/motion/Reveal";
import { SectionLabel } from "@/components/ui/Section";
import { EMBER, MARK } from "@/lib/brand";
import { site } from "@/lib/site";
import { founders } from "@/lib/founders";

/** Guilloché rosette paths for the hallmark seal (rounded for identical server/client output). */
const ROSETTE = (() => {
  const out: string[] = [];
  for (let k = 0; k < 22; k++) {
    const ph = (k / 22) * Math.PI * 2;
    let d = "";
    for (let i = 0; i <= 180; i++) {
      const t = (i / 180) * Math.PI * 2;
      const r = 70 + 10 * Math.sin(10 * t + ph);
      d += `${i ? "L" : "M"}${(100 + r * Math.cos(t)).toFixed(1)} ${(100 + r * Math.sin(t)).toFixed(1)}`;
    }
    out.push(d + "Z");
  }
  return out;
})();

const CHAPTERS = [
  {
    k: "I",
    title: "The problem",
    text: "Unclear timelines, patchy communication and last-minute surprises are far too common.",
    icon: (
      <path d="M8 16h16M8 22h10M8 10h16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    ),
  },
  {
    k: "II",
    title: "The belief",
    text: "Good work starts with a better working relationship: clear communication and a disciplined approach.",
    icon: (
      <>
        <circle cx="16" cy="16" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M16 4v3M16 25v3M4 16h3M25 16h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </>
    ),
  },
  {
    k: "III",
    title: "The promise",
    text: "A shared commitment to delivering what was agreed. The craftsmanship you deserve.",
    icon: <path d="M8 16.5l5 5L24 10" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />,
  },
];

export function AboutStory() {
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to("[data-seal]", { force3D: true, rotate: 90, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
        gsap.fromTo("[data-quote]", { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 35%", scrub: true } });
        gsap.fromTo("[data-thread]", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: "[data-chapters]", start: "top 85%", end: "bottom 60%", scrub: true } });
        gsap.from("[data-chapter]", { y: 40, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.15, scrollTrigger: { trigger: "[data-chapters]", start: "top 80%" } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const names = founders.map((f) => f.name.split(" ")[0]).join(" & ");

  return (
    <section ref={root} id="story" aria-labelledby="story-title" className="panel relative isolate overflow-hidden bg-fog py-24 sm:py-32 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pb-12 lg:pt-[calc(var(--header-h)+3rem)]">

      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
        {/* Left: year + hallmark seal */}
        <div className="lg:col-span-4">
          <SectionLabel>Our story</SectionLabel>
          <SplitReveal id="story-title" as="h2" text="Why did we start this?" className="display-lg mt-6" />
          <div className="mt-10 flex items-center gap-6 lg:block">
            <div className="relative size-36 shrink-0 sm:size-44 lg:size-64">
              <svg data-seal viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden>
                <circle cx="100" cy="100" r="96" fill="none" stroke="#A2A2A2" strokeWidth="1" />
                <circle cx="100" cy="100" r="90" fill="none" stroke="#A2A2A2" strokeOpacity=".5" strokeWidth=".6" strokeDasharray="1.5 3" />
                <g fill="none" stroke="#A2A2A2" strokeWidth=".45" opacity=".75">
                  {ROSETTE.map((d, i) => (
                    <path key={i} d={d} />
                  ))}
                </g>
                <path id="sealRing" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" fill="none" />
              </svg>
              <div className="absolute inset-[30%] grid place-items-center rounded-full bg-paper shadow-[0_18px_40px_-20px_rgb(var(--rgb-ink)/.45),inset_0_0_0_1px_rgba(23,23,23,.5)]">
                <svg viewBox={MARK.viewBox} className="w-[62%]" aria-hidden>
                  <path d={MARK.top} fill="none" style={{ stroke: "var(--color-deep)" }} strokeWidth={MARK.stroke} />
                  <path d={MARK.bottom} fill="none" style={{ stroke: "var(--color-ink)" }} strokeWidth={MARK.stroke} />
                  <circle {...MARK.dot} fill={EMBER} />
                </svg>
              </div>
            </div>
            <div className="lg:mt-10">
              <p className="poster text-[clamp(4rem,9vw,7.5rem)] text-ink">
                {site.founded}
              </p>
              <p className="eyebrow mt-3 text-ink/50">Est. in India · {site.name}</p>
            </div>
          </div>
        </div>

        {/* Right: the story */}
        <div className="relative lg:col-span-8">
          <svg data-quote viewBox="0 0 120 90" className="pointer-events-none absolute -top-4 left-0 w-20 sm:-top-6 sm:w-28" aria-hidden>
            {/* classic curly opening quote, drawn as two teardrops */}
            {[0, 62].map((x) => (
              <path
                key={x}
                transform={`translate(${x} 0)`}
                d="M44 4 C20 10 4 30 4 56 C4 74 15 86 29 86 C42 86 52 76 52 63 C52 50 43 41 31 41 C27 41 24 42 21 43 C24 28 33 18 48 12 Z"
                fill="var(--color-ember)"
              />
            ))}
          </svg>
          <ScrubText
            className="relative pt-20 sm:pt-28 font-display text-[clamp(1.8rem,3.4vw,3.6rem)] font-medium leading-[1.12] tracking-[-0.03em] text-ink"
            text="We started Tevanza because clients need more than someone who can complete a task. They need a reliable team, a clear process and confidence that their project is handled responsibly."
            highlight={["reliable", "clear", "process", "confidence"]}
            highlightClass="text-stone"
          />
          <div className="mt-10 flex items-center gap-4">
            <span className="h-px w-12 bg-ember" />
            <p className="font-display text-xl text-ink/80">
              {names} <span className="text-ink/45">— Founders</span>
            </p>
          </div>

          {/* Chapters joined by an ember thread */}
          <div data-chapters className="relative mt-16 sm:mt-20">
            <div className="absolute left-0 right-0 top-[1.4rem] hidden h-px bg-ink/10 md:block" aria-hidden>
              <div data-thread className="h-full origin-left bg-ember" />
            </div>
            <ol className="grid gap-5 md:grid-cols-3">
              {CHAPTERS.map((c) => (
                <li key={c.k} data-chapter className="relative">
                  <span className="relative z-10 grid size-11 place-items-center rounded-full bg-paper font-display text-sm text-stone ring-1 ring-ink/40">{c.k}</span>
                  <div className="group mt-5 bg-paper p-6 ring-1 ring-ink/12 transition-[transform,box-shadow] duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:shadow-[0_28px_56px_-32px_rgb(var(--rgb-ink)/.4)]">
                    <svg viewBox="0 0 32 32" className="size-8 text-stone" aria-hidden>
                      {c.icon}
                    </svg>
                    <h3 className="mt-4 font-display text-2xl font-medium tracking-[-0.03em] text-ink">{c.title}</h3>
                    <p className="mt-2 text-[0.95rem] leading-relaxed text-ink/60">{c.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
