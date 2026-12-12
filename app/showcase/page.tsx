import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { WorkPanels } from "@/components/work/WorkPanels";
import { FinalCTA } from "@/components/home/FinalCTA";

export const metadata: Metadata = pageMetadata({
  title: "Our Work — Live Client Websites",
  description: "Websites designed and built by Crafto: BSM Security in Goa and Synkyn Studios in Bengaluru, with desktop and mobile previews and links to both live sites.",
  path: "/showcase",
});

export default function ShowcasePage() {
  return (
    <>
      <PageHero label="Our work" title={["Real clients.", "Live websites."]} accent={1} intro="Every project here was designed and built by us, and is online right now." />
      <section aria-label="Projects" className="panel my-3 bg-night p-3 sm:p-5">
        <WorkPanels />
      </section>
      <FinalCTA title="Want your project to be the next one here?" cta="Start a project" />
    </>
  );
}
