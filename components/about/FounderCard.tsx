import Image from "next/image";
import type { Founder } from "@/lib/founders";
import { cn } from "@/lib/utils";

/**
 * A founder as one big line: round portrait beside the name in poster type. `flip` mirrors it to
 * the right edge. Put the photo in /public/team/ and set `photo` in lib/founders.ts; without one,
 * the initials stand in.
 */
export function FounderCard({ founder: f, flip = false }: { founder: Founder; flip?: boolean }) {
  return (
    <article className={cn("group flex items-center gap-5 sm:gap-8", flip && "flex-row-reverse text-right")}>
      <div className="relative size-[24vw] max-h-64 max-w-64 shrink-0 overflow-hidden rounded-full bg-mist" data-ctx-image>
        {f.photo ? (
          <Image
            src={f.photo}
            alt={`Portrait of ${f.name}`}
            fill
            sizes="(min-width: 1024px) 18rem, 24vw"
            className="object-cover object-top transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]"
          />
        ) : (
          <span className="poster grid size-full place-items-center text-5xl text-ink" aria-hidden>
            {f.initials}
          </span>
        )}
      </div>
      <div className="min-w-0">
        <p className={cn("eyebrow flex items-center gap-2 text-lav/75", flip && "justify-end")}>
          <span className="size-1.5 rounded-full bg-ember" aria-hidden />
          {f.role}
        </p>
        <h3 className="poster fade-light mt-2 text-[clamp(2.6rem,11vw,15rem)]">{f.name}</h3>
      </div>
    </article>
  );
}
