import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/projects";
import { DesktopMockup, MobileMockup } from "@/components/showcase/SiteMockup";

/** Phones and tablets: our live client sites, side by side in a swipeable row. */
export function HeroWork() {
  return (
    <ul className="no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] pb-6 sm:grid sm:grid-cols-2" aria-label="Live client websites">
      {projects.map((p) => (
        <li key={p.slug} className="w-[86%] shrink-0 snap-start sm:w-auto">
          <Link href={`/showcase/${p.slug}`} className="block">
            <div className="relative pb-[7%] pr-[6%]">
              <DesktopMockup project={p} sizes="(min-width: 640px) 45vw, 80vw" />
              <MobileMockup project={p} className="absolute bottom-0 right-0 w-[22%]" />
            </div>
            <span className="mt-4 flex items-center justify-between gap-3">
              <span>
                <span className="block font-display text-xl font-normal tracking-[-0.03em] text-ink">{p.short}</span>
                <span className="text-sm text-ink/65">{p.industry}</span>
              </span>
              <span className="grid size-10 shrink-0 place-items-center rounded-full text-ink ring-1 ring-ink/15">
                <ArrowUpRight className="size-4" aria-hidden />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
