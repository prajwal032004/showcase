import type { Metadata } from "next";
import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { services, faqs } from "@/lib/services";
import { offer, site, absoluteUrl } from "@/lib/site";
import { PageHero } from "@/components/ui/PageHero";
import { SectionLabel } from "@/components/ui/Section";
import { Reveal, SplitReveal } from "@/components/motion/Reveal";
import { ServiceVisual } from "@/components/ui/ServiceVisual";
import { ButtonLink } from "@/components/ui/Button";
import { Collaboration } from "@/components/services/Collaboration";
import { ProjectStages } from "@/components/services/ProjectStages";
import { ProjectPlanner } from "@/components/ai/ProjectPlanner";
import { FAQ } from "@/components/services/FAQ";
import { FinalCTA } from "@/components/home/FinalCTA";
import { JsonLd } from "@/components/ui/JsonLd";

export const metadata: Metadata = pageMetadata({
  title: "Web Design Services",
  description:
    "Fast, secure static websites: design, development, landing pages, business sites and revamps. See what is included, how a project runs and answers to common questions.",
  path: "/services",
});

export default function ServicesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      ...services.map((s) => ({
        "@type": "Service",
        name: s.title,
        description: s.intro,
        serviceType: s.title,
        provider: { "@id": `${site.url}/#organization` },
        url: absoluteUrl(`/services#${s.slug}`),
      })),
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHero
        label="Services"
        title={["Everything you need", "to launch a website", "worth remembering."]}
        intro="From the first wireframe to launch day — here's exactly what we do, what you get and how we'll work together."
      >
        <nav aria-label="Service sections" className="mt-10 flex flex-wrap gap-2">
          {services.map((s) => (
            <Link
              key={s.slug}
              href={`#${s.slug}`}
              className="eyebrow rounded-full border border-white/30 px-3.5 py-2 text-white transition-colors hover:border-white hover:bg-white hover:text-ink"
            >
              {s.title}
            </Link>
          ))}
          <Link href="#included" className="eyebrow rounded-full bg-white px-3.5 py-2 text-ink transition-colors hover:bg-mist">
            What's included
          </Link>
        </nav>
      </PageHero>

      {/* Service details */}
      <section aria-labelledby="svc-list-title" className="panel relative bg-paper py-24 sm:py-32 lg:pb-0 lg:pt-[calc(var(--header-h)+3rem)]">
        <div className="container-x">
          <SectionLabel>What we do</SectionLabel>
          <SplitReveal id="svc-list-title" as="h2" text="Six ways we help businesses grow online." className="display-lg mt-6 max-w-4xl" />

          <div className="mt-20 space-y-24 sm:space-y-32 lg:mt-10 lg:space-y-0">
            {services.map((s, i) => (
              <article key={s.slug} id={s.slug} className="group grid scroll-mt-28 gap-10 border-t hairline pt-10 lg:min-h-[calc(100svh-var(--header-h))] lg:scroll-mt-[var(--header-h)] lg:grid-cols-12 lg:content-center lg:items-center lg:gap-16 lg:py-10" aria-labelledby={`${s.slug}-t`}>
                <div className="lg:col-span-5">
                  <div>
                    <span className="poster text-7xl text-ink sm:text-8xl lg:text-[clamp(4rem,min(6vw,11svh),8rem)]">{s.index}</span>
                    <h3 id={`${s.slug}-t`} className="mt-4 font-display text-4xl font-medium tracking-[-0.04em] sm:text-5xl">
                      {s.title}
                    </h3>
                    <p className="mt-5 max-w-md text-lg leading-relaxed text-ink/65">{s.intro}</p>
                    <div className={`mt-8 max-w-md overflow-hidden rounded-3xl ${i % 2 ? "bg-deep" : "bg-lav"} ring-1 ring-ink/[0.06]`}>
                      <ServiceVisual kind={s.visual} dark={i % 2 === 1} />
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-7">
                  <Reveal as="ul" className="grid gap-px overflow-hidden rounded-3xl bg-ink/[0.08] sm:grid-cols-2" stagger={0.05}>
                    {s.points.map((p) => (
                      <li key={p.title} className="bg-paper p-6 transition-colors duration-500 hover:bg-lav sm:p-7 sm:[&:last-child:nth-child(odd)]:col-span-2">
                        <span className="grid size-8 place-items-center rounded-full bg-deep/10 text-deep">
                          <Check className="size-4" aria-hidden />
                        </span>
                        <h4 className="mt-5 text-lg font-medium tracking-[-0.01em]">{p.title}</h4>
                        <p className="mt-2 text-[0.95rem] leading-relaxed text-ink/60">{p.text}</p>
                      </li>
                    ))}
                  </Reveal>
                  {s.note && (
                    <p className="mt-6 rounded-3xl border border-deep/20 bg-deep/[0.05] p-5 text-sm leading-relaxed text-ink/75">
                      <strong className="font-semibold text-deep">Good to know: </strong>
                      {s.note}
                    </p>
                  )}
                  <div className="mt-8">
                    <ButtonLink href={site.contactUrl} variant="secondary" icon>
                      Discuss {s.title.toLowerCase()}
                    </ButtonLink>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* What's included */}
      <section data-tone="dark" id="included" aria-labelledby="included-title" className="panel relative isolate scroll-mt-20 bg-night py-24 text-lav sm:py-32 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pb-12 lg:pt-[calc(var(--header-h)+3rem)]">
        <div className="container-x relative">
          <SectionLabel light>
            What you get
          </SectionLabel>
          <SplitReveal id="included-title" as="h2" text="Included with every website." className="display-lg mt-6 max-w-4xl" />

          <div className="mt-14 grid gap-5 lg:grid-cols-12">
            <div className="bg-lav p-7 text-ink sm:p-12 lg:col-span-8">
              <ul className="grid gap-x-10 sm:grid-cols-2">
                {offer.included.map((it) => (
                  <li key={it} className="flex gap-3.5 border-b border-ink/10 py-4 text-base text-ink/85">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-deep text-lav">
                      <Check className="size-3" aria-hidden />
                    </span>
                    {it}
                  </li>
                ))}
              </ul>
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
                <ButtonLink href={site.contactUrl} size="lg" icon>
                  Get a quote
                </ButtonLink>
                <p className="max-w-xs text-sm leading-relaxed text-ink/65">Scope, timeline and cost in one written document, after a short conversation.</p>
              </div>
            </div>
            <div className="p-7 ring-1 ring-inset ring-lav/15 sm:p-10 lg:col-span-4">
              <h3 className="font-display text-2xl font-normal tracking-[-0.02em]">Arranged separately</h3>
              <ul className="mt-5 space-y-3.5">
                {offer.notIncluded.map((it) => (
                  <li key={it} className="flex gap-3 text-[0.95rem] leading-relaxed text-lav/80">
                    <Minus className="mt-1 size-4 shrink-0 text-ember" aria-hidden />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <h3 className="mt-20 font-display text-2xl font-medium tracking-[-0.03em] sm:text-3xl">How you get a quote</h3>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {offer.quote.map((q, i) => (
              <li key={q.title} className="border-t border-lav/30 pt-5">
                <p className="font-display text-xl font-normal tracking-[-0.02em]">
                  <span className="mr-3 text-ember">{i + 1}</span>
                  {q.title}
                </p>
                <p className="mt-2 max-w-sm leading-relaxed text-lav/70">{q.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* AI planner */}
      <section id="planner" aria-label="AI project planner" className="panel relative scroll-mt-20 bg-paper py-12 sm:py-16 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pb-12 lg:pt-[calc(var(--header-h)+3rem)]">
        <div className="container-x">
          <ProjectPlanner />
        </div>
      </section>

      <ProjectStages />

      <Collaboration />

      {/* FAQ */}
      <section id="faq" aria-labelledby="faq-title" className="panel relative bg-paper py-24 sm:py-32 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pb-12 lg:pt-[calc(var(--header-h)+3rem)]">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionLabel>FAQ</SectionLabel>
            <SplitReveal id="faq-title" as="h2" text="Questions, answered." className="display-md mt-6" />
            <p className="mt-6 max-w-sm leading-relaxed text-ink/65">
              Can&apos;t find what you&apos;re looking for?{" "}
              <Link href={site.contactUrl} className="text-deep underline underline-offset-4">
                Ask us directly
              </Link>
              .
            </p>
          </div>
          <div className="lg:col-span-8">
            <FAQ items={faqs} />
          </div>
        </div>
      </section>

      <FinalCTA />
    </>
  );
}
