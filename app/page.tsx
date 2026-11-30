import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { BrandPromise } from "@/components/home/BrandPromise";
import { Statement } from "@/components/home/Statement";
import { ServicesPreview } from "@/components/home/ServicesPreview";
import { SelectedWork } from "@/components/home/SelectedWork";
import { Process } from "@/components/home/Process";
import { WhyUs } from "@/components/home/WhyUs";
import { PricingPreview } from "@/components/home/PricingPreview";
import { FinalCTA } from "@/components/home/FinalCTA";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({
    title: `${site.name} — Web Design Studio | ${site.tagline.replace(/\.$/, "")}`,
    description:
      "Crafto is an independent web design & development studio crafting custom, fast, responsive websites — the craftsmanship you deserve. From ₹15,000.",
    path: "/",
  }),
  title: { absolute: `${site.name} — Web Design Studio | ${site.tagline.replace(/\.$/, "")}` },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <BrandPromise />
      <Statement />
      <ServicesPreview />
      <SelectedWork />
      <Process />
      <WhyUs />
      <PricingPreview />
      <FinalCTA />
    </>
  );
}
