"use client";

import dynamic from "next/dynamic";
import { useCallback, useId, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useIsoLayoutEffect, useMediaQuery } from "@/lib/hooks";
import { featuredProjects } from "@/lib/projects";
import { ProjectCard } from "@/components/showcase/ProjectCard";
import { SectionLabel } from "@/components/ui/Section";
import { SplitReveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { MARK } from "@/lib/brand";
import { cn } from "@/lib/utils";

const WorkParticles = dynamic(() => import("@/components/three/WorkParticles"), { ssr: false });

/**
 * Progress told in the logo's own order: the top arc of the "C" draws first,
 * then the lower arc, and the gold full stop drops in on the final project.
 */
function useLogoProgress() {
  const top = useRef<SVGPathElement>(null);
  const bottom = useRef<SVGPathElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const set = useCallback((p: number) => {
    const k1 = Math.min(1, p / 0.6);
    const k2 = Math.min(1, Math.max(0, (p - 0.6) / 0.32));
    const k3 = Math.min(1, Math.max(0, (p - 0.93) / 0.07));
    if (top.current) top.current.style.strokeDashoffset = String(1 - k1);
    if (bottom.current) bottom.current.style.strokeDashoffset = String(1 - k2);
    if (dot.current) dot.current.style.transform = `scale(${k3})`;
  }, []);
  return useMemo(() => ({ top, bottom, dot, set }), [set]);
}

function LogoProgress({ refs, className }: { refs: ReturnType<typeof useLogoProgress>; className?: string }) {
  // unique per instance: a gradient inside a hidden (display:none) copy would not paint
  const gid = `workGold-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox={MARK.viewBox} className={className} aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF3CF" />
          <stop offset=".5" stopColor="#E2C276" />
          <stop offset="1" stopColor="#9A7628" />
        </linearGradient>
      </defs>
      {/* faint track */}
      <path d={MARK.top} fill="none" stroke="rgb(var(--rgb-lav)/.1)" strokeWidth={MARK.stroke} />
      <path d={MARK.bottom} fill="none" stroke="rgb(var(--rgb-lav)/.1)" strokeWidth={MARK.stroke} />
      <circle {...MARK.dot} fill="none" stroke="rgb(var(--rgb-lav)/.14)" strokeWidth=".6" />
      {/* progress, in logo order */}
      <path ref={refs.top} d={MARK.top} fill="none" stroke={`url(#${gid})`} strokeWidth={MARK.stroke} pathLength={1} strokeDasharray="1" style={{ strokeDashoffset: 1 }} />
      <path ref={refs.bottom} d={MARK.bottom} fill="none" stroke={`url(#${gid})`} strokeWidth={MARK.stroke} pathLength={1} strokeDasharray="1" style={{ strokeDashoffset: 1 }} />
      <circle
        ref={refs.dot}
        {...MARK.dot}
        fill="#E2C276"
        style={{ transform: "scale(0)", transformOrigin: `${MARK.dot.cx}px ${MARK.dot.cy}px`, transition: "transform .5s cubic-bezier(.34,1.5,.64,1)" }}
      />
    </svg>
  );
}

/**
 * Desktop: the section pins and the projects glide sideways with the scroll (Lenis-smoothed),
 * leaning with scroll speed through a field of gold dust; progress fills the "C." in logo order.
 * Phones/tablets: a snapping swipe carousel with the same logo progress.
 */
export function SelectedWork() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const velocity = useRef(0);
  const [current, setCurrent] = useState(0);
  const total = featuredProjects.length;
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const deskProgress = useLogoProgress();
  const mobileProgress = useLogoProgress();

  useIsoLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const t = track.current!;
      const cards = gsap.utils.toArray<HTMLElement>("[data-work-card]");
      const skewTo = cards.map((c) => gsap.quickTo(c, "skewX", { duration: 0.6, ease: "power3" }));
      const distance = () => Math.max(0, t.scrollWidth - window.innerWidth);
      // Hold at the end: the section stays pinned a little longer than the slide,
      // so the last project and the closing panel are always fully seen before moving on.
      const hold = () => Math.round(window.innerHeight * 0.35);
      ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: () => `+=${distance() + hold()}`,
        pin: true,
        invalidateOnRefresh: true,
      });
      const tween = gsap.to(t, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${distance()}`,
          // follow the scroll exactly — Lenis already smooths it (extra lag made the end get skipped)
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            deskProgress.set(self.progress);
            setCurrent(Math.min(total - 1, Math.floor(self.progress * total * 0.999)));
            const v = self.getVelocity();
            velocity.current = v;
            const skew = gsap.utils.clamp(-6, 6, v / -450);
            skewTo.forEach((fn) => fn(skew));
          },
          onLeave: () => skewTo.forEach((fn) => fn(0)),
          onLeaveBack: () => skewTo.forEach((fn) => fn(0)),
        },
      });
      // Each project rises into place, its mockup drifting for depth, its big index sliding behind
      cards.forEach((card) => {
        gsap.fromTo(card, { y: 70, scale: 0.94, opacity: 0.4 }, { y: 0, scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 100%", end: "left 50%", scrub: true } });
        const inner = card.querySelector("[data-work-inner]");
        if (inner) gsap.fromTo(inner, { xPercent: 6 }, { xPercent: -6, ease: "none", scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
        const num = card.querySelector("[data-work-num]");
        if (num) gsap.fromTo(num, { xPercent: 40 }, { xPercent: -40, ease: "none", scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
      });
    });
    return () => mm.revert();
  }, [total, deskProgress]);

  const onSwipe = (e: React.UIEvent<HTMLDivElement>) => {
    if (window.innerWidth >= 1024) return;
    const el = e.currentTarget;
    const max = el.scrollWidth - el.clientWidth;
    const p = max > 0 ? el.scrollLeft / max : 0;
    mobileProgress.set(p);
    const card = el.querySelector<HTMLElement>("[data-work-card]");
    if (card) setCurrent(Math.min(total - 1, Math.round(el.scrollLeft / (card.offsetWidth + 16))));
  };
  const nudge = (dir: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector<HTMLElement>("[data-work-card]");
    if (el && card) el.scrollBy({ left: dir * (card.offsetWidth + 16), behavior: "smooth" });
  };

  const counter = (
    <span className="font-mono text-xs tabular-nums text-lav/55">
      <span className="text-gold-soft">{String(current + 1).padStart(2, "0")}</span> / {String(total).padStart(2, "0")}
    </span>
  );

  return (
    <section
      ref={section}
      id="work"
      aria-labelledby="work-title"
      className="panel relative isolate overflow-hidden bg-night py-20 text-lav sm:py-28 lg:flex lg:h-[100svh] lg:items-center lg:pb-6 lg:pt-[var(--nav-safe)]"
    >
      {/* Atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_70%_40%,rgb(var(--rgb-deep)/.6),transparent_70%)]" />
        <div className="absolute -left-40 bottom-[-20%] size-[40rem] rounded-full bg-[radial-gradient(circle,rgba(226,194,118,.12),transparent_65%)]" />
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgb(var(--rgb-lav)/.025)_0_1px,transparent_1px_120px)]" />
      </div>
      {isDesktop && <WorkParticles velocity={velocity} />}

      {/* Mobile / tablet header */}
      <div className="container-x lg:hidden">
        <SectionLabel index="03" light>
          Selected work
        </SectionLabel>
        <SplitReveal id="work-title" as="h2" text="Live work and bold concepts." className="display-lg mt-6" />
        <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-lav/60">Live sites for BSM Security and Synkyn Studios, then concept projects that show how we think.</p>
      </div>

      <div
        ref={track}
        onScroll={onSwipe}
        className={cn(
          "no-scrollbar relative mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] pb-4",
          "lg:mt-0 lg:w-max lg:snap-none lg:items-center lg:gap-[4vw] lg:overflow-visible lg:pb-0 lg:pl-[var(--gutter)] lg:pr-[8vw] lg:will-change-transform"
        )}
      >
        {/* Desktop intro panel with the logo progress */}
        <div className="hidden w-[30vw] max-w-[30rem] shrink-0 flex-col justify-center lg:flex">
          <SectionLabel index="03" light>
            Selected work
          </SectionLabel>
          <h2 className="display-lg mt-6">
            Live work and bold <span className="font-extralight italic text-gold-soft">concepts.</span>
          </h2>
          <p className="mt-6 max-w-sm leading-relaxed text-lav/60">It starts with our live sites for BSM Security and Synkyn Studios, followed by concept projects that show how we think about design, structure and detail.</p>
          <div className="mt-10 flex items-center gap-6">
            <LogoProgress refs={deskProgress} className="size-20 shrink-0 drop-shadow-[0_0_18px_rgba(226,194,118,.25)]" />
            <div>
              {counter}
              <p className="mt-2 font-display text-lg font-light tracking-[-0.02em] text-lav">{featuredProjects[current]?.title}</p>
              <p className="eyebrow mt-1 text-lav/40">Scroll to explore →</p>
            </div>
          </div>
          <ButtonLink href="/showcase" icon variant="light" className="mt-10 self-start">
            View showcase
          </ButtonLink>
        </div>

        {featuredProjects.map((p, i) => (
          <div key={p.slug} data-work-card className="relative w-[86vw] shrink-0 snap-start sm:w-[62vw] lg:w-[min(38vw,calc((100svh-var(--nav-safe)-260px)*1.42))]">
            {/* big outlined index behind the card */}
            <span
              data-work-num
              aria-hidden
              className="pointer-events-none absolute -top-[18%] right-0 hidden select-none font-display text-[16vw] font-extralight leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(226,194,118,.22)] lg:block"
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <div data-work-inner className="relative">
              <ProjectCard project={p} index={i} size="lg" tone="dark" />
            </div>
          </div>
        ))}

        <div className="flex w-[70vw] shrink-0 snap-start flex-col justify-center rounded-3xl bg-lav/5 p-8 ring-1 ring-gold-soft/15 sm:w-[40vw] lg:w-[24vw] lg:bg-transparent lg:p-0 lg:ring-0">
          <svg viewBox={MARK.viewBox} className="size-14" aria-hidden>
            <path d={MARK.top} fill="none" stroke="#E2C276" strokeWidth={MARK.stroke} />
            <path d={MARK.bottom} fill="none" stroke="#B8913F" strokeWidth={MARK.stroke} />
            <circle {...MARK.dot} style={{ fill: "var(--color-lav)" }} />
          </svg>
          <p className="mt-6 font-display text-3xl font-light tracking-[-0.04em] text-lav lg:text-4xl">More in the showcase.</p>
          <ButtonLink href="/showcase" icon variant="light" className="mt-6 self-start">
            Explore all work
          </ButtonLink>
        </div>
      </div>

      {/* Mobile / tablet controls with the logo progress */}
      <div className="container-x mt-6 flex items-center justify-between lg:hidden">
        <div className="flex items-center gap-4">
          <LogoProgress refs={mobileProgress} className="size-12" />
          {counter}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => nudge(-1)} aria-label="Previous project" className="grid size-11 place-items-center rounded-full border border-lav/20 text-lav/80 active:scale-95">
            <ArrowLeft className="size-4" aria-hidden />
          </button>
          <button type="button" onClick={() => nudge(1)} aria-label="Next project" className="grid size-11 place-items-center rounded-full bg-gold-soft text-ink active:scale-95">
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}
