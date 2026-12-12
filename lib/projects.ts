/**
 * ─────────────────────────────────────────────────────────────
 *  SHOWCASE DATA — add, edit or replace projects here.
 *  Entries with `concept: true` are concept projects; the rest is real client work.
 *
 *  To use a real screenshot/GIF, drop files in /public/projects/
 *  and set `media.desktop`, `media.mobile` or `media.gif`
 *  (e.g. "/projects/aurelle-desktop.webp"). When media is
 *  missing, a generated mockup using `theme` is rendered instead.
 * ─────────────────────────────────────────────────────────────
 */

export const categories = ["All", "Business", "SaaS", "Fashion", "Portfolio", "Landing Pages", "Creative"] as const;
export type Category = (typeof categories)[number];

export type MockLayout = "fashion" | "saas" | "coffee" | "estate" | "portfolio" | "startup";

export type LaunchPhoto = { src: string; alt: string; caption?: string };

export type Project = {
  slug: string;
  title: string;
  category: Exclude<Category, "All">;
  industry: string;
  type: string;
  year: string;
  concept: boolean;
  summary: string;
  description: string;
  designNotes: string[];
  features: string[];
  technologies: string[];
  liveUrl?: string;
  media?: { desktop?: string; mobile?: string; gif?: string; gallery?: string[] };
  /** Real clients only: how they are introduced in "Who have we worked for?" on the About page. */
  client?: { intro: string; industry: string; location: string; work: string };
  launchPhotos?: LaunchPhoto[];
  theme: {
    layout: MockLayout;
    bg: string;
    ink: string;
    accent: string;
    soft: string;
    headline: string;
    brand: string;
  };
  featured?: boolean;
};

export const projects: Project[] = [
  {
    slug: "bsm-security-agency",
    title: "BSM Security & Outsource Service",
    category: "Business",
    industry: "Security Services",
    type: "Business website",
    year: "2026",
    concept: false,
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
    media: {
      desktop: "/projects/bsm-v2-home.webp",
      mobile: "/projects/bsm-v2-mobile.webp",
      gallery: ["/projects/bsm-v2-clients.webp", "/projects/bsm-v2-about.webp"],
    },
    // Launch-day photos: put the files in /public/projects/bsm-launch/ and list them here, best one first, e.g.
    // { src: "/projects/bsm-launch/1.webp", alt: "The BSM team at the website launch", caption: "Launch day, Goa" }
    // They appear on the About page and the BSM case study. While the list is empty, nothing is shown.
    launchPhotos: [],
    client: {
      intro:
        "A security and facility management company in Goa. We designed and built their website, so organisations can see who BSM works with, find the right service and request it in a few taps.",
      industry: "Security & facility management",
      location: "Goa, India",
      work: "Design and development",
    },
    theme: { layout: "startup", bg: "#0B0B0C", ink: "#F2EEE6", accent: "#D4A65A", soft: "#2A241A", headline: "Building Trust.", brand: "BSM" },
    featured: true,
  },
  {
    slug: "synkyn-studios",
    title: "Synkyn Studios",
    category: "Creative",
    industry: "Film & Creative Production",
    type: "Studio website",
    year: "2026",
    concept: false,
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
    media: {
      desktop: "/projects/synkyn-home.webp",
      mobile: "/projects/synkyn-mobile.webp",
      gallery: ["/projects/synkyn-pipeline.webp"],
    },
    client: {
      intro:
        "A film and creative production studio in Bengaluru. We designed and built a website that puts their imagery and showreel first, then makes it easy for brands and agencies to see the work and get in touch.",
      industry: "Film & creative production",
      location: "Bengaluru, India",
      work: "Design and development",
    },
    theme: { layout: "portfolio", bg: "#050505", ink: "#F5F5F5", accent: "#F2D91A", soft: "#2B2A1C", headline: "Less Syn More Kyn", brand: "SYNKYN" },
    featured: true,
  },
  {
    slug: "maison-aurelle",
    title: "Maison Aurelle",
    category: "Fashion",
    industry: "Luxury Fashion",
    type: "Fashion lookbook website",
    year: "2026",
    concept: true,
    summary: "An editorial lookbook concept for a quiet-luxury fashion label.",
    description:
      "A static lookbook site where collections are presented like a printed lookbook. Generous whitespace, slow reveals and an unhurried enquire-on-WhatsApp journey reflect the label's quiet-luxury positioning.",
    designNotes: [
      "Editorial serif headlines paired with a restrained grotesk",
      "Product imagery framed like magazine spreads",
      "A muted ivory and ink palette with one warm accent",
    ],
    features: ["Lookbook-style collections", "Quick-view product drawer", "Size guide modal", "Enquire-on-WhatsApp flow"],
    technologies: ["Next.js", "Tailwind CSS", "Framer Motion", "Static export"],
    theme: { layout: "fashion", bg: "#F3EEE7", ink: "#1E1B18", accent: "#B4835B", soft: "#E2D7CA", headline: "Quiet Luxury", brand: "AURELLE" },
    featured: true,
  },
  {
    slug: "flowboard",
    title: "Flowboard",
    category: "SaaS",
    industry: "Productivity Software",
    type: "SaaS landing page",
    year: "2026",
    concept: true,
    summary: "A conversion-focused landing page for a team productivity dashboard.",
    description:
      "A concept SaaS landing page that explains a complex product in seconds. Live-feeling dashboard previews, crisp feature storytelling and a clear trial CTA keep visitors moving toward signup.",
    designNotes: [
      "Product UI used as the hero illustration",
      "Feature sections built around real workflows",
      "Indigo and electric-blue palette for a focused feel",
    ],
    features: ["Interactive dashboard preview", "Pricing comparison table", "Integration grid", "Trial signup flow"],
    technologies: ["Next.js", "TypeScript", "Tailwind CSS", "GSAP"],
    theme: { layout: "saas", bg: "#0F1638", ink: "#EEF1FF", accent: "#5B7DC4", soft: "#1C2659", headline: "Work, in flow.", brand: "flowboard" },
    featured: true,
  },
  {
    slug: "ember-roast",
    title: "Ember & Roast",
    category: "Business",
    industry: "Specialty Coffee",
    type: "Brand website",
    year: "2026",
    concept: true,
    summary: "A warm, tactile brand site for a specialty coffee roaster.",
    description:
      "A concept website for an independent roastery, balancing storytelling about origin and process with a simple path to subscriptions and café locations.",
    designNotes: [
      "Warm roasted tones with a cream base",
      "Large type and hand-drawn feeling dividers",
      "Origin stories presented as scrolling chapters",
    ],
    features: ["Origin storytelling", "Subscription plans", "Café locator", "Brewing guides"],
    technologies: ["Next.js", "Tailwind CSS", "Framer Motion"],
    theme: { layout: "coffee", bg: "#2B1A12", ink: "#F5E9DC", accent: "#E08A4B", soft: "#4A2E21", headline: "Slow roasted.", brand: "EMBER & ROAST" },
    featured: true,
  },
  {
    slug: "arden-residences",
    title: "Arden Residences",
    category: "Landing Pages",
    industry: "Real Estate",
    type: "Property launch landing page",
    year: "2026",
    concept: true,
    summary: "An architectural launch page for a premium residential project.",
    description:
      "A concept launch page for a residential development. Architecture-led visuals, floor-plan explorers and a site-visit booking form turn interest into qualified leads.",
    designNotes: [
      "Architectural grid echoing building elevations",
      "Stone, sage and charcoal palette",
      "Calm pacing with large imagery and short copy",
    ],
    features: ["Floor-plan explorer", "Amenities gallery", "Location map section", "Site-visit booking form"],
    technologies: ["Next.js", "Tailwind CSS", "GSAP ScrollTrigger"],
    theme: { layout: "estate", bg: "#E7E9E3", ink: "#1F2622", accent: "#5E7563", soft: "#CDD3CA", headline: "Live above.", brand: "ARDEN" },
    featured: true,
  },
  {
    slug: "studio-noor",
    title: "Studio Noor",
    category: "Portfolio",
    industry: "Photography",
    type: "Creative portfolio",
    year: "2026",
    concept: true,
    summary: "A bold, image-first portfolio for an independent photographer.",
    description:
      "A concept portfolio that gets out of the way of the work. Full-bleed galleries, keyboard-friendly navigation and a minimal enquiry flow for commissions.",
    designNotes: [
      "Image-first grid with editorial captions",
      "High-contrast monochrome interface",
      "Oversized index numbers for navigation",
    ],
    features: ["Full-screen gallery", "Project index", "Commission enquiry form", "Fast image loading"],
    technologies: ["Next.js", "Tailwind CSS", "Framer Motion"],
    theme: { layout: "portfolio", bg: "#111111", ink: "#F2F2F2", accent: "#D6FF5C", soft: "#262626", headline: "Light / Form", brand: "NOOR" },
  },
  {
    slug: "kinetic-labs",
    title: "Kinetic Labs",
    category: "Creative",
    industry: "Technology Startup",
    type: "Startup website",
    year: "2026",
    concept: true,
    summary: "An energetic website for a deep-tech startup's public launch.",
    description:
      "A concept website for an early-stage technology startup. Expressive gradients, motion-led storytelling and a clear investor and careers path.",
    designNotes: [
      "Gradient orbs and kinetic typography",
      "Dark interface with a periwinkle glow",
      "Modular sections for product, team and careers",
    ],
    features: ["Animated product story", "Team & careers pages", "Investor contact", "Press kit download"],
    technologies: ["Next.js", "Three.js", "Tailwind CSS", "GSAP"],
    theme: { layout: "startup", bg: "#FDF6E1", ink: "#1A1F45", accent: "#22396F", soft: "#BFC6D6", headline: "Built for what's next.", brand: "kinetic" },
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
/** Real client work, in display order. */
export const clientProjects = projects.filter((p) => !p.concept);
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
