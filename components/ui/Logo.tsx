import Link from "next/link";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * The Crafto mark: three crafted blocks forming a "C", finished with a
 * sphere — read together as "C." (crafto.in).
 */
export function LogoMark({ className, mono = false }: { className?: string; mono?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <rect x="2" y="4" width="44" height="12" rx="1.5" fill={mono ? "currentColor" : "#22396F"} />
      <rect x="2" y="18" width="14" height="12" rx="1.5" fill={mono ? "currentColor" : "#5B7DC4"} opacity={mono ? 0.75 : 1} />
      <rect x="2" y="32" width="30" height="12" rx="1.5" fill={mono ? "currentColor" : "#8A96B4"} opacity={mono ? 0.5 : 1} />
      <circle cx="40" cy="38" r="6" fill={mono ? "currentColor" : "#22396F"} opacity={mono ? 0.9 : 1} />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-baseline gap-[0.12em] leading-none", className)}>
      <span className="font-display text-[1.15em] font-medium tracking-[-0.04em]">{site.wordmark}</span>
      <span className="font-mono text-[0.55em] tracking-[0.14em] opacity-60">{site.wordmarkSuffix}</span>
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
