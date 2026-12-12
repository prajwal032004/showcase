import { services } from "@/lib/services";
import { projects } from "@/lib/projects";

/** Mega-menu content for every top-level nav item — kept short on purpose (the logo links home). */
export type NavLink = { label: string; href: string; desc?: string };
export type NavMenu = {
  href: string;
  label: string;
  intro: string;
  columns: { title: string; links: NavLink[] }[];
  feature?: "offer" | "project" | "contact" | "founders" | "home";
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
    intro: "Design, build and launch, all in one place.",
    feature: "offer",
    columns: [
      {
        title: "Services",
        links: services.map((s) => ({ label: s.title, href: `/services#${s.slug}` })),
      },
      {
        title: "Plan",
        links: [
          { label: "What's included", href: "/services#included", desc: "With every website" },
          { label: "How it works", href: "/services#stages", desc: "Seven stages" },
          { label: "FAQ", href: "/services#faq", desc: "Quick answers" },
        ],
      },
    ],
  },
  {
    href: "/showcase",
    label: "Work",
    intro: "Websites we built that are live today.",
    feature: "project",
    columns: [
      {
        title: "Browse",
        links: [{ label: "All work", href: "/showcase" }, ...projects.map((p) => ({ label: p.short, href: `/showcase/${p.slug}`, desc: p.industry }))],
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
          { label: "AI project planner", href: "/contact#planner-title", desc: "Pages, features, timeline" },
          { label: "Book a consultation", href: "/contact?type=Consultation", desc: "Offline or online" },
        ],
      },
    ],
  },
];
