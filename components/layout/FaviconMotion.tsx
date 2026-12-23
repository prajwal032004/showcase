"use client";

import { useEffect } from "react";

/**
 * A living favicon: the "T." draws itself in when the page opens, then the ember full stop
 * breathes. Browsers only animate GIF favicons in Firefox, so frames are drawn once on a small
 * canvas and the tab icon cycles through them — this works in every browser.
 *
 * • Visible tab: smooth 20 fps loop.
 * • Background tab: browsers throttle timers to ~1/s, so it switches to a deliberate two-frame
 *   blink that still reads as intentional in the tab strip.
 * • Reduced motion: the static icon stays.
 */
const SIZE = 64;
const FPS = 20;
const INTRO = 18; // frames
const PULSE = 32; // frames per breath

const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const back = (t: number) => {
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};

function draw(ctx: CanvasRenderingContext2D, progress: number, dot: number, ring: number) {
  const s = SIZE / 32;
  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.save();
  ctx.scale(s, s);
  // tile
  const g = ctx.createLinearGradient(0, 0, 0, 32);
  g.addColorStop(0, "#232325");
  g.addColorStop(1, "#111112");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(0, 0, 32, 32, 7.5);
  ctx.fill();
  // T: crossbar, then stem
  ctx.strokeStyle = "#f7f6f2";
  ctx.lineWidth = 4.6;
  ctx.lineCap = "round";
  const bar = Math.min(1, progress / 0.55);
  const stem = Math.max(0, (progress - 0.4) / 0.6);
  if (bar > 0) {
    ctx.beginPath();
    ctx.moveTo(8.6, 9.4);
    ctx.lineTo(8.6 + 13.4 * ease(bar), 9.4);
    ctx.stroke();
  }
  if (stem > 0) {
    ctx.beginPath();
    ctx.moveTo(15.3, 9.4);
    ctx.lineTo(15.3, 9.4 + 13.6 * ease(Math.min(1, stem)));
    ctx.stroke();
  }
  // ember ring + dot
  if (ring > 0 && ring < 1) {
    ctx.strokeStyle = `rgba(255,100,54,${0.75 * (1 - ring)})`;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(23.4, 22.8, 2.9 + 3.6 * ease(ring), 0, Math.PI * 2);
    ctx.stroke();
  }
  if (dot > 0) {
    ctx.fillStyle = "#ff6436";
    ctx.beginPath();
    ctx.arc(23.4, 22.8, Math.max(0, 2.9 * dot), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function FaviconMotion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx || typeof ctx.roundRect !== "function") return;

    const frame = (d: number, dot: number, ring: number) => {
      draw(ctx, d, dot, ring);
      return canvas.toDataURL("image/png");
    };
    // Pre-render every frame once; afterwards only the href changes.
    const intro = Array.from({ length: INTRO }, (_, i) => {
      const t = i / (INTRO - 1);
      return frame(Math.min(1, t * 1.35), t > 0.62 ? back((t - 0.62) / 0.38) : 0, 0);
    });
    const pulse = Array.from({ length: PULSE }, (_, i) => {
      const t = i / PULSE;
      return frame(1, 1 + 0.12 * Math.sin(t * Math.PI * 2) * (t < 0.5 ? 1 : 0.4), t < 0.7 ? t / 0.7 : 1);
    });
    const blink = [frame(1, 1, 0), frame(1, 1.08, 0.35)];

    let link = document.querySelector<HTMLLinkElement>("link#tevanza-live-icon");
    if (!link) {
      link = document.createElement("link");
      link.id = "tevanza-live-icon";
      link.rel = "icon";
      link.type = "image/png";
      document.head.appendChild(link);
    }
    const set = (href: string) => {
      // keep ours last so every browser prefers it, even after route changes re-render <head>
      if (link!.nextElementSibling) document.head.appendChild(link!);
      if (link!.href !== href) link!.href = href;
    };

    let i = 0;
    let timer = 0;
    const run = () => {
      clearInterval(timer);
      if (document.hidden) {
        let b = 0;
        timer = window.setInterval(() => set(blink[b++ % 2]), 1000);
        return;
      }
      timer = window.setInterval(() => {
        set(i < INTRO ? intro[i] : pulse[(i - INTRO) % PULSE]);
        i++;
      }, 1000 / FPS);
    };
    run();
    document.addEventListener("visibilitychange", run);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", run);
      link?.remove();
    };
  }, []);
  return null;
}
