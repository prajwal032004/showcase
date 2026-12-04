"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/hooks";
import { SectionLabel } from "./Section";
import { cn } from "@/lib/utils";
import { MARK } from "@/lib/brand";

/** Editorial page header (framed panel) with masked line reveal and the Crafto mark split into floating pieces. */
export function PageHero({
  label,
  title,
  accent,
  intro,
  children,
  className,
}: {
  label: string;
  title: string[];
  /** index of the line rendered in italic gold */
  accent?: number;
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
    <section ref={root} className={cn("panel relative isolate mt-2 overflow-hidden bg-paper pb-20 pt-36 ring-1 ring-inset ring-gold/15 sm:pb-28 sm:pt-44", className)}>
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_80%_30%,black,transparent_70%)]" aria-hidden />
      <div className="pointer-events-none absolute -right-24 top-0 -z-10 size-[40rem] rounded-full bg-[radial-gradient(circle,rgba(226,194,118,.25),transparent_62%)]" aria-hidden />
      {/* The mark, split into its pieces — each drifts at its own parallax speed */}
      <div className="pointer-events-none absolute right-[5%] top-1/2 hidden aspect-square w-[min(30vw,26rem)] -translate-y-[42%] lg:block" aria-hidden>
        <svg data-ph-block viewBox={MARK.viewBox} className="absolute inset-0 size-full overflow-visible drop-shadow-[0_30px_40px_rgb(var(--rgb-ink)/.25)]">
          <path d={MARK.top} fill="none" style={{ stroke: "var(--color-deep)" }} strokeWidth={MARK.stroke} />
        </svg>
        <svg data-ph-block viewBox={MARK.viewBox} className="absolute inset-0 size-full overflow-visible drop-shadow-[0_30px_40px_rgb(var(--rgb-night)/.3)]">
          <path d={MARK.bottom} fill="none" style={{ stroke: "var(--color-ink)" }} strokeWidth={MARK.stroke} />
        </svg>
        <svg data-ph-block viewBox={MARK.viewBox} className="absolute inset-0 size-full overflow-visible">
          <defs>
            <radialGradient id="ph-sphere" cx="35%" cy="30%" r="75%">
              <stop offset="0" stopColor="#FFF3CF" />
              <stop offset=".55" stopColor="#C9A24E" />
              <stop offset="1" stopColor="#7A5A1C" />
            </radialGradient>
          </defs>
          <circle {...MARK.dot} fill="url(#ph-sphere)" />
        </svg>
      </div>
      <div className="container-x relative">
        <div data-ph-fade>
          <SectionLabel>{label}</SectionLabel>
        </div>
        <h1 className="display-xl mt-8 max-w-[92rem] text-[clamp(2.6rem,5.4vw,9.5rem)]!">
          {title.map((l, i) => (
            <span key={i} className="mask-line">
              <span data-ph-line className={cn("block origin-bottom-left", i === accent && "font-extralight italic text-gold-deep")}>
                {l}
              </span>
            </span>
          ))}
        </h1>
        {intro && (
          <p data-ph-fade className="mt-10 max-w-2xl text-lg leading-relaxed text-ink/70 sm:text-xl">
            {intro}
          </p>
        )}
        {children && <div data-ph-fade>{children}</div>}
      </div>
    </section>
  );
}
