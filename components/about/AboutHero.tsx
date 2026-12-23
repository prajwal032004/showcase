"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/hooks";
import { SectionLabel } from "@/components/ui/Section";
import { MARK } from "@/lib/brand";
import { site } from "@/lib/site";

/** About hero: headline rises line by line while a monumental "T." draws itself in logo order. */
export function AboutHero() {
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ delay: 0.2 });
        tl.from("[data-ah-line]", { yPercent: 115, rotate: 2, duration: 1.3, ease: "expo.out", stagger: 0.09 })
          .from("[data-ah-fade]", { y: 24, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, "-=0.9")
          .fromTo("[data-ah-draw]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: "expo.inOut", stagger: 0.35 }, 0.1)
          .from("[data-ah-dot]", { scale: 0, duration: 0.9, ease: "back.out(2)" }, 1.4);
        // the mark turns slowly as you scroll away
        gsap.to("[data-ah-mark]", { rotate: 24, yPercent: -12, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} aria-labelledby="about-title" data-tone="dark" className="panel dusk relative isolate overflow-hidden pb-20 pt-36 text-lav sm:pb-28 sm:pt-44 lg:min-h-[100svh] lg:pb-16">

      {/* The monumental mark */}
      <div data-ah-mark className="pointer-events-none absolute -right-[22%] top-[46%] -z-10 w-[92vw] max-w-[52rem] -translate-y-1/2 opacity-[0.1] sm:-right-[10%] sm:opacity-25 lg:right-[3%] lg:top-1/2 lg:w-[38vw] lg:opacity-100" aria-hidden>
        <svg viewBox={MARK.viewBox} className="w-full overflow-visible drop-shadow-[0_40px_60px_rgba(0,0,0,.45)]">
          <path d={MARK.top} fill="none" style={{ stroke: "var(--color-lav)" }} strokeWidth={MARK.stroke} data-ah-draw pathLength={1} strokeDasharray="1" />
          <path d={MARK.bottom} fill="none" style={{ stroke: "var(--color-peri)" }} strokeWidth={MARK.stroke} data-ah-draw pathLength={1} strokeDasharray="1" />
          <circle {...MARK.dot} fill="var(--color-ember)" data-ah-dot style={{ transformOrigin: `${MARK.dot.cx}px ${MARK.dot.cy}px` }} />
        </svg>
      </div>

      <div className="container-x">
        <div data-ah-fade>
          <SectionLabel light>About the studio</SectionLabel>
        </div>
        <h1 id="about-title" className="display-xl mt-8 max-w-[64rem] text-[clamp(3rem,14vw,10rem)]! lg:max-w-[min(54vw,96svh)] lg:text-[clamp(4rem,min(7.4vw,13.5svh),16rem)]!">
          {["Two founders.", "One standard:", "craftsmanship."].map((l) => (
            <span key={l} className="mask-line">
              <span data-ah-line className="fade-light block w-fit origin-bottom-left">
                {l}
              </span>
            </span>
          ))}
        </h1>
        <p data-ah-fade className="mt-10 max-w-xl text-lg leading-relaxed text-lav/85 sm:text-xl">
          {site.name} is a founder-led digital studio in Bengaluru. We combine hands-on technical expertise with a structured approach, from the first discussion to the final handover.
        </p>
        <div data-ah-fade className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-white/20 pt-8 sm:grid-cols-4 lg:max-w-2xl">
          {[
            ["02", "Founders, hands-on"],
            ["00", "Templates resold"],
            ["100", "Performance target"],
            ["01", "Point of contact"],
          ].map(([n, l]) => (
            <div key={l}>
              <p className="poster text-4xl text-white">{n}</p>
              <p className="eyebrow mt-1 text-lav/75">{l}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
