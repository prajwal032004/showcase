# Tevanza — website

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Three.js · GSAP + ScrollTrigger · Lenis · Framer Motion.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Customise in one place

| What | File |
| --- | --- |
| Studio name, email, contact and terms links, hero copy, nav, legal details | `lib/site.ts` |
| Services, process, collaboration steps, FAQ | `lib/services.ts` |
| Showcase projects (add real screenshots via `media`) | `lib/projects.ts` |
| Founders (name, role, photo) | `lib/founders.ts` |
| Assistant answers / intents | `lib/ai/engine.ts` |
| Planner feature rules, industries | `lib/ai/estimator.ts` |
| Colours, type scale, utilities | `app/globals.css` |

## Notes

- **Contact** links go to the enquiry form on the main site (`contactUrl` in `lib/site.ts`); `/contact` and `/terms-and-conditions` redirect there.
- **Assistant & AI planner** run fully in the browser (intent scoring, typo tolerance, context, and a rules-based project planner). No API keys or network calls. The planner suggests pages, features and a timeline; no prices are shown anywhere on the site.
- **Loader** shows once per browser session and is skipped for reduced-motion users.
- **Privacy policy** lives here and describes this website only; the terms of service are on the main site.
