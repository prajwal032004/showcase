"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { ScrollTrigger } from "@/lib/gsap";
import { adaptiveQuality } from "@/lib/adaptiveQuality";

type Props = { ready: boolean; triggerRef: React.RefObject<HTMLElement | null> };

const COLORS = { royal: 0x0f1f49, navy: 0x091431, gold: 0xd9b56a, goldDeep: 0xb8913f };

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 4);
const easeInOut = (t: number) => {
  t = clamp01(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const easeBack = (t: number) => {
  t = clamp01(t);
  return 1 + 2.5 * Math.pow(t - 1, 3) + 1.5 * Math.pow(t - 1, 2);
};

function radialTexture(stops: [number, string][], size = 256) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => grad.addColorStop(o, col));
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** The orbiting screens: real client websites, each linking to its case study. */
const SCREENS: { src: string; phone?: boolean; width: number; off: number; label: string; href: string }[] = [
  { src: "/projects/bsm-v2-home-sm.webp", width: 2.15, off: 0, label: "BSM Security", href: "/showcase/bsm-security-agency" },
  { src: "/projects/bsm-v2-mobile-sm.webp", phone: true, width: 0.72, off: 2.1, label: "BSM on mobile", href: "/showcase/bsm-security-agency" },
  { src: "/projects/synkyn-home-sm.webp", width: 2.0, off: 4.2, label: "Synkyn Studios", href: "/showcase/synkyn-studios" },
];

const loadImage = (src: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.onload = () => img.decode().then(() => resolve(img), () => resolve(img));
    img.onerror = () => resolve(null);
    img.src = src;
  });

/** A rounded, gold-edged device frame; `paint` draws the screenshot in once it has loaded. */
function screenTexture(phone: boolean, aniso: number) {
  const [w, h] = phone ? [420, 880] : [1040, 690];
  const pad = 24;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  const iw = w - pad * 2,
    ih = h - pad * 2,
    R = phone ? 52 : 24;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  const paint = (img: HTMLImageElement | null) => {
    g.clearRect(0, 0, w, h);
    g.shadowColor = "rgba(13,28,66,.35)";
    g.shadowBlur = 20;
    g.shadowOffsetY = 8;
    g.beginPath();
    g.roundRect(pad, pad, iw, ih, R);
    g.fillStyle = "#0B0B0C";
    g.fill();
    g.shadowColor = "transparent";
    if (img) {
      g.save();
      g.clip();
      const k = Math.max(iw / img.naturalWidth, ih / img.naturalHeight);
      g.drawImage(img, pad + (iw - img.naturalWidth * k) / 2, pad, img.naturalWidth * k, img.naturalHeight * k);
      g.restore();
    }
    g.lineWidth = 4;
    g.strokeStyle = "#E2C276";
    g.beginPath();
    g.roundRect(pad, pad, iw, ih, R);
    g.stroke();
    t.needsUpdate = true;
  };
  return { t, aspect: w / h, paint };
}

/**
 * Desktop hero sculpture (transparent layer over the silk): the Crafto "C." is built
 * pixel by pixel, materialises as navy lacquer with gilded edges and a mirror-gold full
 * stop, then our live client websites orbit it.
 * Turns toward the cursor, opens its joint on hover, rotates away on scroll.
 */
export default function HeroSculpture({ ready, triggerRef }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const hoverRef = useRef(-1);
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
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }
    const base = Math.min(window.devicePixelRatio, 1.5);
    const adapt = adaptiveQuality(renderer, [base, Math.min(base, 1), 0.75]);
    renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.setAttribute("aria-hidden", "true");
    mount.appendChild(renderer.domElement);
    const aniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.95;

    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    camera.position.set(0, 0.2, 15);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.HemisphereLight(0xfffaf0, 0xe8dcc0, 0.3));
    const key = new THREE.DirectionalLight(0xfff4e0, 1.7);
    key.position.set(-6, 8, 9);
    const rim = new THREE.DirectionalLight(0x9fb4f0, 1.6);
    rim.position.set(7, 3, -6);
    const fill = new THREE.PointLight(0xf3d58e, 9, 18, 1.6);
    fill.position.set(3, -2, 5);
    scene.add(key, rim, fill);
    // A large soft "studio softbox": long, realistic highlights across the lacquer
    RectAreaLightUniformsLib.init();
    // overhead, so it rims the top bevels instead of washing the front faces
    const softbox = new THREE.RectAreaLight(0xfff6e6, 3.2, 8, 3);
    softbox.position.set(-1.5, 8.5, 1.2);
    softbox.lookAt(0, 0, 0);
    scene.add(softbox);

    /* Materials (the solid fades in once the pixels have assembled) */
    const solidMats: THREE.MeshPhysicalMaterial[] = [];
    const lacquer = (color: number) => {
      // satin lacquer under a glass-smooth clearcoat
      const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.24, transparent: true, opacity: 0 });
      solidMats.push(m);
      return m;
    };
    // brushed real gold (anisotropic highlights)
    const goldEdge = new THREE.MeshPhysicalMaterial({ color: 0xf1c977, metalness: 1, roughness: 0.24, anisotropy: 0.6, anisotropyRotation: Math.PI / 2, envMapIntensity: 1.5, transparent: true, opacity: 0 });
    solidMats.push(goldEdge);
    const mirrorGold = new THREE.MeshPhysicalMaterial({ color: 0xf5cf7e, metalness: 1, roughness: 0.08, envMapIntensity: 1.7 });

    const art = new THREE.Group();
    const sculpture = new THREE.Group();
    art.add(sculpture);
    scene.add(art);

    const S = 0.088,
      DEPTH = 9,
      CXg = 20.8 - 24;
    const sector = (a0: number, a1: number) => {
      const sh = new THREE.Shape();
      const r0 = (a0 * Math.PI) / 180,
        r1 = (a1 * Math.PI) / 180;
      sh.absarc(CXg, 0, 17.75, r0, r1, false);
      sh.absarc(CXg, 0, 8.25, r1, r0, true);
      sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: DEPTH, bevelEnabled: true, bevelThickness: 1.1, bevelSize: 0.75, bevelSegments: 12, curveSegments: 128 });
      g.translate(0, 0, -DEPTH / 2);
      return g;
    };
    // ExtrudeGeometry groups: 0 = faces, 1 = sides → lacquered faces, gilded edges
    const topPiece = new THREE.Mesh(sector(38, 213.5), [lacquer(COLORS.royal), goldEdge]);
    const botPiece = new THREE.Mesh(sector(218.5, 322), [lacquer(COLORS.navy), goldEdge]);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(4.6, 96, 72), mirrorGold);
    const DOT_HOME = new THREE.Vector3(40.4 - 24, 48 - 37.15 - 24, 0);
    dot.position.copy(DOT_HOME);
    const markGroup = new THREE.Group();
    markGroup.add(topPiece, botPiece, dot);
    markGroup.scale.setScalar(S);
    sculpture.add(markGroup);
    const dir = (deg: number) => new THREE.Vector3(Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180), 0);
    const TOP_OPEN = dir(125).multiplyScalar(2.6);
    const BOT_OPEN = dir(270).multiplyScalar(2.6);

    /* "Built pixel by pixel": blocks swirl in from a vortex and assemble the mark */
    const PIX = 1500;
    const partAt = (x: number, y: number) => {
      const r = Math.hypot(x - CXg, y);
      let a = (Math.atan2(y, x - CXg) * 180) / Math.PI;
      if (a < 0) a += 360;
      if (r >= 8.7 && r <= 17.3) {
        if (a >= 39.5 && a <= 212) return 1;
        if (a >= 220 && a <= 320.5) return 2;
      }
      if (Math.hypot(x - DOT_HOME.x, y - DOT_HOME.y) <= 4.3) return 3;
      return 0;
    };
    const homes = new Float32Array(PIX * 3),
      froms = new Float32Array(PIX * 3),
      delays = new Float32Array(PIX);
    const pixels = new THREE.InstancedMesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.4, envMapIntensity: 1.3 }), PIX);
    {
      const col = new THREE.Color();
      let n = 0;
      while (n < PIX) {
        const x = -21.2 + Math.random() * 42.5,
          y = -18 + Math.random() * 36;
        const part = partAt(x, y);
        if (!part) continue;
        const z = part === 3 ? (Math.random() - 0.5) * 2 * Math.sqrt(Math.max(0, 18.5 - (x - DOT_HOME.x) ** 2 - (y - DOT_HOME.y) ** 2)) : (Math.random() - 0.5) * DEPTH;
        homes.set([x, y, z], n * 3);
        const a = Math.random() * Math.PI * 2,
          r = 45 + Math.random() * 45;
        froms.set([Math.cos(a) * r, (Math.random() - 0.5) * 64, Math.sin(a) * r - 12], n * 3);
        const ang = (Math.atan2(y, x - CXg) * 180) / Math.PI;
        delays[n] = (part === 3 ? 0.85 : ((ang + 360 - 38) % 360) / 360) * 0.75 + Math.random() * 0.3;
        col.setHex(part === 3 || Math.random() < 0.09 ? COLORS.gold : part === 1 ? COLORS.royal : COLORS.navy);
        pixels.setColorAt(n, col);
        n++;
      }
    }
    markGroup.add(pixels);
    const pm = new THREE.Matrix4(),
      pq = new THREE.Quaternion(),
      pe = new THREE.Euler(),
      pp = new THREE.Vector3(),
      ps = new THREE.Vector3();
    let pixDone = reduce;
    if (reduce) pixels.visible = false;
    const setPixels = (it: number) => {
      if (pixDone) return;
      const shrink = 1 - easeInOut((it - 2.3) / 0.7);
      if (shrink <= 0.001) {
        pixels.visible = false;
        pixDone = true;
        return;
      }
      for (let i = 0; i < PIX; i++) {
        const k = easeInOut((it - 0.1 - delays[i]) / 1.5);
        const swirl = (1 - k) * 2.8;
        const fx = froms[i * 3],
          fy = froms[i * 3 + 1],
          fz = froms[i * 3 + 2];
        const cx = fx * Math.cos(swirl) - fz * Math.sin(swirl);
        const cz = fx * Math.sin(swirl) + fz * Math.cos(swirl);
        pp.set(cx + (homes[i * 3] - cx) * k, fy + (homes[i * 3 + 1] - fy) * k, cz + (homes[i * 3 + 2] - cz) * k);
        pe.set((1 - k) * (5 + (i % 7)), (1 - k) * (3 + (i % 5)), 0);
        pq.setFromEuler(pe);
        const sc = (0.3 + 0.7 * k) * shrink;
        ps.set(sc, sc, sc);
        pm.compose(pp, pq, ps);
        pixels.setMatrixAt(i, pm);
      }
      pixels.instanceMatrix.needsUpdate = true;
    };

    /* Orbit: one gold ring carries the client websites */
    const RING_R = 2.95;
    const ORBIT_SPAN = 15.6; // width of the whole orbit, screens included: (px × camera z) / canvas height
    const ringPivot = new THREE.Group();
    ringPivot.rotation.set(1.18, 0.32, -0.22);
    const ringMat = new THREE.MeshPhysicalMaterial({ color: COLORS.gold, metalness: 1, roughness: 0.25, envMapIntensity: 1.6, transparent: true, opacity: 0 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(RING_R, 0.011, 12, 240), ringMat);
    ringPivot.add(ring);
    sculpture.add(ringPivot);
    /* Client websites, in orbit */
    const screens = SCREENS.map(({ src, phone, width, off }) => {
      const { t, aspect, paint } = screenTexture(!!phone, aniso);
      const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(width, width / aspect), mat);
      m.renderOrder = 2;
      scene.add(m);
      return { m, mat, off, width, height: width / aspect, hover: 0, loaded: loadImage(src).then(paint) };
    });

    /* Atmosphere: warm glow, soft contact shadow, gold dust */
    const glowMat = new THREE.SpriteMaterial({
      map: radialTexture([
        [0, "rgba(233,207,138,.5)"],
        [0.4, "rgba(233,207,138,.16)"],
        [1, "rgba(233,207,138,0)"],
      ]),
      transparent: true,
      depthWrite: false,
      opacity: 0,
    });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.set(9.5, 9.5, 1);
    glow.position.set(0, 0, -3.5);
    art.add(glow);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: radialTexture([
        [0, "rgba(13,28,66,.3)"],
        [0.5, "rgba(13,28,66,.1)"],
        [1, "rgba(13,28,66,0)"],
      ]),
      transparent: true,
      depthWrite: false,
      opacity: 0,
    });
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, -2.45, 0);
    shadow.scale.set(5.2, 1.7, 1);
    scene.add(shadow);
    const DUST = 120;
    const dustPos = new Float32Array(DUST * 3),
      dustSeed = new Float32Array(DUST);
    for (let i = 0; i < DUST; i++) {
      const r = 2.1 + Math.random() * 3,
        a = Math.random() * Math.PI * 2;
      dustPos.set([Math.cos(a) * r, (Math.random() - 0.5) * 7, Math.sin(a) * r * 0.6], i * 3);
      dustSeed[i] = Math.random() * 100;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.075,
      map: radialTexture(
        [
          [0, "rgba(255,236,190,1)"],
          [0.35, "rgba(226,194,118,.8)"],
          [1, "rgba(226,194,118,0)"],
        ],
        64
      ),
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    art.add(new THREE.Points(dustGeo, dustMat));

    /* Framing: right of centre, clear of the headline */
    let compiled = false;
    let W = 1,
      H = 1; // cached: reading layout every frame would force a reflow
    const frame = () => {
      W = mount.clientWidth;
      H = mount.clientHeight;
      const aspect = W / H;
      camera.aspect = aspect;
      // Fill the space beside the headline, so an orbiting screen never crosses the words.
      const box = mount.getBoundingClientRect();
      const h1 = triggerRef.current?.querySelector("h1");
      let left = W * 0.5;
      if (h1) {
        // text nodes only: the lines themselves are as wide as their column
        const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
        const words = document.createRange();
        left = W * 0.4;
        while (walker.nextNode()) {
          words.selectNodeContents(walker.currentNode);
          left = Math.max(left, words.getBoundingClientRect().right - box.left);
        }
        left = Math.min(left, W * 0.6) + 16;
      }
      const room = W - 24 - left;
      camera.position.z = Math.min(24, Math.max(17, (ORBIT_SPAN * H) / room));
      camera.setViewOffset(W, H, -(left + room / 2 - W / 2), -H * 0.03, W, H);
      camera.updateProjectionMatrix();
      renderer.setSize(W, H, false);
      if (reduce && compiled) renderOnce();
    };

    /* Interaction */
    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    const ndc = new THREE.Vector2(9, 9);
    const raycaster = new THREE.Raycaster();
    let hit = false,
      frameNo = 0;
    let openK = 0;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      const r = mount.getBoundingClientRect();
      const inside = e.clientY >= r.top && e.clientY <= r.bottom;
      ndc.set(inside ? ((e.clientX - r.left) / r.width) * 2 - 1 : 9, inside ? -((e.clientY - r.top) / r.height) * 2 + 1 : 9);
    };
    if (!reduce) window.addEventListener("pointermove", onPointer, { passive: true });
    let scrollP = 0,
      scrollS = 0;
    const st =
      !reduce && triggerRef.current
        ? ScrollTrigger.create({ trigger: triggerRef.current, start: "top top", end: "bottom top", onUpdate: (s) => (scrollP = s.progress) })
        : null;

    const timer = new THREE.Timer();
    timer.connect(document);
    const now = () => (timer.update(), timer.getElapsed());
    let introAt = -1,
      disposed = false,
      visible = true,
      raf = 0,
      shown = false;
    const linkW = SCREENS.map(() => -1);
    const v = new THREE.Vector3();
    const right = new THREE.Vector3();
    const toCamera = new THREE.Vector3();
    const viewC = new THREE.Vector3();
    let orbit = 0,
      orbitSpeed = 0.16,
      lastT = 0;

    const update = (time: number) => {
      const it = introAt < 0 ? 0 : reduce ? 99 : time - introAt;
      setPixels(it);
      const kSolid = reduce ? 1 : easeInOut((it - 1.95) / 0.8);
      for (const m of solidMats) {
        m.opacity = kSolid;
        const tr = kSolid < 0.999;
        if (m.transparent !== tr) {
          m.transparent = tr;
          m.needsUpdate = true;
        }
      }
      topPiece.visible = botPiece.visible = kSolid > 0.001;
      const kDot = reduce ? 1 : easeBack((it - 2.35) / 0.9);
      const kRing = reduce ? 1 : easeOut((it - 2.5) / 1.4);

      // Hover test: a few times a second is plenty, and only while the cursor is near the sculpture
      if (ndc.x < 0 || ndc.x > 2 || it <= 3.3) hit = false;
      else if (frameNo++ % 6 === 0) {
        raycaster.setFromCamera(ndc, camera);
        hit = raycaster.intersectObjects([topPiece, botPiece, dot], false).length > 0;
      }
      openK += ((hit ? 1 : 0) - openK) * 0.08;
      topPiece.position.copy(TOP_OPEN).multiplyScalar(openK);
      botPiece.position.copy(BOT_OPEN).multiplyScalar(openK);
      dot.position.set(DOT_HOME.x + openK * 1.6, DOT_HOME.y + (1 - kDot) * 26 - openK * 0.8, DOT_HOME.z);
      dot.scale.setScalar(Math.max(0.0001, kDot));

      ringPivot.scale.setScalar(Math.max(0.0001, 0.6 + kRing * 0.4));
      ringMat.opacity = kRing;
      ring.visible = kRing > 0.01;
      ringPivot.rotation.z = -0.22 + time * 0.06;

      sculpture.position.y = reduce ? 0 : Math.sin(time * 0.8) * 0.12;
      sculpture.rotation.y = -0.32 + (reduce ? 0 : Math.sin(time * 0.28) * 0.22);
      sculpture.rotation.x = reduce ? 0 : Math.sin(time * 0.21) * 0.05;

      pointer.sx += (pointer.x - pointer.sx) * 0.05;
      pointer.sy += (pointer.y - pointer.sy) * 0.05;
      scrollS += (scrollP - scrollS) * 0.08;
      art.rotation.y = pointer.sx * 0.42 + scrollS * 1.1;
      art.rotation.x = pointer.sy * 0.22 - scrollS * 0.25;
      art.position.y = scrollS * 2.4;
      art.scale.setScalar(1 - scrollS * 0.12);

      shadowMat.opacity = (0.35 + 0.65 * kSolid) * (1 - scrollS) * (1 - Math.sin(time * 0.8) * 0.06);
      glowMat.opacity = 0.2 + kSolid * 0.8;

      // Orbit: slows to a stop while a screen is hovered so it's easy to click
      const dt = Math.min(0.05, Math.max(0, time - lastT));
      lastT = time;
      orbitSpeed += ((hoverRef.current >= 0 ? 0 : 0.16) - orbitSpeed) * 0.08;
      orbit += dt * (reduce ? 0 : orbitSpeed);
      art.updateMatrixWorld(true);
      camera.updateMatrixWorld();
      viewC.set(0, 0, 0).applyMatrix4(art.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
      right.set(1, 0, 0).applyQuaternion(camera.quaternion);
      toCamera.set(0, 0, 1).applyQuaternion(camera.quaternion);
      screens.forEach((sc, i) => {
        const a = orbit + sc.off;
        v.set(Math.cos(a) * RING_R, Math.sin(a) * RING_R, 0);
        ringPivot.localToWorld(v);
        v.addScaledVector(toCamera, 0.45); // just in front of the ring, so the line never crosses a screen
        sc.m.position.copy(v);
        sc.m.quaternion.copy(camera.quaternion);
        sc.hover += ((hoverRef.current === i ? 1 : 0) - sc.hover) * 0.15;
        const s = 1 + sc.hover * 0.12;
        sc.m.scale.setScalar(s);
        sc.mat.opacity = kRing * 0.97;
        sc.m.visible = kRing > 0.01;

        // Real, accessible link laid exactly over the screen
        const link = linkRefs.current[i];
        if (!link) return;
        const depth = v.clone().applyMatrix4(camera.matrixWorldInverse).z - viewC.z;
        const front = depth > 0.2;
        const c = v.clone().project(camera);
        const e = v.clone().addScaledVector(right, (sc.width * s) / 2).project(camera);
        const x = ((c.x + 1) / 2) * W,
          y = ((1 - c.y) / 2) * H;
        const half = Math.abs(((e.x - c.x) / 2) * W);
        const w = half * 2,
          h = w * (sc.height / sc.width);
        // resize only when it visibly changed — width/height writes trigger layout
        if (Math.abs(w - linkW[i]) > 0.75) {
          linkW[i] = w;
          link.style.width = `${w.toFixed(1)}px`;
          link.style.height = `${h.toFixed(1)}px`;
        }
        link.style.transform = `translate3d(${(x - w / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px, 0)`;
        link.style.opacity = String(kRing * clamp01(depth / 0.8));
        link.style.pointerEvents = kRing > 0.6 && front ? "auto" : "none";
        link.style.zIndex = front ? "2" : "1";
      });

      if (!reduce) {
        const p = dustGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < DUST; i++) {
          let y = p.getY(i) + 0.0035 + Math.sin(time + dustSeed[i]) * 0.0012;
          if (y > 3.6) y = -3.6;
          p.setY(i, y);
        }
        p.needsUpdate = true;
      }
      dustMat.opacity = 0.9 * (reduce ? 1 : easeOut((it - 0.8) / 1.5));
    };

    const renderOnce = () => {
      update(now());
      renderer.render(scene, camera);
    };
    const tick = (ts: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      adapt(ts);
      update(now());
      renderer.render(scene, camera);
      if (!shown) {
        shown = true;
        mount.dataset.rendered = "true";
      }
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (compiled && !raf && !reduce && visible && !document.hidden) raf = requestAnimationFrame(tick);
    };
    startIntro.current = () => {
      if (!compiled) return;
      if (introAt < 0) introAt = now();
      if (reduce) renderOnce();
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    const onVis = () => start();
    document.addEventListener("visibilitychange", onVis);
    const ro = new ResizeObserver(frame);
    document.fonts?.ready.then(() => !disposed && frame()); // the headline is measured, so wait for its font

    frame();
    ro.observe(mount);
    io.observe(mount);
    // Compile every material off the main thread before the intro plays — in both its opaque and
    // fading-in variants, because switching between them mid-animation used to freeze the page.
    // Each variant is also drawn once (the canvas is still invisible), since the GPU driver finishes
    // its own work on the first draw.
    const solidVariant = async (transparent: boolean) => {
      for (const m of solidMats) {
        m.transparent = transparent;
        m.needsUpdate = true;
      }
      await renderer.compileAsync(scene, camera);
      if (disposed) return;
      const hidden: THREE.Object3D[] = [];
      scene.traverse((o) => {
        if (!o.visible) hidden.push(o);
        o.visible = true;
      });
      renderer.render(scene, camera);
      hidden.forEach((o) => (o.visible = false));
    };
    (async () => {
      await Promise.all(screens.map((sc) => sc.loaded));
      if (disposed) return;
      await solidVariant(false);
      if (disposed) return;
      await solidVariant(true);
      if (disposed) return;
      compiled = true;
      if (reduce) {
        introAt = 0;
        renderOnce();
        mount.dataset.rendered = "true";
      } else start();
      if (readyRef.current) startIntro.current?.();
    })();

    return () => {
      disposed = true;
      startIntro.current = null;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      st?.kill();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVis);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        mats.forEach((m) => {
          (m as THREE.MeshBasicMaterial).map?.dispose();
          m.dispose();
        });
      });
      envTex.dispose();
      pmrem.dispose();
      timer.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0">
      <div ref={mountRef} className="absolute inset-0 opacity-0 transition-opacity duration-700 data-[rendered=true]:opacity-100" />
      {SCREENS.map((s, i) => (
        <a
          key={s.label}
          ref={(el) => {
            linkRefs.current[i] = el;
          }}
          href={s.href}
          onPointerEnter={() => (hoverRef.current = i)}
          onPointerLeave={() => (hoverRef.current = -1)}
          onFocus={() => (hoverRef.current = i)}
          onBlur={() => (hoverRef.current = -1)}
          className="group absolute left-0 top-0 rounded-[0.9rem] opacity-0 outline-none will-change-transform focus-visible:ring-2 focus-visible:ring-gold-soft"
          style={{ pointerEvents: "none" }}
          aria-label={`${s.label} — see the project`}
        >
          <span className="absolute inset-0 rounded-[0.9rem] ring-0 ring-gold-soft/90 transition-[box-shadow] duration-300 group-hover:ring-2" />
          <span className="absolute left-1/2 top-full mt-2.5 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-ink/90 py-1.5 pl-3.5 pr-3 text-[0.8rem] font-medium text-lav shadow-[0_10px_24px_-12px_rgba(13,28,66,.7)] ring-1 ring-gold-soft/30 transition-transform duration-300 group-hover:-translate-y-0.5">
            {s.label}
            <span className="text-gold-soft transition-transform duration-300 group-hover:translate-x-0.5">→</span>
          </span>
        </a>
      ))}
    </div>
  );
}
