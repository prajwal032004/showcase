import Link from "next/link";
import { site } from "@/lib/site";
import { MARK, MARK_COLORS } from "@/lib/brand";
import { cn } from "@/lib/utils";

/**
 * The Crafto mark — "C." A geometric C in two jointed pieces with a gold full stop.
 * `mono` renders for dark backgrounds (C in currentColor, gold full stop).
 */
export function LogoMark({ className, mono = false }: { className?: string; mono?: boolean }) {
  const c = MARK_COLORS[mono ? "dark" : "light"];
  return (
    <svg viewBox={MARK.viewBox} className={className} aria-hidden="true" focusable="false">
      <path d={MARK.top} fill="none" style={{ stroke: mono ? "currentColor" : "var(--color-deep)" }} strokeWidth={MARK.stroke} />
      <path d={MARK.bottom} fill="none" style={{ stroke: mono ? "currentColor" : "var(--color-ink)" }} strokeOpacity={mono ? 0.62 : 1} strokeWidth={MARK.stroke} />
      <circle {...MARK.dot} fill={c.dot} />
    </svg>
  );
}

export function Wordmark({ className, dark = false }: { className?: string; dark?: boolean }) {
  return (
    <span className={cn("flex items-baseline gap-[0.12em] leading-none", className)}>
      <span className="font-display text-[1.15em] font-medium tracking-[-0.04em]">{site.wordmark}</span>
      <span className={cn("font-mono text-[0.55em] font-medium tracking-[0.14em]", dark ? "text-gold-soft" : "text-gold-deep")}>{site.wordmarkSuffix}</span>
    </span>
  );
}

export function Logo({ className, mono = false, onClick }: { className?: string; mono?: boolean; onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className={cn("group inline-flex items-center gap-2.5", className)} aria-label={`${site.name} — home`}>
      <LogoMark mono={mono} className="size-7 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-rotate-6 group-hover:scale-105" />
      <Wordmark className="text-base" />
    </Link>
  );
}
