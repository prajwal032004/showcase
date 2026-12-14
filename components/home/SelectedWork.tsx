import Link from "next/link";
import { site } from "@/lib/site";
import { ButtonLink } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/Section";
import { Reveal, SplitReveal } from "@/components/motion/Reveal";
import { WorkPanels } from "@/components/work/WorkPanels";

/** Home: our live client sites. */
export function SelectedWork() {
  return (
    <section data-tone="dark" id="work" aria-labelledby="work-title" className="panel relative isolate bg-night px-3 pb-3 pt-20 text-lav sm:px-5 sm:pb-5 sm:pt-28">
      <div className="grid items-end gap-x-10 gap-y-6 px-3 pb-12 sm:px-6 sm:pb-16 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-8">
          <SectionLabel light>
            Our work
          </SectionLabel>
          <Link href={site.workUrl} className="block w-fit">
            <SplitReveal id="work-title" as="h2" text="Built by us. Live today." className="display-lg mt-6" />
          </Link>
        </div>
        <Reveal self className="max-w-md text-base leading-relaxed text-lav/75 lg:col-span-4 lg:pb-2 lg:text-lg">
          <p>A security company in Goa and a film studio in Bengaluru. Open either one and try it on your phone.</p>
          <ButtonLink href={site.workUrl} variant="light" icon className="mt-6">
            See our work
          </ButtonLink>
        </Reveal>
      </div>
      <WorkPanels projectHref={site.workUrl} />
    </section>
  );
}
