"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { ScrollTrigger } from "@/lib/gsap";
import { adaptiveQuality } from "@/lib/adaptiveQuality";

type Props = {
  ready: boolean;
  triggerRef: React.RefObject<HTMLElement | null>;
  onFail?: () => void;
  brand?: string;
};

const TRAIL = 14;

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Liquid silk — ivory satin with a gold sheen, drifting in slow folds. The cursor's
 * recent path is passed in as a trail of points; each leaves a ripple that spreads
 * and fades through the fabric. All procedural: no textures, one draw call.
 */
const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uRes;
  uniform vec3 uTrail[${TRAIL}];
  uniform float uIntro;
  uniform float uScroll;
  uniform float uCalmLeft;

  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
    return v;
  }

  float silk(vec2 p) {
    float t = uTime * 0.06;
    vec2 q = vec2(fbm(p * 0.55 + vec2(0.0, t)), fbm(p * 0.55 + vec2(5.2, -t)));
    // long, smooth diagonal folds — domain-warped so they drape instead of repeating
    float folds = sin(dot(p, vec2(0.86, -0.5)) * 2.1 + q.x * 2.6 + t * 1.7);
    float drape = sin(dot(p, vec2(0.3, 0.95)) * 1.25 - q.y * 2.0 - t * 1.05);
    float h = folds * 0.75 + drape * 0.5 + fbm(p * 0.9 + q + t) * 0.18;
    // cursor ripples
    for (int i = 0; i < ${TRAIL}; i++) {
      vec3 tr = uTrail[i];
      if (tr.z > 3.5) continue;
      vec2 d = p - tr.xy;
      float r = length(d);
      float age = tr.z;
      // a broad, soft wave — like fabric being brushed by a hand
      float ring = sin(r * 7.0 - age * 4.2) * exp(-r * r * 2.2) * exp(-age * 1.0);
      h += ring * 0.14 + exp(-r * r * 3.5) * exp(-age * 1.8) * 0.1;
    }
    return h;
  }

  void main() {
    float aspect = uRes.x / uRes.y;
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0) * 2.2;
    p.y += uScroll * 0.9;

    float e = 0.0035;
    float h = silk(p);
    float hx = silk(p + vec2(e, 0.0));
    float hy = silk(p + vec2(0.0, e));

    // calmer fabric behind the headline (left on desktop, top on phones)
    float side = uCalmLeft > 0.5 ? smoothstep(-0.9 * aspect, 0.25 * aspect, p.x) : smoothstep(1.2, -0.6, p.y - uScroll * 0.9);
    float amp = mix(0.45, 1.0, side) * uIntro;
    vec3 n = normalize(vec3((h - hx) / e * 0.07 * amp, (h - hy) / e * 0.07 * amp, 1.0));

    vec3 L = normalize(vec3(-0.45, 0.65, 0.75));
    vec3 V = vec3(0.0, 0.0, 1.0);
    vec3 H = normalize(L + V);
    float diff = clamp(dot(n, L), 0.0, 1.0);

    // satin: anisotropic highlight stretched along the folds (Kajiya-Kay)
    vec3 T = normalize(vec3(0.62, 1.05, 0.0) + n * 0.6);
    float th = dot(T, H);
    float sheen = pow(sqrt(max(0.0, 1.0 - th * th)), 16.0);
    float spec = pow(max(dot(n, H), 0.0), 55.0);

    vec3 ivory = vec3(0.992, 0.965, 0.882);   // #FDF6E1
    vec3 fold = vec3(0.935, 0.885, 0.78);     // whisper-soft warm shadow in the folds
    vec3 deep = vec3(0.8, 0.78, 0.8);         // barely-there hint of navy in the creases
    vec3 gold = vec3(0.95, 0.83, 0.55);

    float shade = diff;
    vec3 col = mix(fold, ivory, smoothstep(0.35, 0.98, shade));
    col = mix(deep, col, smoothstep(0.05, 0.5, shade) * 0.45 + 0.55);
    col += gold * sheen * 0.12 * amp + vec3(1.0, 0.97, 0.9) * spec * 0.05 * amp;

    // soft vignette + intro fade from flat ivory
    vec2 vv = vUv - 0.5;
    col *= 1.0 - dot(vv, vv) * 0.18;
    col = mix(ivory, col, uIntro);

    // fine grain so gradients never band
    col += (hash(vUv * uRes + uTime) - 0.5) * 0.012;
    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Hero background: liquid silk that ripples where the cursor (or a finger) moves.
 * Runs on every device — rendered at a reduced resolution on phones and paused when off screen.
 */
export default function HeroScene({ ready, triggerRef, onFail }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const readyRef = useRef(ready);
  const startIntro = useRef<(() => void) | null>(null);

  useEffect(() => {
    readyRef.current = ready;
    if (ready) startIntro.current?.();
  }, [ready]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" });
    } catch {
      onFail?.();
      return;
    }
    // Silk is smooth, so it renders at ~60% resolution and upscales invisibly — a large GPU saving
    const base = Math.min(window.devicePixelRatio, 1);
    const adapt = adaptiveQuality(renderer, [base * 0.6, base * 0.45, base * 0.32]);
    renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.setAttribute("aria-hidden", "true");
    mount.appendChild(renderer.domElement);

    const trail = Array.from({ length: TRAIL }, () => new THREE.Vector3(0, 0, 99));
    const uniforms = {
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uTrail: { value: trail },
      uIntro: { value: reduce ? 1 : 0 },
      uScroll: { value: 0 },
      uCalmLeft: { value: 1 },
    };
    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    const material = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    quad.frustumCulled = false;
    scene.add(quad);

    const resize = () => {
      const w = mount.clientWidth,
        h = mount.clientHeight;
      renderer.setSize(w, h, false);
      uniforms.uRes.value.set(w, h);
      uniforms.uCalmLeft.value = w >= 1024 ? 1 : 0;
      if (reduce && compiled) render();
    };
    const ro = new ResizeObserver(resize);

    // Cursor / touch → ripple trail (in shader space)
    let head = 0,
      lastAdd = 0;
    const addPoint = (cx: number, cy: number, force = false) => {
      const now = performance.now();
      if (!force && now - lastAdd < 55) return;
      lastAdd = now;
      const r = mount.getBoundingClientRect();
      const u = (cx - r.left) / r.width,
        v = 1 - (cy - r.top) / r.height;
      trail[head].set((u - 0.5) * (r.width / r.height) * 2.2, (v - 0.5) * 2.2 + uniforms.uScroll.value * 0.9, 0);
      head = (head + 1) % TRAIL;
    };
    const onMove = (e: PointerEvent) => {
      const r = mount.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) return;
      addPoint(e.clientX, e.clientY);
    };
    const onDown = (e: PointerEvent) => addPoint(e.clientX, e.clientY, true);
    if (!reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
    }

    let scrollP = 0;
    const st =
      !reduce && triggerRef.current
        ? ScrollTrigger.create({ trigger: triggerRef.current, start: "top top", end: "bottom top", onUpdate: (s) => (scrollP = s.progress) })
        : null;

    let introAt = -1,
      compiled = false,
      disposed = false,
      raf = 0,
      visible = true,
      shown = false,
      last = performance.now(),
      t = 7 + Math.random() * 30;
    const render = () => {
      renderer.render(scene, camera);
      if (!shown) {
        shown = true;
        mount.dataset.rendered = "true";
      }
    };
    const tick = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      raf = requestAnimationFrame(tick);
      adapt(now);
      // The fabric drifts slowly, so ~30 fps looks identical and halves the shader cost
      if (now - last < 26) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      t += dt;
      uniforms.uTime.value = t;
      for (const p of trail) p.z += dt;
      if (introAt >= 0) uniforms.uIntro.value = Math.min(1, (now - introAt) / 2200);
      uniforms.uScroll.value += (scrollP - uniforms.uScroll.value) * (1 - Math.exp(-dt * 5));
      render();
    };
    const start = () => {
      if (compiled && !raf && !reduce && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    startIntro.current = () => {
      if (compiled && introAt < 0) introAt = performance.now();
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    const onVis = () => start();
    document.addEventListener("visibilitychange", onVis);

    resize();
    ro.observe(mount);
    io.observe(mount);
    // Compile off the main thread first, so the first frame never stalls the page
    renderer.compileAsync(scene, camera).then(() => {
      if (disposed) return;
      compiled = true;
      if (reduce) render();
      else start();
      if (readyRef.current) startIntro.current?.();
    });

    return () => {
      disposed = true;
      startIntro.current = null;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      st?.kill();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", onVis);
      quad.geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={mountRef} className="absolute inset-0 opacity-0 transition-opacity duration-[1400ms] data-[rendered=true]:opacity-100" />;
}
