"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/hooks";
import { SectionLabel } from "./Section";
import { cn } from "@/lib/utils";
import { MARK } from "@/lib/brand";

/** Editorial page header (framed panel) with masked line reveal and the Tevanza mark split into floating pieces. */
export function PageHero({
  label,
  title,
  intro,
  children,
  className,
}: {
  label: string;
  title: string[];
  intro?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const root = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ delay: 0.25 });
        tl.from("[data-ph-line]", { yPercent: 115, rotate: 2, duration: 1.3, ease: "expo.out", stagger: 0.08 })
          .from("[data-ph-fade]", { y: 24, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, "-=0.9")
          .from("[data-ph-block]", { y: 120, opacity: 0, duration: 1.6, ease: "expo.out", stagger: 0.1 }, 0.1);
        gsap.utils.toArray<HTMLElement>("[data-ph-block]").forEach((b, i) =>
          gsap.to(b, { yPercent: -40 - i * 25, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } })
        );
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} data-tone="dark" className={cn("panel dusk relative isolate overflow-hidden pb-20 pt-36 text-lav sm:pb-28 sm:pt-44 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pb-16 lg:pt-[calc(var(--header-h)+4rem)]", className)}>
      {/* The mark, split into its pieces — each drifts at its own parallax speed */}
      <div className="pointer-events-none absolute right-[5%] top-1/2 hidden aspect-square w-[min(30vw,26rem)] -translate-y-[42%] lg:block" aria-hidden>
        <svg data-ph-block viewBox={MARK.viewBox} className="absolute inset-0 size-full overflow-visible drop-shadow-[0_30px_40px_rgb(var(--rgb-ink)/.25)]">
          <path d={MARK.top} fill="none" style={{ stroke: "var(--color-lav)" }} strokeWidth={MARK.stroke} />
        </svg>
        <svg data-ph-block viewBox={MARK.viewBox} className="absolute inset-0 size-full overflow-visible drop-shadow-[0_30px_40px_rgb(var(--rgb-night)/.3)]">
          <path d={MARK.bottom} fill="none" style={{ stroke: "var(--color-peri)" }} strokeWidth={MARK.stroke} />
        </svg>
        <svg data-ph-block viewBox={MARK.viewBox} className="absolute inset-0 size-full overflow-visible">
          <circle {...MARK.dot} fill="var(--color-ember)" />
        </svg>
      </div>
      <div className="container-x relative">
        <div data-ph-fade>
          <SectionLabel light>{label}</SectionLabel>
        </div>
        <h1 className="display-xl mt-8 max-w-[92rem] text-[clamp(3rem,7.4vw,13rem)]!">
          {title.map((l, i) => (
            <span key={i} className="mask-line">
              <span data-ph-line className="fade-light block w-fit origin-bottom-left">
                {l}
              </span>
            </span>
          ))}
        </h1>
        {intro && (
          <p data-ph-fade className="mt-10 max-w-2xl text-lg leading-relaxed text-lav/85 sm:text-xl">
            {intro}
          </p>
        )}
        {children && <div data-ph-fade>{children}</div>}
      </div>
    </section>
  );
}
