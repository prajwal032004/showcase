import Image from "next/image";
import type { LaunchPhoto } from "@/lib/projects";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

/** Launch-day photos: the first one leads, the rest sit beside and below it. Renders nothing without photos. */
export function LaunchGallery({ photos, tone = "light", className }: { photos?: LaunchPhoto[]; tone?: "light" | "dark"; className?: string }) {
  if (!photos?.length) return null;
  const dark = tone === "dark";
  const only = photos.length === 1;
  return (
    <div className={className}>
      <h3 className={cn("font-display text-3xl font-light tracking-[-0.03em] sm:text-4xl", dark ? "text-lav" : "text-ink")}>
        From <span className={cn("font-extralight italic", dark ? "text-gold-soft" : "text-gold-deep")}>launch day.</span>
      </h3>
      <Reveal className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" stagger={0.07}>
        {photos.map((p, i) => (
          <figure key={p.src} className={cn(i === 0 && "col-span-2 lg:row-span-2", only && "lg:col-span-4")}>
            <div
              className={cn(
                "group relative overflow-hidden rounded-[1.5rem] ring-1",
                dark ? "ring-gold-soft/20" : "ring-gold/25",
                only ? "aspect-[4/3] lg:aspect-[21/9]" : "aspect-[4/3]"
              )}
              data-ctx-image
            >
              <Image
                src={p.src}
                alt={p.alt}
                fill
                sizes={only ? "100vw" : i === 0 ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
              />
            </div>
            {p.caption && <figcaption className={cn("mt-2.5 text-sm", dark ? "text-lav/65" : "text-ink/65")}>{p.caption}</figcaption>}
          </figure>
        ))}
      </Reveal>
    </div>
  );
}
