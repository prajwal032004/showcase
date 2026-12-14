"use client";

import { Fragment, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/hooks";
import { projects } from "@/lib/projects";
import { ButtonLink } from "@/components/ui/Button";
import { DesktopMockup, MobileMockup } from "@/components/showcase/SiteMockup";
import { cn } from "@/lib/utils";

/**
 * Our live client sites as large panels. On desktop each one pins under the navbar (plain CSS
 * sticky) and holds for a full extra screen of scrolling, switching from the home page to a second
 * screen halfway, before the next one slides over it.
 */
export function WorkPanels({ className, projectHref }: { className?: string; /** one page for every "See the project" link, instead of the case studies */ projectHref?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    // Only where the panels actually pin (see the sticky classes below)
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (min-height: 640px)", () => {
      const triggers = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-hold]") ?? []).map((hold) => {
        const panel = hold.previousElementSibling as HTMLElement;
        return ScrollTrigger.create({
          trigger: hold,
          start: "top bottom",
          end: "bottom bottom",
          onUpdate: ({ progress }) => {
            const view = progress > 0.4 ? "2" : "1";
            if (panel.dataset.view !== view) panel.dataset.view = view;
          },
        });
      });
      return () => triggers.forEach((t) => t.kill());
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className={cn("grid gap-5 lg:gap-8", className)}>
      {projects.map((p, i) => {
        const dark = i % 2 === 1;
        return (
          <Fragment key={p.slug}>
            <article
            data-view="1"
            data-project-slug={p.slug}
            aria-labelledby={`work-${p.slug}`}
            className={cn(
              "group/work relative isolate grid overflow-hidden ring-1 ring-inset lg:min-h-[33rem] lg:grid-cols-12",
              "lg:h-[calc(100svh-var(--nav-safe)-1.5rem)] lg:max-h-[58rem] lg:[@media(min-height:640px)]:sticky lg:top-[var(--nav-safe)]",
              dark
                ? "bg-graphite text-lav ring-graphite"
                : "bg-fog text-ink ring-fog"
            )}
          >
            <div className="order-2 flex flex-col p-6 pt-8 sm:p-10 lg:order-1 lg:col-span-4 lg:justify-between lg:py-12 lg:pl-12 lg:pr-0">
              <p className={cn("flex items-center gap-2.5 text-sm", dark ? "text-lav/70" : "text-ink/65")}>
                <span className="size-2 rounded-full bg-ember" aria-hidden />
                Live site, {p.client.location.split(",")[0]}
              </p>
              <div className="mt-5 lg:mt-0">
                <h3 id={`work-${p.slug}`} className="font-display text-[clamp(2.1rem,3.6vw,4.4rem)] font-medium leading-[1] tracking-[-0.045em]">
                  {p.short}
                </h3>
                <p className={cn("mt-4 max-w-md text-base leading-relaxed lg:mt-6 lg:text-lg", dark ? "text-lav/75" : "text-ink/70")}>{p.summary}</p>
              </div>
              <div className="mt-7 flex flex-wrap gap-3 lg:mt-0">
                <ButtonLink href={projectHref ?? `/showcase/${p.slug}`} variant={dark ? "light" : "primary"} icon>
                  See the project
                </ButtonLink>
                <ButtonLink href={p.liveUrl} external variant={dark ? "outline-light" : "secondary"}>
                  Visit site
                </ButtonLink>
              </div>
            </div>
            <div className="relative order-1 pl-5 pt-5 sm:pl-10 sm:pt-10 lg:order-2 lg:col-span-8 lg:flex lg:items-center lg:pl-10 lg:pt-0">
              <DesktopMockup project={p} second={p.media.gallery?.[0]} className="w-[112%] shrink-0 lg:w-[108%]" />
              <MobileMockup project={p} className="absolute -bottom-3 left-8 w-[21%] sm:left-14 lg:bottom-[6%] lg:left-2 lg:w-[17%]" />
              {/* Which screen of the site is showing (desktop, while the panel is pinned) */}
              {p.media.gallery?.[0] && (
                <ol className={cn("eyebrow absolute bottom-6 right-6 hidden items-center gap-5 px-4 py-2.5 lg:[@media(min-height:640px)]:flex", dark ? "bg-night/85 text-lav" : "bg-paper/90 text-ink")} aria-hidden>
                  {["Home page", p.media.galleryNames?.[0] ?? "Inside"].map((name, n) => (
                    <li
                      key={name}
                      className={cn(
                        "flex items-center gap-2 opacity-40 transition-opacity duration-500",
                        n === 0 ? "group-data-[view=1]/work:opacity-100" : "group-data-[view=2]/work:opacity-100"
                      )}
                    >
                      <span className={cn("size-1.5 rounded-full bg-current transition-colors duration-500", n === 0 ? "group-data-[view=1]/work:bg-ember" : "group-data-[view=2]/work:bg-ember")} />
                      0{n + 1} {name}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </article>
          {/* the scrolling distance this panel stays pinned for */}
          <div data-hold className="hidden h-[100svh] lg:[@media(min-height:640px)]:block" aria-hidden />
          </Fragment>
        );
      })}
    </div>
  );
}
