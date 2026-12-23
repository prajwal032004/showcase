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
- **Domains**: this site is `about.tevanza.com` (set in `next.config.ts`); contact and terms links go to `tevanza.com`; the work link goes to `tevanza-portfolio.vercel.app/work/` (`lib/site.ts`).
- **Assistant & AI planner** run fully in the browser with a lightweight concept matcher (`lib/ai/semantic.ts`: stemming, shared concepts, TF-IDF, typo tolerance). Nothing to download, no API keys or network calls. The planner suggests pages, features, a stage-by-stage timeline, a scope tier and what shapes the quote; no prices are shown anywhere on the site.
- **Favicon** animates (draw-in, then a pulsing ember dot) via `components/layout/FaviconMotion.tsx`; `app/icon.svg` is the static fallback.
- **Loader** shows once per browser session and is skipped for reduced-motion users.
- **Privacy policy** lives here and describes this website only; the terms of service are on the main site.
