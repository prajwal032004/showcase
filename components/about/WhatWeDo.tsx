import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/lib/services";
import { SectionLabel } from "@/components/ui/Section";
import { Reveal, SplitReveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";

/** "What do we do?" — every service as one readable line, each linking to its full description. */
export function WhatWeDo() {
  return (
    <section id="what-we-do" aria-labelledby="what-title" className="panel relative isolate overflow-hidden bg-paper py-24 sm:py-32 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pb-12 lg:pt-[calc(var(--header-h)+3rem)]">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <SectionLabel>Our services</SectionLabel>
          <SplitReveal id="what-title" as="h2" text="What do we do?" className="display-lg mt-6" />
          <p className="mt-6 max-w-sm text-base leading-relaxed text-ink/70">
            We design, build and launch websites for businesses: fast to load, secure and easy to look after.
          </p>
          <ButtonLink href="/services" icon className="mt-8">
            See all services
          </ButtonLink>
        </div>
        <Reveal as="ul" className="border-t border-ink/12 lg:col-span-8" stagger={0.05} y={24}>
          {services.map((s) => (
            <li key={s.slug} className="border-b border-ink/12">
              <Link href={`/services#${s.slug}`} className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1.5 py-6 sm:py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_auto]">
                <h3 className="font-display text-2xl font-medium tracking-[-0.03em] text-ink transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2 sm:text-3xl">{s.title}</h3>
                <p className="col-start-1 text-[0.95rem] leading-relaxed text-ink/65 md:col-start-2">{s.short}</p>
                <span className="col-start-2 row-span-2 row-start-1 grid size-10 place-items-center rounded-full text-ink ring-1 ring-ink/15 transition-colors duration-300 group-hover:bg-deep group-hover:text-lav md:col-start-3 md:row-span-1">
                  <ArrowUpRight className="size-4" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
