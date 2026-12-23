/**
 * ─────────────────────────────────────────────────────────────
 *  OUR WORK — live client websites only, in display order.
 *
 *  Known to the assistant. Screens and case studies live on the
 *  main site: tevanza-portfolio.vercel.app/work.
 * ─────────────────────────────────────────────────────────────
 */

export type Project = {
  slug: string;
  title: string;
  /** Short everyday name, for tight spaces */
  short: string;
  industry: string;
  type: string;
  year: string;
  summary: string;
  description: string;
  designNotes: string[];
  features: string[];
  technologies: string[];
  liveUrl: string;
  /** How they are introduced in "Who have we worked for?" on the About page. */
  client: { intro: string; industry: string; location: string; work: string };
};

export const projects: Project[] = [
  {
    slug: "bsm-security-agency",
    title: "BSM Security & Outsource Service",
    short: "BSM Security",
    industry: "Security Services",
    type: "Business website",
    year: "2026",
    summary: "A bold, trust-first website for a Goa-based security and facility management company.",
    description:
      "A business website for BSM Security & Outsource Service in Goa, which provides security personnel, housekeeping, drivers and facility staff to resorts, gated communities, corporate offices, industrial estates and events. The site leads with credibility: the team up front, the public sector organisations BSM works with, and thirteen clearly organised service categories, with fast paths to request security or call.",
    designNotes: [
      "Dark, premium interface with warm gold accents that signal authority",
      "Editorial headline with a hand-written accent on “Trust.”",
      "Credibility stats above the fold, with public sector clients right below",
    ],
    features: [
      "Request-security and click-to-call CTAs throughout",
      "WhatsApp quick contact",
      "Thirteen service categories in one scannable list",
      "Branch, clients, gallery and jobs sections",
      "Mobile-first navigation",
    ],
    technologies: ["Custom build", "Responsive design", "Performance-focused"],
    liveUrl: "https://www.bsmsecurityagency.com",
    client: {
      intro:
        "A security and facility management company in Goa. We designed and built their website, so organisations can see who BSM works with, find the right service and request it in a few taps.",
      industry: "Security & facility management",
      location: "Goa, India",
      work: "Design and development",
    },
  },
  {
    slug: "synkyn-studios",
    title: "Synkyn Studios",
    short: "Synkyn Studios",
    industry: "Film & Creative Production",
    type: "Studio website",
    year: "2026",
    summary: "A cinematic website for a Bengaluru film studio working with generative tools.",
    description:
      "A website for Synkyn Studios, a film and creative production studio in Bengaluru that makes commercials, film sequences, campaign imagery and visual effects. The site opens on full-screen imagery and a showreel, explains what the studio makes and hands over, then shows the brands and agencies it has worked with before asking for one simple email.",
    designNotes: [
      "Full-screen monochrome imagery with a single bright yellow accent",
      "Large, tight headlines paired with a light italic",
      "A dark, quiet canvas that keeps attention on the films",
    ],
    features: [
      "Showreel one click away on every screen size",
      "Four services, each with a clear list of deliverables",
      "Brand and agency logo wall",
      "Library and print album for finished work",
      "One-email enquiry",
    ],
    technologies: ["Custom build", "Responsive design", "Motion-led"],
    liveUrl: "https://www.synkynstudios.com",
    client: {
      intro:
        "A film and creative production studio in Bengaluru. We designed and built a website that puts their imagery and showreel first, then makes it easy for brands and agencies to see the work and get in touch.",
      industry: "Film & creative production",
      location: "Bengaluru, India",
      work: "Design and development",
    },
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
