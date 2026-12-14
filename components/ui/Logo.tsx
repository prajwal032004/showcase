import Link from "next/link";
import { site } from "@/lib/site";
import { MARK, MARK_COLORS } from "@/lib/brand";
import { cn } from "@/lib/utils";

/**
 * The Tevanza mark — "T." A crossbar and a stem with the ember full stop.
 * `mono` renders for dark backgrounds (T in currentColor).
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

/** The TEVANZA wordmark: condensed capitals with the ember full stop on the baseline. */
export function Wordmark({ className, dark = false }: { className?: string; dark?: boolean }) {
  return (
    <span className={cn("inline-flex items-end font-poster uppercase leading-none tracking-[0.004em]", dark ? "text-lav" : "text-graphite", className)}>
      {site.wordmark}
      <span className="mb-[0.13em] ml-[0.15em] size-[0.21em] shrink-0 rounded-full bg-ember" aria-hidden />
    </span>
  );
}

export function Logo({ className, mono = false, onClick }: { className?: string; mono?: boolean; onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className={cn("group inline-flex items-center", className)} aria-label={`${site.name} — home`}>
      <Wordmark dark={mono} className="text-[1.75rem]" />
    </Link>
  );
}
