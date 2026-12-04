import { Check } from "lucide-react";
import { pricing } from "@/lib/site";
import { SectionLabel } from "@/components/ui/Section";
import { CountUp, Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { EstimateButton } from "@/components/ai/EstimateButton";

/** Gold-to-navy tones for the itemised bar (one per breakdown line). */
const TONES = ["#F1D58E", "#E2C276", "#C9A24E", "#9A7628", "var(--color-deep)", "var(--color-ink)", "var(--color-night)"];

export function PricingPreview() {
  const total = pricing.breakdown.reduce((s, b) => s + b.amount, 0);
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="panel relative isolate my-3 overflow-hidden bg-paper py-20 ring-1 ring-inset ring-gold/15 sm:py-24">
      <div className="pointer-events-none absolute -right-32 -top-32 -z-10 size-[36rem] rounded-full bg-[radial-gradient(circle,rgba(226,194,118,.22),transparent_62%)]" aria-hidden />
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <SectionLabel index="06">Pricing</SectionLabel>
          <h2 id="pricing-title" className="mt-8 font-display text-lg font-normal text-ink/60">
            Static websites starting at
          </h2>
          <p className="mt-2 bg-[linear-gradient(100deg,var(--color-ink)_20%,var(--color-deep)_45%,#9A7628_75%,#C9A24E)] bg-clip-text pb-2 font-display text-[clamp(4.2rem,9vw,12rem)] font-extralight leading-[0.9] tracking-[-0.07em] text-transparent">
            <CountUp to={pricing.startingPrice} prefix={pricing.symbol} />
          </p>
          <p className="font-mono text-xs tracking-[0.2em] text-gold-deep">{pricing.currency} · STARTING PRICE</p>
          <p className="mt-8 max-w-lg text-lg leading-relaxed text-ink/70">{pricing.summary}</p>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink/50">Larger sites, extra pages, integrations and third-party costs are quoted separately.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/contact" size="lg" icon>
              Discuss your project
            </ButtonLink>
            <EstimateButton />
          </div>
        </div>

        <div className="lg:col-span-5">
          {/* Where the money goes */}
          <div className="rounded-[1.5rem] bg-lav p-6 ring-1 ring-gold/25 sm:p-7">
            <p className="eyebrow text-ink/50">Where your {pricing.startingPriceLabel} goes</p>
            <div className="mt-5 flex h-3 overflow-hidden rounded-full" role="img" aria-label="Itemised cost breakdown">
              {pricing.breakdown.map((b, i) => (
                <span key={b.id} style={{ width: `${(b.amount / total) * 100}%`, background: TONES[i % TONES.length] }} title={`${b.label}: ₹${b.amount.toLocaleString("en-IN")}`} />
              ))}
            </div>
            <ul className="mt-5 grid gap-2 text-[0.85rem] text-ink/70">
              {pricing.breakdown.map((b, i) => (
                <li key={b.id} className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2.5">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: TONES[i % TONES.length] }} />
                    {b.label}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-ink/55">₹{b.amount.toLocaleString("en-IN")}</span>
                </li>
              ))}
            </ul>
            <a href="/services#breakdown" className="mt-5 inline-block text-sm font-medium text-gold-deep underline-offset-4 hover:underline">
              See the full breakdown →
            </a>
          </div>

          <p className="eyebrow mt-8 text-ink/45">Every starting package includes</p>
          <Reveal as="ul" className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1" stagger={0.04}>
            {pricing.included.slice(0, 6).map((item) => (
              <li key={item} className="flex gap-3 text-[0.92rem] text-ink/75">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#FFF3CF,#C9A24E_60%,#8A6A22)] text-night">
                  <Check className="size-3" aria-hidden />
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
