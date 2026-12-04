"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/hooks";
import { SplitReveal } from "@/components/motion/Reveal";
import { site } from "@/lib/site";

export function FinalCTA({
  title = "Your next website starts with a conversation.",
  cta = "Let's build something.",
}: {
  title?: string;
  cta?: string;
}) {
  const root = useRef<HTMLElement>(null);
  const btn = useRef<HTMLAnchorElement>(null);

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

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !btn.current) return;
    const r = btn.current.getBoundingClientRect();
    gsap.to(btn.current, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.25, duration: 0.6, ease: "power3.out" });
  };
  const onLeave = () => btn.current && gsap.to(btn.current, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" });

  return (
    <section ref={root} aria-labelledby="cta-title" className="grain panel relative my-3 bg-night py-28 text-lav sm:py-40">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute left-1/2 top-1/2 size-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(226,194,118,.16),transparent_60%)]" />
        {/* floating pieces of the logo */}
        <svg data-block viewBox="0 0 48 48" className="absolute -left-16 bottom-[-4rem] w-[22rem] opacity-90 sm:left-[4%] sm:w-[26rem]">
          <path d="M31.04 16A13 13 0 0 0 9.96 31.18" fill="none" style={{ stroke: "var(--color-deep)" }} strokeWidth="9.5" />
        </svg>
        <svg data-block viewBox="0 0 48 48" className="absolute right-[-5rem] top-[-3rem] w-[20rem] sm:right-[6%] sm:w-[22rem]">
          <path d="M10.63 32.09A13 13 0 0 0 31.04 32" fill="none" style={{ stroke: "var(--color-ink)" }} strokeWidth="9.5" />
        </svg>
        <div data-block className="absolute right-[16%] top-[58%] hidden size-20 rounded-full bg-[radial-gradient(circle_at_35%_30%,#FFF6DC,#D9B56A_55%,#8A6A22)] shadow-[0_20px_50px_-15px_rgba(226,194,118,.6)] md:block" />
        <div data-block className="absolute left-[18%] top-[22%] hidden size-8 rounded-full bg-[radial-gradient(circle_at_35%_30%,#FFF6DC,#D9B56A_55%,#8A6A22)] md:block" />
      </div>
      <div className="container-x relative flex flex-col items-center text-center">
        <p className="eyebrow text-lav/50">{site.craft}</p>
        <SplitReveal id="cta-title" as="h2" text={title} className="display-lg mt-6 max-w-5xl" />
        <Link
          ref={btn}
          href="/contact"
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          className="group relative mt-14 grid size-44 place-items-center overflow-hidden rounded-full bg-lav text-deep sm:size-56"
        >
          <span className="absolute inset-0 translate-y-full rounded-full bg-gold transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-y-0" />
          <span className="relative flex flex-col items-center gap-2 px-6 font-display text-lg font-medium leading-tight tracking-[-0.02em] transition-colors duration-500 group-hover:text-lav sm:text-xl">
            <ArrowUpRight className="size-7 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
            {cta}
          </span>
        </Link>
      </div>
    </section>
  );
}
