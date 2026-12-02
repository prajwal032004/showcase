"use client";

import { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import { MARK } from "@/lib/brand";

/**
 * ─────────────────────────────────────────────────────────────
 *  THE CRAFTO DIAL — a watch dial hand-built in CSS + SVG (no images).
 *  Horology is the oldest shorthand for craftsmanship, so the promise
 *  section is told through one:
 *   • sunburst-brushed navy dial whose sheen turns with the light (cursor)
 *   • guilloché engraving, applied gold indices, engraved chapter ring
 *   • always the real local time, with a smooth sweeping seconds hand
 *     and a date window at three o'clock
 *   • move the cursor (or touch) and the watch tilts toward you while the
 *     sunburst and the crystal catch the light from where you are
 * ─────────────────────────────────────────────────────────────
 */

const RING_TEXT = "THE CRAFTSMANSHIP YOU DESERVE · CRAFTO.IN · HAND-CRAFTED IN INDIA · EST. 2026 · ";

/** Guilloché rosette: many phase-shifted sinusoidal rings that weave into a moiré band. */
function rosette(R: number, A: number, lobes: number, count: number, steps = 360) {
  const out: string[] = [];
  for (let k = 0; k < count; k++) {
    const ph = (k / count) * Math.PI * 2;
    let d = "";
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const r = R + A * Math.sin(lobes * t + ph);
      d += `${i ? "L" : "M"}${(500 + r * Math.cos(t)).toFixed(1)} ${(500 + r * Math.sin(t)).toFixed(1)}`;
    }
    out.push(d + "Z");
  }
  return out;
}

const shortest = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;

function realAngles(d = new Date()) {
  const s = d.getSeconds() + d.getMilliseconds() / 1000;
  const m = d.getMinutes() + s / 60;
  const h = (d.getHours() % 12) + m / 60;
  return { h: h * 30, m: m * 6, s: s * 6 };
}

export function Dial({ className }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const hourRef = useRef<SVGGElement>(null);
  const minRef = useRef<SVGGElement>(null);
  const secRef = useRef<SVGGElement>(null);
  const shadowH = useRef<SVGGElement>(null);
  const shadowM = useRef<SVGGElement>(null);
  const dateRef = useRef<SVGTextElement>(null);

  const guilloche = useMemo(() => ({ outer: rosette(205, 30, 12, 30), inner: rosette(108, 16, 8, 18, 240) }), []);
  const ticks = useMemo(() => Array.from({ length: 60 }, (_, i) => i), []);

  useEffect(() => {
    const el = wrap.current,
      pl = plate.current;
    if (!el || !pl) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const section = el.closest("section") ?? el;
    const st = { dx: 0, dy: 0, size: 1, lastMove: -1e9, touch: false, inside: false };
    const a0 = realAngles();
    const cur = { h: a0.h, m: a0.m, rx: 0, ry: 0, la: 220, gx: 50, gy: 30 };

    const onMove = (e: PointerEvent) => {
      const sr = section.getBoundingClientRect();
      st.inside = e.clientX >= sr.left && e.clientX <= sr.right && e.clientY >= sr.top && e.clientY <= sr.bottom;
      if (!st.inside) return;
      const r = el.getBoundingClientRect();
      st.dx = e.clientX - (r.left + r.width / 2);
      st.dy = e.clientY - (r.top + r.height / 2);
      st.size = r.width;
      st.lastMove = performance.now();
      st.touch = e.pointerType !== "mouse";
    };
    const onLeave = () => (st.inside = false);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave);

    const set = (g: SVGGElement | null, a: number) => g?.setAttribute("transform", `rotate(${a.toFixed(2)} 500 500)`);
    let raf = 0,
      visible = true,
      t0 = performance.now();

    const frame = () => {
      raf = 0;
      if (!visible || document.hidden) return;
      const now = performance.now();
      const real = realAngles();
      // Mouse: active while inside the section. Touch: active for a moment after each touch.
      const active = !reduce && (st.touch ? now - st.lastMove < 2600 : st.inside);
      const cursorAngle = (Math.atan2(st.dx, -st.dy) * 180) / Math.PI;

      // Hands always tell the real time (eased only on first paint)
      cur.m += shortest(cur.m, real.m) * 0.2;
      cur.h += shortest(cur.h, real.h) * 0.2;
      set(minRef.current, cur.m);
      set(hourRef.current, cur.h);
      set(shadowM.current, cur.m);
      set(shadowH.current, cur.h);
      if (dateRef.current) {
        const day = String(new Date().getDate());
        if (dateRef.current.textContent !== day) dateRef.current.textContent = day;
      }
      set(secRef.current, reduce ? Math.floor(real.s / 6) * 6 : real.s);

      // Tilt toward the cursor, sheen follows the light, crystal glint moves opposite
      const nx = Math.max(-1, Math.min(1, st.dx / (st.size * 0.8)));
      const ny = Math.max(-1, Math.min(1, st.dy / (st.size * 0.8)));
      const k = 0.08;
      cur.rx += ((active ? -ny * 11 : 0) - cur.rx) * k;
      cur.ry += ((active ? nx * 13 : 0) - cur.ry) * k;
      const idleLight = 200 + ((now - t0) / 1000) * 9;
      cur.la += shortest(cur.la, active ? cursorAngle : idleLight) * 0.07;
      cur.gx += ((active ? 50 - nx * 32 : 38) - cur.gx) * k;
      cur.gy += ((active ? 50 - ny * 32 : 26) - cur.gy) * k;
      pl.style.setProperty("--rx", `${cur.rx.toFixed(2)}deg`);
      pl.style.setProperty("--ry", `${cur.ry.toFixed(2)}deg`);
      pl.style.setProperty("--la", `${cur.la.toFixed(1)}deg`);
      pl.style.setProperty("--gx", `${cur.gx.toFixed(1)}%`);
      pl.style.setProperty("--gy", `${cur.gy.toFixed(1)}%`);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    io.observe(el);
    const onVis = () => start();
    document.addEventListener("visibilitychange", onVis);
    start();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      section.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const hands = (shadow = false) => (
    <>
      {/* Hour — faceted dauphine hand */}
      <g ref={shadow ? shadowH : hourRef}>
        <polygon points="500,540 476,500 500,268" fill={shadow ? "#000" : "url(#handLight)"} />
        <polygon points="500,540 524,500 500,268" fill={shadow ? "#000" : "url(#handDark)"} />
      </g>
      {/* Minute */}
      <g ref={shadow ? shadowM : minRef}>
        <polygon points="500,556 482,500 500,150" fill={shadow ? "#000" : "url(#handLight)"} />
        <polygon points="500,556 518,500 500,150" fill={shadow ? "#000" : "url(#handDark)"} />
      </g>
    </>
  );

  return (
    <div ref={wrap} className={cn("relative isolate aspect-square select-none [perspective:1400px]", className)} aria-hidden>
      {/* Gold halo + soft shadow on the stone */}
      <div className="absolute -inset-[9%] -z-10 rounded-full bg-[radial-gradient(closest-side,transparent_76%,rgba(226,194,118,.5)_84%,rgba(226,194,118,.14)_92%,transparent_100%)] blur-lg" />
      <div className="absolute inset-x-[10%] -bottom-[6%] -z-10 h-[12%] rounded-[50%] bg-black/55 blur-2xl" />
      <div
        ref={plate}
        className="absolute inset-0 rounded-full will-change-transform"
        style={{ transform: "rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))", transformStyle: "preserve-3d" }}
      >
        {/* Polished gold case + bezel */}
        <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_var(--la,200deg),#8a6a22,#f6e3ae,#b8913f,#fff3cf,#9a7628,#e2c276,#8a6a22)] shadow-[0_40px_80px_-30px_rgba(0,0,0,.8),inset_0_2px_6px_rgba(255,255,255,.5)]" />
        <div className="absolute inset-[2.2%] rounded-full bg-[radial-gradient(circle,#b8913f_60%,#6f5419_100%)] shadow-[inset_0_0_0_2px_rgba(255,236,190,.35)]" />

        {/* Sunburst dial */}
        <div className="absolute inset-[4%] overflow-hidden rounded-full bg-[repeating-conic-gradient(from_0deg,#26272a_0deg_0.6deg,#17181a_0.6deg_1.2deg)] shadow-[inset_0_8px_30px_rgba(0,0,0,.75),inset_0_-4px_14px_rgba(226,194,118,.12)]">
          {/* The sheen that turns with the light */}
          <div className="absolute inset-0 bg-[conic-gradient(from_calc(var(--la,200deg)-50deg),transparent_0deg,rgba(255,236,190,.32)_45deg,transparent_95deg,transparent_180deg,rgba(255,236,190,.22)_225deg,transparent_275deg)] mix-blend-screen" />
          <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_35%,rgba(5,5,7,.6)_100%)]" />

          <svg viewBox="0 0 1000 1000" className="absolute inset-0 size-full">
            <defs>
              <linearGradient id="handLight" x1="0" x2="1">
                <stop offset="0" stopColor="#fff3cf" />
                <stop offset="1" stopColor="#e2c276" />
              </linearGradient>
              <linearGradient id="handDark" x1="0" x2="1">
                <stop offset="0" stopColor="#b8913f" />
                <stop offset="1" stopColor="#7a5c1c" />
              </linearGradient>
              <linearGradient id="indexGold" x1="0" x2="1">
                <stop offset="0" stopColor="#fff3cf" />
                <stop offset=".5" stopColor="#e2c276" />
                <stop offset=".51" stopColor="#b8913f" />
                <stop offset="1" stopColor="#8a6a22" />
              </linearGradient>
              <radialGradient id="capGold" cx=".35" cy=".3" r=".8">
                <stop offset="0" stopColor="#fff6dc" />
                <stop offset=".5" stopColor="#d9b56a" />
                <stop offset="1" stopColor="#7a5c1c" />
              </radialGradient>
              <linearGradient id="markGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#FFF3CF" />
                <stop offset=".45" stopColor="#E2C276" />
                <stop offset="1" stopColor="#9A7628" />
              </linearGradient>
              <linearGradient id="markGoldDeep" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#E2C276" />
                <stop offset=".55" stopColor="#B8913F" />
                <stop offset="1" stopColor="#7A5C1C" />
              </linearGradient>
              <filter id="markRaise" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx=".8" dy="1.4" stdDeviation=".9" floodColor="#000" floodOpacity=".65" />
              </filter>
              <filter id="handShadow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="7" />
              </filter>
              <path id="chapterRing" d="M500,500 m-452,0 a452,452 0 1,1 904,0 a452,452 0 1,1 -904,0" />
            </defs>

            {/* Guilloché engraving */}
            <g fill="none" stroke="#E2C276" strokeWidth="0.9" opacity="0.42" className="origin-center animate-[spin_240s_linear_infinite]">
              {guilloche.outer.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>
            <g fill="none" stroke="#E2C276" strokeWidth="0.7" opacity="0.32">
              {guilloche.inner.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>

            {/* Minute track */}
            {ticks.map((i) => (
              <line
                key={i}
                x1="500"
                y1={i % 5 ? 80 : 74}
                x2="500"
                y2={i % 5 ? 96 : 100}
                stroke={i % 5 ? "rgba(253,246,225,.45)" : "#E2C276"}
                strokeWidth={i % 5 ? 2 : 4}
                transform={`rotate(${i * 6} 500 500)`}
              />
            ))}

            {/* Applied gold indices (double at twelve) */}
            {Array.from({ length: 12 }, (_, i) => i === 3 ? null : (
              <g key={i} transform={`rotate(${i * 30} 500 500)`}>
                {i === 0 ? (
                  <>
                    <rect x="478" y="118" width="17" height="96" rx="3" fill="url(#indexGold)" />
                    <rect x="505" y="118" width="17" height="96" rx="3" fill="url(#indexGold)" />
                  </>
                ) : (
                  <rect x="491" y="118" width="18" height={i % 3 ? 76 : 96} rx="3" fill="url(#indexGold)" />
                )}
              </g>
            ))}

            {/* Date window at three o'clock */}
            <rect x="762" y="474" width="76" height="52" rx="6" fill="#FDF6E1" stroke="url(#indexGold)" strokeWidth="5" />
            <text ref={dateRef} x="800" y="511" textAnchor="middle" fill="#0D1C42" fontSize="30" fontWeight="600" fontFamily="var(--font-display), sans-serif">
              {""}
            </text>

            {/* Engraved chapter ring */}
            <text fill="#E2C276" opacity="0.8" fontSize="21" letterSpacing="5" fontFamily="var(--font-mono), monospace">
              <textPath href="#chapterRing" textLength="2820" lengthAdjust="spacing">
                {RING_TEXT}
              </textPath>
            </text>

            {/* Applied brand mark: the "C." in raised, polished gold (like a watchmaker's applied logo) */}
            <g transform="translate(449.6 272) scale(2.1)" filter="url(#markRaise)">
              <path d={MARK.top} fill="none" stroke="url(#markGold)" strokeWidth={MARK.stroke} />
              <path d={MARK.bottom} fill="none" stroke="url(#markGoldDeep)" strokeWidth={MARK.stroke} />
              {/* fine polished edge highlight */}
              <path d={MARK.top} fill="none" stroke="#FFF6DC" strokeOpacity=".55" strokeWidth=".35" transform="translate(0 -.2)" />
              <circle {...MARK.dot} fill="url(#capGold)" />
            </g>
            <text x="500" y="424" textAnchor="middle" fill="#FDF6E1" fontSize="19" letterSpacing="11" fontFamily="var(--font-display), sans-serif" fontWeight="500">
              CRAFTO
            </text>
            <text x="500" y="676" textAnchor="middle" fill="rgba(253,246,225,.6)" fontSize="15" letterSpacing="7" fontFamily="var(--font-mono), monospace">
              HAND-CRAFTED · INDIA
            </text>

            {/* Hands: shadow first, then gold */}
            <g filter="url(#handShadow)" opacity="0.45" transform="translate(9 14)">
              {hands(true)}
            </g>
            {hands()}
            <g ref={secRef}>
              <line x1="500" y1="590" x2="500" y2="118" stroke="#E2C276" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="500" cy="572" r="13" fill="#E2C276" />
              <circle cx="500" cy="150" r="7" fill="#FDF6E1" />
            </g>
            <circle cx="500" cy="500" r="20" fill="url(#capGold)" />
            <circle cx="500" cy="500" r="6" fill="#141416" />
          </svg>
        </div>

        {/* Sapphire crystal: glint that moves against the light */}
        <div className="pointer-events-none absolute inset-[4%] rounded-full bg-[radial-gradient(circle_at_var(--gx,38%)_var(--gy,26%),rgba(255,255,255,.22),rgba(255,255,255,.05)_28%,transparent_52%)]" />
        <div className="pointer-events-none absolute inset-[4%] rounded-full bg-[linear-gradient(140deg,rgba(255,255,255,.1)_0%,transparent_32%,transparent_68%,rgba(255,255,255,.05)_100%)]" />
      </div>
    </div>
  );
}
