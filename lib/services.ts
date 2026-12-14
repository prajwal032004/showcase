export type ServiceVisual = "design" | "develop" | "commerce" | "landing" | "business" | "revamp" | "consult";

export type Service = {
  slug: string;
  index: string;
  title: string;
  short: string;
  intro: string;
  visual: ServiceVisual;
  points: { title: string; text: string }[];
  note?: string;
  featured?: boolean;
};

export const services: Service[] = [
  {
    slug: "website-design",
    index: "01",
    title: "Website Design",
    short: "Considered interfaces that look distinctive, feel effortless and guide visitors toward action.",
    intro:
      "Great design is structure before it is decoration. We plan how people move through your site, what they need to see and when — then shape a visual language that is unmistakably yours.",
    visual: "design",
    featured: true,
    points: [
      { title: "UI/UX design", text: "Interfaces designed around how real people read, scan, tap and decide." },
      { title: "Layout planning", text: "Wireframes and content hierarchy that give every section a clear job." },
      { title: "Visual design", text: "Typography, colour, spacing and imagery composed into a cohesive system." },
      { title: "Brand consistency", text: "Your existing identity carried faithfully across every page and state." },
      { title: "Responsive planning", text: "Mobile, tablet and desktop layouts considered from the very first sketch." },
      { title: "Conversion-focused", text: "Clear calls to action, trust signals and friction removed where it matters." },
      { title: "User journey", text: "Mapped paths from first visit to enquiry so nobody gets lost." },
    ],
  },
  {
    slug: "website-development",
    index: "02",
    title: "Website Development",
    short: "Fast, robust front-ends built with modern tooling and clean, maintainable code.",
    intro:
      "We turn designs into production websites with modern frameworks, careful engineering and a strong focus on speed, stability and accessibility.",
    visual: "develop",
    featured: true,
    points: [
      { title: "Modern frontend", text: "Built with current, well-supported tools such as Next.js, React and Tailwind CSS." },
      { title: "Responsive implementation", text: "Pixel-careful layouts that adapt gracefully to every screen size." },
      { title: "Component architecture", text: "Reusable, organised building blocks that make future changes simpler." },
      { title: "Performance optimisation", text: "Optimised images, lean scripts and efficient fonts for quick loading." },
      { title: "Cross-browser care", text: "Tested on current versions of major browsers and devices." },
      { title: "Basic SEO", text: "Semantic markup, metadata, sitemap and social previews set up properly." },
      { title: "Accessibility", text: "Keyboard support, labels, contrast and reduced-motion considered throughout." },
    ],
  },
  {
    slug: "landing-pages",
    index: "03",
    title: "Landing Pages",
    short: "Focused, single-goal pages engineered for campaigns, launches and lead generation.",
    intro:
      "A landing page has one job. We design narrative-driven pages that make your offer clear and give visitors an obvious next step.",
    visual: "landing",
    featured: true,
    points: [
      { title: "Campaign-focused", text: "Designed around a single offer, audience and outcome." },
      { title: "Conversion layouts", text: "Structured to answer objections in the order visitors raise them." },
      { title: "Clear CTAs", text: "Primary actions that are visible, repeated sensibly and easy to complete." },
      { title: "Storytelling", text: "Product or service benefits presented as a story, not a feature dump." },
      { title: "Lead generation", text: "Enquiry, signup or booking sections that keep friction low." },
    ],
  },
  {
    slug: "business-websites",
    index: "04",
    title: "Business Websites",
    short: "Credible, well-organised websites for companies, service providers and personal brands.",
    intro:
      "Your website is often the first place people check before trusting you. We build sites that present your business clearly and professionally.",
    visual: "business",
    featured: true,
    points: [
      { title: "Company websites", text: "Clear positioning, team, services and contact for established businesses." },
      { title: "Service websites", text: "Service pages that explain what you do, who it is for and how to start." },
      { title: "Portfolio websites", text: "Showcases that let your work speak, beautifully and quickly." },
      { title: "Personal brands", text: "Websites for consultants, creators and professionals who are the brand." },
      { title: "Small businesses", text: "Practical, affordable websites that help local businesses get found and contacted." },
    ],
  },
  {
    slug: "website-revamp",
    index: "05",
    title: "Website Revamp",
    short: "Give an outdated website a sharper look, clearer structure and better performance.",
    intro:
      "If your current site feels dated, slow or hard to use, we redesign it around what your business needs today — keeping what works and fixing what does not.",
    visual: "revamp",
    featured: true,
    points: [
      { title: "Redesign outdated sites", text: "A fresh visual direction that reflects where your business is now." },
      { title: "Improved navigation", text: "Simplified structure so visitors find what they need quickly." },
      { title: "Visual redesign", text: "Modern typography, spacing and imagery for a more premium feel." },
      { title: "Mobile optimisation", text: "Layouts rebuilt for phones rather than squeezed onto them." },
      { title: "Performance", text: "Lighter pages and better loading for a smoother experience." },
      { title: "Better presentation", text: "Your services explained more clearly and persuasively." },
    ],
  },
  {
    slug: "consultation",
    index: "06",
    title: "Consultation",
    short: "Expert advice on your website, domain and digital presence — offline or online.",
    intro:
      "Not sure where to start? Sit down with us in person or on a call. We review what you have, understand where you want to go and give you a clear, honest plan — whether or not you build with us.",
    visual: "consult",
    featured: true,
    points: [
      { title: "Offline consultation", text: "Meet us in person for a focused, face-to-face planning session." },
      { title: "Online consultation", text: "A video call at a time that suits you, wherever you are." },
      { title: "Website audit", text: "An honest review of your current site's design, speed, SEO and mobile experience." },
      { title: "Project planning", text: "Pages, features, timeline and budget mapped into a clear written plan." },
      { title: "Domain & email guidance", text: "Choosing the right name, buying it safely and setting up business email." },
      { title: "Tools & integrations", text: "Which third-party tools (bookings, forms, WhatsApp) work best alongside your static site." },
    ],
    note: "Consultation fees, if any, are confirmed before the session and adjusted against your project if you go ahead with us.",
  },
];

export const featuredServices = services.filter((s) => s.featured);

/** Shown on the Process section — consultations happen in person or online. */
export const consultation = {
  badge: "Offline consultation available",
  note: "Meet us in person or online — whichever suits you.",
} as const;

/** Six steps, from first discussion to final delivery. `short` labels the steps on the process diagram. */
export const process: { step: string; title: string; short: string; text: string; items: string[] }[] = [
  {
    step: "01",
    title: "Understanding the requirements",
    short: "Understand",
    text: "We begin by understanding your objectives, expectations, project scope and business requirements.",
    items: ["In person or online", "Goals and audience", "Project scope"],
  },
  {
    step: "02",
    title: "Planning and strategy",
    short: "Plan",
    text: "We define the project roadmap, deliverables, milestones and estimated timelines before execution begins.",
    items: ["Roadmap", "Milestones", "Written proposal"],
  },
  {
    step: "03",
    title: "Design and development",
    short: "Design & build",
    text: "We bring the plan to life through clearly defined development phases, keeping the work aligned with the agreed requirements.",
    items: ["Page designs", "Responsive build", "Progress updates"],
  },
  {
    step: "04",
    title: "Review and refinement",
    short: "Review",
    text: "We share progress, gather feedback and incorporate revisions agreed within the project scope.",
    items: ["Preview link", "Two rounds of revisions"],
  },
  {
    step: "05",
    title: "Testing and quality assurance",
    short: "Test",
    text: "Before delivery, we review the project's functionality, performance and overall quality to ensure it meets the agreed requirements.",
    items: ["Major browsers", "Phones and desktops", "Performance"],
  },
  {
    step: "06",
    title: "Final delivery and handover",
    short: "Handover",
    text: "We deliver the completed project with the necessary handover, documentation and the support included in the agreement.",
    items: ["Launch", "Full handover", "30 days of bug fixes"],
  },
];

export const collaboration = [
  {
    step: "01",
    title: "Initial Conversation",
    text: "You tell us about the project — in person or online, offline consultation is available. No jargon required, just your goals in your own words.",
    items: ["Your business", "Your website goals", "Your audience", "Desired functionality", "Visual preferences"],
  },
  {
    step: "02",
    title: "Project Planning",
    text: "Together we turn ideas into a clear, written plan so expectations are aligned from day one.",
    items: ["Scope", "Pages", "Features", "Timeline", "Budget", "Content requirements"],
  },
  {
    step: "03",
    title: "Design Direction",
    text: "We establish how the website will look, feel and read before investing in full build-out.",
    items: ["Layout", "Visual direction", "Typography", "Colours", "Content structure"],
  },
  {
    step: "04",
    title: "Design & Development",
    text: "We design and build the website, keeping you informed and sharing progress at agreed milestones.",
    items: ["Page design", "Responsive build", "Milestone previews", "Ongoing communication"],
  },
  {
    step: "05",
    title: "Review",
    text: "You review the website. We collect structured feedback and work through revisions within the agreed scope.",
    items: ["Staging preview", "Consolidated feedback", "Scoped revisions"],
  },
  {
    step: "06",
    title: "Launch",
    text: "We help prepare the website for deployment and make sure it is ready for real visitors.",
    items: ["Deployment", "Domain connection assistance", "Basic SEO checks", "Responsive testing", "Final review"],
  },
  {
    step: "07",
    title: "Handover",
    text: "We deliver the completed website and relevant project details according to the agreed arrangement.",
    items: ["Site access", "Project files as agreed", "Usage guidance"],
  },
];

export const reasons = [
  { title: "Structured project execution", text: "Every project follows a clear workflow, with milestones, deliverables and responsibilities set from the outset." },
  { title: "Transparent communication", text: "Regular updates and scheduled discussions. You know where the project stands and what comes next." },
  { title: "Phase-wise development", text: "Work is divided into manageable phases, each with clear objectives, so progress is easy to follow." },
  { title: "Commitment to timelines", text: "We work towards agreed deadlines. If something affects the schedule, we say so and agree on the next steps." },
  { title: "Hands-on expertise", text: "Our founders stay directly involved. You work closely with the people shaping and delivering your project." },
  { title: "Accountability beyond delivery", text: "Dependable communication and support throughout, including a clear handover at completion." },
];

export const faqs = [
  {
    q: "Can we meet in person?",
    a: "Yes — offline consultation is available. We're happy to meet in person for the kick-off and key reviews, or work entirely online if that suits you better.",
  },
  {
    q: "How much does a website cost?",
    a: "It depends on scope — number of pages, features, content and integrations. After our first conversation we share a clear, written quote.",
  },
  {
    q: "How do I get a quote?",
    a: "Send us a few lines about your project, or describe it to the AI planner on the services page. After one short conversation you get a written document with the scope, timeline and cost. Nothing starts until you agree.",
  },
  {
    q: "How long does a website take?",
    a: "Timelines depend on scope and how quickly content and feedback are available. A focused starter website typically takes a few weeks. We confirm an estimated timeline during planning.",
  },
  {
    q: "Do you work with businesses outside India?",
    a: "Yes. We work remotely and are happy to collaborate with clients in other countries. Pricing and payment arrangements are discussed during planning.",
  },
  {
    q: "Can I request a custom website?",
    a: "Absolutely — custom design is what we do. Every project is designed around your brand, audience and goals.",
  },
  {
    q: "Can you redesign an existing website?",
    a: "Yes. Website revamps are one of our core services. We review what works, what doesn't and rebuild with a clearer structure and modern design.",
  },
  {
    q: "Will my website work on mobile?",
    a: "Yes. Every website we build is responsive and tested across phones, tablets and desktops.",
  },
  {
    q: "Do you provide backend services?",
    a: "No. We focus on design and frontend development — we don't build or maintain backends such as custom servers, databases, user logins, admin dashboards or APIs. If your project needs that, we can recommend trusted third-party tools and build the frontend around them.",
  },
  {
    q: "Do you provide hosting?",
    a: "You buy hosting directly from a provider, in your own name. We recommend one that suits your site and handle the deployment for you.",
  },
  {
    q: "Do you provide maintenance?",
    a: "For 30 days after launch we fix defects in our own work at no cost. After that, changes and maintenance are handled per request or under a monthly plan, whichever suits you.",
  },
  {
    q: "Can I update the website later?",
    a: "Yes. Depending on how the site is built, you can make content updates yourself or ask us to help. We discuss this during planning so the setup suits you.",
  },
  {
    q: "What happens after I contact you?",
    a: "We read your enquiry, reply to arrange a short conversation, then share a proposed scope, timeline and quote. Nothing begins until you're happy with the plan.",
  },
];
