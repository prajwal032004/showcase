import { site } from "@/lib/site";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { founders } from "@/lib/founders";
import { SectionLabel, Marquee } from "@/components/ui/Section";
import { Reveal, SplitReveal } from "@/components/motion/Reveal";
import { FinalCTA } from "@/components/home/FinalCTA";
import { ButtonLink } from "@/components/ui/Button";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutStory } from "@/components/about/AboutStory";
import { WhatWeDo } from "@/components/about/WhatWeDo";
import { FounderCard } from "@/components/about/FounderCard";


export const metadata: Metadata = pageMetadata({
  title: "About — Meet the Founders",
  description:
    "Meet the two founders of Tevanza, a digital studio in Bengaluru. A structured process, transparent communication and clear accountability, from first discussion to handover.",
  path: "/about",
});

const principles = [
  ["Design should solve problems", "Beautiful is the baseline. Every decision should make something clearer, easier or more persuasive."],
  ["Useful and beautiful", "A website earns attention with craft and keeps it with clarity. We refuse to trade one for the other."],
  ["Performance is design", "Speed is part of the experience. Lean static pages respect your visitors' time, data and patience."],
  ["Every business deserves it", "Great websites shouldn't be reserved for big companies. We build thoughtfully at every scale."],
  ["Plain, honest talk", "Clear scope, honest timelines and plain language — no jargon, no surprises."],
  ["Built for real goals", "Enquiries, bookings, trust. We design around the outcome you actually need."],
];

const different = [
  ["Clear timelines", "Defined milestones and delivery schedules, agreed before work begins."],
  ["Consistent communication", "Regular updates and scheduled discussions, so you never have to chase us."],
  ["Visible progress", "Phase-wise execution with clear tracking of what is done and what comes next."],
  ["Clear responsibilities", "Scope, deliverables and expectations defined in writing."],
  ["No last-minute surprises", "We tell you early about changes, dependencies and possible delays."],
  ["Founders on your project", "The two people you talk to are the two people doing the work."],
];

export default function AboutPage() {
  return (
    <>
      <AboutHero />

      {/* Who are we? */}
      <section id="founders" data-tone="dark" aria-labelledby="founders-title" className="panel relative bg-night py-24 text-lav sm:py-32 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pb-12 lg:pt-[calc(var(--header-h)+3rem)]">
        <div className="container-x">
          <SectionLabel light>The founders</SectionLabel>
          <div className="mt-6 grid items-end gap-x-10 gap-y-6 lg:grid-cols-12">
            <SplitReveal id="founders-title" as="h2" text="Who are we?" className="display-lg lg:col-span-7" />
            <div className="lg:col-span-5">
              <p className="max-w-lg leading-relaxed text-lav/75">
                We&apos;re Prajwal and Pratik, the two founders of Tevanza. You work directly with the people who build your project, from the first discussion to the handover.
              </p>
              <ButtonLink href={site.contactUrl} variant="light" icon className="mt-6">
                Work with us
              </ButtonLink>
            </div>
          </div>
          <Reveal className="mt-16 grid gap-10 sm:mt-24 sm:gap-6" stagger={0.15}>
            {founders.map((f, i) => (
              <FounderCard key={f.name} founder={f} flip={i % 2 === 1} />
            ))}
          </Reveal>
        </div>
      </section>

      <WhatWeDo />

      {/* Why did we start? */}
      <AboutStory />

      {/* Principles */}
      <section id="principles" aria-labelledby="principles-title" className="panel relative isolate overflow-hidden bg-paper py-24 sm:py-32 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pb-12 lg:pt-[calc(var(--header-h)+3rem)]">
        <div className="container-x">
          <SectionLabel>What we believe</SectionLabel>
          <SplitReveal id="principles-title" as="h2" text="Six principles we build by." className="display-lg mt-6 max-w-4xl" />
          <Reveal as="ol" className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.07}>
            {principles.map(([t, d], i) => (
              <li
                key={t}
                className="group relative overflow-hidden bg-lav p-7 ring-1 ring-ink/12 transition-[transform,box-shadow] duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:shadow-[0_30px_60px_-34px_rgb(var(--rgb-ink)/.4)] sm:p-8"
              >
                <span className="poster text-6xl text-ink">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-8 font-display text-2xl font-medium tracking-[-0.03em]">{t}</h3>
                <p className="mt-3 leading-relaxed text-ink/60">{d}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>


      <Marquee
        className="panel poster bg-fog py-7 text-[clamp(1.8rem,3.6vw,3.6rem)] text-graphite"
        items={["Structured execution", "Transparent communication", "Phase-wise development", "Agreed timelines", "Clear handover"]}
        duration={45}
      />

      {/* Why choose us? */}
      <section data-tone="dark" id="different" aria-labelledby="different-title" className="panel relative isolate overflow-hidden bg-night py-24 text-lav sm:py-32 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pb-12 lg:pt-[calc(var(--header-h)+3rem)]">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionLabel light>
              What makes us different
            </SectionLabel>
            <SplitReveal id="different-title" as="h2" text="Why choose us?" className="display-lg mt-6" />
            <p className="mt-6 max-w-sm text-base leading-relaxed text-lav/70">You need more than someone who can complete a task. You need a reliable team, a clear process and confidence that your project is handled responsibly.</p>
          </div>
          <Reveal as="ul" className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-7" stagger={0.07}>
            {different.map(([t, d], i) => (
              <li key={t} className="border-t border-lav/15 pt-6">
                <span className="poster text-4xl text-lav">0{i + 1}</span>
                <h3 className="mt-5 font-display text-xl font-normal tracking-[-0.02em]">{t}</h3>
                <p className="mt-2 leading-relaxed text-lav/60">{d}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <FinalCTA title="Have an idea? Let's craft it together." cta="Start the conversation" />
    </>
  );
}
