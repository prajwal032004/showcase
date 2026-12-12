"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect, useMediaQuery } from "@/lib/hooks";
import { HeroWork } from "@/components/home/HeroWork";
import Link from "next/link";
import { hero } from "@/lib/site";
import { projects } from "@/lib/projects";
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
  // Desktop: liquid silk + the 3D sculpture. Phones & tablets: our live client sites (no WebGL downloaded).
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
      className="panel relative isolate mt-2 min-h-[calc(100svh-0.5rem)] overflow-hidden bg-[radial-gradient(120%_80%_at_70%_100%,#EAE3CC_0%,var(--color-lav)_55%,#FEF9EC_100%)] ring-1 ring-inset ring-gold/15"
    >
      {isDesktop ? (
        <>
          {/* Liquid silk (WebGL shader) — ripples follow the cursor */}
          <div className="absolute inset-0 -z-10">
            {webglFailed ? <SceneFallback /> : <HeroScene ready={ready} triggerRef={section} onFail={() => setWebglFailed(true)} />}
          </div>
          {/* The 3D sculpture with our live client sites in orbit */}
          {!webglFailed && (
            <div className="pointer-events-none absolute inset-0 z-10">
              <HeroSculpture ready={ready} triggerRef={section} />
            </div>
          )}
        </>
      ) : (
        <MobileBackdrop />
      )}
      {/* Light legibility veil behind the headline */}
      <div className="pointer-events-none absolute inset-0 -z-[5] bg-[linear-gradient(180deg,rgb(var(--rgb-lav)/.72)_0%,rgb(var(--rgb-lav)/.45)_45%,rgb(var(--rgb-lav)/0)_70%)] lg:bg-[linear-gradient(100deg,rgb(var(--rgb-lav)/.7)_0%,rgb(var(--rgb-lav)/.35)_36%,rgb(var(--rgb-lav)/0)_58%)]" />

      <div ref={content} className="container-x relative flex min-h-[100svh] flex-col pb-10 pt-28 sm:pt-32 lg:pt-36">
        <div data-hero-copy className="max-w-[min(100%,74rem)]">
          <p data-hero-fade className="mb-6 flex items-center gap-3 text-sm text-ink/70 sm:mb-8 sm:text-base">
            <span className="size-2 shrink-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,#FFF3CF,#C9A24E_60%,#8A6A22)]" aria-hidden />
            {hero.status}
          </p>

          {/* Sized so the longest line always fits, from 320px phones up. */}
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
                See our work
              </ButtonLink>
            </div>
          </div>
          {/* Phones & tablets: our live client sites */}
          <div data-hero-fade className="mt-12 lg:hidden">
            <HeroWork />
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
          <p className="hidden items-center gap-5 text-sm text-ink/60 lg:flex">
            Live now
            {projects.map((p) => (
              <Link key={p.slug} href={`/showcase/${p.slug}`} className="font-medium text-ink underline decoration-gold/50 underline-offset-[6px] transition-colors hover:text-deep hover:decoration-deep">
                {p.short}
              </Link>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}

function SceneFallback() {
  // Shown only if WebGL is unavailable: a still, satin-like ivory gradient
  return (
    <div
      className="absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_40%,rgba(226,194,118,.28),transparent_70%),linear-gradient(115deg,var(--color-lav)_0%,#F3E7C6_40%,var(--color-lav)_60%,#EADDBA_100%)]"
      aria-hidden
    />
  );
}

/** Phones & tablets backdrop: slow-drifting ivory, gold and royal light — pure CSS, no WebGL. */
function MobileBackdrop() {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden bg-[linear-gradient(170deg,#FEF9EC_0%,var(--color-lav)_45%,#F3E7C6_100%)] lg:hidden" aria-hidden>
      <div className="animate-drift absolute -right-24 top-[38%] size-[26rem] rounded-full bg-[radial-gradient(circle,rgba(226,194,118,.4),transparent_68%)] will-change-transform" />
      <div className="animate-drift-slow absolute -left-32 bottom-[-6rem] size-[30rem] rounded-full bg-[radial-gradient(circle,rgb(var(--rgb-deep)/.14),transparent_68%)] will-change-transform" />
      <div className="absolute inset-0 bg-[repeating-linear-gradient(115deg,rgb(var(--rgb-ink)/.025)_0_1px,transparent_1px_14px)]" />
    </div>
  );
}
