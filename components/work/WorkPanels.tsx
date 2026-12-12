import { projects } from "@/lib/projects";
import { ButtonLink } from "@/components/ui/Button";
import { DesktopMockup, MobileMockup } from "@/components/showcase/SiteMockup";
import { cn } from "@/lib/utils";

/**
 * Our live client sites as large panels. On desktop each one pins under the navbar and the
 * next slides over it (plain CSS sticky, nothing to compute while scrolling).
 */
export function WorkPanels({ className }: { className?: string }) {
  return (
    <div className={cn("grid gap-5 lg:gap-8", className)}>
      {projects.map((p, i) => {
        const dark = i % 2 === 1;
        return (
          <article
            key={p.slug}
            data-project-slug={p.slug}
            aria-labelledby={`work-${p.slug}`}
            className={cn(
              "relative isolate grid overflow-hidden rounded-[1.75rem] ring-1 ring-inset lg:min-h-[33rem] lg:grid-cols-12 lg:rounded-[2.25rem]",
              "lg:h-[calc(100svh-var(--nav-safe)-1.5rem)] lg:max-h-[58rem] lg:[@media(min-height:640px)]:sticky lg:top-[var(--nav-safe)]",
              dark
                ? "bg-[linear-gradient(140deg,var(--color-deep),var(--color-ink)_75%)] text-lav ring-gold-soft/25"
                : "bg-[linear-gradient(140deg,var(--color-paper),#F1E1B6_120%)] text-ink ring-gold/30 max-md:bg-[linear-gradient(140deg,var(--color-paper),#DCE8D2_120%)]"
            )}
          >
            <div className="order-2 flex flex-col p-6 pt-8 sm:p-10 lg:order-1 lg:col-span-4 lg:justify-between lg:py-12 lg:pl-12 lg:pr-0">
              <p className={cn("flex items-center gap-2.5 text-sm", dark ? "text-lav/70" : "text-ink/65")}>
                <span className="size-2 rounded-full bg-[#2bb57e]" aria-hidden />
                Live site, {p.client.location.split(",")[0]}
              </p>
              <div className="mt-5 lg:mt-0">
                <h3 id={`work-${p.slug}`} className="font-display text-[clamp(2.1rem,3.6vw,4.4rem)] font-light leading-[1] tracking-[-0.045em]">
                  {p.short}
                </h3>
                <p className={cn("mt-4 max-w-md text-base leading-relaxed lg:mt-6 lg:text-lg", dark ? "text-lav/75" : "text-ink/70")}>{p.summary}</p>
              </div>
              <div className="mt-7 flex flex-wrap gap-3 lg:mt-0">
                <ButtonLink href={`/showcase/${p.slug}`} variant={dark ? "light" : "primary"} icon>
                  See the project
                </ButtonLink>
                <ButtonLink href={p.liveUrl} external variant={dark ? "outline-light" : "secondary"}>
                  Visit site
                </ButtonLink>
              </div>
            </div>
            <div className="relative order-1 pl-5 pt-5 sm:pl-10 sm:pt-10 lg:order-2 lg:col-span-8 lg:flex lg:items-center lg:pl-10 lg:pt-0">
              <DesktopMockup project={p} className="w-[112%] shrink-0 max-lg:rounded-r-none lg:w-[108%]" />
              <MobileMockup project={p} className="absolute -bottom-3 left-8 w-[21%] sm:left-14 lg:bottom-[6%] lg:left-2 lg:w-[17%]" />
            </div>
          </article>
        );
      })}
    </div>
  );
}
