import { SectionLabel } from "@/components/ui/Section";
import { Reveal, SplitReveal } from "@/components/motion/Reveal";
import { WorkPanels } from "@/components/work/WorkPanels";

/** Home: our live client sites. */
export function SelectedWork() {
  return (
    <section id="work" aria-labelledby="work-title" className="panel relative isolate my-3 bg-night px-3 pb-3 pt-20 text-lav sm:px-5 sm:pb-5 sm:pt-28">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_32rem_at_80%_0%,rgb(var(--rgb-deep)/.7),transparent)]" aria-hidden />
      <div className="grid items-end gap-x-10 gap-y-6 px-3 pb-12 sm:px-6 sm:pb-16 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-8">
          <SectionLabel index="03" light>
            Our work
          </SectionLabel>
          <SplitReveal id="work-title" as="h2" text="Built by us. Live today." className="display-lg mt-6" />
        </div>
        <Reveal self className="max-w-md text-base leading-relaxed text-lav/70 lg:col-span-4 lg:pb-2 lg:text-lg">
          A security company in Goa and a film studio in Bengaluru. Open either one and try it on your phone.
        </Reveal>
      </div>
      <WorkPanels />
    </section>
  );
}
