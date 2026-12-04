import { MessagesSquare, PenTool, Sparkles, Smartphone, Gauge, ReceiptText } from "lucide-react";
import { reasons } from "@/lib/services";
import { SectionLabel } from "@/components/ui/Section";
import { SplitReveal, Reveal } from "@/components/motion/Reveal";

const ICONS = [MessagesSquare, PenTool, Sparkles, Smartphone, Gauge, ReceiptText];

/** Why Crafto — six reasons as gold-accented cards on midnight, closed by a slim promise strip. */
export function WhyUs() {
  return (
    <section id="why-us" aria-labelledby="why-title" className="panel relative isolate my-3 overflow-hidden bg-night py-24 text-lav sm:py-28">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -right-40 -top-40 size-[44rem] rounded-full bg-[radial-gradient(circle,rgb(var(--rgb-deep)/.75),transparent_62%)]" />
        <div className="absolute -bottom-40 left-[-10%] size-[36rem] rounded-full bg-[radial-gradient(circle,rgba(226,194,118,.12),transparent_65%)]" />
      </div>
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <SectionLabel index="05" light>
            Why Crafto
          </SectionLabel>
          <SplitReveal id="why-title" as="h2" text="A studio that feels like part of your team." className="display-md mt-6" />
          <p className="mt-6 max-w-md leading-relaxed text-lav/70">
            Small by design. You work directly with the people crafting your website — with honest advice, clear scope and genuine care for the result.
          </p>
        </div>
        <Reveal as="ul" className="grid gap-4 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3" stagger={0.06}>
          {reasons.slice(0, 6).map((r, i) => {
            const Icon = ICONS[i];
            return (
              <li
                key={r.title}
                className="group relative overflow-hidden rounded-[1.5rem] bg-lav/[0.04] p-6 ring-1 ring-gold-soft/15 transition-[transform,background-color,box-shadow] duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:bg-lav/[0.07] hover:ring-gold-soft/40"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#FFF3CF,#C9A24E_60%,#8A6A22)] text-night shadow-[0_10px_24px_-12px_rgba(226,194,118,.7)]">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="font-mono text-xs text-gold-soft/80">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="mt-6 font-display text-xl font-light tracking-[-0.02em]">{r.title}</h3>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-lav/60">{r.text}</p>
              </li>
            );
          })}
        </Reveal>
      </div>
      <div className="container-x mt-16">
        <p className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-full border border-gold-soft/20 px-6 py-4 text-center font-display text-lg font-light text-lav/80 sm:text-xl">
          Clear scope <span className="size-1.5 rounded-full bg-gold-soft" aria-hidden /> Honest timelines <span className="size-1.5 rounded-full bg-gold-soft" aria-hidden />
          <span>
            Delivered <span className="font-extralight italic text-gold-soft">as agreed.</span>
          </span>
        </p>
      </div>
    </section>
  );
}
