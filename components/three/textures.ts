import * as THREE from "three";
import { MARK } from "@/lib/brand";

/** Canvas-painted UI screens used as textures for the floating mockups. */

const C = {
  deep: "#22396F",
  peri: "#5B7DC4",
  muted: "#8A96B4",
  mist: "#BFC6D6",
  lav: "#FDF6E1",
  paper: "#FFFCF3",
  ink: "#0D1C42",
  night: "#010736",
};

function fontFamily() {
  if (typeof window === "undefined") return "sans-serif";
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim();
  return v ? `${v}, sans-serif` : "sans-serif";
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return { c, ctx };
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function finish(c: HTMLCanvasElement, maxAniso = 4) {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** Clip the whole canvas to a rounded rectangle so plane corners are transparent. */
function clipRounded(ctx: CanvasRenderingContext2D, w: number, h: number, r: number) {
  rr(ctx, 0, 0, w, h, r);
  ctx.clip();
}

export function browserTexture(brand: string) {
  const W = 1280,
    H = 820;
  const { c, ctx } = canvas(W, H);
  const f = fontFamily();
  clipRounded(ctx, W, H, 34);
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  // chrome
  ctx.fillStyle = "#F4EACC";
  ctx.fillRect(0, 0, W, 64);
  ["#ff6159", "#ffbd2e", "#28c941"].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(40 + i * 30, 32, 9, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#fff";
  rr(ctx, 420, 16, 440, 32, 16);
  ctx.fill();
  ctx.fillStyle = C.muted;
  ctx.font = `500 17px ${f}`;
  ctx.textAlign = "center";
  ctx.fillText(`${brand.toLowerCase()}.in`, 640, 38);
  ctx.textAlign = "left";
  // hero gradient
  const g = ctx.createLinearGradient(0, 64, W, H);
  g.addColorStop(0, "#F6EBCB");
  g.addColorStop(1, "#EFE2C0");
  ctx.fillStyle = g;
  ctx.fillRect(0, 64, W, H - 64);
  // nav
  ctx.fillStyle = C.ink;
  ctx.font = `600 22px ${f}`;
  ctx.fillText(brand.toUpperCase(), 60, 122);
  ctx.font = `400 18px ${f}`;
  ctx.globalAlpha = 0.6;
  ["Work", "Services", "Studio", "Contact"].forEach((t, i) => ctx.fillText(t, 760 + i * 110, 122));
  ctx.globalAlpha = 1;
  // headline
  ctx.fillStyle = C.ink;
  ctx.font = `300 112px ${f}`;
  ctx.fillText("Design that", 60, 300);
  ctx.fillText("performs.", 60, 410);
  ctx.font = `400 22px ${f}`;
  ctx.globalAlpha = 0.6;
  ctx.fillText("Websites crafted with intent — fast, accessible, unforgettable.", 62, 470);
  ctx.globalAlpha = 1;
  // buttons
  ctx.fillStyle = C.deep;
  rr(ctx, 60, 520, 210, 64, 32);
  ctx.fill();
  ctx.fillStyle = C.lav;
  ctx.font = `500 21px ${f}`;
  ctx.fillText("Start a project", 92, 559);
  ctx.strokeStyle = C.ink;
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 2;
  rr(ctx, 290, 520, 170, 64, 32);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = C.ink;
  ctx.fillText("Our work", 332, 559);
  // the "C." mark as the hero illustration
  ctx.save();
  ctx.translate(800, 200);
  ctx.scale(8, 8);
  ctx.lineWidth = MARK.stroke;
  ctx.strokeStyle = C.deep;
  ctx.stroke(new Path2D(MARK.top));
  ctx.strokeStyle = C.ink;
  ctx.stroke(new Path2D(MARK.bottom));
  ctx.fillStyle = "#C9A24E";
  ctx.beginPath();
  ctx.arc(MARK.dot.cx, MARK.dot.cy, MARK.dot.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // cards row
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = "rgba(255,255,255,.7)";
    rr(ctx, 60 + i * 300, 650, 280, 130, 18);
    ctx.fill();
    ctx.fillStyle = [C.deep, "#C9A24E", C.ink][i];
    rr(ctx, 82 + i * 300, 672, 48, 48, 12);
    ctx.fill();
    ctx.fillStyle = C.ink;
    ctx.globalAlpha = 0.18;
    rr(ctx, 82 + i * 300, 738, 180, 12, 6);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  return finish(c);
}

export function productTexture() {
  const W = 600,
    H = 820;
  const { c, ctx } = canvas(W, H);
  const f = fontFamily();
  clipRounded(ctx, W, H, 36);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#FEF9EB");
  g.addColorStop(1, "#E4DECB");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // product: glossy helmet-like dome
  const cx = 300,
    cy = 320;
  const rg = ctx.createRadialGradient(cx - 70, cy - 90, 20, cx, cy, 200);
  rg.addColorStop(0, "#9FB4EA");
  rg.addColorStop(0.45, C.deep);
  rg.addColorStop(1, C.night);
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 175, 165, 0, Math.PI, 0);
  ctx.lineTo(cx + 175, cy + 40);
  ctx.quadraticCurveTo(cx, cy + 110, cx - 175, cy + 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(1,7,54,.85)";
  ctx.beginPath();
  ctx.ellipse(cx + 40, cy + 10, 120, 55, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.35)";
  ctx.beginPath();
  ctx.ellipse(cx - 60, cy - 100, 60, 22, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // shadow
  ctx.fillStyle = "rgba(34,57,111,.18)";
  ctx.beginPath();
  ctx.ellipse(cx, cy + 150, 160, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // text
  ctx.fillStyle = C.ink;
  ctx.font = `600 30px ${f}`;
  ctx.fillText("Alpine Shell", 48, 620);
  ctx.globalAlpha = 0.55;
  ctx.font = `400 22px ${f}`;
  ctx.fillText("Ultralight · Royal Navy", 48, 658);
  ctx.globalAlpha = 1;
  ctx.fillStyle = C.deep;
  rr(ctx, 48, 700, 504, 72, 36);
  ctx.fill();
  ctx.fillStyle = C.lav;
  ctx.font = `500 24px ${f}`;
  ctx.fillText("Add to cart", 80, 745);
  ctx.textAlign = "right";
  ctx.fillText("₹4,900", 520, 745);
  return finish(c);
}

export function portraitTexture() {
  const W = 620,
    H = 760;
  const { c, ctx } = canvas(W, H);
  const f = fontFamily();
  clipRounded(ctx, W, H, 36);
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, C.peri);
  g.addColorStop(1, C.deep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // abstract presenter silhouette
  ctx.fillStyle = "rgba(253,246,225,.22)";
  ctx.beginPath();
  ctx.arc(310, 300, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(310, 690, 240, 260, 0, Math.PI, 0);
  ctx.fill();
  // play
  ctx.fillStyle = "rgba(253,246,225,.95)";
  ctx.beginPath();
  ctx.arc(310, 420, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.deep;
  ctx.beginPath();
  ctx.moveTo(294, 394);
  ctx.lineTo(336, 420);
  ctx.lineTo(294, 446);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = C.lav;
  ctx.font = `500 26px ${f}`;
  ctx.fillText("Studio showreel", 44, 70);
  ctx.globalAlpha = 0.7;
  ctx.font = `400 20px ${f}`;
  ctx.fillText("2026 · 01:24", 44, 104);
  ctx.globalAlpha = 1;
  // progress bar
  ctx.fillStyle = "rgba(253,246,225,.25)";
  rr(ctx, 44, 700, 532, 6, 3);
  ctx.fill();
  ctx.fillStyle = C.lav;
  rr(ctx, 44, 700, 210, 6, 3);
  ctx.fill();
  return finish(c);
}

export function dashboardTexture() {
  const W = 1100,
    H = 720;
  const { c, ctx } = canvas(W, H);
  const f = fontFamily();
  clipRounded(ctx, W, H, 30);
  ctx.fillStyle = C.night;
  ctx.fillRect(0, 0, W, H);
  // sidebar
  ctx.fillStyle = "#0D1C42";
  ctx.fillRect(0, 0, 220, H);
  ctx.fillStyle = C.peri;
  rr(ctx, 32, 36, 36, 36, 9);
  ctx.fill();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i === 1 ? "rgba(91,125,196,.35)" : "rgba(253,246,225,.1)";
    rr(ctx, 28, 120 + i * 58, 164, 36, 10);
    ctx.fill();
  }
  ctx.fillStyle = C.lav;
  ctx.font = `500 30px ${f}`;
  ctx.fillText("Overview", 260, 80);
  // stats
  const stats = [
    ["Visitors", "24.8k", "+12%"],
    ["Conversion", "4.6%", "+0.8"],
    ["Load time", "0.9s", "-32%"],
  ];
  stats.forEach(([l, v, d], i) => {
    const x = 260 + i * 270;
    ctx.fillStyle = "rgba(253,246,225,.06)";
    rr(ctx, x, 120, 250, 140, 18);
    ctx.fill();
    ctx.fillStyle = "rgba(253,246,225,.55)";
    ctx.font = `400 19px ${f}`;
    ctx.fillText(l, x + 24, 160);
    ctx.fillStyle = C.lav;
    ctx.font = `500 46px ${f}`;
    ctx.fillText(v, x + 24, 220);
    ctx.fillStyle = C.peri;
    ctx.font = `500 18px ${f}`;
    ctx.fillText(d, x + 170, 220);
  });
  // chart
  ctx.fillStyle = "rgba(253,246,225,.06)";
  rr(ctx, 260, 290, 790, 380, 18);
  ctx.fill();
  const pts = [0.3, 0.42, 0.38, 0.55, 0.5, 0.68, 0.62, 0.8, 0.74, 0.9];
  const gx = (i: number) => 300 + i * 78;
  const gy = (v: number) => 630 - v * 280;
  const grad = ctx.createLinearGradient(0, 330, 0, 640);
  grad.addColorStop(0, "rgba(91,125,196,.55)");
  grad.addColorStop(1, "rgba(91,125,196,0)");
  ctx.beginPath();
  ctx.moveTo(gx(0), gy(pts[0]));
  pts.forEach((p, i) => ctx.lineTo(gx(i), gy(p)));
  ctx.lineTo(gx(pts.length - 1), 640);
  ctx.lineTo(gx(0), 640);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(gx(i), gy(p)) : ctx.moveTo(gx(i), gy(p))));
  ctx.strokeStyle = C.peri;
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.fillStyle = C.lav;
  ctx.beginPath();
  ctx.arc(gx(9), gy(pts[9]), 9, 0, Math.PI * 2);
  ctx.fill();
  return finish(c);
}

export function phoneTexture() {
  const W = 420,
    H = 860;
  const { c, ctx } = canvas(W, H);
  const f = fontFamily();
  clipRounded(ctx, W, H, 60);
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.ink;
  rr(ctx, 150, 22, 120, 30, 15);
  ctx.fill();
  ctx.font = `300 64px ${f}`;
  ctx.fillText("Hello,", 36, 150);
  ctx.fillText("world.", 36, 216);
  const g = ctx.createLinearGradient(0, 260, 0, 620);
  g.addColorStop(0, "#F1E3BD");
  g.addColorStop(1, C.deep);
  ctx.fillStyle = g;
  rr(ctx, 36, 260, 348, 360, 28);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.85)";
  rr(ctx, 60, 520, 200, 70, 18);
  ctx.fill();
  ctx.fillStyle = C.deep;
  ctx.font = `600 24px ${f}`;
  ctx.fillText("98", 80, 566);
  ctx.globalAlpha = 0.6;
  ctx.font = `400 16px ${f}`;
  ctx.fillText("Performance", 122, 563);
  ctx.globalAlpha = 1;
  ctx.fillStyle = C.deep;
  rr(ctx, 36, 660, 348, 76, 38);
  ctx.fill();
  ctx.fillStyle = C.lav;
  ctx.font = `500 24px ${f}`;
  ctx.textAlign = "center";
  ctx.fillText("Get started", 210, 706);
  ctx.fillStyle = C.ink;
  ctx.globalAlpha = 0.25;
  rr(ctx, 150, 820, 120, 8, 4);
  ctx.fill();
  return finish(c);
}

export function widgetTexture() {
  const W = 560,
    H = 360;
  const { c, ctx } = canvas(W, H);
  const f = fontFamily();
  clipRounded(ctx, W, H, 30);
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  const rows = ["Smooth motion", "Dark mode"];
  rows.forEach((r, i) => {
    const y = 70 + i * 90;
    ctx.fillStyle = C.ink;
    ctx.font = `500 26px ${f}`;
    ctx.fillText(r, 40, y + 10);
    ctx.fillStyle = i === 0 ? C.deep : C.mist;
    rr(ctx, 410, y - 22, 104, 50, 25);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(i === 0 ? 488 : 436, y + 3, 19, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = "rgba(13,28,66,.12)";
  rr(ctx, 40, 280, 474, 8, 4);
  ctx.fill();
  ctx.fillStyle = C.peri;
  rr(ctx, 40, 280, 300, 8, 4);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = C.deep;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(340, 284, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  return finish(c);
}

export function codeTexture() {
  const W = 320,
    H = 240;
  const { c, ctx } = canvas(W, H);
  const f = fontFamily();
  clipRounded(ctx, W, H, 40);
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.deep;
  ctx.font = `300 120px ${f}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("</>", W / 2, H / 2 + 4);
  return finish(c);
}

export function markTexture() {
  const S = 512;
  const { c, ctx } = canvas(S, S);
  const g = ctx.createRadialGradient(S * 0.35, S * 0.3, 20, S / 2, S / 2, S * 0.6);
  g.addColorStop(0, "#F6E3AE");
  g.addColorStop(1, "#B8913F");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  // engraved logo mark
  ctx.save();
  ctx.translate(S / 2 - 120, S / 2 - 120);
  ctx.scale(5, 5);
  ctx.lineWidth = MARK.stroke;
  ctx.strokeStyle = "rgba(34,57,111,.85)";
  ctx.stroke(new Path2D(MARK.top));
  ctx.strokeStyle = "rgba(13,28,66,.85)";
  ctx.stroke(new Path2D(MARK.bottom));
  ctx.fillStyle = "rgba(255,248,225,.9)";
  ctx.beginPath();
  ctx.arc(MARK.dot.cx, MARK.dot.cy, MARK.dot.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return finish(c);
}

/* ───────────────────────── Service showcase cards ───────────────────────── */

const GOLD = "#C9A24E";
const GOLD_SOFT = "#E2C276";

/** Development — a dark editor with syntax-highlighted code */
export function codeEditorTexture() {
  const W = 1000,
    H = 680;
  const { c, ctx } = canvas(W, H);
  clipRounded(ctx, W, H, 30);
  ctx.fillStyle = C.night;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, 0, W, 60);
  ["#ff6159", "#ffbd2e", "#28c941"].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.arc(34 + i * 26, 30, 8, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  ctx.font = `500 20px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.fillStyle = "rgba(253,246,225,.55)";
  ctx.fillText("Hero.tsx", 130, 37);
  ctx.fillStyle = GOLD;
  rr(ctx, 120, 52, 110, 4, 2);
  ctx.fill();
  const KW = "#8A96B4",
    TAG = "#7D9AE0";
  // [indent level, ...[colour, text] tokens]
  const lines: [number, ...[string, string][]][] = [
    [0, [KW, "export function "], [GOLD_SOFT, "Hero"], [C.lav, "() {"]],
    [1, [KW, "return "], [C.lav, "("]],
    [2, [TAG, "<section "], [GOLD_SOFT, "className"], [C.lav, '="crafted"'], [TAG, ">"]],
    [3, [TAG, "<h1>"], [C.lav, "Websites crafted"], [TAG, "</h1>"]],
    [3, [TAG, "<Button "], [GOLD_SOFT, "href"], [C.lav, '="/contact"'], [TAG, " />"]],
    [2, [TAG, "</section>"]],
    [1, [C.lav, ");"]],
    [0, [C.lav, "}"]],
  ];
  ctx.font = `400 26px ui-monospace, SFMono-Regular, Menlo, monospace`;
  let lastX = 96;
  lines.forEach(([indent, ...tokens], li) => {
    const y = 128 + li * 58;
    ctx.fillStyle = "rgba(253,246,225,.25)";
    ctx.fillText(String(li + 1), 32, y);
    let x = 96 + indent * 32;
    tokens.forEach(([col, txt]) => {
      ctx.fillStyle = col;
      ctx.fillText(txt, x, y);
      x += ctx.measureText(txt).width;
    });
    lastX = x;
  });
  // blinking-style cursor after the last line + build status
  ctx.fillStyle = GOLD_SOFT;
  rr(ctx, lastX + 6, 128 + 7 * 58 - 24, 3, 30, 1);
  ctx.fill();
  ctx.fillStyle = "rgba(201,162,78,.16)";
  rr(ctx, 32, H - 76, 300, 48, 24);
  ctx.fill();
  ctx.fillStyle = GOLD_SOFT;
  ctx.font = `500 22px ${fontFamily()}`;
  ctx.fillText("✓  Build passed · 0.9s", 56, H - 44);
  return finish(c);
}

/** SEO — a search result ranking #1 */
export function seoTexture(domain: string) {
  const W = 760,
    H = 520;
  const { c, ctx } = canvas(W, H);
  const f = fontFamily();
  clipRounded(ctx, W, H, 30);
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  // search bar
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = "rgba(13,28,66,.12)";
  ctx.lineWidth = 2;
  rr(ctx, 36, 36, W - 72, 72, 36);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = C.muted;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(84, 70, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(94, 80);
  ctx.lineTo(104, 90);
  ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.font = `400 26px ${f}`;
  ctx.fillText("best web design studio", 122, 80);
  // result #1
  ctx.fillStyle = "rgba(201,162,78,.14)";
  rr(ctx, 36, 140, W - 72, 210, 22);
  ctx.fill();
  ctx.fillStyle = GOLD;
  rr(ctx, W - 150, 160, 92, 46, 23);
  ctx.fill();
  ctx.fillStyle = C.ink;
  ctx.font = `600 24px ${f}`;
  ctx.textAlign = "center";
  ctx.fillText("#1", W - 104, 191);
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(13,28,66,.55)";
  ctx.font = `400 20px ${f}`;
  ctx.fillText(`${domain} › web-design`, 62, 186);
  ctx.fillStyle = C.deep;
  ctx.font = `500 32px ${f}`;
  ctx.fillText("The Craftsmanship You Deserve", 62, 232);
  ctx.fillStyle = "rgba(13,28,66,.6)";
  ctx.font = `400 21px ${f}`;
  ctx.fillText("Custom, fast, responsive websites that", 62, 272);
  ctx.fillText("turn visitors into customers.", 62, 302);
  ctx.fillStyle = GOLD;
  ctx.font = `400 24px ${f}`;
  ctx.fillText("★★★★★", 62, 334);
  // results below (muted)
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = "rgba(13,28,66,.1)";
    rr(ctx, 62, 384 + i * 62, 260, 14, 7);
    ctx.fill();
    rr(ctx, 62, 408 + i * 62, 420, 12, 6);
    ctx.fill();
  }
  return finish(c);
}

/** Performance — three perfect scores */
export function performanceTexture() {
  const W = 1100,
    H = 720;
  const { c, ctx } = canvas(W, H);
  const f = fontFamily();
  clipRounded(ctx, W, H, 30);
  ctx.fillStyle = C.night;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.lav;
  ctx.font = `500 34px ${f}`;
  ctx.fillText("Site health", 60, 86);
  ctx.fillStyle = "rgba(253,246,225,.5)";
  ctx.font = `400 22px ${f}`;
  ctx.fillText("Measured on every launch", 60, 124);
  const scores = [
    ["Performance", GOLD_SOFT],
    ["Accessibility", "#7D9AE0"],
    ["SEO", C.lav],
  ];
  scores.forEach(([label, col], i) => {
    const cx = 200 + i * 350,
      cy = 370,
      r = 120;
    ctx.lineWidth = 18;
    ctx.strokeStyle = "rgba(253,246,225,.08)";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = col;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI * 1.5 - 0.001);
    ctx.stroke();
    ctx.fillStyle = C.lav;
    ctx.font = `300 92px ${f}`;
    ctx.textAlign = "center";
    ctx.fillText("100", cx, cy + 32);
    ctx.fillStyle = "rgba(253,246,225,.65)";
    ctx.font = `400 26px ${f}`;
    ctx.fillText(label, cx, cy + r + 70);
    ctx.textAlign = "left";
  });
  return finish(c);
}

/** Consultation — offline or online */
export function consultTexture() {
  const W = 680,
    H = 560;
  const { c, ctx } = canvas(W, H);
  const f = fontFamily();
  clipRounded(ctx, W, H, 34);
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, C.deep);
  g.addColorStop(1, C.night);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // client bubble
  ctx.fillStyle = "rgba(253,246,225,.12)";
  rr(ctx, 40, 44, 430, 96, 26);
  ctx.fill();
  ctx.fillStyle = C.lav;
  ctx.font = `400 26px ${f}`;
  ctx.fillText("Can we meet in person?", 68, 102);
  // studio bubble
  ctx.fillStyle = C.lav;
  rr(ctx, 170, 164, 470, 136, 26);
  ctx.fill();
  ctx.fillStyle = C.ink;
  ctx.font = `500 27px ${f}`;
  ctx.fillText("Of course — offline", 200, 222);
  ctx.fillText("consultation is available.", 200, 262);
  // map pin + badge
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(96, 380, 34, Math.PI, 0);
  ctx.lineTo(96, 446);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(96, 380, 34, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = C.night;
  ctx.beginPath();
  ctx.arc(96, 378, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.lav;
  ctx.font = `500 28px ${f}`;
  ctx.fillText("In person or online", 156, 374);
  ctx.fillStyle = "rgba(253,246,225,.6)";
  ctx.font = `400 22px ${f}`;
  ctx.fillText("Book a free first conversation", 156, 410);
  ctx.fillStyle = GOLD_SOFT;
  rr(ctx, 40, 470, 250, 56, 28);
  ctx.fill();
  ctx.fillStyle = C.ink;
  ctx.font = `600 22px ${f}`;
  ctx.fillText("Let's talk  →", 76, 506);
  return finish(c);
}

/** Floating service label (used on sprites): "01  Website Design" */
export function labelTexture(index: string, text: string) {
  const H = 112;
  const f = fontFamily();
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = `500 44px ${f}`;
  const tw = probe.measureText(text).width;
  const W = Math.ceil(tw + 190);
  const { c, ctx } = canvas(W, H);
  ctx.fillStyle = "rgba(13,28,66,.94)";
  rr(ctx, 4, 4, W - 8, H - 8, (H - 8) / 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(226,194,118,.55)";
  ctx.lineWidth = 3;
  rr(ctx, 4, 4, W - 8, H - 8, (H - 8) / 2);
  ctx.stroke();
  ctx.fillStyle = GOLD_SOFT;
  ctx.font = `500 30px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.fillText(index, 44, 68);
  ctx.fillStyle = C.lav;
  ctx.font = `500 44px ${f}`;
  ctx.fillText(text, 120, 72);
  const tex = finish(c);
  return { tex, aspect: W / H };
}
