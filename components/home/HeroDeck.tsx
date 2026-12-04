"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, type PanInfo } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Card = { title: string; line: string; href: string; dark?: boolean; art: "web" | "shop" | "landing" | "mobile" | "speed" | "consult" };

const CARDS: Card[] = [
  { title: "Website Design", line: "Custom, conversion-focused design for your brand.", href: "/services#website-design", art: "web" },
  { title: "Business Websites", line: "Static sites that build trust — fast, secure, low-maintenance.", href: "/services#business-websites", art: "shop", dark: true },
  { title: "Landing Pages", line: "One page. One goal. Built to convert.", href: "/services#landing-pages", art: "landing" },
  { title: "Mobile-first", line: "Flawless on every phone, tablet and screen.", href: "/services#website-development", art: "mobile", dark: true },
  { title: "SEO & Speed", line: "Found faster. Loads in a blink.", href: "/services#business-websites", art: "speed" },
  { title: "Consultation", line: "Offline or online — plan it with us.", href: "/services#consultation", art: "consult", dark: true },
];

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Phones & tablets hero: a 3D deck of what Crafto delivers. It deals itself in, auto-advances,
 * and can be swiped either way or tapped through. Each card links to its service.
 */
export function HeroDeck() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useRef(false);
  const n = CARDS.length;

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);
  useEffect(() => {
    if (paused || reduce.current) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % n), 3400);
    return () => clearTimeout(t);
  }, [active, paused, n]);

  const go = (d: number) => setActive((a) => (a + d + n) % n);
  const onDragEnd = (_: unknown, info: PanInfo) => {
    setPaused(false);
    if (Math.abs(info.offset.x) > 50 || Math.abs(info.velocity.x) > 400) go(info.offset.x < 0 ? 1 : -1);
  };

  return (
    <div className="relative" aria-roledescription="carousel" aria-label="What we deliver">
      <div className="relative mx-auto h-[19.5rem] w-full max-w-[24rem] [perspective:1200px] sm:h-[22rem] sm:max-w-[28rem]">
        {CARDS.map((c, i) => {
          const pos = (i - active + n) % n; // 0 = front
          const visible = pos < 4;
          return (
            <motion.div
              key={c.title}
              className="absolute inset-x-0 top-0 mx-auto w-[92%]"
              style={{ zIndex: n - pos, transformStyle: "preserve-3d" }}
              initial={{ opacity: 0, y: 60, rotateX: 18 }}
              animate={{
                opacity: visible ? 1 - pos * 0.18 : 0,
                y: pos * -16,
                scale: 1 - pos * 0.06,
                rotateX: pos * 5,
                rotateZ: pos === 0 ? 0 : (pos % 2 ? 2.2 : -2.2) * pos,
              }}
              transition={{ duration: 0.85, ease: EASE, delay: 0 }}
              drag={pos === 0 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.6}
              onDragStart={() => setPaused(true)}
              onDragEnd={onDragEnd}
              aria-hidden={pos !== 0}
            >
              <article
                className={cn(
                  "relative overflow-hidden rounded-[1.75rem] p-5 shadow-[0_30px_60px_-28px_rgb(var(--rgb-ink)/.55)] ring-1 sm:p-6",
                  c.dark ? "bg-[linear-gradient(150deg,var(--color-deep),var(--color-ink)_60%,var(--color-night))] text-lav ring-gold-soft/30" : "bg-paper text-ink ring-gold/40"
                )}
              >
                <div className="pointer-events-none absolute -right-12 -top-16 size-44 rounded-full bg-[radial-gradient(circle,rgba(226,194,118,.35),transparent_65%)]" />
                <div className="flex items-center justify-between">
                  <span className={cn("font-mono text-[0.7rem] tracking-[0.18em]", c.dark ? "text-gold-soft" : "text-gold-deep")}>
                    {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                  </span>
                  <Link
                    href={c.href}
                    tabIndex={pos === 0 ? 0 : -1}
                    className={cn("grid size-9 place-items-center rounded-full ring-1 transition-colors", c.dark ? "ring-lav/25 hover:bg-lav hover:text-deep" : "ring-ink/15 hover:bg-deep hover:text-lav")}
                    aria-label={`Explore ${c.title}`}
                  >
                    <ArrowUpRight className="size-4" aria-hidden />
                  </Link>
                </div>
                <Art kind={c.art} dark={!!c.dark} />
                <h3 className="mt-4 font-display text-[1.6rem] font-light leading-none tracking-[-0.03em] sm:text-3xl">{c.title}</h3>
                <p className={cn("mt-2 text-sm", c.dark ? "text-lav/70" : "text-ink/60")}>{c.line}</p>
              </article>
            </motion.div>
          );
        })}
      </div>
      <div className="mt-5 flex items-center justify-center gap-2">
        {CARDS.map((c, i) => (
          <button
            key={c.title}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Show ${c.title}`}
            aria-current={i === active}
            className={cn("h-1.5 rounded-full transition-all duration-500", i === active ? "w-7 bg-gold" : "w-1.5 bg-ink/20")}
          />
        ))}
      </div>
    </div>
  );
}

/** Tiny hand-built previews (pure CSS) for each card. */
function Art({ kind, dark }: { kind: Card["art"]; dark: boolean }) {
  const line = dark ? "bg-lav/20" : "bg-ink/10";
  const box = "relative mt-4 h-28 overflow-hidden rounded-2xl sm:h-32";
  if (kind === "web")
    return (
      <div className={cn(box, "bg-lav ring-1 ring-ink/5")}>
        <div className="flex gap-1 p-2.5">
          {["#e8a39b", "#ecd28f", "#a7d4a7"].map((c) => <span key={c} className="size-1.5 rounded-full" style={{ background: c }} />)}
        </div>
        <div className="absolute left-4 top-8 space-y-1.5">
          <div className="h-3 w-28 rounded-full bg-ink/80" />
          <div className="h-3 w-20 rounded-full bg-ink/80" />
          <div className="h-1.5 w-24 rounded-full bg-ink/15" />
          <div className="mt-2 h-5 w-16 rounded-full bg-gold" />
        </div>
        <div className="absolute bottom-3 right-4 top-8 w-[38%] rounded-xl bg-[linear-gradient(140deg,var(--color-deep),var(--color-ink))]">
          <span className="absolute left-1/2 top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-soft" />
        </div>
      </div>
    );
  if (kind === "shop")
    return (
      <div className={cn(box, "grid grid-cols-3 gap-2 bg-lav/10 p-3")}>
        {[["12+", "Years"], ["4.9", "Rating"], ["100", "Speed"]].map(([v, l], i) => (
          <div key={l} className={cn("flex flex-col items-center justify-center rounded-xl p-2", i === 1 ? "bg-gold-soft/85 text-ink" : "bg-lav/10")}>
            <span className="font-display text-xl font-light">{v}</span>
            <span className="mt-0.5 text-[0.55rem] uppercase tracking-[0.14em] opacity-70">{l}</span>
          </div>
        ))}
      </div>
    );
  if (kind === "landing")
    return (
      <div className={cn(box, "flex flex-col items-center justify-center bg-[linear-gradient(160deg,#F6EBCB,var(--color-lav))] ring-1 ring-ink/5")}>
        <div className="h-3 w-36 rounded-full bg-ink/80" />
        <div className="mt-2 h-1.5 w-28 rounded-full bg-ink/15" />
        <div className="mt-3 h-6 w-24 rounded-full bg-deep shadow-[0_8px_20px_-8px_rgb(var(--rgb-deep)/.8)]" />
      </div>
    );
  if (kind === "mobile")
    return (
      <div className={cn(box, "flex items-end justify-center gap-3 bg-lav/5 pt-3")}>
        <div className="h-[92%] w-14 rounded-t-2xl border-2 border-b-0 border-gold-soft/70 bg-lav/10 p-1.5">
          <div className="mx-auto h-1 w-5 rounded-full bg-lav/40" />
          <div className="mt-1.5 h-8 rounded-md bg-gold-soft/70" />
          <div className={cn("mt-1.5 h-1 rounded-full", line)} />
        </div>
        <div className="h-[70%] w-24 rounded-t-xl border-2 border-b-0 border-lav/30 bg-lav/10 p-1.5">
          <div className="h-6 rounded-md bg-lav/25" />
          <div className={cn("mt-1.5 h-1 w-3/4 rounded-full", line)} />
        </div>
      </div>
    );
  if (kind === "speed")
    return (
      <div className={cn(box, "flex items-center justify-around bg-lav ring-1 ring-ink/5")}>
        {[["100", "Speed"], ["100", "SEO"]].map(([v, l]) => (
          <div key={l} className="flex flex-col items-center">
            <div className="grid size-16 place-items-center rounded-full bg-[conic-gradient(var(--color-gold)_0_100%,transparent_0)] p-[3px]">
              <div className="grid size-full place-items-center rounded-full bg-lav font-display text-lg font-light text-ink">{v}</div>
            </div>
            <span className="mt-1.5 text-[0.65rem] uppercase tracking-[0.14em] text-ink/50">{l}</span>
          </div>
        ))}
      </div>
    );
  return (
    <div className={cn(box, "bg-lav/5 p-3")}>
      <div className="w-[70%] rounded-2xl rounded-bl-sm bg-lav/15 px-3 py-2 text-[0.7rem] text-lav/80">Can we meet in person?</div>
      <div className="ml-auto mt-2 w-[78%] rounded-2xl rounded-br-sm bg-lav px-3 py-2 text-[0.7rem] font-medium text-ink">Of course — offline consultation is available.</div>
    </div>
  );
}
