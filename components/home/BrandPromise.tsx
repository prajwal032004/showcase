"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/hooks";
import { site } from "@/lib/site";
import { SectionLabel } from "@/components/ui/Section";
import statementImage from "@/public/images/craftsmanship-4k.webp";

const LINES = [
  { text: "The", accent: false },
  { text: "craftsmanship", accent: true },
  { text: "you deserve.", accent: false },
];

const PILLARS = [
  ["Hand-crafted design", "Every layout drawn for your brand, never a reskinned template."],
  ["Hand-built code", "Fast, accessible and responsive on every screen."],
  ["Delivered as promised", "Clear scope, honest timelines, no surprises."],
];

/**
 * The brand promise as a full-bleed statement over a 4K render of the Crafto
 * mark. The image eases out of a slight zoom as the section scrolls past; on
 * desktop it also drifts against the cursor under a soft gold "torch" light.
 */
export function BrandPromise() {
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-promise-img]",
          { scale: 1.14, yPercent: -4 },
          { scale: 1, yPercent: 4, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } }
        );
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 62%", once: true } });
        tl.from("[data-promise-line]", { yPercent: 115, rotate: 2, duration: 1.4, ease: "expo.out", stagger: 0.1 }).from(
          "[data-promise-fade]",
          { y: 28, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.08 },
          "-=1.0"
        );
      });
      // Desktop only: the scene drifts against the cursor and a gold light follows it
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const el = root.current;
        if (!el) return;
        const xTo = gsap.quickTo("[data-promise-tilt]", "x", { duration: 1.4, ease: "power3" });
        const yTo = gsap.quickTo("[data-promise-tilt]", "y", { duration: 1.4, ease: "power3" });
        const onMove = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width;
          const ny = (e.clientY - r.top) / r.height;
          xTo((0.5 - nx) * 36);
          yTo((0.5 - ny) * 22);
          el.style.setProperty("--mx", `${(nx * 100).toFixed(1)}%`);
          el.style.setProperty("--my", `${(ny * 100).toFixed(1)}%`);
        };
        const onLeave = () => {
          xTo(0);
          yTo(0);
        };
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        return () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
        };
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={root}
      id="promise"
      aria-labelledby="promise-title"
      className="grain panel relative isolate my-3 flex min-h-[100svh] flex-col bg-night text-lav lg:min-h-[min(100svh,62vw)]"
    >
      {/* 4K render — full-bleed on desktop; on phones/tablets it fills the top of the panel, framed on the sculpture */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[58svh] overflow-hidden md:h-[64svh] lg:inset-0 lg:h-auto" aria-hidden>
        {/* Slightly oversized so cursor drift never reveals an edge */}
        <div data-promise-tilt className="absolute -inset-[2.5%] will-change-transform">
          <div data-promise-img className="absolute inset-0 will-change-transform">
            <Image
              src={statementImage}
              alt=""
              fill
              sizes="100vw"
              quality={90}
              placeholder="blur"
              className="object-cover object-[76%_50%] md:object-[70%_50%] lg:object-center"
            />
          </div>
        </div>
        {/* Slow light sweep across the scene */}
        <div className="animate-sweep absolute inset-y-0 -left-1/2 w-1/2 bg-[linear-gradient(100deg,transparent_20%,rgba(253,246,225,.07)_50%,transparent_80%)] mix-blend-screen" />
        {/* Gold torch light that follows the cursor (desktop) */}
        <div className="absolute inset-0 hidden bg-[radial-gradient(38rem_circle_at_var(--mx,72%)_var(--my,45%),rgba(226,194,118,.13),transparent_62%)] mix-blend-screen lg:block" />
        {/* Legibility veils: bottom-up on phones/tablets, left-to-right on desktop */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(1,7,54,.25)_0%,rgba(1,7,54,0)_30%,rgba(1,7,54,.15)_60%,#010736_100%)] lg:bg-[linear-gradient(90deg,#010736_0%,rgba(1,7,54,.9)_24%,rgba(1,7,54,.4)_44%,rgba(1,7,54,0)_58%)]" />
        <div className="absolute inset-x-0 bottom-0 hidden h-1/4 bg-gradient-to-t from-night/80 to-transparent lg:block" />
        {/* Keep the promise points legible over the bright plinth */}
        <div className="absolute inset-0 hidden bg-[radial-gradient(62%_58%_at_0%_100%,rgba(1,7,54,.94)_0%,rgba(1,7,54,.6)_55%,transparent_100%)] lg:block" />
      </div>

      <div className="container-x flex flex-1 flex-col justify-end pb-12 pt-[40svh] sm:pb-16 md:pt-[46svh] lg:justify-center lg:py-28">
        <div data-promise-fade>
          <SectionLabel light>Our promise</SectionLabel>
        </div>

        <h2
          id="promise-title"
          aria-label={site.tagline}
          className="mt-6 font-display text-[clamp(2.6rem,12.4vw,6.5rem)] font-light leading-[0.92] tracking-[-0.045em] sm:mt-8 md:text-[clamp(5rem,11vw,8.5rem)] lg:text-[clamp(5rem,7.4vw,12rem)]"
        >
          {LINES.map((l) => (
            <span key={l.text} className="mask-line" aria-hidden>
              <span
                data-promise-line
                className={`block origin-bottom-left ${l.accent ? "animate-shimmer bg-[linear-gradient(100deg,var(--color-lav)_10%,var(--color-gold-soft)_35%,var(--color-lav)_55%,var(--color-gold-soft)_80%,var(--color-lav)_100%)] bg-[length:200%_100%] bg-clip-text pr-[0.08em] font-extralight italic text-transparent" : ""}`}
              >
                {l.text}
              </span>
            </span>
          ))}
        </h2>

        <p data-promise-fade className="mt-6 max-w-md text-base leading-relaxed text-lav/75 sm:mt-8 sm:text-lg lg:max-w-lg">
          Every pixel considered. Every line of code built by hand. Every launch delivered the way we said it would be — that&apos;s the {site.domain} standard.
        </p>

        <ul data-promise-fade className="mt-10 grid gap-5 border-t border-lav/15 pt-6 sm:mt-12 sm:grid-cols-3 sm:gap-6 lg:max-w-[50rem]">
          {PILLARS.map(([t, d], i) => (
            <li key={t} className="flex gap-4 sm:block">
              <span className="eyebrow shrink-0 pt-1 tabular-nums text-gold-soft sm:block sm:pt-0">0{i + 1}</span>
              <div className="sm:mt-3">
                <h3 className="text-base font-medium tracking-[-0.01em] text-lav sm:text-lg">{t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-lav/60 sm:text-[0.95rem]">{d}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
