import type { WebGLRenderer } from "three";

export function adaptiveQuality(renderer: WebGLRenderer, levels: number[]) {
  let level = 0,
    last = 0,
    frames = 0,
    slow = 0;
  renderer.setPixelRatio(levels[0]);
  return (now: number) => {
    const dt = now - last;
    last = now;
    if (level >= levels.length - 1 || dt <= 0 || dt > 250) return false; // resuming after a pause
    frames++;
    if (dt > 24) slow++; // below ~42 fps
    if (frames < 60) return false;
    const drop = slow > 24;
    frames = slow = 0;
    if (!drop) return false;
    level++;
    renderer.setPixelRatio(levels[level]);
    return true;
  };
}
