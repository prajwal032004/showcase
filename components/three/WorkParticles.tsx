"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Gold dust for the "Selected work" section (desktop): a deep field of soft gold
 * particles that drifts slowly and streams sideways with the horizontal scroll —
 * faster scrolling, longer streaks. `velocity.current` is fed by ScrollTrigger.
 */
export default function WorkParticles({ velocity }: { velocity: React.RefObject<number> }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.setAttribute("aria-hidden", "true");
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 10;

    // Soft round sprite
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,240,200,1)");
    grad.addColorStop(0.3, "rgba(226,194,118,.75)");
    grad.addColorStop(1, "rgba(226,194,118,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);

    const N = 650;
    const pos = new Float32Array(N * 3);
    const seed = new Float32Array(N);
    const W = 26,
      H = 14,
      D = 14;
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * W;
      pos[i * 3 + 1] = (Math.random() - 0.5) * H;
      pos[i * 3 + 2] = (Math.random() - 0.5) * D - 2;
      seed[i] = Math.random();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ size: 0.09, map: tex, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    const resize = () => {
      const w = mount.clientWidth,
        h = mount.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    let raf = 0,
      compiled = false,
      disposed = false,
      visible = false,
      last = performance.now(),
      speed = 0,
      t = 0;
    const tick = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      t += dt;
      // ScrollTrigger velocity is px/s of vertical scroll → sideways stream
      const target = reduce ? 0 : Math.max(-40, Math.min(40, (velocity.current ?? 0) / 60));
      speed += (target - speed) * 0.08;
      const p = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < N; i++) {
        const depth = 1 - (p.getZ(i) + 9) / 14; // nearer particles move faster
        let x = p.getX(i) - (0.12 + speed * (0.6 + depth)) * dt * (0.5 + seed[i]);
        if (x < -W / 2) x += W;
        if (x > W / 2) x -= W;
        p.setX(i, x);
        p.setY(i, p.getY(i) + Math.sin(t * 0.6 + seed[i] * 20) * 0.0015);
      }
      p.needsUpdate = true;
      mat.size = 0.09 + Math.min(0.05, Math.abs(speed) * 0.004);
      points.rotation.y = Math.sin(t * 0.05) * 0.08;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!compiled || !visible || raf || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    io.observe(mount);
    document.addEventListener("visibilitychange", start);
    renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    renderer.compileAsync(scene, camera).then(() => {
      if (disposed) return;
      compiled = true;
      renderer.render(scene, camera); // warm up while still off screen
      start();
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", start);
      io.disconnect();
      ro.disconnect();
      geo.dispose();
      mat.dispose();
      tex.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [velocity]);

  return <div ref={mountRef} className="pointer-events-none absolute inset-0" aria-hidden />;
}
