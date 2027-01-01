# How the site is built

One section per part of the site. Update the section when the part changes; history belongs in git, not here.

Design rules are in [`DESIGN.md`](../DESIGN.md), lasting decisions in [`decisions.md`](decisions.md).

## Stack

- **Next.js 16.5** (App Router, TypeScript, Turbopack), **React 19.3**
- **Tailwind CSS v4**: tokens live in `src/app/globals.css` under `@theme inline`
- **GSAP 3.15** + `@gsap/react` (`useGSAP`) + ScrollTrigger
- **Lenis** smooth scroll, driven by the GSAP ticker (`src/components/SmoothScroll.tsx`)
- **three 0.187**, **@react-three/fiber 9.8**, **drei 10.7**
- Fonts via `next/font`: Fraunces (headings), Inter (body), JetBrains Mono (code and data only)

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # must pass before every push
npx tsc --noEmit
```

## File map

```
src/app/
  layout.tsx          fonts, metadata, theme color
  not-found.tsx       404 page
  page.tsx            landing page: SmoothScroll, Nav, Hero, Intro, Pipeline, Work, Teaching, Contact
  about/page.tsx      About: short bio, experience timeline, leadership and education, resume downloads
  work/               /work index and /work/[slug] case studies
  showcase/           /showcase (student projects, filters, how to submit) and /showcase/[slug] entry pages
src/content/showcase.ts   SHOWCASE entries, DOMAINS, TOOLS, embedSrc() allowlist (see "How the student showcase works")
src/components/showcase/
  ShowcaseIndex.tsx   domain/tool filter chips + card grid, or the empty state (entries passed in from getShowcase)
  SubmitForm.tsx      the student submission form (/showcase/submit)
src/app/admin/        private review page for submissions (password: ADMIN_PASSWORD)
src/lib/db.ts, showcase-db.ts, admin-auth.ts   MongoDB client, showcase data, admin session + rate limits
src/lib/notes-db.ts, media.ts, to-webp.ts       notes data, image serving rules (/media/[id]), browser image shrink
src/app/notes/        /notes, /notes/[slug], /notes/rss.xml
src/app/lab/, src/lib/lab/, src/components/lab/, src/content/lab.ts   the Lab and the CSV checker
src/components/admin/ AdminShell (tabs + login gate), SubmissionsQueue, NoteEditor, LoginForm
  Embed.tsx           click-to-load sandboxed iframe with optional cover image
src/components/sky/
  WorkSky.tsx         star wheel (on /work): a planisphere, disciplines on the rim, projects as constellations (figures.ts); turns by filter or by dragging
  SkyBackdrop.tsx     the 3D depth layer behind it (R3F star field, pointer parallax), lazy and GPU-gated like the hero
src/lib/canRun3D.ts   shared check: real GPU, no data-saver (?3d=1 forces it)
  globals.css         Desert Night tokens, reduced-motion rules
  icon.svg, apple-icon.png
src/components/
  Nav.tsx             client header: scroll background, skip link; exports EMAIL. Links and phone menu in components/nav/
  SmoothScroll.tsx    Lenis + ScrollTrigger sync (off under reduced motion)
  Intro.tsx           word-by-word scrubbed sentence
  Pipeline.tsx        pinned scroll story: source → pipeline → model → product
  Contact.tsx         email + copy button, GitHub link, footer; exports GITHUB
  Work.tsx            featured project cards (link to GitHub, live stars), or the empty state
  Reviews.tsx         home-page reviews from src/content/reviews.ts (1 = featured quote, 2+ = grid)
src/content/
  projects.ts         featured projects (real, approved work only); stars via src/lib/github.ts
  hero/Hero.tsx       DOM side: copy, GSAP timeline, scroll scrub, poster, measuring
  hero/HeroScene.tsx  WebGL side: star field + the 3D mark
src/lib/
  heroState.ts        shared mutable numbers GSAP writes and the scene reads
  markGeometry.ts     the brand mark's points (vane, shaft, quill, stems, nodes)
  site.ts             SITE: live URL, name, tagline, description, GitHub. Change the URL here when a domain is connected.
src/app/ (SEO)
  opengraph-image.png the link-preview image (1200 × 630), made by scripts/make-og-image.js; alt text in opengraph-image.alt.txt
  robots.ts           allows crawling on the live site, blocks Vercel preview deployments
  sitemap.ts          list of pages for search engines (add new pages here)
public/brand/         mark SVGs, favicon
public/resume/        resume PDFs copied from the resume repo (technical + teaching). Re-copy after every resume change.
scripts/screenshot-hero.js       Playwright check of the hero (desktop + phone)
scripts/screenshot-pipeline.js   Playwright check of the pipeline section (scroll states, reduced motion, phone)
scripts/showcase-form.gs         Google Apps Script that builds the student showcase submission form (run at script.google.com)
scripts/make-og-image.js         draws src/app/opengraph-image.png from the brand mark (re-run if name, tagline or mark change)
```

## How the hero works

1. `Hero.tsx` decides after the page is idle (`requestIdleCallback`) whether to load the 3D scene. `canRun3D()` says no for software renderers (SwiftShader, llvmpipe: no real GPU) and data-saver mode; those devices get `mark-night-transparent.svg` fading in instead. Otherwise `HeroScene` loads with `next/dynamic({ ssr: false })`. Add **`?3d=1`** to the URL to force 3D (headless browsers and Lighthouse use software rendering).
2. The text rises in with a pure-CSS animation (`.hero-rise` in `globals.css`, staggered by `--i`), so it paints before JavaScript loads; don't move it back to GSAP (that held the page's first paint until hydration). A paused GSAP timeline tweens plain numbers on `heroState` (`assemble`: stars fly in, `stems`: stems grow, `feather`: the feather sweeps in and its shaft becomes the crossbar) and starts when the scene reports ready.
3. `HeroScene.tsx` reads `heroState` in `useFrame` every frame. React state is never updated per frame.
4. ScrollTrigger scrubs `heroState.scroll` 0 → 1 across the hero. The sky flies forward, the mark lifts and tilts, and the copy fades out by 40 % of the hero's height.
5. **Portrait screens:** `Hero.tsx` measures the free band between the nav and the copy (`bandTop`, `bandBottom`), and the scene scales the mark to fit inside it.
6. An IntersectionObserver sets `frameloop="never"` when the hero is off screen. `prefers-reduced-motion` calls `settleHero()`, which shows the finished state with no animation.

`markGeometry.ts` was generated from the brand geometry in the profile repo (`brand/source/geo.json`, 600 grid). Units are grid ÷ 100, centered on (305, 313), y up. Regenerate it if the mark ever changes; don't hand-edit it.

## How the pipeline section works

`Pipeline.tsx` is plain SVG + GSAP, no WebGL. Four stars sit at the centres of a 4-column grid, so the SVG and the step text line up.

- **Desktop (≥ 768 px):** the section pins for 250 % of the viewport. One scrubbed tween drives `t` from 0 → 3; `place(t)` draws the path (stroke-dashoffset), moves the nine-point "dataset" along it and morphs its shape: scattered → grid → fitted curve → merged into the Product star, which then lights up. Each step's text brightens as the points arrive.
- **Phone:** not pinned. A vertical rail grows with scroll (`scaleY`) and each step fades up.
- **Reduced motion:** the finished state (full path, lit Product star, all steps visible).
- The step text describes the process only. No tools, clients or numbers are claimed; add real ones only when Hozaifa supplies them.

## How reviews work

`src/components/Reviews.tsx` sits on the home page between Teaching and Contact ("Kind words · In their words."). One review shows as a large featured quote; two or more switch to a grid of cards automatically.

First review (2026-12-19): **Sara Beshir, PhD**, Lecturer at MCIT Egypt, Hozaifa's teacher in the Data Analytics track (LinkedIn recommendation, 13 Dec 2024). The site shows a trimmed excerpt (her words, "…" for the cut) that avoids her misspelling of Hozaifa's name, and links to the full recommendation on LinkedIn. No photo.

**Asking for one:** Hozaifa sends **`/recommend`**, which opens `/ar/testimonial` on a phone set to Arabic and `/testimonial` otherwise (noindex, in no menu). The form (`TestimonialForm.tsx`, action `src/app/testimonial/actions.ts`) takes their words (30 to 700 characters), name, job, company, relation, LinkedIn and a private email, and needs a yes to publishing. It is saved to `reviews` as pending and emailed to Hozaifa. At **`/admin/reviews`** he publishes, hides or deletes it; the words can't be edited there. `getReviews()` in `src/lib/reviews-db.ts` joins them with `src/content/reviews.ts`. Arabic words are shown in Arabic.

A review that came another way goes in `src/content/reviews.ts`, with `consent: { date, via }`: when and how they agreed (never shown). Trim with "…", never rewrite.

Don't add Review structured data (JSON-LD): Google ignores self-hosted reviews of a person and can flag them.

## How "Start a project" works

**`/start`** is for someone who wants a project built: two questions (field, what it should do), then up to three of Hozaifa's closest projects with the reason each is close, two ideas, and the contact form with the answers attached. Entry points: the nav button, a home section after Work (`src/components/home/StartTeaser.tsx`, a GET form to `/start?domain=…`), the end of every project page, the footer and the palette.

- **Matching:** `src/content/services.ts`. Plain word matching in the browser, English and Arabic, no AI and no cost. To add a field, add a `DOMAINS` entry; to add a project, add it to `EXAMPLES` and to the fields it is close to.
- **Honesty rules:** each reason must be true of the project. `direct: false` (Shops) or no match shows "I haven't built for … yet" above the cards. Ideas are suggestions, not past work. No prices, clients or results are promised.
- The answers go above the message (`context` in `ContactForm.tsx`) and arrive in /admin → Messages like any other message.
- `ContactForm` submits with `onSubmit`, not `action`: React empties a form after its action, so one wrong field used to wipe the whole message.

## Visits

Vercel Web Analytics (on since 2026-12-30, no cookies), through `src/components/Visits.tsx`. `/admin`, the student edit page and the email confirmation pages are not counted, and everything after `?` or `#` is removed except `utm_` tags. Counts are on the Analytics tab in Vercel.

## Arabic pages

`/ar/lab/resume-check`, `/ar/lab/clean-file`, `/ar/lab/dashboard-check`, `/ar/showcase/submit` and `/ar/showcase/edit` use the same components as the English pages. A component gets `t` from `useT()` (`src/components/lang.tsx`) and writes `t("English sentence")`; `src/lib/ar.ts` holds the Arabic under that sentence, and TypeScript stops the build when one is missing. Server answers go through `t.any()` and `AR_ANSWERS`: add a line there when you add an answer. The menu, the footer and `/showcase` are in English. `/students` opens the Arabic form when the phone's first language is Arabic. Share cards: `scripts/make-arabic-cards.js`.

## German page

`/de` is one page for companies in Germany: intro, the gallery, experience, degree, contact. Its words are in `src/content/de.ts` and `src/app/de/page.tsx`; the gallery takes them through its `words` prop. When a role in `about.ts` or a panel in `gallery/items.ts` changes, change its German too (a role with no German stops the build). The links lead to the English pages and say so.

## How the Lab works

**`/lab`** lists practical tools (`src/content/lab.ts`); each has a page under `src/app/lab/<slug>/`. Everything runs in the visitor's browser: no uploads, no logging.

- **CV checker** (`/lab/resume-check`, also the Lab section on the home page): opens a PDF (pdf.js), a .docx (mammoth) or pasted text on the visitor's device and shows the three most urgent fixes, what is in the file, the match with a posting, and each bullet. `src/lib/lab/read-cv.ts` turns the file into lines (columns, bullets, wrapped lines), `cv.ts` holds the checks and their `weight` (the order), `resume.ts` the bullet and posting rules. Rules come from `RESUME_GUIDE.md` in the resume repo. It never rewrites a bullet, guesses a number or gives a score, and never says a certain hiring program will reject a file. Arabic CVs get only the contact and file checks.
- **Dashboard checker** (`/lab/dashboard-check`, Arabic at `/ar/lab/dashboard-check`, linked from the project form): fifteen questions, and the three fixes that matter most. `src/lib/lab/dashboard.ts` holds the questions, their `weight` (the order) and what the file can answer; `pbix.ts` unpacks only the pages and visuals from a .pbix or .pbit, in the old `Report/Layout` and the newer page-folder format, and never the data. It gives no score and never judges the analysis. A chart with its title off is a note, not a fault, because a text box may name it. After a change: `node --experimental-strip-types scripts/test-dashboard.mts [files.pbix]`.
- **Inbox triage** (`/lab/inbox-triage`): the front door of personal-os. `src/lib/lab/capture.ts` is a port of `split_dictated()` and `parse_when()` in its `tools/_fomo.py`: change both together (992 test lines gave the same result on 2026-12-28). At most five commitments, saved in localStorage, and the Markdown download reads back with personal-os's own `parse_item()`.
- **Tools you run yourself** (`INSTALL_TOOLS` in `src/content/lab.ts`): personal-os, the resume template and Steal this portfolio need a coding agent and your own files, so the Lab links to GitHub.
- **Clean my file** (`/lab/clean-file`, Arabic at `/ar/lab/clean-file`; `/lab/data-quality` redirects here): an .xlsx or CSV in, a clean .xlsx (with a "What changed" sheet) or CSV out. 50 MB and 200,000 rows at most. The example is `src/content/lab-sample.ts`, fictional.
  - `src/lib/lab/clean.ts` holds the rules: `study()` reads the table once, `apply()` makes the clean rows for the visitor's ticks. `clean-file.ts` reads and writes files, `clean.worker.ts` keeps the file in a Web Worker, `FileCleaner.tsx` is the page.
  - **Only certain changes happen.** A date like 03/04 is read by the order the other dates in its column prove; if nothing proves it, the page asks. Numbers with a leading 0 (phones, codes) stay text. Mixed currencies stay text. Repeated rows go only if the table has an ID column. Different Arabic spellings (أ/ا, ة/ه) are offered, not done. The rest is listed under "Left for you".
  - It reads old Arabic Windows CSVs (windows-1256), Arabic digits, merged cells and a title above the table. Formulas become values; styles are not kept.
  - After a change to the rules: `node --experimental-strip-types scripts/test-clean.mts`.

## How case-study figures work

A case study can carry `figures` in `src/content/projects.ts`; each names the step it sits under (`data`, `method` or `shipped`). `src/components/figures/CaseFigure.tsx` draws them as server-rendered HTML (no JavaScript): `kind: "bars"` is small multiples (one panel per measure, own scale, `max: 100` for percentages), `kind: "meters"` is part of a whole. Notes show on hover or keyboard/tap focus; every figure has a "Show as a table" view and a source line.

- **Only numbers recorded in the project's own outputs.** STC uses `results/real_extract.json` from its repo (aggregates of a real run on the original files, Dec 2026): "How much of the data was there" under The data; "Movies vs. series, four ways" and "Which recommender finds something new?" under What shipped.
- No figure for UpHeal or media monitoring: no recorded series worth a chart yet. No line chart either: the only time series (STC Jan–Apr 2018) is missing 34 of 120 days, so monthly totals would mislead.
- One hue (feather) on night, labels on the axis instead of a legend, values in text colours (dataviz skill).

## How the now page works

`/now` says what Hozaifa is focused on at the moment. Text is Markdown, edited at **/admin/now** (tab "Now"), stored as one document `{_id: "now"}` in the `pages` collection: **Save draft** only updates `draft`; **Publish / Update live** copies it to `live`; **Unpublish** removes `live`.

- `getNow()` (`src/lib/now-db.ts`, cached, tag `now`) returns the live text, else the fallback in `src/content/now.ts` **only if `approved: true`**, else null. Null means `/now` is a 404 and is left out of the sitemap and the home footer.
- The fallback was drafted only from facts already on the site (about page, projects). It is `approved: false` until Hozaifa approves it. The admin editor starts from it.
- Keep it current: the taxi "week N of 23" and job lines go stale. Update the text (and `updated`) when they change.

## How notes work

Notes are short articles. Hozaifa writes them at **`/admin/notes`** (same password as the review page); they're saved in MongoDB (`notes`) and appear on **`/notes`**, **`/notes/<slug>`**, the RSS feed **`/notes/rss.xml`** and the sitemap as soon as they're published.

- **Writing:** "+ New note" creates a draft and opens the editor: title, summary (needed to publish; used on cards, search and sharing), tags (up to 6), and the body in Markdown with a live preview (tabs on phones). Ctrl/Cmd+S saves. Arabic works (`dir="auto"`). Images: the Image button, paste or drag-drop; they're shrunk to WebP in the browser and stored in `images` with `noteId`. The first image is the note's cover.
- **Articles from elsewhere:** `src/content/articles.ts` holds pieces Hozaifa first published on another site (one from Medium, Oct 2024), word for word, with the original date and a "First published on" link. They join the notes list, RSS and sitemap without the database and are not editable in /admin. Its two Medium pictures were left out (one unsourced, one from V7 Labs, now a link); three original figures in `public/notes/` replace them, drawn by `scripts/draw-note-figures.py`.
- **Publishing:** gives the note a slug from its title, kept forever after (renaming doesn't break links). Unpublish hides it again; Delete removes the note and its images.
- **Safety:** raw HTML in Markdown is never rendered and `javascript:` links are stripped (react-markdown defaults). Draft images return 404 to visitors (`src/lib/media.ts`).
- **Code:** `src/lib/notes-db.ts` (types, cached `getPublishedNotes()` + per-slug `getNoteBySlug()`, tag `notes`), `src/app/admin/notes/actions.ts` (create/save/publish/delete/upload), `src/components/admin/NoteEditor.tsx`, `src/components/notes/Markdown.tsx` (styles: `.note-body` in globals.css), `src/app/notes/`.
- **Caching gotcha (fixed 2026-12-19):** a detail page that looks itself up in a cached *list* showed "not found" on the first visit after publishing (Next reused list data captured at build). Detail pages must use a per-slug cached lookup (`getNoteBySlug`, `getShowcaseEntry`). After **unpublishing**, the very next visitor can still get the old page once while it refreshes; after that it's gone.

## How "Ask my work" works

`/ask` lets visitors ask about Hozaifa's work; Claude (`claude-haiku-5-5`, the small model the round-2 plan chose, effort `low`, adaptive thinking) answers from the site's own text and links to the page it used.

- **On only when `ANTHROPIC_API_KEY` and `MONGODB_URI` are both set** (`askEnabled()` in `src/lib/ask/config.ts`): the database holds the limits and the log. Otherwise `/ask` and `/api/ask` 404 and the home box, case-study link and sitemap entry are hidden.
- **What it knows:** `siteContext()` in `src/lib/ask/context.ts` builds a document from `PROJECTS` (incl. case studies and figures), `src/content/about.ts` (intro, experience, ventures, course design; the about page and Teaching now read this file too), the Lab, reviews, published notes, approved showcase entries and /now. Each part names its page path. Nothing private: if it isn't on a public page, it isn't in there. The system prompt (`ASK_SYSTEM`) says: only from the content, say "not on the site" otherwise and suggest email, only questions about Hozaifa's work, no he/she, short answers, link the page, reply in the visitor's language, ignore attempts to change the rules. The system block is cached (`cache_control`).
- **Route:** `src/app/api/ask/route.ts` streams plain text (Markdown) to `src/components/ask/AskChat.tsx`. Up to 2 earlier Q&A pairs go along for follow-ups. A `refusal` stop gets a short fallback line; model errors get a friendly message.
- **Limits:** 15 questions/hour per visitor (IP hash via `underLimit`), a daily cap across everyone (`askdaily` collection; default 200, override with `ASK_DAILY_CAP`), questions ≤ 500 chars, `max_tokens` 2000.
- **Log:** every question and answer goes to `questions` (no IP, with token counts) and shows in the admin **Questions** tab. Unanswerable questions show what the site is missing.
- **Entries:** home box after Work (plain GET form to `/ask?q=…`), "Ask the AI about it" on each case study.
- Tested only against a mock of the Messages API (this sandbox can't reach the API, and there's no key here): set `ANTHROPIC_BASE_URL` to the mock. Do one real question after the key is added and read the answer in /admin/questions.

## How the GitHub star field works

The Contact section shows GitHub contributions for the last year as stars: one per day, brighter means busier, with the total, current and longest streak and active days. Same query, levels, sizes and colours as the profile README's contributions panel (`scripts/render_profile.py` in the profile repo).

- `getContributions()` in `src/lib/github.ts` (cached daily) calls GitHub GraphQL with **`GITHUB_TOKEN`**, set in Vercel: a fine-grained token, public repositories, read-only. Without the token, or on any error, the block is hidden.
- `src/components/ContribStars.tsx`: plain SVG, a hover title per day, the last 22 weeks on phones, twinkle on the busiest days (static under reduced motion).
- `GITHUB_GRAPHQL_URL` is only for local tests against a mock (the cloud sessions' proxy refuses GraphQL).

## How email works (contact form, newsletter, alerts)

All email goes through Resend, called with `fetch` in `src/lib/email.ts` (no SDK). Env vars in Vercel:
- `RESEND_API_KEY` turns email on (set for Production on 2026-12-28; alerts tested on the live site). Hozaifa signs up at resend.com with hozaifa.dev@gmail.com and creates a key.
- `EMAIL_FROM` is `Hozaifa Moustafa <me@hozaifamoustafa.com>` (set for Production on 2026-12-31). The domain is verified in Resend and its DNS records are in Hostinger. Resend only sends: replies go to Hozaifa's Gmail (`reply_to`). Mail written to `me@` goes through ImprovMX (MX records in Hostinger), which forwards it to the same Gmail. When a mail record is added in Hostinger, it can delete the `_dmarc` record (`v=DMARC1; p=reject`): check it and add it back. Without it, mail goes from Resend's test sender, which only reaches the Resend account's own address, and emails to subscribers stay off.
- `ALERT_EMAIL` (optional) changes where alerts go; default is the site email. `RESEND_API_URL` is only for local tests against a mock.

Pieces:
- **Contact form** in the home Contact section (`src/components/ContactForm.tsx`, action `src/app/contact/actions.ts`). Honeypot + 3-second minimum + 5/hour per visitor. Saved to `messages`, emailed to Hozaifa with Reply-To set to the visitor, listed at **/admin/messages** (mark read, delete, reply). The mailto button always stays. Shown only when the DB is set. No separate `/contact` page: the home section is enough (the plan mentioned one).
- **Newsletter** box on `/notes` and each note (`src/components/notes/SubscribeBox.tsx`, actions in `src/app/subscribe/actions.ts`). Double opt-in: sign-ups are `pending` in `subscribers` until the person presses Confirm on `/subscribe/confirm?t=…` (a button, so email scanners can't confirm). `/subscribe/unsubscribe?t=…` deletes the address. Without `EMAIL_FROM`, sign-ups wait as pending; **/admin/subscribers** then shows a button to send each the confirmation email once the sender exists.
- **Emailing a note:** on a published note's admin page, "Email this note to N subscribers" sends title, summary and link (batch API, per-person unsubscribe link and `List-Unsubscribe` header). Only once per note (`emailedAt`).
- **Alerts:** new contact messages and new showcase submissions email Hozaifa. A failed alert never fails the visitor's action.
- Email builders live in `src/lib/newsletter.ts`, outside the `"use server"` files, so visitors can't call them to send mail.
- Tested with a mock Resend server (a small Node http server that logs requests; start the app with `RESEND_API_URL=http://localhost:3999`).

## How the roadmaps work

`/roadmaps` is a map of the data world: what every track shares, then three tracks. Only **data analysis** is built; data engineering and data science are dashed "Coming soon" cards (set `ready: true` in `TRACKS` once written). `/roadmaps/data-analysis` asks a few questions in a chat and reshapes the course path around the answers.

- **Credit:** the data analysis roadmap is by **Hozaifa Moustafa and Asma Magdy** (Hozaifa asked for joint credit on 2026-12-21; the course materials spell it "Magdy", Hozaifa typed "Magdi" once, so check with them if it should change). One constant, `DA_AUTHORS` in `src/content/roadmaps.ts`, feeds the track page, hub card, preview card and print. The Teaching card and the Ask context also say it.
- **Content:** `src/content/roadmaps.ts` holds the modules (tool, title, outcome, topics, guided hours, Windows-only flag), the capstone line per tool, `COURSE_PATH` and `TRACKS`. It is a summary of the private `roadmaps` repo (DA diploma + the private-client builder). Never link that repo or copy its datasets, answer keys or fictional company names.
- **Engine:** `src/lib/roadmap/engine.ts`, pure functions. Students and career switchers get the full course path (with "skip" or "review" per tool from their level); people who already work with data, and managers, get a short path built from what data they have and who they show it to. Hours = guided × 2 (capped on the short path); a deadline cuts the plan but always keeps the essentials and moves the rest to "Later". Mac users get a note on Windows-only modules. Answers are encoded as a short code in `?r=`, so a plan link can be shared and reopened.
- **Chat:** `src/components/roadmap/RoadmapGuide.tsx` (client). The last step is an optional free-text note, shown only when the DB and `ANTHROPIC_API_KEY` both exist.
- **AI tailoring:** `src/app/api/roadmap/route.ts` sends the answers, the current plan and the note to `ASK_MODEL` with structured output (`zodOutputFormat`, module ids as an enum), so the model can only add, drop or annotate real catalog modules and write a short intro. 20/hour per visitor, shares the Ask daily cap. Without the key, the plan is rules-only and works the same.
- **Logging:** every finished plan is saved to the `roadmaps` collection (answers, code, note, tailoring result, tokens; no IP). /admin → Roadmaps shows tallies and each plan with a "See their roadmap" link.
- **Print:** "Print or save as PDF" opens every "What it covers" section first, and print CSS turns the page light.

## How the student showcase works

Students submit at **`/showcase/submit`** (our own form, stored in **MongoDB Atlas**). Hozaifa reviews at **`/admin`** and approves; approved projects appear on `/showcase` with their own page `/showcase/<slug>` and a sitemap entry, automatically. The Google Form (`SITE.showcaseForm`) stays as a fallback link and is used for the submit button when the database isn't configured.

**Setup (Vercel → portfolio → Settings → Environment Variables, all environments):**
- `MONGODB_URI`: the Atlas connection string (`mongodb+srv://…`). Database name defaults to `portfolio` (override with `MONGODB_DB`). Atlas cluster: free M0 in AWS Singapore, next to the Vercel functions (`sin1`); Network Access must allow 0.0.0.0/0. Free M0 clusters pause after ~60 days with no connections; resume them in Atlas.
- `ADMIN_PASSWORD`: the only login for `/admin`. Changing it logs out every session. Never put either value in chat or git.
- Without `MONGODB_URI` everything degrades safely: the site builds, `/showcase` shows only `SHOWCASE` from `src/content/showcase.ts`, and the submit button goes to the Google Form.

**Code:**
- `src/lib/db.ts`: Mongo client singleton + indexes (`submissions` by status/date, unique `slug`; `ratelimits` with a 1-hour TTL).
- `src/lib/showcase-db.ts`: `SubmissionDoc`, `toEntry()` (DB doc → `ShowcaseEntry`; credit choice → names; link → embed kind), `getShowcase()` = hand-added `SHOWCASE` + approved DB entries, cached with `"use cache"` + `cacheTag("showcase")`.
- `src/app/showcase/submit/actions.ts`: server action with zod validation, honeypot field, 4-second minimum fill time, 60 submissions/hour per hashed IP (a class shares one), screenshot ≤ 1.5 MB (PNG/JPG/WebP; the browser shrinks it to WebP ≤ 1600 px first). `next.config.ts` raises the action body limit to 2 MB.
- `src/components/showcase/SubmitForm.tsx`: the form (submits via `startTransition`, not `<form action>`, so answers survive a validation error). `dir="auto"` on text fields for Arabic.
- `src/app/admin/`: password login (signed httpOnly cookie, 14 days, 10 tries/hour), queue of pending / live / rejected with Approve, Reject, Unpublish, Delete. Approving assigns a unique slug (never `submit`, `media` or `_`) and calls `updateTag("showcase")`, which refreshes `/showcase`, entry pages and the sitemap.
- `src/app/showcase/media/[id]/route.ts`: serves screenshots from the `images` collection; public only when the project is approved, otherwise admin-only (404 for everyone else).
- Emails are stored for replies and shown only on `/admin`; IPs are stored only as salted hashes for rate limits and expire after an hour.

**Tested (2026-12-19, local MongoDB 7 in Docker):** validation error keeps answers; pending entries hidden; wrong/right password; screenshot shrunk to 1600 px WebP; approve → card on `/showcase`, entry page with embed and "By Mona, Karim" (first-names credit), sitemap entry; email never in public HTML; pending screenshot 404 without login; `/admin` noindex and disallowed in robots.txt. To rerun: `sudo dockerd &`, `sudo docker run -d -p 27017:27017 mongo:7`, build with `MONGODB_URI=mongodb://localhost:27017 MONGODB_DB=portfolio_test ADMIN_PASSWORD=…`.

**Open to any student (2026-12-28, Hozaifa's decision):** the showcase is no longer only for course teams. `/showcase#join` ("Build a project with me", `JoinProject.tsx`) lets a student pick one of the six domains and send an idea; it arrives at `/admin/messages` headed "Student project / Domain: …". Hozaifa mentors and reviews, and every project page says "Mentored by Hozaifa Moustafa". The starter questions (`STARTERS`) are general ones written for the site, not the course briefs.

**The course files are confidential.** The form asks where the data is from: a public dataset (name + link, shown on the page), data the team made, or the course files. A project on the course files needs a screenshot and never gets a live frame or a link, because a published dashboard exposes the rows behind it. `toEntry()` enforces this. This replaces the older "Publish to web is fine because the data is fictional" rule below.

**Power BI projects (2026-12-28):** the link field takes the "Publish to web" link or the whole `<iframe>` code (`pastedLink()`). A workspace link or a `.pbix` file gets an explanation instead of a silent link-only page (`linkProblem()`, checked in the browser and on the server). The team sees the live frame in the form before sending, and `/admin` has "Check the live dashboard here" before approving. `src/lib/showcase-link.ts` decides which service a link belongs to. Tested end to end locally with a stand-in for app.powerbi.com; not yet with a real report.

**Adding an entry by hand** (rare, e.g. an older project): still possible in `SHOWCASE` in `src/content/showcase.ts` with a consent record; the rules below apply to both paths.

Rules: never link the course repo (`roadmaps`, private, has answer keys), and don't name the co-instructor without asking (exception: Hozaifa asked on 2026-12-21 that the roadmaps credit **Asma Magdy** jointly). Embeds load only on click, in a sandboxed iframe. Every entry page says where its data is from.

**Teams, CVs and the private link (2026-12-30, Hozaifa's idea; no accounts, on purpose):**
- **Address for students:** `/students` (a redirect to the form, set in `next.config.ts`) and `/showcase/qr` for the classroom screen. The code is `public/showcase/students-qr.svg`; run `scripts/make-student-qr.py` again when the domain changes.
- **Members:** name, part in the project, LinkedIn, private email, CV. They show under the dashboard (`Team.tsx`) only when the team is credited with full names. Each CV is "anyone" or "only Hozaifa" (`sharedCv()`); emails are for `/admin` only.
- **CV files:** PDF, 2 MB, uploaded one by one to `POST /showcase/cv` into `files`. An unclaimed file deletes itself after a day (`expiresAt`, TTL index). `GET /showcase/cv/[id]` checks the owner's choice on every request, is never cached and is noindex.
- **Editing:** sending a project gives the team `/showcase/edit#<token>`. The secret is after the `#`, so it stays out of logs and referrers. Before approval a change replaces the submission. After approval it waits in `draft`, the page keeps the old version, and `/admin` shows old and new with "Accept the changes". Hiding a CV applies at once. `/admin` can show or replace a team's link.
- **Limits** are for a classroom on one connection: 60 projects, 120 edits and 200 CVs an hour, and at most 100 unclaimed files at a time.
- **Email:** students get no mail (not built yet), so the form shows the link with Copy and WhatsApp buttons.
- **Tested** end to end on a local MongoDB 7: send, approve, edit, hide a CV, accept, bad link, bad file.

## How the Halcyon Continent works

- **Direction from Hozaifa:** stars only at the start, then an old treasure map; the map is **red like the feather**; every place has its own room and look; no separate music page, no Spotify, no Chicago; chess flat (not 3D), no frame, black and white board, white against red pieces.
- All content is in **`src/content/halcyon.ts`** (photos, books, lines, worlds). Pages in `src/app/halcyon/`, parts in `src/components/halcyon/`, engine and music in `src/lib/halcyon/`, all styling in `src/app/halcyon/halcyon.css`. Fonts: IM Fell English, Alegreya, Amiri. No site nav or footer there (`FooterGate`). Way in: `HalcyonDoor` on the home page, footer, search.
- **Red mark** (asked for 2026-12-27): `public/brand/mark-red.svg` is a wax seal on the map (`Seal.tsx`) and stays in the header of every Halcyon page. The flight opens with the book constellation: Hozaifa tried the mark there and wanted the book back. Its red is `#e0574b` at 62% (Hozaifa chose the first board's red over the crimson), and every red in Halcyon follows it: map dye and ink, `--red`, chess pieces, book leather, the door on the home page; on phones it replaces the name.
- **Map:** `StarFlight` flies through the stars and lands on `OldMap`. The two pictures (wide, tall) are drawn by `scripts/draw-halcyon-map.js` on textures from `scripts/make-halcyon-textures.py` (run the Python one first). Place positions are in both the script and `OldMap.tsx`: change them together. A world in `WORLDS` without `href` shows "Not reached yet". Ship, hat and block are the games (decoration only, our own art).
- **Music:** Für Elise on real piano samples (`public/halcyon/piano/`, Salamander Grand by Alexander Holm, CC BY 3.0, credited on the map page: keep the credit). Starts on entering through the door, or on the first tap if someone opens the link directly (browsers block sound before that). The birds button mutes it, and the choice is remembered. Never host copyrighted songs.
- **Library** (`OldLibrary`): books without a title on the spine are decoration; real ones come from `BOOKS`.
- **Photos** (`Spectrum`): ordered by colour, each with its own `bg`/`ink`, and the page takes that colour. Crops from Instagram screenshots; replace a file with the original under the same name and update `w`/`h`.
- **Chess** (`ChessTable`, `ChessBoard`): against the computer (three levels, web worker), someone on the same device, or a friend by link. Online games: `src/app/api/chess/route.ts`, collection `games`. Each player has a secret seat key kept in their browser, every move is checked on the server, a third visitor only watches, and a game deletes itself three days after the last move. No names stored. Without a database the link option is off. Pieces are drawn by `scripts/draw-chess-men.js`.
- **Words** (`/halcyon/words` and `/halcyon/words/[id]`): seven texts by Hozaifa in `src/content/words.ts`, wording exactly as sent; 20 plain spelling slips were corrected with Hozaifa's OK (don't change more without asking). "Ayn" in the loneliness text is an imaginary character. Each has its own scene in `src/lib/halcyon/scenes/` drawn in code on a canvas. The text is cut into steps (`data-step`); each step that reaches the reading line adds its objects (`on(k)` in a scene is how far step k has arrived). `Painting.tsx` runs them. New text: add it to `WORKS`, write a scene, register it in `SCENES`.
- **Novel** (`LivingBook`): **Arabic is the default edition and turns right to left**; the English switch turns left to right. Text is cut into pages in the browser; upright phones show one page. Pages fold like paper (`src/lib/halcyon/fold.ts`): pull any corner, or drag anywhere by touch; buttons and arrow keys play the same fold, and with reduced motion the page just changes. With nothing published, it shows only three true facts.
- **Chapters admin** (`/admin/novel`): drop a .docx, .txt or .md (read in the browser with `mammoth`, the file is never uploaded), edit Arabic and English, insert pixel scenes, preview in the real book, then Hidden / Excerpt / Full. The excerpt is cut at `::end::` **on the server**, so the rest never leaves it. Data: `chapters` and one `settings` document. Format in `src/lib/halcyon/manuscript.ts`. Verse is `> ` at the start of each line, a heading inside a chapter is `### `; Word headings and Shift+Enter verse are converted on import, and "Chapter one:" is dropped from a title because the book writes the number itself. Hozaifa sent chapter one in chat (2026-12-27): it goes in through the admin by Hozaifa, never through git. The cover picture is uploaded in the same admin tab (`CoverBox`, `saveCover`): one image in `images` with `cover: true`, always public, its id in the `novel` settings doc as `cover`; without one the leather cover shows. The lettered cover was sent to Hozaifa in chat (2026-12-27; Rakkas and Metamorphous, both OFL) and is not in git either. **`/api/novel`** (2026-12-27) lets the assistant add chapters itself, with `NOVEL_KEY`: GET all chapters, PUT `{number, ar?, en?, scene?, autoEn?}` (`en` sent this way is marked `autoEn`: the book prints that it is an automatic AI translation and not the author's; a checkbox in the editor turns it off), POST form `image` for the cover. New chapters are always hidden; it can never publish, hide or delete, and the version before the last change is kept in `previous`. Off (404) unless `NOVEL_KEY` in Vercel has 24+ characters. The same value sits in this cloud environment as a network secret for `hozaifamoustafa.vercel.app`, so the proxy adds the header and nobody sees it: call it with plain `curl`, no Authorization header. Publishing is Hozaifa's decision. The network secret was saved on 2026-12-27; after changing `NOVEL_KEY` in Vercel, redeploy and update the secret too. Checked working on the live site the same day (read only). Chapter one is **published in full** by Hozaifa (2026-12-27), with an AI translation in English marked as such, and the final cover. The book keeps the reader's place (chapter + words before it, in `localStorage` as `halcyon-novel-ar` / `-en`, so it survives a change of screen; not in the admin preview), says how many pages are left in the chapter, and the arrow keys work without clicking it first. Hozaifa declined a special picture for the city. **No story text in this public repo.** `ADMIN_PASSWORD` is set, so it is open.
- **Lamento for Piano** (`Lament.tsx`): the official Spotify player, loaded on click only; Für Elise stops first. YouTube was not used because its embeds can show ads to visitors. Spotify normally plays a 30-second preview to people who aren't logged in. The player itself couldn't be tested from the cloud session (host blocked).
- **Library:** a "Data" shelf with the three titles Hozaifa gave; `author`, `year` and `note` are optional and still missing.

## How the project dashboards work

- **STC TV** (`/work/stc-tv/dashboard`): `src/components/stc/`, colours in `.stc`. `src/content/stc-dashboard.json` is a copy of `results/dashboard.json` in the STC repo (`src/stc_tv/dashboard.py`).
- **Samsung reviews** (`/work/samsung-reviews/dashboard`): `src/components/reviews/`, colours in `.reviews`, where orange (`--bad`) means unhappy buyers only. `SortReviews.tsx` in the header sorts one dot per review into the two groups. Copied from `results/` in `HozaifaMoustafa/amazon-review-sentiment`: `dashboard.json` → `src/content/samsung-reviews.json`, `models.json` → `src/content/samsung-reviews-models.json`, `browser_model.json` → `public/work/samsung-reviews/model.json`. Subjects are grouped by whether the gap is clear at 99% (`SURE` in `Dashboard.tsx`). "Try it" runs in the browser (`src/lib/review-model.ts`).
- Both share `Panel` and `Rows` from `src/components/dash/parts.tsx`. Percentages need at least 30 reviews.
- **NYC taxi:** a built page at `public/dashboards/nyc-taxi.html`, framed in `/work/nyc-taxi-weather/dashboard` by `LiveEmbed.tsx`. After it is rebuilt in the taxi repo, run `scripts/sync-taxi-dashboard.sh`.
- **Decide five** (`src/components/personal/DecideFive.tsx`, on the personal-os page): the project's own rule, playable, with its demo items. The full tool for a visitor's own list is `/lab/inbox-triage`.
- **The greenhouse map** (`src/components/eden/`, on the Eden ISS page): coastlines and flight paths are made by `scripts/make-eden-map.js` and drawn on the server; the client part picks the unseen greenhouse. Each takes a turn once, off screen it waits. The globe (`Globe.tsx`) turns once when first seen, then leans towards the chosen greenhouse and can be dragged. `src/lib/globe.ts` draws it without a 3D library from `src/content/globe.json`, loaded apart from the page; the home gallery's scene uses the same file. Reduced motion keeps it still until it is dragged.
- **A project updates its own words:** `PORTFOLIO.md` in its repo ([`docs/portfolio-file.md`](portfolio-file.md)) replaces its title, status, summary and tools, read by `src/lib/portfolio-files.ts` and cached for an hour. Only public repos in Hozaifa's account.
- **A click on a project opens its dashboard** when it has one (`live` in `projects.ts`, `projectHome()`). `ProjectTabs.tsx` joins the dashboard, the case study and the code.
- **Play the day** (`src/components/taxi/PlayTheDay.tsx`): one cab is 100 rides an hour, from `taxi-hours.json`; rain and snow use the project's own effect. It plays once, stops off screen, and stands still under reduced motion.
- **Home gallery** (`src/components/gallery/`): five projects, each filling the screen; the list and its words are in `items.ts`. Every other project is one line under it. Each panel has a small motion (`scenes.ts`) that is a pure picture of one moment, so it can stop anywhere. Data: `scripts/make-gallery-data.py`.
- **Play the months** (`src/components/stc/PlayMonths.tsx`): the top eight titles of each month, animation in coral.
- **Live Wikipedia dashboard** (`/work/live-wiki-edits/dashboard`, `src/lib/wiki-feed.ts`): the visitor's browser reads Wikimedia's feed directly (about 4 MB a minute), only on screen, for two minutes at a time, and on a tap on phones. Names and titles are dropped, as in the pipeline; the page says it isn't the Kafka pipeline.
- **New York right now** (`src/components/taxi/TaxiNow.tsx`, on the taxi dashboard): live weather from Open-Meteo, asked by the visitor's browser because shared servers hit its daily limit, read with the same rain and snow limits as `spark/rain_effect.py`. Rides are averages from `src/content/taxi-hours.json` (`scripts/make-taxi-hours.py`, run by the sync script) and the page says they are not live. `TaxiFlow.tsx`, on the case study, shows the pipeline.
- **Tool logos:** `ToolIcon.tsx`, from Simple Icons (CC0).

## How project pages and covers work

- `src/content/projects.ts` is the source for the home page, `/work`, the work map and `/work/[slug]`. A project with a `caseStudy` gets a page and a sitemap entry. To put one on the map, draw its figure in `src/components/sky/figures.ts` and add it to `PLACE` and `SHORT` in `WorkSky.tsx`.
- Covers (1600 × 1000) are drawn by `scripts/make-project-covers.js [slug]` and show something true about the project. Resume PDFs in `public/resume/` are copies from the resume repo.
- Certificates: `src/content/certificates.ts`. Each is described exactly as it describes itself.
- "Where I rank on GitHub" reads the public GitRanks badge once a day (`src/lib/gitranks.ts`) and hides if it is down.

## How the light theme works

`src/lib/theme.ts` keeps the choice in localStorage, `ThemeToggle.tsx` switches it, and the tokens change in `globals.css`. `RestoreTheme` puts it back on 404 pages inside a section.

## Services and settings

| Service | Setup |
|---|---|
| Vercel | Project `portfolio`, team `hozaifa2`. `master` is Production. Functions run in Singapore (`vercel.json`). |
| Staging | `hozaifamoustafa-staging.vercel.app` follows the `staging` branch. |
| MongoDB Atlas | Project and cluster `portfolio-showcase`, free tier, Singapore. The site logs in as `portfolio-app`. Live data is in `portfolio`, staging and previews in `portfolio_staging` (`MONGODB_DB`). |

With Cache Components, a page that can be rendered on request for an unknown slug needs `export const instant = false`, and must look itself up with a per-slug cached function.
