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
import { ClientWork } from "@/components/work/ClientWork";
import { FounderCard } from "@/components/about/FounderCard";
import { MessagesSquare, PenTool, ReceiptText, Zap, ScanSearch, Handshake } from "lucide-react";

const DIFF_ICONS = [MessagesSquare, PenTool, ReceiptText, Zap, ScanSearch, Handshake];

export const metadata: Metadata = pageMetadata({
  title: "About — Meet the Founders",
  description:
    "Meet the founders of Crafto, an independent web design studio in India building fast, secure static websites. Work directly with the people who design and build your site.",
  path: "/about",
});

const principles = [
  ["Design should solve problems", "Beautiful is the baseline. Every decision should make something clearer, easier or more persuasive."],
  ["Useful and beautiful", "A website earns attention with craft and keeps it with clarity. We refuse to trade one for the other."],
  ["Performance is design", "Speed is part of the experience. Lean static pages respect your visitors' time, data and patience."],
  ["Every business deserves it", "Great websites shouldn't be reserved for big budgets. We build thoughtfully at every scale."],
  ["Plain, honest talk", "Clear scope, honest timelines and plain language — no jargon, no surprises."],
  ["Built for real goals", "Enquiries, bookings, trust. We design around the outcome you actually need."],
];

const different = [
  ["Direct collaboration", "You speak with the founders who design and build your site."],
  ["Personalised design", "No recycled templates — a visual identity made for your brand."],
  ["Transparent pricing", "A clear starting price and a written scope before work begins."],
  ["Static, fast & secure", "Modern static websites: quick to load, cheap to host, nothing to hack."],
  ["Attention to detail", "Spacing, motion, states, accessibility — the small things done properly."],
  ["Offline consultation", "Meet us in person or online — whichever suits you."],
];

export default function AboutPage() {
  return (
    <>
      <AboutHero />

      {/* Who are we? */}
      <section id="founders" aria-labelledby="founders-title" className="panel relative isolate my-3 overflow-hidden bg-paper py-24 ring-1 ring-inset ring-gold/15 sm:py-32">
        <div className="pointer-events-none absolute -left-40 top-1/3 -z-10 size-[44rem] rounded-full bg-[radial-gradient(circle,rgba(226,194,118,.2),transparent_62%)]" aria-hidden />
        <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4 lg:pt-10">
            <SectionLabel index="01">The founders</SectionLabel>
            <SplitReveal id="founders-title" as="h2" text="Who are we?" className="display-lg mt-6" />
            <p className="mt-6 max-w-sm leading-relaxed text-ink/65">
              We&apos;re Prajwal and Pratik, the two founders of Crafto. You work directly with the people who design and build your website — from the first conversation to launch day.
            </p>
            <ButtonLink href="/contact" icon className="mt-8">
              Work with us
            </ButtonLink>
          </div>
          <Reveal className="grid gap-10 sm:grid-cols-2 lg:col-span-8 lg:gap-8" stagger={0.15}>
            {founders.map((f, i) => (
              <div key={f.name} className={i === 1 ? "lg:mt-16" : undefined}>
                <FounderCard founder={f} index={i} />
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <WhatWeDo index="02" />

      {/* Why did we start? */}
      <AboutStory index="03" />

      {/* Principles */}
      <section id="principles" aria-labelledby="principles-title" className="panel relative isolate my-3 overflow-hidden bg-paper py-24 ring-1 ring-inset ring-gold/15 sm:py-32">
        <div className="container-x">
          <SectionLabel>What we believe</SectionLabel>
          <SplitReveal id="principles-title" as="h2" text="Six principles we build by." className="display-lg mt-6 max-w-4xl" />
          <Reveal as="ol" className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.07}>
            {principles.map(([t, d], i) => (
              <li
                key={t}
                className="group relative overflow-hidden rounded-[1.75rem] bg-lav p-7 ring-1 ring-gold/20 transition-[transform,box-shadow] duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:shadow-[0_30px_60px_-34px_rgb(var(--rgb-ink)/.4)] sm:p-8"
              >
                <span className="font-display text-6xl font-extralight tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(154,118,40,.6)] transition-colors duration-500 group-hover:text-gold-soft/30">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-8 font-display text-2xl font-light tracking-[-0.03em]">{t}</h3>
                <p className="mt-3 leading-relaxed text-ink/60">{d}</p>
                <span className="mt-6 block h-px origin-left scale-x-[0.2] bg-[linear-gradient(90deg,#C9A24E,rgba(201,162,78,.1))] transition-transform duration-700 group-hover:scale-x-100" />
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <ClientWork index="04" />

      <Marquee
        className="panel bg-deep py-7 font-display text-[clamp(1.6rem,3.4vw,3rem)] font-light tracking-[-0.03em] text-lav"
        items={["Direct collaboration", "Hand-crafted design", "Static & secure", "Transparent pricing", "Attention to detail"]}
        duration={45}
      />

      {/* Why choose us? */}
      <section id="different" aria-labelledby="different-title" className="panel relative isolate my-3 overflow-hidden bg-night py-24 text-lav sm:py-32">
        <div className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[44rem] rounded-full bg-[radial-gradient(circle,rgb(var(--rgb-deep)/.7),transparent_62%)]" aria-hidden />
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionLabel index="05" light>
              What makes us different
            </SectionLabel>
            <SplitReveal id="different-title" as="h2" text="Why choose us?" className="display-lg mt-6" />
            <p className="mt-6 max-w-sm text-base leading-relaxed text-lav/70">Studio quality, without the agency layers. You deal with two people who are accountable for every part of your website.</p>
          </div>
          <Reveal as="ul" className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-7" stagger={0.07}>
            {different.map(([t, d], i) => (
              <li key={t} className="border-t border-gold-soft/20 pt-6">
                <div className="flex items-center justify-between">
                  {(() => {
                    const Icon = DIFF_ICONS[i];
                    return (
                      <span className="grid size-10 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#FFF3CF,#C9A24E_60%,#8A6A22)] text-night shadow-[0_10px_24px_-12px_rgba(226,194,118,.7)]">
                        <Icon className="size-[1.1rem]" aria-hidden />
                      </span>
                    );
                  })()}
                  <span className="font-mono text-xs text-gold-soft">0{i + 1}</span>
                </div>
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
