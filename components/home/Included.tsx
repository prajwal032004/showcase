import { Check } from "lucide-react";
import { offer, site } from "@/lib/site";
import { SectionLabel } from "@/components/ui/Section";
import { Reveal, SplitReveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { EstimateButton } from "@/components/ai/EstimateButton";

/** Home: what every website includes, and how a quote happens. */
export function Included() {
  return (
    <section id="included" aria-labelledby="included-title" className="panel relative isolate bg-paper py-20 sm:py-28 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pb-12 lg:pt-[calc(var(--header-h)+3rem)]">
      <div className="container-x">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <SectionLabel>What you get</SectionLabel>
            <SplitReveal id="included-title" as="h2" text="Everything a good website needs." className="display-lg mt-6" />
            <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/70">{offer.summary}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href={site.contactUrl} size="lg" icon>
                Get a quote
              </ButtonLink>
              <EstimateButton />
            </div>
          </div>
          <Reveal as="ul" className="border-t border-ink/12 lg:col-span-6 lg:col-start-7" stagger={0.04}>
            {offer.included.slice(0, 8).map((item) => (
              <li key={item} className="flex items-center gap-4 border-b border-ink/12 py-4 font-display text-lg lg:py-[min(1.6rem,2.4svh)] lg:text-[clamp(1.25rem,1.5vw,2rem)] font-medium tracking-[-0.02em] text-ink sm:text-xl">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ember text-night">
                  <Check className="size-3.5" aria-hidden />
                </span>
                {item}
              </li>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
