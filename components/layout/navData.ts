import { services } from "@/lib/services";
import { projects } from "@/lib/projects";
import { site } from "@/lib/site";

/** Mega-menu content for every top-level nav item. */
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
    href: "/",
    label: "Home",
    intro: "Websites crafted to stand out.",
    feature: "home",
    columns: [
      {
        title: "On this page",
        links: [
          { label: "Our promise", href: "/#promise", desc: "The craftsmanship you deserve" },
          { label: "What we do", href: "/#what-we-do", desc: "Services at a glance" },
          { label: "Our work", href: "/#work", desc: "BSM & Synkyn Studios" },
          { label: "Our process", href: "/#process", desc: "Six steps" },
          { label: "Why Tevanza", href: "/#why-us", desc: "Six reasons" },
        ],
      },
    ],
  },
  {
    href: "/about",
    label: "About",
    intro: "You work directly with the people who build it.",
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
    href: site.contactUrl,
    label: "Contact",
    intro: "Tell us what you're building.",
    feature: "contact",
    columns: [
      {
        title: "Get in touch",
        links: [
          { label: "Start a project", href: site.contactUrl, desc: "Enquiry form" },
          { label: "AI project planner", href: "/services#planner", desc: "Pages, features, timeline" },
          { label: "Book a consultation", href: site.contactUrl, desc: "Offline or online" },
        ],
      },
    ],
  },
];
