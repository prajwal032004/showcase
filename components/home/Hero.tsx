"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect, useMediaQuery } from "@/lib/hooks";
import { hero, site } from "@/lib/site";
import { ButtonLink } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/Logo";
import { useIntro, useSmoothScroll } from "@/components/layout/Providers";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

export function Hero() {
  const { ready } = useIntro();
  const { scrollTo } = useSmoothScroll();
  const section = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  // The 3D world is desktop-only: on phones/tablets the hero is pure typography (and the Three.js chunk never loads).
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
      className="relative isolate min-h-[100svh] overflow-hidden bg-[radial-gradient(120%_80%_at_70%_100%,#EAE3CC_0%,#FDF6E1_55%,#FEF9EC_100%)]"
    >
      {/* 3D world */}
      {isDesktop && (
        <div className="absolute inset-0 -z-10 hidden lg:block">
          {webglFailed ? <SceneFallback /> : <HeroScene ready={ready} triggerRef={section} onFail={() => setWebglFailed(true)} brand={site.wordmark} />}
        </div>
      )}
      {/* Phones & tablets: an oversized floating mark (the 3D world is desktop-only) */}
      <div className="pointer-events-none absolute bottom-[11%] right-[6%] -z-10 w-[40%] max-w-[20rem] sm:bottom-[12%] sm:right-[7%] sm:w-[34%] lg:hidden" aria-hidden>
        <div className="absolute -inset-[30%] rounded-full bg-[radial-gradient(circle,rgba(226,194,118,.32),rgba(253,246,225,0)_65%)] blur-xl" />
        <div className="animate-float relative">
          <LogoMark className="w-full" />
        </div>
      </div>
      {/* Legibility veil */}
      <div className="pointer-events-none absolute inset-0 -z-[5] bg-[linear-gradient(180deg,rgba(253,246,225,1)_0%,rgba(253,246,225,.9)_48%,rgba(253,246,225,0)_62%)] lg:bg-[linear-gradient(100deg,rgba(253,246,225,.96)_0%,rgba(253,246,225,.78)_38%,rgba(253,246,225,0)_64%)]" />

      <div ref={content} className="container-x relative flex min-h-[100svh] flex-col pb-10 pt-28 sm:pt-32 lg:pt-36">
        <div data-hero-copy className="max-w-[min(100%,74rem)]">
          <div data-hero-fade className="mb-6 inline-flex max-w-full items-center gap-2.5 rounded-full border border-ink/10 bg-paper/70 py-1.5 pl-2 pr-3.5 text-[0.78rem] text-ink/75 backdrop-blur-sm sm:mb-8 sm:text-sm">
            <span className="relative grid size-5 shrink-0 place-items-center rounded-full bg-deep/10">
              <span className="animate-pulse-dot size-1.5 rounded-full bg-deep" />
            </span>
            <span className="font-medium text-ink">{site.domain}</span>
            <span className="text-ink/30">/</span>
            <span className="truncate">
              <span className="sm:hidden">Web design studio</span>
              <span className="hidden sm:inline">{hero.status}</span>
            </span>
          </div>

          {/* The tagline is the headline. Sized so "craftsmanship" always fits one line, from 320px phones up. */}
          <h1
            id="hero-title"
            className="display-xl text-[clamp(2.4rem,12.6vw,5.6rem)]! uppercase text-ink md:text-[clamp(5rem,11vw,8rem)]! lg:text-[clamp(4rem,6.6vw,10.5rem)]!"
            aria-label={hero.headline.map((l) => l.text).join(" ")}
          >
            {hero.headline.map((line, i) => (
              <span key={i} className="mask-line" aria-hidden>
                <span
                  data-hero-line
                  className={`block origin-bottom-left will-change-transform ${line.accent ? "font-extralight italic normal-case tracking-[-0.055em] text-deep" : ""}`}
                >
                  {line.text}
                </span>
              </span>
            ))}
          </h1>

          <div className="mt-7 flex flex-col gap-7 sm:mt-10 sm:gap-8 md:max-w-xl">
            <p data-hero-fade className="text-base leading-relaxed text-ink/70 sm:text-lg">
              {hero.sub}
            </p>
            <div data-hero-fade className="flex flex-col gap-3 xs:flex-row xs:flex-wrap xs:items-center">
              <ButtonLink href="/contact" size="lg" icon>
                Start a project
              </ButtonLink>
              <ButtonLink href="/showcase" size="lg" variant="secondary">
                Explore our work
              </ButtonLink>
            </div>
          </div>
        </div>

        <div data-hero-fade className="mt-auto flex items-end justify-between pt-6 md:pr-20 lg:pr-24 lg:pt-14">
          <button
            type="button"
            onClick={() => scrollTo("#statement")}
            className="group flex items-center gap-3 text-sm text-ink/60 transition-colors hover:text-ink"
            aria-label="Scroll to next section"
          >
            <span className="grid size-10 place-items-center rounded-full border border-ink/15 transition-colors group-hover:border-deep group-hover:bg-deep group-hover:text-lav">
              <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5" aria-hidden />
            </span>
            Scroll to explore
          </button>
          <p className="eyebrow hidden text-ink/45 md:block">
            {site.location} — Est. {site.founded}
          </p>
        </div>
      </div>
    </section>
  );
}

function SceneFallback() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute -right-10 bottom-0 flex items-end gap-3 opacity-90 md:right-10">
        {[180, 260, 340, 420, 300].map((h, i) => (
          <div
            key={i}
            className="w-24 rounded-md bg-gradient-to-b from-paper to-[#E9E2CB] shadow-[0_30px_60px_-30px_rgba(34,57,111,.5)] md:w-32"
            style={{ height: h }}
          />
        ))}
      </div>
      <div className="animate-float absolute bottom-[360px] right-24 h-40 w-64 rounded-xl bg-gradient-to-br from-peri to-deep shadow-2xl md:right-64" />
    </div>
  );
}
