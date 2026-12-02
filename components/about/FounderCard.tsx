"use client";

import Image from "next/image";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Founder } from "@/lib/founders";
import { MARK } from "@/lib/brand";

/**
 * Founder portrait in a gold frame. Shows `photo` when provided (put the file in /public/team/
 * and set `photo` in lib/founders.ts); until then an engraved gold monogram stands in.
 * Tilts gently toward the cursor.
 */
export function FounderCard({ founder: f, index }: { founder: Founder; index: number }) {
  const card = useRef<HTMLElement>(null);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !card.current) return;
    const r = card.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.current.style.setProperty("--rx", `${(-y * 6).toFixed(2)}deg`);
    card.current.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
    card.current.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
    card.current.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const onLeave = () => {
    card.current?.style.setProperty("--rx", "0deg");
    card.current?.style.setProperty("--ry", "0deg");
  };
  const placeholder = (s: string) => s.startsWith("[");

  return (
    <article
      ref={card}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="group relative [perspective:1200px]"
      aria-labelledby={`founder-${index}`}
    >
      <div
        className="relative transition-transform duration-500 ease-out will-change-transform"
        style={{ transform: "rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))", transformStyle: "preserve-3d" }}
      >
        {/* Portrait in a gold frame */}
        <div className="relative rounded-[2rem] bg-[conic-gradient(from_200deg,#8a6a22,#f6e3ae,#b8913f,#fff3cf,#9a7628,#e2c276,#8a6a22)] p-[3px] shadow-[0_40px_80px_-40px_rgba(13,28,66,.6)]">
          <div className={`relative ${f.photo ? "aspect-square" : "aspect-[4/5]"} overflow-hidden rounded-[calc(2rem-3px)] bg-[linear-gradient(160deg,#22396F,#0D1C42_60%,#010736)]`} data-ctx-image>
            {f.photo ? (
              // Square headshot filling the (square) frame edge to edge
              <Image
                src={f.photo}
                alt={`Portrait of ${f.name}`}
                fill
                sizes="(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 90vw"
                className="object-cover object-top transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                loading="eager"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden>
                <div className="absolute inset-0 bg-[repeating-conic-gradient(from_0deg_at_50%_45%,rgba(253,246,225,.03)_0deg_1deg,transparent_1deg_2deg)]" />
                <svg viewBox={MARK.viewBox} className="absolute left-1/2 top-[44%] w-[78%] -translate-x-1/2 -translate-y-1/2 opacity-[0.08]">
                  <path d={MARK.top} fill="none" stroke="#FDF6E1" strokeWidth={MARK.stroke} />
                  <path d={MARK.bottom} fill="none" stroke="#FDF6E1" strokeWidth={MARK.stroke} />
                  <circle {...MARK.dot} fill="#FDF6E1" />
                </svg>
                <span className="relative bg-[linear-gradient(140deg,#FFF3CF,#E2C276_50%,#9A7628)] bg-clip-text font-display text-[clamp(5rem,11vw,9rem)] font-extralight leading-none tracking-[-0.06em] text-transparent">
                  {f.initials}
                </span>
                <span className="relative mt-4 font-mono text-[0.65rem] tracking-[0.3em] text-lav/40">PORTRAIT COMING SOON</span>
              </div>
            )}
            {/* light sheen that follows the cursor */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(28rem_circle_at_var(--gx,30%)_var(--gy,20%),rgba(255,236,190,.18),transparent_55%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-night/90 via-night/40 to-transparent" />
            <span className="absolute left-5 top-5 rounded-full bg-night/60 px-2.5 py-1 font-mono text-xs tracking-[0.2em] text-gold-soft backdrop-blur-sm">0{index + 1}</span>
            <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3">
              <div>
                <h3 id={`founder-${index}`} className="font-display text-2xl font-light tracking-[-0.03em] text-lav sm:text-3xl">
                  {f.name}
                </h3>
                <p className="mt-1 text-sm text-gold-soft">{placeholder(f.role) ? "Co-founder" : f.role}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-7 px-1">
        {!placeholder(f.bio) && <p className="leading-relaxed text-ink/70">{f.bio}</p>}
        {f.skills.some((s) => !placeholder(s)) && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Skills and expertise">
            {f.skills.filter((s) => !placeholder(s)).map((s) => (
              <li key={s} className="rounded-full bg-paper px-3 py-1 text-xs text-ink/70 ring-1 ring-gold/30">
                {s}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5 flex flex-wrap gap-5">
          {f.socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="group/s inline-flex items-center gap-1 text-sm text-ink/70 hover:text-gold-deep" aria-label={`${f.name} on ${s.label}`}>
              {s.label}
              <ArrowUpRight className="size-3.5 transition-transform group-hover/s:-translate-y-0.5 group-hover/s:translate-x-0.5" aria-hidden />
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}
