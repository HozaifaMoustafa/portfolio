/*
 * "Start a project" (/start): which of Hozaifa's projects is closest to a visitor's field.
 *
 * It runs in the browser with plain word matching: no AI, no cost, nothing sent until the form is.
 * Rules: every reason must be true of the project (see projects.ts and about.ts), and a field Hozaifa
 * hasn't worked in says so instead of pretending. `ideas` are suggestions, never past work.
 */

export type NeedId = "collect" | "dashboard" | "predict" | "ai" | "app";

export const NEEDS: { id: NeedId; label: string }[] = [
  { id: "collect", label: "Collect and clean data" },
  { id: "dashboard", label: "See it in a dashboard" },
  { id: "predict", label: "Predict or recommend" },
  { id: "ai", label: "AI agents or search over documents" },
  { id: "app", label: "A web app people log in to" },
];

type Example = { title: string; href: string; image?: string; logo?: string; needs: Partial<Record<NeedId, string>> };

/** What each project proves, per need. The text finishes the card when the field itself isn't a match. */
export const EXAMPLES: Record<string, Example> = {
  "upheal-rag": {
    title: "UpHeal: clinical RAG planner",
    href: "/work/upheal-rag",
    image: "/work/upheal-rag-cover.png",
    needs: { ai: "A chain of AI agents that answers from 26,538 passages of clinical text.", collect: "24 clinical texts in PDF, turned into a tagged, searchable library." },
  },
  "nyc-taxi-weather": {
    title: "NYC taxi × weather pipeline",
    href: "/work/nyc-taxi-weather",
    image: "/work/nyc-taxi-weather-cover.png",
    needs: { collect: "46 million raw rows, checked and cleaned by a pipeline that runs every month.", dashboard: "A public dashboard you can filter by month and borough." },
  },
  "stc-tv": {
    title: "STC TV viewing analytics",
    href: "/work/stc-tv",
    image: "/work/stc-tv-cover.png",
    needs: { predict: "A week-ahead forecast and five recommenders, tested against simple baselines.", dashboard: "An interactive dashboard over 14 months of viewing.", collect: "A broken export, audited and rebuilt from its raw sessions." },
  },
  "samsung-reviews": {
    title: "What makes Samsung phone buyers unhappy",
    href: "/work/samsung-reviews",
    image: "/work/samsung-reviews-cover.png",
    needs: { ai: "Five ways to find unhappy buyers from what they write, tested against each other.", dashboard: "A dashboard of what buyers complain about, by phone and year." },
  },
  "media-monitoring": {
    title: "Arabic media-monitoring platform",
    href: "/work/media-monitoring",
    image: "/work/media-monitoring-cover.png",
    needs: { ai: "Arabic language models that link articles to people and score how readers react.", collect: "News, YouTube and Facebook collected by workers that scale out.", app: "A client product: API, dashboard and PDF reports sent on WhatsApp." },
  },
  "live-wiki-edits": {
    title: "Live Wikipedia edits",
    href: "/work/live-wiki-edits",
    image: "/work/live-wiki-edits-cover.png",
    needs: { collect: "A live stream that loses nothing and counts nothing twice, even after a crash." },
  },
  paytrack: {
    title: "PayTrack",
    href: "/work/paytrack",
    image: "/work/paytrack-cover.png",
    needs: { app: "A full web app with accounts, payments, PDF invoices and reminders, built with a friend.", dashboard: "A dashboard that opens with the one number that matters." },
  },
  arcay: {
    title: "Arcay: AI-agent booking system",
    href: "/about",
    logo: "/logos/dark/arcay.webp",
    needs: { ai: "The AI-agent booking system I built for Arcay, a company in KSA." },
  },
  roadmaps: {
    title: "Data analysis roadmap",
    href: "/roadmaps/data-analysis",
    needs: { app: "A short chat that reshapes a course around each learner. It runs on this site." },
  },
};

export type Domain = {
  id: string;
  label: string;
  /** Lowercase words and word starts, English and Arabic, that point to this field. */
  words: string[];
  /** Closest first: a project and why it is close. */
  close: { id: keyof typeof EXAMPLES; why: string }[];
  /** Have I built in this field itself? False shows an honest line above the cards. */
  direct: boolean;
  ideas: [string, string];
};

export const DOMAINS: Domain[] = [
  {
    id: "health",
    label: "Health",
    words: ["health", "clinic", "hospital", "medic", "doctor", "patient", "pharma", "therap", "dentist", "dental", "nurs", "psych", "lab test", "صح", "طب", "مستشف", "عياد", "صيدل", "دكتور", "مريض", "مرضى", "دواء", "أدوي", "ادوي", "نفسي"],
    direct: true,
    close: [
      { id: "upheal-rag", why: "Same field: mental health. It reads clinical texts and flags risk in English and Arabic." },
      { id: "arcay", why: "Close to clinic appointments: an AI agent that handles bookings." },
    ],
    ideas: ["Answer staff questions from our own guidelines and files", "See bookings, no-shows and busy hours in one place"],
  },
  {
    id: "media",
    label: "Media and news",
    words: ["media", "news", "journal", "press", "tv", "televis", "stream", "film", "movie", "video produc", "videos", "youtube", "content", "social", "marketing", "brand", "pr agency", "advert", "podcast", "telecom", "اعلام", "إعلام", "أخبار", "اخبار", "صحاف", "تلفزيون", "سوشيال", "تسويق", "اعلان", "إعلان", "أفلام", "افلام", "محتوى", "اتصالات"],
    direct: true,
    close: [
      { id: "media-monitoring", why: "Same field: it follows how 800+ public figures are covered across Arabic news and social media." },
      { id: "stc-tv", why: "Same field: what a million TV sessions say about viewers, and what to suggest next." },
      { id: "live-wiki-edits", why: "Close to live coverage: a live feed, with half of its events stored in under a second." },
    ],
    ideas: ["Know what is said about us in Arabic, every day", "Suggest the next thing each viewer or reader will like"],
  },
  {
    id: "transport",
    label: "Transport and delivery",
    words: ["transport", "deliver", "logistic", "shipping", "shipment", "taxi", "ride", "fleet", "driver", "courier", "warehouse", "supply chain", "truck", "travel", "airline", "نقل", "توصيل", "شحن", "لوجست", "تاكس", "سواق", "سائق", "مخزن", "مخازن", "اسطول", "أسطول", "سفر"],
    direct: true,
    close: [
      { id: "nyc-taxi-weather", why: "Same field: a full year of taxi rides, and how rain and snow change demand." },
      { id: "live-wiki-edits", why: "Close to live tracking: a stream that survives a crash without losing an event." },
    ],
    ideas: ["See demand by hour and area, updated on its own", "Warn us when a day looks unusual"],
  },
  {
    id: "retail",
    label: "Shops and e-commerce",
    words: ["shop", "store", "retail", "commerce", "ecommerce", "e-commerce", "sell", "sales", "product", "fashion", "clothes", "cloth", "grocery", "supermarket", "restaurant", "cafe", "coffee", "food", "customer", "متجر", "محل", "بيع", "مبيعات", "تجارة", "ملابس", "سوبر", "مطعم", "كافيه", "قهوة", "أكل", "اكل", "عملاء", "منتج"],
    direct: false,
    close: [
      { id: "stc-tv", why: "The same question in another field: what does each person want next? Tested against what is simply trending." },
      { id: "nyc-taxi-weather", why: "The same question in another field: what makes demand go up or down?" },
      { id: "samsung-reviews", why: "Close to shops: what buyers complain about, in 2,626 product reviews." },
      { id: "media-monitoring", why: "Close to reviews: it reads what people write in Arabic and scores how they feel." },
    ],
    ideas: ["One dashboard for sales, stock and best sellers", "Suggest products to each customer"],
  },
  {
    id: "education",
    label: "Education",
    words: ["educat", "school", "universit", "student", "teach", "course", "academy", "learn", "training", "tutor", "kids", "تعليم", "مدرس", "جامع", "طالب", "طلاب", "طلبة", "كورس", "اكاديم", "أكاديم", "تدريب", "دروس"],
    direct: true,
    close: [
      { id: "roadmaps", why: "Same field: I teach data analysis, and this tool turns the course into a personal plan." },
      { id: "upheal-rag", why: "Close in shape: a short questionnaire becomes a plan built from trusted sources." },
    ],
    ideas: ["Spot students who are falling behind early", "Answer questions from our own course material"],
  },
  {
    id: "finance",
    label: "Finance and payroll",
    words: ["financ", "bank", "payroll", "salar", "account", "invoice", "payment", "fintech", "insur", "tax", "loan", "invest", "hr", "مالي", "بنك", "بنوك", "مرتب", "رواتب", "راتب", "محاسب", "فاتور", "فواتير", "دفع", "مدفوعات", "تأمين", "تامين", "ضرايب", "ضرائب", "استثمار", "موارد بشر"],
    direct: true,
    close: [
      { id: "paytrack", why: "Same field: it checks hours worked against salary paid, and shows what is still owed." },
      { id: "nyc-taxi-weather", why: "Close to bookkeeping: automatic checks stop bad or repeated rows before anyone sees a total." },
    ],
    ideas: ["Match payments with invoices and list what is missing", "A monthly report that builds itself"],
  },
  {
    id: "property",
    label: "Real estate and architecture",
    words: ["real estate", "property", "propert", "architect", "construct", "building", "engineering office", "interior", "housing", "apartment", "rent", "hotel", "عقار", "معمار", "مقاول", "بناء", "مباني", "هندس", "ديكور", "شقق", "شقة", "إيجار", "ايجار", "فندق", "فنادق"],
    direct: true,
    close: [
      { id: "arcay", why: "Same field: Arcay Studio is an AI agent for architectural engineering, and I built its booking system." },
      { id: "nyc-taxi-weather", why: "Close to pricing by area: a year of records, compared across zones and months." },
    ],
    ideas: ["An agent that answers clients and books visits", "Compare prices by area and month"],
  },
  {
    id: "public",
    label: "Government and research",
    words: ["government", "ministry", "public sector", "ngo", "nonprofit", "non-profit", "charity", "politic", "policy", "research", "survey", "legal", "law", "حكوم", "وزار", "جمعي", "خيري", "سياس", "بحث", "أبحاث", "ابحاث", "قانون", "محام", "استبيان"],
    direct: true,
    close: [
      { id: "media-monitoring", why: "Same field: public figures, followed across Arabic news and social media." },
      { id: "upheal-rag", why: "Close to research: answers that come from a fixed library of texts, not from the model's memory." },
      { id: "nyc-taxi-weather", why: "Same field: public city data, with an honest range on every answer." },
    ],
    ideas: ["Search years of documents by asking a question", "A public dashboard people can explore"],
  },
];

const clean = (s: string) => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/\s+/g, " ").trim();

/** Does the text contain a word that starts with `w`? Arabic may carry a prefix (ال، و، لل، ب، ل). */
function has(text: string, w: string) {
  const esc = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Two- and three-letter English words must match whole ("hr", "tv", "law", "tax").
  const end = /^[a-z]{1,3}$/.test(w) ? "(?![a-z])" : "";
  return new RegExp(`(?:^|[^\\p{L}])(?:وال|بال|لل|ال|و|ب|ل)?${esc}${end}`, "u").test(text);
}

/** The field that matches best, by id or by the visitor's own words. Null when nothing matches. */
export function matchDomain(input: string): Domain | null {
  const text = clean(input);
  if (!text) return null;
  const exact = DOMAINS.find((d) => d.id === text || d.label.toLowerCase() === text);
  if (exact) return exact;
  let best: Domain | null = null;
  let top = 0;
  for (const d of DOMAINS) {
    const score = d.words.reduce((n, w) => n + (has(text, w) ? w.length : 0), 0);
    if (score > top) [best, top] = [d, score];
  }
  return best;
}

/** The field a project page sends a visitor to /start with: the one where it is the closest match. */
export const startHref = (slug: string) => {
  const d = DOMAINS.find((d) => d.close[0].id === slug);
  return d ? `/start?domain=${d.id}` : "/start";
};

export type Suggestion = { id: string; title: string; href: string; image?: string; logo?: string; why: string };

/** Up to three projects: the field first, then what the visitor needs it to do. */
export function suggest(domain: Domain | null, needs: NeedId[]): Suggestion[] {
  const scored = Object.entries(EXAMPLES).map(([id, e], order) => {
    const at = domain?.close.findIndex((c) => c.id === id) ?? -1;
    const met = needs.filter((n) => e.needs[n]);
    const score = (at >= 0 ? 10 - at * 2 : 0) + met.length * 3;
    const why = at >= 0 ? domain!.close[at].why : met.length ? e.needs[met[0]]! : "";
    return { id, title: e.title, href: e.href, image: e.image, logo: e.logo, why, score, order };
  });
  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, 3)
    .map(({ id, title, href, image, logo, why }) => ({ id, title, href, image, logo, why }));
}
