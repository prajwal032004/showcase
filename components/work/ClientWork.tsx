import { clientProjects } from "@/lib/projects";
import { SectionLabel } from "@/components/ui/Section";
import { Reveal, SplitReveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { DesktopMockup, MobileMockup } from "@/components/showcase/SiteMockup";
import { LaunchGallery } from "@/components/work/LaunchGallery";
import { cn } from "@/lib/utils";

/** "Who have we worked for?" — real client work only (concept projects live in the showcase). */
export function ClientWork({ index }: { index?: string }) {
  return (
    <section id="clients" aria-labelledby="clients-title" className="panel relative isolate my-3 overflow-hidden bg-night py-24 text-lav sm:py-32">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -right-40 top-[10%] size-[52rem] rounded-full bg-[radial-gradient(circle,rgb(var(--rgb-deep)/.75),transparent_62%)]" />
        <div className="absolute -left-40 bottom-[-10rem] size-[40rem] rounded-full bg-[radial-gradient(circle,rgba(226,194,118,.13),transparent_65%)]" />
      </div>

      <div className="container-x">
        <SectionLabel index={index} light>
          Our clients
        </SectionLabel>
        <SplitReveal id="clients-title" as="h2" text="Who have we worked for?" className="display-lg mt-6 max-w-4xl" />

        {clientProjects.map((p, i) => {
          const flip = i % 2 === 1;
          return (
            <article key={p.slug} aria-labelledby={`client-${p.slug}`} className={i ? "mt-24 sm:mt-32" : "mt-14 sm:mt-16"}>
              <div className="grid items-center gap-x-10 gap-y-12 lg:grid-cols-12">
                <Reveal self className={cn("relative pb-[7%] lg:col-span-8", flip ? "pl-[5%] lg:order-2 lg:pl-[6%]" : "pr-[5%] lg:pr-[6%]")}>
                  <DesktopMockup project={p} />
                  <MobileMockup project={p} className={cn("absolute bottom-0 w-[21%]", flip ? "left-0" : "right-0")} />
                </Reveal>

                <div className="lg:col-span-4">
                  <h3 id={`client-${p.slug}`} className="font-display text-[clamp(1.9rem,2.9vw,3.2rem)] font-light leading-[1.04] tracking-[-0.035em]">
                    {p.title}
                  </h3>
                  <p className="mt-5 max-w-md text-base leading-relaxed text-lav/70">{p.client?.intro ?? p.summary}</p>
                  {p.client && (
                    <dl className="mt-8 max-w-md border-t border-gold-soft/20">
                      {[
                        ["Industry", p.client.industry],
                        ["Based in", p.client.location],
                        ["What we did", p.client.work],
                      ].map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-6 border-b border-gold-soft/20 py-3.5 text-[0.95rem]">
                          <dt className="shrink-0 text-lav/60">{k}</dt>
                          <dd className="text-right text-lav">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <div className="mt-8 flex flex-wrap gap-3">
                    {p.liveUrl && (
                      <ButtonLink href={p.liveUrl} external icon variant="light">
                        Visit live site
                      </ButtonLink>
                    )}
                    <ButtonLink href={`/showcase/${p.slug}`} variant="outline-light">
                      Read the case study
                    </ButtonLink>
                  </div>
                </div>
              </div>
              <LaunchGallery photos={p.launchPhotos} tone="dark" className="mt-20" />
            </article>
          );
        })}
      </div>
    </section>
  );
}
