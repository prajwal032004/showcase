/**
 * ─────────────────────────────────────────────────────────────
 *  TEVANZA PROJECT PLANNER — runs 100% in the browser.
 *  Reads a free-text project description and works out the project
 *  type, industry, features, pages, effort and timeline.
 *  It never produces a price: quotes are written by the team.
 * ─────────────────────────────────────────────────────────────
 */
import { sizes, timelines } from "@/lib/inquiry";

type Feature = { id: string; label: string; re: RegExp; days: number; weight: number; note?: string };

const FEATURES: Feature[] = [
  { id: "shop", label: "Product showcase / catalogue (static, with enquiry buttons)", re: /\b(e-?commerce|shop|store|sell(ing)?|products?|cart|checkout|shopify|woocommerce|inventory|catalog(ue)?)\b/, days: 3, weight: 10, note: "We build static websites — no carts or online payments. Products are showcased with enquiry, WhatsApp or link-out buttons." },
  { id: "payments", label: "Link to your payment page", re: /\b(payments?|razorpay|stripe|upi|paypal|pay online|gateway)\b/, days: 0, weight: 2, note: "Online payments need a store or backend, which we don't build — we can link to a payment page from your provider." },
  { id: "booking", label: "Bookings / appointments", re: /\b(book(ing)?s?|appointments?|reservations?|schedul(e|ing) (a|an|appointments?|visits?|calls?)|booking calendar|slots?)\b/, days: 4, weight: 14 },
  { id: "blog", label: "Blog / editable content (CMS)", re: /\b(blog|articles?|news|cms|posts?|update (the )?(content|site) (myself|ourselves)|edit (it )?myself)\b/, days: 3, weight: 10 },
  { id: "i18n", label: "Multiple languages", re: /\b(multi-?lingual|languages?|hindi|kannada|marathi|tamil|telugu|arabic|french|translations?)\b/, days: 3, weight: 12 },
  { id: "gallery", label: "Gallery / portfolio showcase", re: /\b(gallery|photos?|images?|portfolio|lookbook|videos?)\b/, days: 1, weight: 5 },
  { id: "accounts", label: "Member logins (via a third-party tool)", re: /\b(log ?in|sign ?up|user accounts?|member (login|area|portal)|members? area|dashboard|user profiles?|admin panel)\b/, days: 1, weight: 6, note: "We build static websites, so we don't build logins, dashboards or databases ourselves — we connect a trusted third-party tool (e.g. a booking or membership service) to your site." },
  { id: "motion", label: "Premium animations / 3D", re: /\b(animations?|animated|3d|three\.?js|interactive|parallax|motion)\b/, days: 3, weight: 10 },
  { id: "maps", label: "Maps & locations", re: /\b(maps?|locations?|branches|directions|store locator)\b/, days: 1, weight: 3 },
  { id: "integrations", label: "Third-party integrations", re: /\b(crm|api|whatsapp (api|integration|catalog(ue)?)|newsletter|mailchimp|hubspot|zoho|integrat(e|ion)s?|google sheets?)\b/, days: 2, weight: 10 },
  { id: "seo", label: "Advanced SEO setup", re: /\b(advanced seo|rank(ing)? (higher|on google)|seo strategy|local seo)\b/, days: 2, weight: 6 },
  { id: "testimonials", label: "Reviews & testimonials", re: /\b(testimonials?|reviews?|ratings?|google reviews|client feedback)\b/, days: 1, weight: 3 },
  { id: "pricingtable", label: "Pricing / packages table", re: /\b(pricing (table|page)|packages? (page|table)|price list|rate card|plans? (page|comparison))\b/, days: 1, weight: 3 },
  { id: "faq", label: "FAQ section", re: /\b(faqs?|frequently asked)\b/, days: 0, weight: 1 },
  { id: "events", label: "Events / schedule listing", re: /\b(events? (calendar|listing|page)|upcoming events|timetable|schedule page|fixtures|agenda)\b/, days: 2, weight: 6 },
  { id: "menu", label: "Digital menu / price list", re: /\b(menu card|digital menu|qr menu|food menu|menus?)\b/, days: 1, weight: 3 },
  { id: "downloads", label: "Downloadable brochure / PDFs", re: /\b(brochures?|catalogue pdf|pdfs?|downloads?|downloadable|price sheet|company profile)\b/, days: 1, weight: 2 },
  { id: "careers", label: "Careers / job listings", re: /\b(careers?|jobs? (page|listings?|openings)|vacanc(y|ies)|hiring|we are hiring|openings)\b/, days: 1, weight: 4 },
  { id: "team", label: "Team / staff profiles", re: /\b(team (page|members|profiles)|staff profiles|our team|meet the team|faculty|doctors? profiles?)\b/, days: 1, weight: 3 },
  { id: "video", label: "Video hero / showreel", re: /\b(video (background|hero|banner)|showreel|background video|youtube embeds?|reels?)\b/, days: 1, weight: 4 },
  { id: "social", label: "Social media feed", re: /\b(instagram (feed|posts)|social (media )?feed|facebook feed|linkedin feed|social links)\b/, days: 1, weight: 3 },
  { id: "chat", label: "WhatsApp chat button", re: /\b(live chat|chat ?bot|chat widget|whatsapp|click to chat|tawk|intercom)\b/, days: 0, weight: 2 },
  { id: "analytics", label: "Analytics & tracking", re: /\b(analytics|google analytics|tracking|pixel|tag manager|gtm|conversion tracking)\b/, days: 1, weight: 2 },
  { id: "darkmode", label: "Dark / light mode", re: /\b(dark mode|light mode|theme toggle|night mode)\b/, days: 1, weight: 3 },
  { id: "a11y", label: "Accessibility (WCAG) pass", re: /\b(accessib(le|ility)|wcag|screen readers?|ada compliant)\b/, days: 2, weight: 5 },
  { id: "copy", label: "Copywriting", re: /\b(copy ?writ\w*|write (the )?content|content writing|no content|need content|write (the )?text)\b/, days: 2, weight: 4, note: "We can plan copywriting page by page — share any existing material and we'll shape it." },
  { id: "branding", label: "Logo / brand identity", re: /\b(logo( design)?|brand identity|brand guide(lines)?|visual identity|rebrand(ing)?)\b/, days: 3, weight: 6 },
  { id: "photoshoot", label: "Stock imagery & photo curation", re: /\b(stock (photos|images)|no (photos|images)|need (photos|images|pictures))\b/, days: 1, weight: 2 },
  { id: "countdown", label: "Launch countdown / waitlist", re: /\b(countdown|coming soon|waitlist|wait list|pre-?launch|early access)\b/, days: 1, weight: 3 },
  { id: "donate", label: "Donate button (link to provider)", re: /\b(donat(e|ions?)|fundrais\w+|crowdfund\w*)\b/, days: 0, weight: 2, note: "Donations are collected through your payment provider — we link to it from a static donate page." },
  { id: "compare", label: "Comparison / filter for listings", re: /\b(filter (by|listings|products|properties)|filtering|search (bar|listings|properties)|sort by|compare (plans|products|properties))\b/, days: 2, weight: 6 },
  { id: "calculator", label: "Interactive calculator", re: /\b(calculators?|emi calc\w*|quote calc\w*|cost estimator|bmi)\b/, days: 2, weight: 6 },
  { id: "tour", label: "360° / virtual tour embed", re: /\b(360|virtual tour|walkthrough|3d tour|matterport)\b/, days: 1, weight: 4 },
  { id: "speed", label: "Performance tuning (90+ Lighthouse)", re: /\b(fast(er)? loading|speed|performance|lighthouse|core web vitals|page ?speed)\b/, days: 0, weight: 1, note: "Every Tevanza site is built static-first for 90+ Lighthouse scores — no extra charge." },
  { id: "forms", label: "Enquiry / lead forms", re: /\b(forms?|enquir(y|ies)|inquir(y|ies)|leads?|quote requests?|contact)\b/, days: 0, weight: 2 },
];

const INDUSTRIES: { id: string; label: string; re: RegExp; pages: string[] }[] = [
  // Most specific first — the first match wins.
  { id: "dental", label: "Dental clinic", re: /\b(dental|dentist|orthodont\w*|teeth|smile clinic)\b/, pages: ["Treatments", "Our dentists", "Book appointment", "Before & after"] },
  { id: "vet", label: "Veterinary / pet care", re: /\b(vet|veterinar\w*|pet (shop|care|clinic|grooming)|pets?|dog|cat grooming|kennel)\b/, pages: ["Services", "Our vets", "Appointments", "Pet care tips"] },
  { id: "eye", label: "Eye care / optician", re: /\b(eye (care|clinic|hospital)|optic(ian|al)s?|spectacles|lasik)\b/, pages: ["Treatments", "Eyewear", "Appointments"] },
  { id: "pharmacy", label: "Pharmacy / diagnostics", re: /\b(pharmac\w+|chemist|medical store|diagnostic\w*|pathology|lab tests?|blood test)\b/, pages: ["Tests & packages", "Home collection", "Locations"] },
  { id: "health", label: "Healthcare", re: /\b(clinic|doctors?|hospital|health ?care|physio\w*|therapy|therapist|ayurved\w*|homeopath\w*|nursing|maternity|ivf|dermatolog\w*|skin clinic)\b/, pages: ["Treatments", "Doctors", "Appointments", "Patient info"] },
  { id: "mental", label: "Counselling / mental health", re: /\b(counsel(l)?ing|counsel(l)?or|psycholog\w+|psychiatr\w+|mental health|life coach\w*)\b/, pages: ["Approach", "Sessions", "Book a session", "Resources"] },
  { id: "wedding", label: "Weddings & events", re: /\b(wedding\w*|event (planner|management|company)|planners?|banquet|decorators?|caterers?|catering|mehendi|dj)\b/, pages: ["Services", "Portfolio", "Packages", "Enquire"] },
  { id: "bakery", label: "Bakery / desserts", re: /\b(bakery|bakers?|cakes?|patisserie|desserts?|chocolat\w*|ice ?cream)\b/, pages: ["Menu", "Custom orders", "Gallery", "Visit us"] },
  { id: "food", label: "Restaurant / café", re: /\b(restaurants?|caf[eé]s?|coffee|food|kitchen|bistro|dining|cloud kitchen|pub|brewery|dhaba|tiffin|juice bar|food truck)\b/, pages: ["Menu", "Reservations", "Gallery", "Visit us"] },
  { id: "beauty", label: "Salon / beauty", re: /\b(salon|spa|beauty|makeup|make-up|barber\w*|nails?|bridal|tattoo|skincare|cosmetic\w*)\b/, pages: ["Services & prices", "Gallery", "Book now", "Team"] },
  { id: "yoga", label: "Yoga / meditation", re: /\b(yoga|meditation|pilates|mindfulness|retreats?)\b/, pages: ["Classes", "Schedule", "Teachers", "Retreats"] },
  { id: "dance", label: "Dance / music school", re: /\b(dance|music (school|academy|classes|lessons)|guitar|piano|singing|vocal)\b/, pages: ["Classes", "Instructors", "Schedule", "Showcase"] },
  { id: "fitness", label: "Fitness", re: /\b(gym|fitness|trainer|crossfit|martial arts|karate|boxing|zumba|sports? (club|academy)|cricket academy|swimming)\b/, pages: ["Classes", "Trainers", "Membership", "Timings"] },
  { id: "preschool", label: "Preschool / daycare", re: /\b(pre-?school|play ?school|daycare|day care|kindergarten|montessori|creche)\b/, pages: ["Programs", "Our day", "Admissions", "Gallery"] },
  { id: "education", label: "Education", re: /\b(school|college|university|coaching|academy|courses?|tutors?|tuition|institute|classes|training (centre|center|institute)|edtech|ielts|neet|jee|upsc)\b/, pages: ["Courses", "Faculty", "Admissions", "Results"] },
  { id: "library", label: "Library / co-working", re: /\b(co-?working|shared office|library|study (space|hall))\b/, pages: ["Spaces", "Plans", "Amenities", "Book a tour"] },
  { id: "realestate", label: "Real estate", re: /\b(real estate|property|properties|apartments?|flats?|villas?|builders?|developers?|realtor|plots?|township|broker\w*)\b/, pages: ["Projects", "Amenities", "Floor plans", "Site visit"] },
  { id: "interior", label: "Interior design", re: /\b(interiors?|interior design\w*|home decor|modular kitchen|furnish\w*)\b/, pages: ["Projects", "Services", "Process", "Consultation"] },
  { id: "architecture", label: "Architecture", re: /\b(architects?|architecture|landscape design)\b/, pages: ["Projects", "Studio", "Approach", "Contact"] },
  { id: "construction", label: "Construction / contractors", re: /\b(construction|contractors?|civil (works|engineering)|renovation|plumb\w+|electrician\w*|carpent\w+|painting services|waterproofing|roofing|hvac)\b/, pages: ["Services", "Projects", "Areas served", "Get a quote"] },
  { id: "cleaning", label: "Home services", re: /\b(cleaning|pest control|laundry|dry clean\w*|movers|packers|home services?|appliance repair|ac repair|handyman)\b/, pages: ["Services", "Pricing", "Areas served", "Book a service"] },
  { id: "auto", label: "Automobile", re: /\b(car|cars|auto(mobile)?s?|garage|mechanic|bike|motorcycle|car dealership|car wash|detailing|showroom|ev charging)\b/, pages: ["Services", "Vehicles", "Book a service", "Locations"] },
  { id: "logistics", label: "Logistics / transport", re: /\b(logistics|transport\w*|courier|shipping|freight|cargo|trucking|warehous\w*|cab|taxi|travels)\b/, pages: ["Services", "Fleet", "Coverage", "Get a quote"] },
  { id: "manufacturing", label: "Manufacturing / industrial", re: /\b(manufactur\w+|factory|industrial|machinery|engineering works|fabricat\w+|exporters?|importers?|suppliers?|wholesale\w*|distributors?|traders?|b2b)\b/, pages: ["Products", "Capabilities", "Industries", "Request a quote"] },
  { id: "agri", label: "Agriculture / organic", re: /\b(farm\w*|agri\w*|organic|dairy|nursery|plants?|seeds?|fertili[sz]er\w*|tea estate|coffee estate)\b/, pages: ["Produce", "Our farm", "Process", "Order enquiry"] },
  { id: "hospitality", label: "Hotel / resort", re: /\b(hotels?|resorts?|homestays?|guest ?house|hostel|lodge|villa stay|bnb|airbnb|boutique stay)\b/, pages: ["Rooms", "Experiences", "Dining", "Book a stay"] },
  { id: "travel", label: "Travel agency / tours", re: /\b(travel|tours?|trekking|adventure|holiday\w*|tourism|visa|pilgrimage|cruise)\b/, pages: ["Destinations", "Packages", "Itineraries", "Enquire"] },
  { id: "fashion", label: "Fashion / apparel", re: /\b(fashion|clothing|apparel|boutique|sarees?|ethnic wear|streetwear|tailor\w*|designer wear|footwear|shoes)\b/, pages: ["Collections", "Lookbook", "Stockists", "About the label"] },
  { id: "jewellery", label: "Jewellery", re: /\b(jewell?ery|jewell?ers?|gold|diamonds?|silver|gems?)\b/, pages: ["Collections", "Craftsmanship", "Store", "Book a visit"] },
  { id: "furniture", label: "Furniture / home goods", re: /\b(furniture|sofas?|mattress\w*|home goods|lighting|decor store|handicraft\w*|handloom|pottery|ceramics)\b/, pages: ["Collections", "Materials", "Showroom", "Custom orders"] },
  { id: "electronics", label: "Electronics / gadgets", re: /\b(electronics|gadgets?|mobile (shop|store)|computers?|laptops?|cctv|solar)\b/, pages: ["Products", "Brands", "Service & support", "Store"] },
  { id: "grocery", label: "Grocery / supermarket", re: /\b(grocery|groceries|supermarket|kirana|mart|provision store)\b/, pages: ["Categories", "Offers", "Store locations", "Order on WhatsApp"] },
  { id: "photography", label: "Photography / film", re: /\b(photograph\w*|videograph\w*|film ?maker|production house|studio shoots?|cinematograph\w*)\b/, pages: ["Portfolio", "Services", "Packages", "Book a shoot"] },
  { id: "music", label: "Music / band / artist", re: /\b(musicians?|bands?|singers?|rappers?|dj sets?|albums?|tour dates)\b/, pages: ["Music", "Shows", "Videos", "Booking"] },
  { id: "author", label: "Author / speaker", re: /\b(author|writer|books?|novel|speaker|keynote|poet\w*)\b/, pages: ["Books", "About", "Speaking", "Press"] },
  { id: "creative", label: "Creative / personal brand", re: /\b(artists?|designers?|illustrators?|creators?|influencers?|freelancer|personal (brand|website)|resume|cv|youtuber|coach)\b/, pages: ["Work", "About me", "Services", "Contact"] },
  { id: "podcast", label: "Podcast / media", re: /\b(podcasts?|magazine|news ?(portal|site)|media house|journal|newsletter brand)\b/, pages: ["Episodes", "About", "Subscribe", "Sponsors"] },
  { id: "legal", label: "Law firm", re: /\b(law ?firm|lawyers?|advocates?|legal|attorney|solicitor|notary)\b/, pages: ["Practice areas", "Advocates", "Insights", "Consultation"] },
  { id: "finance", label: "Finance / accounting", re: /\b(ca firm|chartered accountants?|accounting|accountants?|tax (consultant|filing)|audit\w*|bookkeeping|financial (advisor|planning)|wealth|insurance|mutual funds?|loans?|fintech)\b/, pages: ["Services", "Who we help", "Insights", "Book a call"] },
  { id: "hr", label: "Recruitment / HR", re: /\b(recruit\w*|staffing|hr (consult\w*|services)|placement\w*|manpower|hiring agency|jobs portal)\b/, pages: ["For employers", "For candidates", "Open roles", "Contact"] },
  { id: "marketing", label: "Agency / marketing", re: /\b(agency|marketing|advertis\w+|branding|pr firm|digital marketing|seo agency|social media)\b/, pages: ["Services", "Case studies", "Process", "Team"] },
  { id: "services", label: "Consulting / professional services", re: /\b(consult(ing|ancy|ant)s?|advisory|management firm|business services|outsourc\w+|bpo|it services|it company)\b/, pages: ["Services", "Case studies", "Team", "Insights"] },
  { id: "saas", label: "SaaS / tech startup", re: /\b(saas|startup|app|software|platform|ai product|ai startup|tech|api product|developer tool|mobile app)\b/, pages: ["Features", "Pricing", "Integrations", "Changelog"] },
  { id: "security", label: "Security services", re: /\b(security (services|agency|guards?)|guards?|surveillance|bouncers?)\b/, pages: ["Services", "Clients", "Training", "Get a quote"] },
  { id: "printing", label: "Printing / signage", re: /\b(printing|printers?|signage|packaging|labels?|flex|merch(andise)?)\b/, pages: ["Products", "Capabilities", "Samples", "Get a quote"] },
  { id: "religious", label: "Temple / religious", re: /\b(temple|church|mosque|masjid|gurudwara|mandir|ashram|spiritual|astrolog\w*|vastu|pooja|puja)\b/, pages: ["About", "Events & festivals", "Timings", "Donate"] },
  { id: "ngo", label: "Non-profit", re: /\b(ngo|non-?profit|charity|charitable|foundation|charitable trust|volunteer\w*|social cause|csr)\b/, pages: ["Our cause", "Impact", "Get involved", "Donate"] },
  { id: "community", label: "Club / community", re: /\b(club|association|society|community|alumni|rotary|lions club|chamber of commerce|federation)\b/, pages: ["About", "Events", "Members", "Join"] },
  { id: "political", label: "Public figure / campaign", re: /\b(politic\w*|election campaign|political campaign|mla|councillor|candidate|manifesto)\b/, pages: ["About", "Vision", "Work done", "Volunteer"] },
  { id: "government", label: "Institution / government", re: /\b(government|municipal\w*|panchayat|department|public sector|psu)\b/, pages: ["About", "Services", "Notices", "Contact"] },
  { id: "gaming", label: "Gaming / esports", re: /\b(gaming|esports?|game studio|games?|arcade|gaming caf[eé])\b/, pages: ["Games", "Tournaments", "Community", "Press kit"] },
  { id: "entertainment", label: "Entertainment / venue", re: /\b(venue|cinema|theatre|theater|amusement|water park|bowling|escape room|trampoline|kids play)\b/, pages: ["Experiences", "Packages", "Events", "Visit"] },
  { id: "sports", label: "Sports team / league", re: /\b(sports? team|league|tournament|football|cricket|badminton|tennis|turf)\b/, pages: ["Team", "Fixtures", "Facilities", "Join"] },
  { id: "energy", label: "Energy / environment", re: /\b(solar|renewable|energy|recycl\w+|waste management|environment\w*|sustainab\w+|green tech)\b/, pages: ["Solutions", "Projects", "Savings", "Get a quote"] },
  { id: "pets", label: "Pet products", re: /\b(pet food|pet products|pet store)\b/, pages: ["Products", "About", "Stockists", "Contact"] },
  { id: "wellness", label: "Wellness / nutrition", re: /\b(wellness|nutrition\w*|dietitian|diet|weight loss|naturopath\w*)\b/, pages: ["Programs", "Approach", "Success stories", "Book a consult"] },
  { id: "eventvenue", label: "Event / conference", re: /\b(conference|summit|meetup|hackathon|expo|festival|fest|exhibition|webinar)\b/, pages: ["Agenda", "Speakers", "Venue", "Register"] },
  { id: "product", label: "Product / D2C brand", re: /\b(d2c|brand|products? launch|our product|skincare brand|beverage|snacks?)\b/, pages: ["Products", "Our story", "Ingredients", "Where to buy"] },
];

export type Estimate = {
  type: string;
  industry?: string;
  features: { id: string; label: string; note?: string }[];
  pages: string[];
  pageCount: number;
  weeks: [number, number];
  complexity: number;
  complexityLabel: "Simple" | "Moderate" | "Advanced" | "Complex";
  sizeOption: string;
  timelineOption: string;
  confidence: number;
  summary: string;
  notes: string[];
  /** Working days per stage, in order: how the timeline is made up */
  phases: { id: string; label: string; days: number }[];
  /** Scope band the quote will sit in (no amounts: the team writes every quote) */
  tier: "Starter" | "Standard" | "Extended" | "Bespoke";
  /** What moves the quote up or down for this project, most important first */
  drivers: string[];
  /** Questions worth answering before the call, so the quote is exact */
  questions: string[];
};

const NEGATION = /\b(?:no|without|remove|skip|drop|(?:do ?n['’]?t|do not) (?:need|want)|no need (?:for|of))\b\s+(?:any |a |an |the )?([^.,;!?\n]*?)(?=$|[.,;!?\n]|\b(?:but|instead|with)\b)/gi;

/** "No blog", "without animations", "remove the gallery" → features the visitor does not want. */
function splitNegations(raw: string) {
  const dropped = new Set<string>();
  const kept: string[] = [];
  // Each line is one message; a later line can bring something back that an earlier one removed.
  for (const line of raw.split("\n")) {
    const positive = line.replace(NEGATION, (all: string, what: string) => {
      // "no logo", "no content" or "no photos" means they need it, not that they don't want it
      if (/^(logo|content|photos?|images?|text|copy|website|site)\b/i.test(what) && /^(no|without|do)/i.test(all)) return all;
      const hits = FEATURES.filter((f) => f.re.test(what.toLowerCase()));
      if (!hits.length) return all;
      hits.forEach((f) => dropped.add(f.id));
      return " ";
    });
    FEATURES.forEach((f) => dropped.has(f.id) && f.re.test(positive.toLowerCase()) && dropped.delete(f.id));
    kept.push(positive);
  }
  return { kept: kept.join("\n"), dropped };
}

/** Useful additions this plan does not have yet, phrased as things the visitor can tap. */
export function nextIdeas(e: Estimate) {
  const has = new Set(e.features.map((f) => f.id));
  const visits = /clinic|health|dental|salon|beauty|fitness|gym|vet|eye|counsel|wellness|restaurant|caf|hotel/i.test(e.industry ?? "");
  const ideas: [string, string][] = [
    ["chat", "Add a WhatsApp button"],
    ["gallery", "Add a photo gallery"],
    ["testimonials", "Add customer reviews"],
    ["maps", "Add a map"],
    ["blog", "Add a blog"],
    ["i18n", "Add a Hindi version"],
    ["motion", "Add premium animations"],
  ];
  if (visits) ideas.unshift(["booking", "Add online bookings"]);
  return ideas.filter(([id]) => !has.has(id)).slice(0, 3).map(([, label]) => label);
}

/** Does this message describe a project? `semanticFeatures` = features the on-device model recognised. */
export function hasProjectSignal(text: string, semanticFeatures = 0) {
  const t = text.toLowerCase();
  if (/\b(website|site|page)\b.*\b(chahiye|banana|banani|banwana|banwani|banao|bana do)\b/.test(t)) return true; // Hinglish
  const f = FEATURES.filter((x) => x.re.test(t)).length;
  const i = INDUSTRIES.some((x) => x.re.test(t));
  const intent = /\b(need|want|looking for|build|create|make|planning|require)\b.*\b(website|site|store|page|app|portfolio|shop)\b/.test(t);
  const question = /\?\s*$/.test(t) || /^(how|what|when|why|who|which|do|does|can|could|is|are|will|would|should)\b/.test(t.trim());
  const described = !question && semanticFeatures >= 1 && t.split(/\s+/).length >= 5;
  return intent || f >= 2 || described || (i && /\b(website|site|for (my|our))\b/.test(t));
}

/**
 * @param raw       the visitor's description
 * @param semantic  feature ids the on-device model recognised from meaning ("guests reserve a table" → booking)
 */
export function analyzeProject(raw: string, semantic: string[] = []): Estimate {
  const { kept, dropped } = splitNegations(raw);
  const sem = new Set(semantic.filter((id) => !dropped.has(id)));
  // an appointment is not a product: "salon with online booking" must not become a shop
  if (FEATURES.some((f) => f.id === "booking" && f.re.test(kept.toLowerCase()))) sem.delete("shop");
  const t = ` ${kept.toLowerCase().replace(/\s+/g, " ")} `;
  // "ten pages" → "10 pages"
  const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20 };
  const tn = t.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty)(?=\s*(-|to)?\s*\w*\s*pages?\b)/g, (w) => String(WORDS[w]));

  // Project type
  let type = "Business website";
  if (/\b(landing page|single page|one page|one-page|campaign|launch page|waitlist)\b/.test(t)) type = "Landing page";
  if (/\b(portfolio|photographer|artist|personal (brand|website)|resume|cv)\b/.test(t)) type = "Portfolio";
  if (/\b(redesign|revamp|outdated|old website|existing (website|site)|refresh|rebuild)\b/.test(t)) type = "Website redesign";
  // We build static websites only — app requests become a static site wired to third-party tools
  const wantsApp = /\b(web ?app(lication)?|saas platform|custom software|crm system|erp)\b/.test(t);

  const industry = INDUSTRIES.find((i) => i.re.test(t));
  const features = FEATURES.filter(
    (f) => !dropped.has(f.id) && (f.re.test(t) || sem.has(f.id)) && !(f.id === "shop" && !sem.has("shop") && !/\b(sell|cart|checkout|products?|catalog(ue)?|shop|store|e-?commerce)\b/.test(t))
  );

  // Pages
  // the latest page count wins, so "make it 8 pages" updates an earlier number
  const pageMatch = [...tn.matchAll(/(\d{1,2})\s*(-|to)?\s*(\d{1,2})?\s*pages?/g)].at(-1);
  const core = type === "Landing page" ? ["Single landing page"] : ["Home", "About", "Services", "Contact"].filter((p) => p !== "Services" || !industry?.pages.some((x) => /^(services|treatments|menu)\b/i.test(x)));
  const extra = industry && type !== "Landing page" ? industry.pages : [];
  const featurePages: string[] = [];
  if (features.some((f) => f.id === "blog")) featurePages.push("Blog");
  if (features.some((f) => f.id === "shop")) featurePages.push("Products", "Product details");
  const pages = Array.from(new Set([...core, ...extra, ...featurePages]));
  let pageCount = pageMatch ? Math.max(1, parseInt(pageMatch[3] || pageMatch[1], 10)) : pages.length;
  if (type === "Landing page" && !pageMatch) pageCount = 1;

  const includedPages = type === "Landing page" ? 1 : 5;
  const extraPages = Math.max(0, pageCount - includedPages);

  // Timeline
  const baseDays = type === "Landing page" ? 7 : 12;
  const days = baseDays + features.reduce((s, f) => s + f.days, 0) + extraPages;
  // (the phase breakdown below sums to roughly the same working days)
  const wLow = Math.max(1, Math.round(days / 6));
  const wHigh = Math.max(wLow + 1, Math.round((days * 1.4) / 6));

  // Complexity
  const complexity = Math.min(100, 12 + features.reduce((s, f) => s + f.weight, 0) + extraPages * 3 + (wantsApp ? 15 : 0));
  const complexityLabel = complexity < 30 ? "Simple" : complexity < 55 ? "Moderate" : complexity < 80 ? "Advanced" : "Complex";

  const sizeOption = pageCount <= 1 ? sizes[0] : pageCount <= 5 ? sizes[1] : pageCount <= 10 ? sizes[2] : sizes[3];
  const timelineOption = wHigh <= 2 ? timelines[1] : wHigh <= 4 ? timelines[2] : wHigh <= 12 ? timelines[3] : timelines[4];

  const signals = features.length + (industry ? 1 : 0) + (pageMatch ? 1 : 0) + (type !== "Business website" ? 1 : 0);
  const confidence = Math.min(0.95, 0.35 + signals * 0.12 + Math.min(0.2, raw.length / 600));

  // How the timeline is made up, stage by stage (working days)
  const featureDays = features.reduce((s, f) => s + f.days, 0);
  const designHeavy = features.some((f) => ["motion", "branding"].includes(f.id));
  const phases = [
    { id: "discover", label: "Discovery & plan", days: type === "Landing page" ? 1 : 2 },
    { id: "design", label: "Design", days: (type === "Landing page" ? 2 : 4) + Math.ceil(extraPages / 2) + (designHeavy ? 2 : 0) },
    { id: "build", label: "Build & features", days: (type === "Landing page" ? 3 : 4) + featureDays + Math.floor(extraPages / 2) },
    { id: "launch", label: "Testing & launch", days: type === "Landing page" ? 1 : 2 },
  ];

  const tier: Estimate["tier"] = complexity < 30 && pageCount <= 5 ? "Starter" : complexity < 55 && pageCount <= 8 ? "Standard" : complexity < 80 && pageCount <= 15 ? "Extended" : "Bespoke";

  // What shapes the quote, biggest first
  const drivers: string[] = [];
  if (pageCount > includedPages) drivers.push(`${pageCount} pages (${extraPages} beyond the usual ${includedPages})`);
  features
    .filter((f) => f.weight >= 6)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 3)
    .forEach((f) => drivers.push(f.label.replace(/\s*\(.*?\)/g, "")));
  if (wantsApp) drivers.push("App-like features through third-party tools");
  if (type === "Website redesign") drivers.push("Moving content from the existing site");
  if (!drivers.length) drivers.push(type === "Landing page" ? "A single focused page keeps the scope tight" : "Core pages only: the most straightforward scope");

  const has = (id: string) => features.some((f) => f.id === id);
  const questions: string[] = [];
  if (!pageMatch && type !== "Landing page") questions.push("Which pages do you definitely need at launch?");
  if (!has("copy")) questions.push("Do you have the text and photos ready, or should we help write them?");
  if (has("booking")) questions.push("Do you already use a booking tool we should connect?");
  if (has("shop")) questions.push("Roughly how many products, and how should people order them?");
  if (has("i18n")) questions.push("Which languages, and who will provide the translations?");
  if (!industry) questions.push("What does your business do, and who is the site for?");
  questions.push("Do you have a launch date in mind?");

  const notes: string[] = [];
  if (wantsApp)
    notes.push("We build static websites only — no custom web apps, databases or backends. We'll craft the website and connect trusted third-party tools for app-like features, or point you to a partner for full custom software.");
  features.forEach((f) => f.note && notes.push(f.note));

  // "Bookings / appointments" → "bookings"; keeps names like WhatsApp as written
  const plain = (label: string) => {
    const short = label.replace(/\s*\(.*?\)/g, "").split(" / ")[0];
    return /^(WhatsApp|FAQ|SEO|360)/.test(short) ? short : short.charAt(0).toLowerCase() + short.slice(1);
  };
  const names = features.filter((f) => !["forms", "faq", "speed"].includes(f.id)).map((f) => plain(f.label)).slice(0, 4);
  const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : (names[0] ?? "");
  const summary = `${type}${list ? ` with ${list}` : ""}.`;

  return {
    type,
    industry: industry?.label,
    features: features.map(({ id, label, note }) => ({ id, label, note })),
    pages,
    pageCount,
    weeks: [wLow, wHigh],
    complexity,
    complexityLabel,
    sizeOption,
    timelineOption,
    confidence,
    summary,
    notes,
    phases,
    tier,
    drivers,
    questions: questions.slice(0, 3),
  };
}

export function estimateToText(e: Estimate) {
  return `Here's a starting plan: **${e.summary}**\n${e.pageCount === 1 ? "One focused page" : `Around ${e.pageCount} pages`}, roughly **${e.weeks[0]}–${e.weeks[1]} weeks** from kick-off to launch. That's a **${e.tier}** scope; what shapes your quote most: ${e.drivers.slice(0, 2).join("; ").toLowerCase()}.${e.notes.length ? `\n\nGood to know: ${e.notes[0]}` : ""}`;
}
