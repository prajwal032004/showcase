"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ScrollTrigger } from "@/lib/gsap";
import { MARK } from "@/lib/brand";
import * as TX from "./textures";

type Props = {
  ready: boolean;
  triggerRef: React.RefObject<HTMLElement | null>;
  onFail?: () => void;
  brand: string;
};

const COLORS = {
  cream: 0xfdf6e1,
  royal: 0x22396f,
  navy: 0x0d1c42,
  gold: 0xc9a24e,
  goldSoft: 0xe2c276,
  bright: 0x5b7dc4,
};

// Deterministic pseudo-random so the composition is identical every visit.
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);
const easeBack = (t: number) => {
  t = Math.min(1, Math.max(0, t));
  const c1 = 1.4,
    c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

/**
 * A miniature architectural world: stepped cream platforms with a floating
 * card for every service Crafto delivers — each labelled, hover-lifted and
 * clickable through to its section on /services. Pure three.js, one
 * instanced draw call for the city.
 */
export default function HeroScene({ ready, triggerRef, onFail, brand }: Props) {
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
    let disposed = false;
    let cleanup = () => {};

    const init = async () => {
      try {
        await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1200))]);
      } catch {}
      if (disposed) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      let W = mount.clientWidth;
      let H = mount.clientHeight;
      const small = W < 768;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: window.devicePixelRatio < 2, alpha: true, powerPreference: "high-performance" });
      } catch {
        onFail?.();
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.4 : 1.5));
      renderer.setSize(W, H);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.setAttribute("aria-hidden", "true");
      mount.appendChild(renderer.domElement);
      const maxAniso = renderer.capabilities.getMaxAnisotropy();

      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(COLORS.cream, 40, 78);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      scene.environmentIntensity = 0.55;

      const camera = new THREE.PerspectiveCamera(26, W / H, 0.1, 200);
      const target = new THREE.Vector3(0, 2.4, -0.5);

      /* ── Lights ── */
      scene.add(new THREE.HemisphereLight(0xfffbf0, 0xe6d6ae, 1.1));
      const sun = new THREE.DirectionalLight(0xfff1d6, 2.5);
      sun.position.set(9, 18, 12);
      sun.castShadow = true;
      sun.shadow.mapSize.set(small ? 768 : 1536, small ? 768 : 1536);
      sun.shadow.camera.left = -16;
      sun.shadow.camera.right = 16;
      sun.shadow.camera.top = 16;
      sun.shadow.camera.bottom = -16;
      sun.shadow.camera.far = 60;
      sun.shadow.bias = -0.0005;
      sun.shadow.normalBias = 0.03;
      scene.add(sun);
      const rim = new THREE.DirectionalLight(0x8fa6e6, 0.75);
      rim.position.set(-12, 7, -6);
      scene.add(rim);

      /* ── Ground (shadow catcher) ── */
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(220, 220).rotateX(-Math.PI / 2),
        new THREE.ShadowMaterial({ color: COLORS.navy, opacity: 0.14 })
      );
      ground.receiveShadow = true;
      scene.add(ground);

      const world = new THREE.Group();
      scene.add(world);

      /* ── Gallery: a few cream stone plinths with a gold inlay, generously spaced on a soft stage ── */
      const CELL = 1.7;
      const heights = new Map<string, number>();
      const topAt = (ix: number, iz: number) => heights.get(`${ix},${iz}`) ?? 0;

      // Soft warm stage under the exhibits (grounds them without a hard floor edge)
      {
        const c = document.createElement("canvas");
        c.width = c.height = 512;
        const g2 = c.getContext("2d")!;
        const grad = g2.createRadialGradient(256, 256, 0, 256, 256, 256);
        grad.addColorStop(0, "rgba(226,194,118,.22)");
        grad.addColorStop(0.55, "rgba(226,194,118,.08)");
        grad.addColorStop(1, "rgba(226,194,118,0)");
        g2.fillStyle = grad;
        g2.fillRect(0, 0, 512, 512);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        const stage = new THREE.Mesh(
          new THREE.PlaneGeometry(26, 20).rotateX(-Math.PI / 2),
          new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
        );
        stage.position.set(1.2 * CELL, 0.003, -0.4 * CELL);
        world.add(stage);
      }

      type Plinth = { body: THREE.Mesh; inlay: THREE.Mesh; h: number; delay: number };
      const plinths: Plinth[] = [];
      const stone = new THREE.MeshPhysicalMaterial({ color: 0xfbf3df, roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.3 });
      const inlayMat = new THREE.MeshStandardMaterial({ color: COLORS.gold, metalness: 1, roughness: 0.28 });
      const plinth = (ix: number, iz: number, h: number, w: number, d: number, delay: number) => {
        heights.set(`${ix},${iz}`, h);
        const body = new THREE.Mesh(new RoundedBoxGeometry(w, 1, d, 4, 0.05), stone);
        body.castShadow = body.receiveShadow = true;
        body.position.set(ix * CELL, 0, iz * CELL);
        const inlay = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.03, d + 0.02), inlayMat);
        inlay.position.set(ix * CELL, 0, iz * CELL);
        world.add(body, inlay);
        plinths.push({ body, inlay, h, delay });
      };
      const setCity = (t: number) => {
        plinths.forEach((p) => {
          const k = reduce ? 1 : easeOut((t - p.delay) / 1.3);
          const h = Math.max(0.0001, p.h * k);
          p.body.scale.y = h;
          p.body.position.y = h / 2;
          p.inlay.position.y = Math.max(0, h - 0.14);
          p.inlay.visible = k > 0.2;
        });
      };

      // Exhibit layout (grid units): plenty of air between pieces
      plinth(1, -3, 1.0, 5.2, 1.3, 0.0); // Website Design
      plinth(-2.5, 0.9, 0.6, 2.6, 1.1, 0.12); // Development
      plinth(0.2, 2.7, 0.35, 1.8, 1.3, 0.22); // E-commerce
      plinth(3.2, 2.2, 0.5, 1.3, 1.1, 0.3); // Landing pages
      plinth(4.3, -1.6, 0.7, 2.3, 1.7, 0.18); // Performance
      plinth(1.8, 4.0, 0.22, 1.0, 1.0, 0.36); // gold sphere
      setCity(0);

      /* ── Floating mockups ── */
      type Floater = {
        obj: THREE.Object3D;
        base: THREE.Vector3;
        amp: number;
        speed: number;
        phase: number;
        delay: number;
        depth: number;
        spin?: number;
        size: number;
      };
      const floaters: Floater[] = [];
      const frameMat = new THREE.MeshStandardMaterial({ color: 0xf8f6fc, roughness: 0.35, metalness: 0.05 });

      const makeCard = (tex: THREE.Texture, w: number, h: number) => {
        tex.anisotropy = maxAniso;
        const g = new THREE.Group();
        const frame = new THREE.Mesh(new RoundedBoxGeometry(w + 0.1, h + 0.1, 0.08, 4, 0.05), frameMat);
        frame.castShadow = true;
        const screen = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })
        );
        screen.position.z = 0.042;
        g.add(frame, screen);
        return g;
      };

      const camHome = new THREE.Vector3(21, 16, 30);
      const facing = (x: number, z: number, extra = 0) => Math.atan2(camHome.x - x, camHome.z - z) * 0.8 + extra;

      const place = (
        obj: THREE.Object3D,
        ix: number,
        iz: number,
        lift: number,
        opts: Partial<Omit<Floater, "obj" | "base">> & { yaw?: number } = {}
      ) => {
        const size = opts.size ?? 1.35;
        const x = ix * CELL;
        const z = iz * CELL;
        const y = topAt(ix, iz) + lift * size;
        obj.position.set(x, y, z);
        obj.rotation.y = facing(x, z, opts.yaw ?? 0);
        obj.scale.setScalar(0.0001);
        world.add(obj);
        floaters.push({
          obj,
          base: new THREE.Vector3(x, y, z),
          amp: opts.amp ?? 0.12,
          speed: opts.speed ?? 0.6,
          phase: opts.phase ?? Math.random() * Math.PI * 2,
          delay: opts.delay ?? 1,
          depth: opts.depth ?? 1,
          spin: opts.spin,
          size,
        });
      };

      // A floating label above each card ("01  Website Design"), always facing the camera
      const labels: { sprite: THREE.Sprite; mat: THREE.SpriteMaterial }[] = [];
      const label = (card: THREE.Object3D, index: string, text: string, y: number, scale = 0.5) => {
        const { tex, aspect } = TX.labelTexture(index, text);
        tex.anisotropy = maxAniso;
        const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, toneMapped: false, fog: false, opacity: 0, depthWrite: false });
        const sprite = new THREE.Sprite(mat);
        sprite.scale.set(scale * aspect, scale, 1);
        sprite.position.set(0, y, 0.15);
        sprite.renderOrder = 10;
        card.add(sprite);
        labels.push({ sprite, mat });
      };

      // Clickable service cards: hover lifts them, click opens the service
      const hotspots: { obj: THREE.Object3D; href: string; label?: number }[] = [];
      const service = (
        tex: THREE.Texture,
        w: number,
        h: number,
        at: [number, number, number],
        meta: { index: string; text: string; href: string },
        opts: Partial<Omit<Floater, "obj" | "base">> & { yaw?: number } = {}
      ) => {
        const card = makeCard(tex, w, h);
        label(card, meta.index, meta.text, h / 2 + 0.36);
        hotspots.push({ obj: card, href: meta.href, label: labels.length - 1 });
        place(card, at[0], at[1], at[2], opts);
        return card;
      };

      const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xe6c47a, metalness: 1, roughness: 0.16, clearcoat: 0.6, envMapIntensity: 1.5 });

      service(TX.browserTexture(brand), 4.3, 2.75, [1, -3, 1.85], { index: "01", text: "Website Design", href: "/services#website-design" }, { delay: 0.9, amp: 0.08, depth: 0.6 });
      service(TX.codeEditorTexture(), 2.3, 1.56, [-2.5, 0.9, 1.25], { index: "02", text: "Development", href: "/services#website-development" }, { delay: 1.05, yaw: 0.1, depth: 1.1 });
      service(TX.productTexture(), 1.32, 1.8, [0.2, 2.7, 1.1], { index: "03", text: "E-commerce", href: "/services#e-commerce" }, { delay: 1.15, yaw: 0.1, depth: 1.4 });
      service(TX.phoneTexture(), 0.82, 1.68, [3.2, 2.2, 1.05], { index: "04", text: "Landing Pages", href: "/services#landing-pages" }, { delay: 1.25, yaw: -0.15, depth: 1.5 });

      // Performance screen on a gold stand (Website Revamp)
      {
        const g = new THREE.Group();
        const tablet = makeCard(TX.performanceTexture(), 2.2, 1.44);
        tablet.rotation.x = -0.32;
        tablet.position.y = 1.05;
        const metal = new THREE.MeshStandardMaterial({ color: 0xd9c08a, metalness: 0.9, roughness: 0.25 });
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 24), metal);
        pole.position.y = 0.4;
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.08, 48), metal);
        base.position.y = 0.04;
        pole.castShadow = base.castShadow = true;
        g.add(tablet, pole, base);
        label(g, "05", "Website Revamp", 2.2);
        hotspots.push({ obj: g, href: "/services#website-revamp", label: labels.length - 1 });
        place(g, 4.3, -1.6, 0, { delay: 1.2, amp: 0, depth: 0.9, yaw: -0.25 });
      }

      // The "C." mark, extruded from the logo geometry — the studio's signature, floating free
      {
        const mark = new THREE.Group();
        const lacquer = (color: number) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06 });
        const sector = (a0: number, a1: number) => {
          const sh = new THREE.Shape();
          const r0 = (a0 * Math.PI) / 180,
            r1 = (a1 * Math.PI) / 180;
          sh.absarc(20.8, 24, 17.75, r0, r1, false);
          sh.absarc(20.8, 24, 8.25, r1, r0, true);
          sh.closePath();
          return new THREE.ExtrudeGeometry(sh, { depth: 7, bevelEnabled: true, bevelThickness: 0.8, bevelSize: 0.6, bevelSegments: 4, curveSegments: 48 });
        };
        const top = new THREE.Mesh(sector(38, 213.5), lacquer(COLORS.royal));
        const bottom = new THREE.Mesh(sector(218.5, 322), lacquer(COLORS.navy));
        const dot = new THREE.Mesh(new THREE.SphereGeometry(MARK.dot.r, 40, 32), goldMat);
        dot.position.set(MARK.dot.cx, 48 - MARK.dot.cy, 3.5);
        [top, bottom, dot].forEach((m) => {
          m.castShadow = true;
          mark.add(m);
        });
        mark.position.set(-24, -24, -3.5); // centre the 48-grid on the pivot
        const pivot = new THREE.Group();
        pivot.add(mark);
        pivot.scale.setScalar(0.04);
        const holder = new THREE.Group();
        holder.add(pivot);
        place(holder, -3.0, -3.6, 3.1, { delay: 1.5, amp: 0.22, speed: 0.6, spin: 0.22, depth: 1.2, size: 1 });
      }

      // A single gold sphere resting on its own low plinth — the full stop
      {
        const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.3, 48, 36), goldMat);
        s2.castShadow = true;
        place(s2, 1.8, 4.0, 0.25, { delay: 1.6, amp: 0, depth: 1.5, size: 1.2 });
      }

      /* ── Camera framing (responsive) ── */
      const frame = () => {
        W = mount.clientWidth;
        H = mount.clientHeight;
        const aspect = W / H;
        camera.aspect = aspect;
        const portrait = aspect < 1;
        const dist = portrait ? 1.12 + Math.max(0, aspect - 0.7) * 0.4 : aspect < 1.4 ? 1.2 : 1.07;
        camHomeScaled.copy(camHome).multiplyScalar(dist);
        const fog = scene.fog as THREE.Fog;
        const d = camHomeScaled.length();
        fog.near = d * 1.35;
        fog.far = d * 2.8;
        if (portrait) camera.setViewOffset(W, H, W * 0.02, 0, W, H);
        else camera.setViewOffset(W, H, -W * (aspect < 1.4 ? 0.12 : 0.19), -H * 0.02, W, H);
        camera.updateProjectionMatrix();
        renderer.setSize(W, H, false);
      };
      const camHomeScaled = new THREE.Vector3();
      frame();

      /* ── Interaction state ── */
      const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
      const ndc = new THREE.Vector2(9, 9);
      const raycaster = new THREE.Raycaster();
      let hovered = -1;
      const hoverLift = hotspots.map(() => 0);
      // The hero copy sits on top of the canvas: only hit-test where the pointer isn't over text or controls
      const overUi = (el: EventTarget | null) => !!(el as HTMLElement | null)?.closest?.("a,button,h1,p,input,[data-hero-copy] *");
      const onPointer = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
        const r = mount.getBoundingClientRect();
        const inside = e.clientY >= r.top && e.clientY <= r.bottom && !overUi(e.target);
        ndc.set(inside ? ((e.clientX - r.left) / r.width) * 2 - 1 : 9, inside ? -((e.clientY - r.top) / r.height) * 2 + 1 : 9);
      };
      const onClick = (e: MouseEvent) => {
        if (hovered < 0 || overUi(e.target)) return;
        // Go through a real link click so the site's page-transition curtain plays
        const a = document.createElement("a");
        a.href = hotspots[hovered].href;
        document.body.appendChild(a);
        a.click();
        a.remove();
      };
      if (!coarse && !reduce) {
        window.addEventListener("pointermove", onPointer, { passive: true });
        window.addEventListener("click", onClick);
      }

      let scrollP = 0;
      let scrollS = 0;
      const st =
        !reduce && triggerRef.current
          ? ScrollTrigger.create({
              trigger: triggerRef.current,
              start: "top top",
              end: "bottom top",
              onUpdate: (self) => (scrollP = self.progress),
            })
          : null;

      /* ── Loop ── */
      const timer = new THREE.Timer();
      timer.connect(document);
      const now = () => (timer.update(), timer.getElapsed());
      let introAt = -1;
      let visible = true;
      let raf = 0;
      let needsRender = true;
      startIntro.current = () => {
        if (introAt < 0) introAt = now();
        needsRender = true;
        if (reduce) renderOnce();
      };
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf && !reduce) raf = requestAnimationFrame(tick);
      });
      io.observe(mount);
      const onVis = () => {
        if (!document.hidden && visible && !raf && !reduce) raf = requestAnimationFrame(tick);
      };
      document.addEventListener("visibilitychange", onVis);

      const tmp = new THREE.Vector3();
      let cityDone = false;
      let frameNo = 0;
      const update = (time: number) => {
        const it = introAt < 0 ? 0 : reduce ? 99 : time - introAt;
        if (it < 4) setCity(it);
        else if (!cityDone) {
          setCity(99);
          cityDone = true;
        }

        pointer.sx += (pointer.x - pointer.sx) * 0.045;
        pointer.sy += (pointer.y - pointer.sy) * 0.045;
        scrollS += (scrollP - scrollS) * 0.08;

        // Camera: gentle orbit with pointer, dolly + descend with scroll
        tmp.copy(camHomeScaled);
        const orbit = pointer.sx * 0.06 + scrollS * 0.28;
        const r = Math.hypot(tmp.x, tmp.z);
        const ang = Math.atan2(tmp.x, tmp.z) + orbit;
        const zoom = 1 - scrollS * 0.28;
        camera.position.set(Math.sin(ang) * r * zoom, tmp.y * zoom - pointer.sy * 0.6 - scrollS * 2.2, Math.cos(ang) * r * zoom);
        // Intro: camera eases in from slightly further out
        const ci = reduce ? 1 : easeOut((it - 0.1) / 2.2);
        camera.position.multiplyScalar(1 + (1 - ci) * 0.18);
        camera.lookAt(target.x, target.y + scrollS * 1.2, target.z);

        // Hover: lift the card under the pointer and brighten its label
        let hit = -1;
        if (ndc.x < 2 && it > 2) {
          raycaster.setFromCamera(ndc, camera);
          for (let i = 0; i < hotspots.length && hit < 0; i++) if (raycaster.intersectObject(hotspots[i].obj, true).length) hit = i;
        }
        if (hit !== hovered) {
          hovered = hit;
          document.body.style.cursor = hit >= 0 ? "pointer" : "";
        }
        // Without a hover, a slow tour spotlights one service at a time
        const active = hovered >= 0 ? hovered : it > 3.2 && !reduce ? Math.floor((time - introAt) / 3.4) % hotspots.length : -1;
        hotspots.forEach((h, i) => {
          hoverLift[i] += ((i === active ? 1 : 0) - hoverLift[i]) * 0.07;
          if (h.label !== undefined) labels[h.label].mat.opacity = hoverLift[i];
        });

        floaters.forEach((f) => {
          const k = reduce ? 1 : easeBack((it - f.delay) / 1.1);
          const hi = hotspots.findIndex((h) => h.obj === f.obj);
          const lift = hi >= 0 ? hoverLift[hi] : 0;
          f.obj.scale.setScalar(Math.max(0.0001, k * f.size * (1 + lift * 0.05)));
          const bob = reduce ? 0 : Math.sin(time * f.speed + f.phase) * f.amp;
          f.obj.position.y = f.base.y + bob + (1 - k) * -0.8 + scrollS * f.depth * 2.4 + lift * 0.3;
          if (f.spin && !reduce) f.obj.rotation.y += f.spin * 0.01;
          const coin = f.obj.getObjectByName("coin");
          if (coin && !reduce) coin.rotation.z = time * 0.6;
        });
      };

      const renderOnce = () => {
        update(now());
        renderer.shadowMap.needsUpdate = true;
        renderer.render(scene, camera);
      };

      const tick = () => {
        raf = 0;
        if (disposed) return;
        if (!visible || document.hidden) return;
        update(now());
        // Shadows only need refreshing at ~30fps once the intro has settled
        frameNo++;
        renderer.shadowMap.needsUpdate = !cityDone || frameNo % 2 === 0;
        renderer.render(scene, camera);
        if (needsRender) {
          needsRender = false;
          mount.dataset.rendered = "true";
        }
        raf = requestAnimationFrame(tick);
      };

      if (reduce) {
        introAt = 0;
        renderOnce();
        mount.dataset.rendered = "true";
      } else {
        raf = requestAnimationFrame(tick);
      }
      if (readyRef.current) startIntro.current();

      const ro = new ResizeObserver(() => {
        frame();
        if (reduce) renderOnce();
      });
      ro.observe(mount);

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        st?.kill();
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("click", onClick);
        document.body.style.cursor = "";
        document.removeEventListener("visibilitychange", onVis);
        scene.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
          mats.forEach((m) => {
            const mm = m as THREE.MeshStandardMaterial;
            mm.map?.dispose();
            m.dispose();
          });
        });
        envTex.dispose();
        pmrem.dispose();
        timer.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    };

    init().catch((e) => {
      console.error("[HeroScene]", e);
      onFail?.();
    });
    return () => {
      disposed = true;
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 opacity-0 transition-opacity duration-1000 data-[rendered=true]:opacity-100"
    />
  );
}
