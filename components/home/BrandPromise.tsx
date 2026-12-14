"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/hooks";
import { site } from "@/lib/site";
import { SectionLabel } from "@/components/ui/Section";
import { Dial } from "@/components/home/Dial";
import { DialWarmup } from "@/components/home/DialWarmup";

const LINES = ["The", "craftsmanship", "you deserve."];

const PILLARS = [
  ["Hand-crafted design", "Every layout drawn for your brand, never a reskinned template."],
  ["Hand-built code", "Fast, accessible and responsive on every screen."],
  ["Delivered on time", "Clear scope, honest timelines, no surprises."],
];

/**
 * The brand promise, told through a hand-built watch dial (CSS + SVG, no images):
 * precision, patience and finish — and it follows your cursor.
 */
export function BrandPromise() {
  const root = useRef<HTMLElement>(null);

  // A soft light follows the cursor across the stone
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--sx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty("--sy", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  };

  useIsoLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 62%", once: true } });
        tl.from("[data-promise-dial]", { scale: 0.86, rotate: -18, opacity: 0, duration: 1.8, ease: "expo.out" })
          .from("[data-promise-line]", { yPercent: 115, rotate: 2, duration: 1.4, ease: "expo.out", stagger: 0.1 }, 0.15)
          .from("[data-promise-fade]", { y: 28, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.08 }, 0.5);
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section data-tone="dark" ref={root} onPointerMove={onMove} id="promise" aria-labelledby="promise-title" className="panel relative isolate overflow-hidden bg-[#161616] text-lav lg:h-[calc(100svh-1.5rem)] lg:min-h-[40rem]">
      <DialWarmup />
      <Slate />

      <div className="container-x grid min-h-[100svh] items-center gap-12 py-20 sm:py-24 lg:h-full lg:min-h-0 lg:grid-cols-12 lg:gap-8 lg:py-12">
        {/* The dial */}
        <div className="order-1 flex flex-col items-center lg:order-2 lg:col-span-6">
          <div data-promise-dial className="w-[min(84vw,30rem)] sm:w-[min(70vw,34rem)] lg:w-[min(40vw,72svh,46rem)]">
            <Dial />
          </div>
          <p data-promise-fade className="eyebrow mt-8 text-center text-lav/45 lg:mt-6">
            <span className="hidden lg:inline">Live local time · move your cursor to catch the light</span>
            <span className="lg:hidden">Live local time · touch to catch the light</span>
          </p>
        </div>

        {/* The promise */}
        <div className="order-2 lg:order-1 lg:col-span-6">
          <div data-promise-fade>
            <SectionLabel light>Our promise</SectionLabel>
          </div>
          <h2
            id="promise-title"
            aria-label={site.tagline}
            className="mt-6 display-xl text-[clamp(3.2rem,15.5vw,9rem)]! sm:mt-8 lg:text-[min(6.8vw,15svh)]!"
          >
            {LINES.map((l) => (
              <span key={l} className="mask-line" aria-hidden>
                <span
                  data-promise-line
                  className="fade-light block w-fit origin-bottom-left"
                >
                  {l}
                </span>
              </span>
            ))}
          </h2>
          <p data-promise-fade className="mt-6 max-w-md text-base leading-relaxed text-lav/75 sm:mt-8 sm:text-lg lg:max-w-lg">
            From the initial discussion to final delivery, every project is managed with clarity, accountability and attention to detail. That&apos;s the {site.name} standard.
          </p>
          <ul data-promise-fade className="mt-10 grid gap-5 border-t border-lav/15 pt-6 sm:mt-12 sm:grid-cols-3 sm:gap-6">
            {PILLARS.map(([t, d], i) => (
              <li key={t} className="flex gap-4 sm:block">
                <span className="eyebrow shrink-0 pt-1 tabular-nums text-ember sm:block sm:pt-0">0{i + 1}</span>
                <div className="sm:mt-3">
                  <h3 className="text-base font-medium tracking-[-0.01em] text-lav sm:text-lg">{t}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-lav/60 sm:text-[0.95rem]">{d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/**
 * Black slate, generated in-house from fractal noise lit like real rock (pre-rendered once to
 * /images/slate.webp), a soft halo behind the dial, and a soft light that follows the cursor.
 */
function Slate() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
      {/* Pre-rendered slate texture (generated from fractal noise lit like rock) — a static image, so it costs nothing per frame */}
      <div className="absolute inset-0 bg-[#161616] bg-[url(/images/slate.webp)] bg-cover bg-center" />
      {/* Soft halo behind the dial (top on phones, right on desktop) */}
      {/* Light that follows the cursor */}
      <div className="absolute inset-0 bg-[radial-gradient(34rem_circle_at_var(--sx,70%)_var(--sy,40%),rgba(255,255,255,.09),transparent_60%)] mix-blend-screen" />
      {/* Deepen the edges so the type stays crisp */}
      <div className="absolute inset-0 bg-[radial-gradient(110%_80%_at_8%_100%,rgba(8,8,10,.55),transparent_55%),linear-gradient(180deg,rgba(8,8,10,.25),transparent_25%,transparent_80%,rgba(8,8,10,.4))]" />
    </div>
  );
}

