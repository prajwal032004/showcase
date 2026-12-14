"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect, useMediaQuery } from "@/lib/hooks";
import { hero, site } from "@/lib/site";
import { ButtonLink } from "@/components/ui/Button";
import { useIntro, useSmoothScroll } from "@/components/layout/Providers";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });
const HeroSculpture = dynamic(() => import("@/components/three/HeroSculpture"), { ssr: false });

export function Hero() {
  const { ready } = useIntro();
  const { scrollTo } = useSmoothScroll();
  const section = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  // Desktop: liquid silk + the 3D sculpture. Phones & tablets: type only, so nothing heavy is downloaded.
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  // Text entrance once the intro finishes
  useIsoLayoutEffect(() => {
    const el = content.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set("[data-hero-line]", { yPercent: 115, rotate: 2 });
        gsap.set("[data-hero-fade]", { y: 24, opacity: 0 });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  useIsoLayoutEffect(() => {
    if (!ready || !content.current) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ delay: 0.3 }); // lands as the curtain clears
        tl.to("[data-hero-line]", { yPercent: 0, rotate: 0, duration: 1.4, ease: "expo.out", stagger: 0.09 })
          .to("[data-hero-fade]", { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: 0.08 }, "-=1.0");

        // Scroll: headline drifts up & fades while the 3D world dollies in
        gsap.to("[data-hero-copy]", {
          yPercent: -18,
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: section.current, start: "top top", end: "70% top", scrub: true },
        });
      });
    }, content.current);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section
      ref={section}
      aria-labelledby="hero-title"
      data-tone="dark"
      className="panel dusk relative isolate min-h-[100svh] overflow-hidden text-lav"
    >
      {isDesktop && (
        <>
          {/* Liquid silk (WebGL shader) — ripples follow the cursor */}
          <div className="absolute inset-0 -z-10">
            {!webglFailed && <HeroScene ready={ready} triggerRef={section} onFail={() => setWebglFailed(true)} />}
          </div>
          {/* The 3D sculpture with four drawn screens in orbit */}
          {!webglFailed && (
            <div className="pointer-events-none absolute inset-0 z-10">
              <HeroSculpture ready={ready} triggerRef={section} />
            </div>
          )}
        </>
      )}
      <div ref={content} className="container-x relative flex min-h-[100svh] flex-col pb-10 pt-28 sm:pt-32 lg:pt-36">
        <div data-hero-copy className="max-w-[min(100%,74rem)]">
          <p data-hero-fade className="eyebrow mb-6 flex items-center gap-2.5 text-lav/80 sm:mb-8">
            <span className="size-2 shrink-0 rounded-full bg-ember" aria-hidden />
            {hero.status}
          </p>

          {/* Sized so the longest line always fits, from 320px phones up. */}
          <h1
            id="hero-title"
            className="display-xl text-[clamp(3.4rem,19vw,8.5rem)]! md:text-[clamp(7rem,16vw,11rem)]! lg:text-[clamp(6rem,min(9.6vw,18.5svh),18rem)]!"
            aria-label={hero.headline.map((l) => l.text).join(" ")}
          >
            {hero.headline.map((line, i) => (
              <span key={i} className="mask-line" aria-hidden>
                <span
                  data-hero-line
                  className="fade-light block w-fit origin-bottom-left will-change-transform"
                >
                  {line.text}
                </span>
              </span>
            ))}
          </h1>

          <div className="mt-7 flex flex-col gap-7 sm:mt-10 sm:gap-8 md:max-w-xl">
            <p data-hero-fade className="text-base leading-relaxed text-lav/85 sm:text-lg">
              {hero.sub}
            </p>
            <div data-hero-fade className="flex flex-col gap-3 xs:flex-row xs:flex-wrap xs:items-center">
              <ButtonLink href={site.contactUrl} size="lg" variant="light" icon>
                Start a project
              </ButtonLink>
              <ButtonLink href={site.workUrl} size="lg" variant="outline-light">
                See our work
              </ButtonLink>
            </div>
          </div>
        </div>

        <div data-hero-fade className="mt-auto flex items-end justify-between pt-6 md:pr-20 lg:pr-24 lg:pt-14">
          <button
            type="button"
            onClick={() => scrollTo("#statement")}
            className="group flex items-center gap-3 eyebrow text-lav/80 transition-colors hover:text-white"
            aria-label="Scroll to next section"
          >
            <span className="grid size-10 place-items-center rounded-full border border-white/30 transition-colors group-hover:border-white group-hover:bg-white group-hover:text-ink">
              <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5" aria-hidden />
            </span>
            Scroll to explore
          </button>
        </div>
      </div>
    </section>
  );
}
