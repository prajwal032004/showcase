"use client";

import { useRef } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/hooks";
import { SplitReveal } from "@/components/motion/Reveal";
import { site } from "@/lib/site";
import { MARK } from "@/lib/brand";

export function FinalCTA({
  title = "Your next website starts with a conversation.",
  cta = "Let's build something.",
}: {
  title?: string;
  cta?: string;
}) {
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-block]").forEach((b, i) => {
          gsap.fromTo(
            b,
            { y: 140 + i * 40, rotate: i % 2 ? 6 : -6 },
            { y: -40 - i * 30, rotate: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } }
          );
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} data-tone="dark" aria-labelledby="cta-title" className="panel relative bg-night py-28 text-lav sm:py-40 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pb-12 lg:pt-[calc(var(--header-h)+3rem)] lg:items-center">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {/* floating pieces of the logo */}
        <svg data-block viewBox="0 0 48 48" className="absolute -left-16 bottom-[-4rem] w-[22rem] opacity-90 sm:left-[4%] sm:w-[26rem]">
          <path d={MARK.top} fill="none" style={{ stroke: "#232324" }} strokeWidth="9.5" />
        </svg>
        <svg data-block viewBox="0 0 48 48" className="absolute right-[-5rem] top-[-3rem] w-[20rem] sm:right-[6%] sm:w-[22rem]">
          <path d={MARK.bottom} fill="none" style={{ stroke: "#1E1E1F" }} strokeWidth="9.5" />
        </svg>
        <div data-block className="absolute left-[18%] top-[22%] hidden size-8 rounded-full bg-ember md:block" />
      </div>
      <div className="container-x relative flex flex-col items-center text-center">
        <p className="eyebrow border border-lav/15 bg-lav/[0.06] px-1.5 py-0.5 text-lav/85">{site.craft}</p>
        <SplitReveal id="cta-title" as="h2" text={title} className="display-xl mt-6 max-w-[88rem]" />
        <ButtonLink href={site.contactUrl} size="lg" variant="light" icon className="mt-12">
          {cta}
        </ButtonLink>
      </div>
    </section>
  );
}
