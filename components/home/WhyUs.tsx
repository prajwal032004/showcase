import { Handshake, Layers, ListChecks, MessagesSquare, Timer, Wrench } from "lucide-react";
import { reasons } from "@/lib/services";
import { SectionLabel } from "@/components/ui/Section";
import { SplitReveal, Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

const ICONS = [ListChecks, MessagesSquare, Layers, Timer, Wrench, Handshake];
const TONES = ["bg-paper", "bg-night text-lav", "bg-lav", "bg-paper", "bg-lav", "bg-[#D9D7DB]"];

/** Why Tevanza: six numbered cards on fog, under the section name in giant poster type. */
export function WhyUs() {
  return (
    <section id="why-us" aria-labelledby="why-title" className="panel relative isolate bg-fog pb-20 pt-20 sm:pb-28 sm:pt-28 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pb-12 lg:pt-[calc(var(--header-h)+3rem)]">
      <p className="poster pointer-events-none absolute inset-x-0 top-6 -z-10 select-none whitespace-nowrap text-center text-[17.5vw] text-white" aria-hidden>
        Why Tevanza
      </p>
      <div className="container-x">
        <div className="grid items-end gap-x-10 gap-y-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <SectionLabel>Why Tevanza</SectionLabel>
            <SplitReveal id="why-title" as="h2" text="More than just getting things done." className="display-lg mt-6 max-w-3xl" />
          </div>
          <p className="max-w-md leading-relaxed text-stone lg:col-span-4">
            We bring structure, accountability, transparency and a professional working process to every engagement.
          </p>
        </div>
        <Reveal as="ul" className="mt-14 grid gap-2 sm:mt-20 sm:grid-cols-2 lg:grid-cols-3" stagger={0.06}>
          {reasons.slice(0, 6).map((r, i) => {
            const Icon = ICONS[i];
            return (
              <li key={r.title} className={cn("flex min-h-[19rem] flex-col p-6 sm:p-8", TONES[i])}>
                <div className="flex items-start justify-between">
                  <span className="poster text-6xl">{String(i + 1).padStart(2, "0")}</span>
                  <Icon className="size-9 text-ember" strokeWidth={1.4} aria-hidden />
                </div>
                <h3 className="mt-auto pt-10 font-display text-2xl font-medium tracking-[-0.03em]">{r.title}</h3>
                <p className={cn("mt-2 leading-relaxed", i === 1 ? "text-lav/75" : "text-stone")}>{r.text}</p>
              </li>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
