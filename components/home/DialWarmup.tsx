"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Dial } from "@/components/home/Dial";
import { useIntro } from "@/components/layout/Providers";

/**
 * Draws the watch dial once behind the loading screen. The GPU prepares its gradients, blends and
 * shadows on first draw (up to a second on a first visit); doing it here keeps that out of the
 * visitor's first scroll. Removed the moment the loader opens, and skipped when there is no loader.
 */
export function DialWarmup() {
  const { ready } = useIntro();
  const [covered, setCovered] = useState(false);
  useEffect(() => setCovered(!document.documentElement.dataset.intro), []);
  if (!covered || ready) return null;
  return createPortal(
    // below the loader (z-150), above the page; sized like the real one
    <div inert aria-hidden className="pointer-events-none fixed inset-0 z-[139] grid place-items-center overflow-hidden">
      <Dial className="w-[min(84vw,30rem)] lg:w-[min(40vw,72svh,46rem)]" />
    </div>,
    document.body
  );
}
