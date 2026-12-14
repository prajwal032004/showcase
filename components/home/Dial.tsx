"use client";

import { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import { EMBER, MARK } from "@/lib/brand";

/**
 * ─────────────────────────────────────────────────────────────
 *  THE TEVANZA DIAL — a watch dial hand-built in CSS + SVG.
 *  Horology is the oldest shorthand for craftsmanship, so the promise
 *  section is told through one:
 *   • sunburst-brushed onyx dial whose sheen turns with the light (cursor)
 *   • guilloché engraving, applied steel indices, engraved chapter ring
 *   • always the real local time, with a smooth sweeping seconds hand
 *     and a date window at three o'clock
 *   • move the cursor (or touch) and the watch tilts toward you while the
 *     sunburst and the crystal catch the light from where you are
 * ─────────────────────────────────────────────────────────────
 */

const RING_TEXT = "THE CRAFTSMANSHIP YOU DESERVE · TEVANZA · HAND-CRAFTED IN INDIA · EST. 2026 · ";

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
  const hourRef = useRef<SVGSVGElement>(null);
  const minRef = useRef<SVGSVGElement>(null);
  const secRef = useRef<SVGSVGElement>(null);
  const shadowH = useRef<SVGSVGElement>(null);
  const shadowM = useRef<SVGSVGElement>(null);
  const dateRef = useRef<SVGTextElement>(null);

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

    // Hands are separate GPU layers: rotating them never repaints the engraved dial
    // (skipped while the change is too small to see — the blurred shadows are costly to redo)
    const drawn = new WeakMap<SVGSVGElement, number>();
    const set = (el: SVGSVGElement | null, a: number, eps = 0) => {
      if (!el || Math.abs((drawn.get(el) ?? 1e9) - a) < eps) return;
      drawn.set(el, a);
      el.style.transform = `rotate(${a.toFixed(2)}deg)`;
    };
    // Only touch CSS variables when they really change (avoids repainting the sunburst every frame)
    const last: Record<string, number> = {};
    const setVar = (name: string, v: number, unit: string, eps: number) => {
      if (last[name] !== undefined && Math.abs(last[name] - v) < eps) return;
      last[name] = v;
      pl.style.setProperty(name, `${v.toFixed(2)}${unit}`);
    };
    let raf = 0,
      visible = true;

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
      set(minRef.current, cur.m, 0.05);
      set(hourRef.current, cur.h, 0.05);
      set(shadowM.current, cur.m, 0.2);
      set(shadowH.current, cur.h, 0.2);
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
      cur.la += shortest(cur.la, active ? cursorAngle : 220) * 0.07;
      cur.gx += ((active ? 50 - nx * 32 : 38) - cur.gx) * k;
      cur.gy += ((active ? 50 - ny * 32 : 26) - cur.gy) * k;
      setVar("--rx", cur.rx, "deg", 0.05);
      setVar("--ry", cur.ry, "deg", 0.05);
      setVar("--la", cur.la, "deg", 0.3);
      setVar("--gx", cur.gx, "%", 0.2);
      setVar("--gy", cur.gy, "%", 0.2);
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

  /** One hand as its own full-size SVG layer, rotated around the dial centre with CSS. */
  const handLayer = (ref: React.RefObject<SVGSVGElement | null>, points: [string, string], shadow = false) => (
    <svg ref={ref} viewBox="0 0 1000 1000" className="absolute inset-0 size-full will-change-transform" style={{ transformOrigin: "50% 50%" }}>
      <polygon points={points[0]} fill={shadow ? "#000" : "url(#handLight)"} />
      <polygon points={points[1]} fill={shadow ? "#000" : "url(#handDark)"} />
    </svg>
  );
  const HOUR: [string, string] = ["500,540 476,500 500,268", "500,540 524,500 500,268"];
  const MINUTE: [string, string] = ["500,556 482,500 500,150", "500,556 518,500 500,150"];

  return (
    <div ref={wrap} className={cn("relative isolate aspect-square select-none [perspective:1400px]", className)} aria-hidden>
      {/* Halo + soft shadow on the stone */}
      <div className="absolute -inset-[9%] -z-10 rounded-full bg-[radial-gradient(closest-side,transparent_76%,rgba(255,255,255,.22)_84%,rgba(255,255,255,.06)_92%,transparent_100%)] blur-lg" />
      <div className="absolute inset-x-[10%] -bottom-[6%] -z-10 h-[12%] rounded-[50%] bg-black/55 blur-2xl" />
      <div
        ref={plate}
        className="absolute inset-0 rounded-full will-change-transform"
        style={{ transform: "rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))", transformStyle: "preserve-3d" }}
      >
        {/* Polished steel case + bezel */}
        <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_var(--la,200deg),#5c5a60,#f2f1ef,#8f8d94,#ffffff,#6f6d73,#cfcdd2,#5c5a60)] shadow-[0_40px_80px_-30px_rgba(0,0,0,.8),inset_0_2px_6px_rgba(255,255,255,.5)]" />
        <div className="absolute inset-[2.2%] rounded-full bg-[radial-gradient(circle,#8f8d94_60%,#39373b_100%)] shadow-[inset_0_0_0_2px_rgba(255,255,255,.35)]" />

        {/* Sunburst dial */}
        <div className="absolute inset-[4%] overflow-hidden rounded-full bg-[repeating-conic-gradient(from_0deg,#26272a_0deg_0.6deg,#17181a_0.6deg_1.2deg)] shadow-[inset_0_8px_30px_rgba(0,0,0,.75),inset_0_-4px_14px_rgba(255,255,255,.12)]">
          {/* The sheen that turns with the light */}
          <div className="absolute inset-0 bg-[conic-gradient(from_calc(var(--la,200deg)-50deg),transparent_0deg,rgba(255,255,255,.32)_45deg,transparent_95deg,transparent_180deg,rgba(255,255,255,.22)_225deg,transparent_275deg)] mix-blend-screen" />
          <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_35%,rgba(5,5,7,.6)_100%)]" />

          {/* Guilloché engraving, pre-rendered (48 dense vector paths used to stall the GPU as the dial
              scrolled in). The outer band turns slowly on its own composited layer. */}
          {/* eslint-disable @next/next/no-img-element */}
          <img src="/images/dial-outer-steel.webp" alt="" width={1200} height={1200} decoding="async" className="absolute inset-0 size-full animate-[spin_240s_linear_infinite] will-change-transform" />
          <img src="/images/dial-inner-steel.webp" alt="" width={1200} height={1200} decoding="async" className="absolute inset-0 size-full" />
          {/* eslint-enable @next/next/no-img-element */}
          <svg viewBox="0 0 1000 1000" className="absolute inset-0 size-full">
            <defs>
              <linearGradient id="handLight" x1="0" x2="1">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset="1" stopColor="#cfcdd2" />
              </linearGradient>
              <linearGradient id="handDark" x1="0" x2="1">
                <stop offset="0" stopColor="#8f8d94" />
                <stop offset="1" stopColor="#4a484d" />
              </linearGradient>
              <linearGradient id="indexSteel" x1="0" x2="1">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset=".5" stopColor="#cfcdd2" />
                <stop offset=".51" stopColor="#8f8d94" />
                <stop offset="1" stopColor="#5c5a60" />
              </linearGradient>
              <radialGradient id="capSteel" cx=".35" cy=".3" r=".8">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset=".5" stopColor="#c4c2c8" />
                <stop offset="1" stopColor="#4a484d" />
              </radialGradient>
              <linearGradient id="markSteel" gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="18">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset=".45" stopColor="#cfcdd2" />
                <stop offset="1" stopColor="#6f6d73" />
              </linearGradient>
              <linearGradient id="markSteelDeep" gradientUnits="userSpaceOnUse" x1="0" y1="19" x2="0" y2="42">
                <stop offset="0" stopColor="#cfcdd2" />
                <stop offset=".55" stopColor="#8f8d94" />
                <stop offset="1" stopColor="#4a484d" />
              </linearGradient>
              <filter id="markRaise" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx=".8" dy="1.4" stdDeviation=".9" floodColor="#000" floodOpacity=".65" />
              </filter>
              <path id="chapterRing" d="M500,500 m-452,0 a452,452 0 1,1 904,0 a452,452 0 1,1 -904,0" />
            </defs>

            {/* Minute track */}
            {ticks.map((i) => (
              <line
                key={i}
                x1="500"
                y1={i % 5 ? 80 : 74}
                x2="500"
                y2={i % 5 ? 96 : 100}
                stroke={i % 5 ? "rgb(var(--rgb-lav)/.45)" : "#cfcdd2"}
                strokeWidth={i % 5 ? 2 : 4}
                transform={`rotate(${i * 6} 500 500)`}
              />
            ))}

            {/* Applied steel indices (double at twelve) */}
            {Array.from({ length: 12 }, (_, i) => i === 3 ? null : (
              <g key={i} transform={`rotate(${i * 30} 500 500)`}>
                {i === 0 ? (
                  <>
                    <rect x="478" y="118" width="17" height="96" rx="3" fill="url(#indexSteel)" />
                    <rect x="505" y="118" width="17" height="96" rx="3" fill="url(#indexSteel)" />
                  </>
                ) : (
                  <rect x="491" y="118" width="18" height={i % 3 ? 76 : 96} rx="3" fill="url(#indexSteel)" />
                )}
              </g>
            ))}

            {/* Date window at three o'clock */}
            <rect x="762" y="474" width="76" height="52" rx="6" style={{ fill: "var(--color-lav)" }} stroke="url(#indexSteel)" strokeWidth="5" />
            <text ref={dateRef} x="800" y="511" textAnchor="middle" style={{ fill: "var(--color-ink)" }} fontSize="30" fontWeight="600" fontFamily="var(--font-display), sans-serif">
              {""}
            </text>

            {/* Engraved chapter ring */}
            <text fill="#cfcdd2" opacity="0.8" fontSize="21" letterSpacing="5" fontFamily="var(--font-mono), monospace">
              <textPath href="#chapterRing" textLength="2820" lengthAdjust="spacing">
                {RING_TEXT}
              </textPath>
            </text>

            {/* Applied brand mark: the "T." in raised, polished steel (like a watchmaker's applied logo) */}
            <g transform="translate(451.7 270) scale(2.1)" filter="url(#markRaise)">
              <path d={MARK.top} fill="none" stroke="url(#markSteel)" strokeWidth={MARK.stroke} />
              <path d={MARK.bottom} fill="none" stroke="url(#markSteelDeep)" strokeWidth={MARK.stroke} />
              {/* fine polished edge highlight */}
              <path d={MARK.top} fill="none" stroke="#ffffff" strokeOpacity=".55" strokeWidth=".35" transform="translate(0 -.2)" />
              <circle {...MARK.dot} fill={EMBER} />
            </g>
            <text x="500" y="424" textAnchor="middle" style={{ fill: "var(--color-lav)" }} fontSize="19" letterSpacing="11" fontFamily="var(--font-display), sans-serif" fontWeight="500">
              TEVANZA
            </text>
            <text x="500" y="676" textAnchor="middle" fill="rgb(var(--rgb-lav)/.6)" fontSize="15" letterSpacing="7" fontFamily="var(--font-mono), monospace">
              HAND-CRAFTED · INDIA
            </text>

          </svg>

          {/* Hands — each a GPU layer: shadows (offset down-right, blurred), then steel, then seconds */}
          <div className="absolute inset-0 opacity-45 blur-[0.35rem]" style={{ transform: "translate(0.9%, 1.4%)" }}>
            {handLayer(shadowH, HOUR, true)}
            {handLayer(shadowM, MINUTE, true)}
          </div>
          {handLayer(hourRef, HOUR)}
          {handLayer(minRef, MINUTE)}
          <svg ref={secRef} viewBox="0 0 1000 1000" className="absolute inset-0 size-full will-change-transform" style={{ transformOrigin: "50% 50%" }}>
            <line x1="500" y1="590" x2="500" y2="118" stroke="#FF6436" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="500" cy="572" r="13" fill="#FF6436" />
            <circle cx="500" cy="150" r="7" style={{ fill: "var(--color-lav)" }} />
          </svg>
          <svg viewBox="0 0 1000 1000" className="absolute inset-0 size-full">
            <circle cx="500" cy="500" r="20" fill="url(#capSteel)" />
            <circle cx="500" cy="500" r="6" fill="#161616" />
          </svg>
        </div>

        {/* Sapphire crystal: glint that moves against the light */}
        <div className="pointer-events-none absolute inset-[4%] rounded-full bg-[radial-gradient(circle_at_var(--gx,38%)_var(--gy,26%),rgba(255,255,255,.22),rgba(255,255,255,.05)_28%,transparent_52%)]" />
        <div className="pointer-events-none absolute inset-[4%] rounded-full bg-[linear-gradient(140deg,rgba(255,255,255,.1)_0%,transparent_32%,transparent_68%,rgba(255,255,255,.05)_100%)]" />
      </div>
    </div>
  );
}
