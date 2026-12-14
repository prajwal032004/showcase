"use client";

import Link from "next/link";
import { forwardRef, useRef } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "light" | "outline-light";
type Size = "md" | "lg" | "sm";

const base =
  "group/btn relative inline-flex items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap rounded-full font-medium tracking-[-0.01em] transition-[color,background-color,border-color,transform] duration-500 ease-[var(--ease-out-expo)] disabled:pointer-events-none disabled:opacity-60 select-none";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-white",
  secondary: "border border-ink/20 text-ink hover:border-ink",
  ghost: "text-ink hover:bg-ink/5",
  light: "bg-white text-ink",
  "outline-light": "border border-white/35 text-white hover:border-white",
};
const fills: Record<Variant, string> = {
  primary: "bg-graphite",
  secondary: "bg-ink",
  ghost: "bg-transparent",
  light: "bg-mist",
  "outline-light": "bg-white",
};
const hoverText: Record<Variant, string> = {
  primary: "",
  secondary: "group-hover/btn:text-white",
  ghost: "",
  light: "",
  "outline-light": "group-hover/btn:text-ink",
};
/** The round arrow chip at the end of a button */
const chips: Record<Variant, string> = {
  primary: "bg-white text-ink",
  secondary: "bg-ink text-white group-hover/btn:bg-white group-hover/btn:text-ink",
  ghost: "bg-ink text-white",
  light: "bg-ink text-white",
  "outline-light": "bg-white text-ink group-hover/btn:bg-ink group-hover/btn:text-white",
};
const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-6 text-[0.95rem]",
  lg: "h-14 px-7 text-base sm:h-16 sm:px-8 sm:text-lg",
};
/** With the chip, the right padding matches the gap above and below it. */
const iconSizes: Record<Size, string> = { sm: "pr-1.5", md: "pr-1.5", lg: "pr-2 sm:pr-2" };
const chipSizes: Record<Size, string> = { sm: "size-7", md: "size-9", lg: "size-10 sm:size-12" };

type CommonProps = {
  variant?: Variant;
  size?: Size;
  icon?: boolean;
  iconNode?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
  magnetic?: boolean;
};

function Inner({ variant = "primary", size = "md", icon, iconNode, children, loading }: CommonProps & { loading?: boolean }) {
  return (
    <>
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 translate-y-[101%] rounded-full transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/btn:translate-y-0",
          fills[variant]
        )}
      />
      <span className={cn("relative z-10 flex items-center gap-2.5 transition-colors duration-500", hoverText[variant])}>
        {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
        {children}
        {iconNode ??
          (icon ? (
            <span className={cn("relative ml-1 grid shrink-0 place-items-center overflow-hidden rounded-full transition-colors duration-500", chipSizes[size], chips[variant])}>
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/btn:translate-x-10"
              />
              <ArrowRight
                aria-hidden
                className="absolute size-4 -translate-x-10 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/btn:translate-x-0"
              />
            </span>
          ) : null)}
      </span>
    </>
  );
}

function useMagnet(enabled: boolean) {
  const ref = useRef<HTMLElement | null>(null);
  const onMove = (e: React.PointerEvent) => {
    if (!enabled || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * 0.18;
    const y = (e.clientY - (r.top + r.height / 2)) * 0.28;
    ref.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return { ref, onMove, onLeave };
}

type LinkProps = CommonProps & { href: string; external?: boolean; onClick?: () => void; "aria-label"?: string };

export function ButtonLink({ href, external, variant = "primary", size = "md", className, magnetic = true, ...rest }: LinkProps) {
  const m = useMagnet(magnetic);
  const cls = cn(base, variants[variant], sizes[size], rest.icon && iconSizes[size], className);
  if (external) {
    return (
      <a
        ref={m.ref as React.Ref<HTMLAnchorElement>}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cls}
        onPointerMove={m.onMove}
        onPointerLeave={m.onLeave}
        onClick={rest.onClick}
        aria-label={rest["aria-label"]}
      >
        <Inner variant={variant} size={size} {...rest} />
      </a>
    );
  }
  return (
    <Link
      ref={m.ref as React.Ref<HTMLAnchorElement>}
      href={href}
      className={cls}
      onPointerMove={m.onMove}
      onPointerLeave={m.onLeave}
      onClick={rest.onClick}
      aria-label={rest["aria-label"]}
    >
      <Inner variant={variant} size={size} {...rest} />
    </Link>
  );
}

type BtnProps = CommonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className"> & { loading?: boolean };

export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button(
  { variant = "primary", size = "md", className, icon, iconNode, children, loading, magnetic = false, type = "button", ...props },
  _ref
) {
  const m = useMagnet(magnetic);
  return (
    <button
      ref={m.ref as React.Ref<HTMLButtonElement>}
      type={type}
      className={cn(base, variants[variant], sizes[size], icon && iconSizes[size], className)}
      onPointerMove={m.onMove}
      onPointerLeave={m.onLeave}
      aria-busy={loading || undefined}
      {...props}
    >
      <Inner variant={variant} size={size} icon={icon} iconNode={iconNode} loading={loading}>
        {children}
      </Inner>
    </button>
  );
});
