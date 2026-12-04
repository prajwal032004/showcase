"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/hooks";
import { SectionLabel } from "@/components/ui/Section";
import { MARK } from "@/lib/brand";
import { site } from "@/lib/site";

/** About hero: headline rises line by line while a monumental gold "C." draws itself in logo order. */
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
    <section ref={root} aria-labelledby="about-title" className="panel relative isolate mt-2 overflow-hidden bg-paper pb-20 pt-36 ring-1 ring-inset ring-gold/15 sm:pb-28 sm:pt-44 lg:min-h-[calc(100svh-0.5rem)] lg:pb-16">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -right-40 top-10 size-[52rem] rounded-full bg-[radial-gradient(circle,rgba(226,194,118,.28),transparent_62%)]" />
        <div className="grid-lines absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_80%_40%,black,transparent_70%)]" />
      </div>

      {/* The monumental mark */}
      <div data-ah-mark className="pointer-events-none absolute -right-[22%] top-[46%] -z-10 w-[92vw] max-w-[52rem] -translate-y-1/2 opacity-[0.1] sm:-right-[10%] sm:opacity-25 lg:right-[3%] lg:top-1/2 lg:w-[38vw] lg:opacity-100" aria-hidden>
        <svg viewBox={MARK.viewBox} className="w-full overflow-visible drop-shadow-[0_40px_60px_rgba(154,118,40,.25)]">
          <defs>
            <linearGradient id="ahGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFF3CF" />
              <stop offset=".45" stopColor="#E2C276" />
              <stop offset="1" stopColor="#9A7628" />
            </linearGradient>
            <radialGradient id="ahDot" cx=".35" cy=".3" r=".8">
              <stop offset="0" stopColor="#FFF6DC" />
              <stop offset=".5" stopColor="#D9B56A" />
              <stop offset="1" stopColor="#8A6A22" />
            </radialGradient>
          </defs>
          <path d={MARK.top} fill="none" style={{ stroke: "var(--color-deep)" }} strokeWidth={MARK.stroke} data-ah-draw pathLength={1} strokeDasharray="1" />
          <path d={MARK.bottom} fill="none" style={{ stroke: "var(--color-ink)" }} strokeWidth={MARK.stroke} data-ah-draw pathLength={1} strokeDasharray="1" />
          <path d={MARK.top} fill="none" stroke="url(#ahGold)" strokeWidth=".35" data-ah-draw pathLength={1} strokeDasharray="1" />
          <path d={MARK.bottom} fill="none" stroke="url(#ahGold)" strokeWidth=".35" data-ah-draw pathLength={1} strokeDasharray="1" />
          <circle {...MARK.dot} fill="url(#ahDot)" data-ah-dot style={{ transformOrigin: `${MARK.dot.cx}px ${MARK.dot.cy}px` }} />
        </svg>
      </div>

      <div className="container-x">
        <div data-ah-fade>
          <SectionLabel>About the studio</SectionLabel>
        </div>
        <h1 id="about-title" className="display-xl mt-8 max-w-[64rem] text-[clamp(2.8rem,9.5vw,8.5rem)]! lg:text-[clamp(4rem,6.8vw,10rem)]!">
          {["Two founders.", "One standard:", "craftsmanship."].map((l, i) => (
            <span key={l} className="mask-line">
              <span data-ah-line className={`block origin-bottom-left ${i === 2 ? "font-extralight italic text-gold-deep" : ""}`}>
                {l}
              </span>
            </span>
          ))}
        </h1>
        <p data-ah-fade className="mt-10 max-w-xl text-lg leading-relaxed text-ink/70 sm:text-xl">
          {site.name} is an independent web design &amp; development studio from India. We design and hand-build fast, secure static websites for businesses that refuse to look ordinary.
        </p>
        <div data-ah-fade className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-t hairline pt-8 sm:grid-cols-4 lg:max-w-2xl">
          {[
            ["02", "Founders, hands-on"],
            ["00", "Templates resold"],
            ["100", "Performance target"],
            ["01", "Point of contact"],
          ].map(([n, l]) => (
            <div key={l}>
              <p className="font-display text-4xl font-extralight tracking-[-0.05em] text-ink">{n}</p>
              <p className="eyebrow mt-1 text-ink/50">{l}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
