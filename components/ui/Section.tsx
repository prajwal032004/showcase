import { cn } from "@/lib/utils";
import { EMBER, MARK } from "@/lib/brand";

/** Small mono tag above a section heading: onyx on light, outlined on dark. */
export function SectionLabel({ children, className, light = false }: { children: React.ReactNode; className?: string; light?: boolean }) {
  return (
    <p className={cn("eyebrow w-fit px-1.5 py-0.5", light ? "border border-lav/15 bg-lav/[0.06] text-lav/85" : "bg-ink text-lav", className)}>{children}</p>
  );
}

export function Marquee({ items, className, duration = 38, reverse = false }: { items: string[]; className?: string; duration?: number; reverse?: boolean }) {
  const row = (
    <div className="flex shrink-0 items-center gap-10 pr-10">
      {items.map((t, i) => (
        <span key={i} className="flex items-center gap-10">
          {t}
          <svg viewBox={MARK.viewBox} className="size-[0.55em] opacity-60" aria-hidden>
            <path d={MARK.top} fill="none" stroke="currentColor" strokeWidth={MARK.stroke} />
            <path d={MARK.bottom} fill="none" stroke="currentColor" strokeOpacity={0.6} strokeWidth={MARK.stroke} />
            <circle {...MARK.dot} fill={EMBER} />
          </svg>
        </span>
      ))}
    </div>
  );
  return (
    <div className={cn("flex overflow-hidden whitespace-nowrap", className)} aria-hidden>
      <div
        className="animate-marquee flex w-max hover:[animation-play-state:paused]"
        style={{ ["--marquee-duration" as string]: `${duration}s`, animationDirection: reverse ? "reverse" : undefined }}
      >
        {row}
        {row}
      </div>
    </div>
  );
}
