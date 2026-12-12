import { Check } from "lucide-react";
import { offer } from "@/lib/site";
import { SectionLabel } from "@/components/ui/Section";
import { Reveal, SplitReveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { EstimateButton } from "@/components/ai/EstimateButton";

/** Home: what every website includes, and how a quote happens. */
export function Included() {
  return (
    <section id="included" aria-labelledby="included-title" className="panel relative isolate my-3 bg-paper py-20 ring-1 ring-inset ring-gold/15 sm:py-28">
      <div className="pointer-events-none absolute -right-32 -top-32 -z-10 size-[40rem] rounded-full bg-[radial-gradient(circle,rgba(226,194,118,.22),transparent_62%)]" aria-hidden />
      <div className="container-x">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <SectionLabel index="06">What you get</SectionLabel>
            <SplitReveal id="included-title" as="h2" text="Everything a good website needs." className="display-lg mt-6" />
            <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/70">{offer.summary}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/contact" size="lg" icon>
                Get a quote
              </ButtonLink>
              <EstimateButton />
            </div>
          </div>
          <Reveal as="ul" className="border-t border-gold/30 lg:col-span-6 lg:col-start-7" stagger={0.04}>
            {offer.included.slice(0, 8).map((item) => (
              <li key={item} className="flex items-center gap-4 border-b border-gold/30 py-4 font-display text-lg font-light tracking-[-0.02em] text-ink sm:text-xl">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#FFF3CF,#C9A24E_60%,#8A6A22)] text-night">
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
