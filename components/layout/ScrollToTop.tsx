"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { useSmoothScroll } from "./Providers";

const C = 2 * Math.PI * 20;

export function ScrollToTop() {
  const { lenis, scrollTo } = useSmoothScroll();
  const [show, setShow] = useState(false);
  // Progress is written straight to the DOM so scrolling never re-renders React
  const bar = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGCircleElement | null>(null);
  const progress = useRef(0);
  const paint = useCallback(() => {
    if (bar.current) bar.current.style.transform = `scaleX(${progress.current})`;
    if (ring.current) ring.current.style.strokeDashoffset = String(C * (1 - progress.current));
  }, []);
  const setRing = useCallback(
    (el: SVGCircleElement | null) => {
      ring.current = el;
      paint();
    },
    [paint]
  );

  useEffect(() => {
    const update = () => {
      const max = lenis ? lenis.limit : document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      setShow(y > window.innerHeight * 1.2);
      progress.current = max > 0 ? Math.min(1, y / max) : 0;
      paint();
    };
    update();
    if (lenis) {
      lenis.on("scroll", update);
      return () => lenis.off("scroll", update);
    }
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [lenis, paint]);

  return (
    <>
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[91] h-[2px]">
      <div ref={bar} className="h-full origin-left bg-gradient-to-r from-peri to-deep will-change-transform" style={{ transform: "scaleX(0)" }} />
    </div>
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          aria-label="Scroll to top"
          onClick={() => scrollTo(0, { offset: 0 })}
          initial={{ opacity: 0, scale: 0.8, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 10 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="group fixed bottom-[5.5rem] right-[1.25rem] z-[80] grid size-12 place-items-center rounded-full bg-paper text-deep shadow-[0_10px_30px_-12px_rgb(var(--rgb-ink)/.5)] sm:bottom-[6.5rem] sm:right-[1.75rem]"
        >
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 48 48" aria-hidden>
            <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="1.5" />
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              ref={setRing}
              strokeDasharray={C}
              strokeLinecap="round"
            />
          </svg>
          <ArrowUp className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden />
        </motion.button>
      )}
    </AnimatePresence>
    </>
  );
}
