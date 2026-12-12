import { services } from "@/lib/services";
import { projects, categories } from "@/lib/projects";

/** Mega-menu content for every top-level nav item — kept short on purpose (the logo links home). */
export type NavLink = { label: string; href: string; desc?: string };
export type NavMenu = {
  href: string;
  label: string;
  intro: string;
  columns: { title: string; links: NavLink[] }[];
  feature?: "pricing" | "project" | "contact" | "founders" | "home";
};

export const navMenus: NavMenu[] = [
  {
    href: "/about",
    label: "About",
    intro: "Two founders, one standard: craftsmanship.",
    feature: "founders",
    columns: [
      {
        title: "The studio",
        links: [
          { label: "Who we are", href: "/about#founders", desc: "Prajwal & Pratik" },
          { label: "What we do", href: "/about#what-we-do", desc: "Six services" },
          { label: "Why we started", href: "/about#story", desc: "Our story" },
          { label: "Who we've worked for", href: "/about#clients", desc: "BSM & Synkyn Studios" },
          { label: "Why choose us", href: "/about#different", desc: "Six reasons" },
        ],
      },
    ],
  },
  {
    href: "/services",
    label: "Services",
    intro: "Fast, secure static websites — from ₹15,000.",
    feature: "pricing",
    columns: [
      {
        title: "Services",
        links: services.map((s) => ({ label: s.title, href: `/services#${s.slug}` })),
      },
      {
        title: "Plan",
        links: [
          { label: "Pricing", href: "/services#pricing", desc: "What's included" },
          { label: "Cost breakdown", href: "/services#breakdown", desc: "Where ₹15,000 goes" },
          { label: "FAQ", href: "/services#faq", desc: "Quick answers" },
        ],
      },
    ],
  },
  {
    href: "/showcase",
    label: "Work",
    intro: "Live client work and design concepts.",
    feature: "project",
    columns: [
      {
        title: "Browse",
        links: categories
          .filter((c) => c === "All" || projects.some((p) => p.category === c))
          .map((c) => ({
            label: c === "All" ? "All work" : c,
            href: c === "All" ? "/showcase" : `/showcase?category=${encodeURIComponent(c)}`,
            desc: `${c === "All" ? projects.length : projects.filter((p) => p.category === c).length} project${(c === "All" ? projects.length : projects.filter((p) => p.category === c).length) === 1 ? "" : "s"}`,
          })),
      },
    ],
  },
  {
    href: "/contact",
    label: "Contact",
    intro: "Tell us what you're building.",
    feature: "contact",
    columns: [
      {
        title: "Get in touch",
        links: [
          { label: "Start a project", href: "/contact", desc: "Guided inquiry form" },
          { label: "AI project planner", href: "/contact#planner-title", desc: "Instant estimate" },
          { label: "Book a consultation", href: "/contact?type=Consultation", desc: "Offline or online" },
        ],
      },
    ],
  },
];
