# Portfolio handoff

Where the portfolio stands, how it's built and what comes next. Read this with `DESIGN.md` (the design rules) and `AGENTS.md` (Next.js version notes) before changing anything.

## Start here (next session, updated 2026-12-21)

All code for round 2 is done and live (Phases 1–9, see the Round 2 plan and the session log). What's left is setup in Hozaifa's accounts, then live checks.

**Where setup stopped (2026-12-20):**
- MongoDB Atlas: organization "Hozaifa's Org", project `portfolio-showcase`, cluster `portfolio-showcase` (free tier, AWS Singapore ap-southeast-1, MongoDB 8.0). IP access list has `0.0.0.0/0` (added for Vercel) plus Hozaifa's own IP. The site logs in as database user **`portfolio-app`** (read and write, created 2026-12-20 by the session with the MongoDB connector). An older user `Portfolio` is unused. The `sample_mflix` sample database is unused and can be dropped to free space.
- Vercel: **`MONGODB_URI` is set** (Sensitive, Production + Preview) and production was redeployed (Ready). Confirmed working: the live site created its collections in the `portfolio` database on first connect, and /showcase/submit shows the site's own form. **`ADMIN_PASSWORD` is set** (2026-12-27, the live login form shows). Env vars live under Settings → Environments → Production → Add Environment Variable (type Secret); "Create Environment" is the paid custom-environment feature, not this.
- The database name defaults to `portfolio` (`MONGODB_DB` is optional; leave it unset).

**Next steps, in order:**
1. ~~`MONGODB_URI`~~ done. ~~`ADMIN_PASSWORD`~~ done (2026-12-27). Never ask for or print these values in chat.
2. Live forms: **sending works** (2026-12-28; contact, newsletter and showcase each saved to the database). Still to do by Hozaifa in `/admin`: approve then delete the test project, and delete the test message and subscriber (all from `forms-test-1228@example.com`).
3. Later keys, each turns on one feature: `RESEND_API_KEY` (email alerts; Resend account with hozaifa.dev@gmail.com), `GITHUB_TOKEN` (fine-grained, public, read-only; star field), `ANTHROPIC_API_KEY` (Ask; optional `ASK_DAILY_CAP`, default 200), `EMAIL_FROM` once a domain is verified in Resend.
4. ~~/now~~ approved by Hozaifa on 2026-12-21 and live (`approved: true` in `src/content/now.ts`). Edits from now on go through /admin → Now.
5. ~~Function region~~ done 2026-12-21: `vercel.json` sets `"regions": ["sin1"]` (Singapore, next to the Atlas cluster). Hozaifa approved.
6. Other items on Hozaifa's side: reviews, domain (end of month), Search Console page requests (add /roadmaps and /roadmaps/data-analysis), LinkedIn post, Arcay-Ai repo access for the Arcay Booking case study.
7. Roadmaps: data analysis is live at /roadmaps/data-analysis (see "How the roadmaps work"). Data engineering and data science are "Coming soon" cards; Hozaifa will write them.

## Status

| | |
|---|---|
| Branch | `claude/portfolio-v1` (all new work). `master` = the live site (fast-forwarded on 2026-12-18). |
| Done | Scaffold, brand tokens, fonts, icons, the **3D constellation hero**, the scroll intro line, the fixed nav, **Pipeline to production**, **Production work** (empty state until real projects exist), **Contact** + footer |
| Next | See **Gaps and next steps** below. Content-blocked: projects, teaching, reviews. Not blocked: first production build, nav, 404, SEO, a11y. |
| Deploy | **Live:** https://hozaifamoustafa.vercel.app (added 2026-12-18 at Hozaifa's request; the auto address `portfolio-chi-ebon-21.vercel.app` still works, and a redirect to the main one can only be set in the dashboard: Settings → Domains → Edit → Redirect to. Vercel project `portfolio`, id `prj_olr4XXUyFPOfUMtna9zpV1qOzubf`, team `hozaifa2`, id `team_9OgFZLcxb098stsdr6ALB467`). Production = `master`. On 2026-12-18 Hozaifa chose to fast-forward `master` to `claude/portfolio-v1` so the new site is live (the old site stays in git history). Pushes to `claude/portfolio-v1` make a preview at `portfolio-git-claude-portfolio-v1-hozaifa2.vercel.app` (needs a Vercel login); merge to `master` to update the live site. **Decision (2026-12-18): push every change to both `claude/portfolio-v1` and `master`** (`git push origin claude/portfolio-v1 && git push origin claude/portfolio-v1:master`), so each change goes live at once. Check builds with the Vercel connector (`list_deployments`, `web_fetch_vercel_url`); this cloud session's network can't open vercel.app directly. |
| Contact email | `hozaifa.dev@gmail.com` (`SITE.email` in `src/lib/site.ts`; `Nav.tsx` re-exports it as `EMAIL`). LinkedIn is `SITE.linkedin`. |
| Last updated | 2026-12-21 (cloud session: roadmaps, Singapore region, phone "More" menu; see "Start here") |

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
  WorkSky.tsx         night sky of work (on /work): SVG + DOM star map along the 4 pipeline stages, detail panel, filter highlight
  SkyBackdrop.tsx     the 3D depth layer behind it (R3F star field, pointer parallax), lazy and GPU-gated like the hero
src/lib/canRun3D.ts   shared check: real GPU, no data-saver (?3d=1 forces it)
  globals.css         Desert Night tokens, reduced-motion rules
  icon.svg, apple-icon.png
src/components/
  Nav.tsx             client header: scroll background, section links, skip link; exports EMAIL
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

To add one: `quote` (their words; trim with "…", never rewrite), `name`, `role`, `org`, `relation` (Colleague, Manager, Teacher, Student, Client, Teammate), optional `context` (e.g. "Data Analytics track, 2024") and `source` (link to the full text), and `consent: { date, via }`: when and how they agreed, or where they published it themselves (never shown). An Arabic quote needs the person to approve the English translation. Hozaifa has the request message in Arabic and English (in the chat of 2026-12-19); people should send a quote, name as it should appear, role and organisation, how they know Hozaifa, and a clear yes to publishing.

Don't add Review structured data (JSON-LD): Google ignores self-hosted reviews of a person and can flag them.

## How "Start a project" works

**`/start`** is for someone who wants a project built: two questions (field, what it should do), then up to three of Hozaifa's closest projects with the reason each is close, two ideas, and the contact form with the answers attached. Entry points: the nav button, a home section after Work (`src/components/home/StartTeaser.tsx`, a GET form to `/start?domain=…`), the end of every project page, the footer and the palette.

- **Matching:** `src/content/services.ts`. Plain word matching in the browser, English and Arabic, no AI and no cost. To add a field, add a `DOMAINS` entry; to add a project, add it to `EXAMPLES` and to the fields it is close to.
- **Honesty rules:** each reason must be true of the project. `direct: false` (Shops) or no match shows "I haven't built for … yet" above the cards. Ideas are suggestions, not past work. No prices, clients or results are promised.
- The answers go above the message (`context` in `ContactForm.tsx`) and arrive in /admin → Messages like any other message.
- `ContactForm` submits with `onSubmit`, not `action`: React empties a form after its action, so one wrong field used to wipe the whole message.

## How the Lab works

**`/lab`** lists practical tools (`src/content/lab.ts`); each has a page under `src/app/lab/<slug>/`. Everything runs in the visitor's browser: no uploads, no logging.

- **Resume bullet checker** (`/lab/resume-check`): rules from `RESUME_GUIDE.md` sections 5 and 10 in the resume repo (`src/lib/lab/resume.ts`), plus the skills a pasted posting names. It never rewrites a bullet or guesses a number.
- **Inbox triage** (`/lab/inbox-triage`): the front door of personal-os. `src/lib/lab/capture.ts` is a port of `split_dictated()` and `parse_when()` in its `tools/_fomo.py`: change both together (992 test lines gave the same result on 2026-12-28). At most five commitments, saved in localStorage, and the Markdown download reads back with personal-os's own `parse_item()`.
- **Tools you run yourself** (`INSTALL_TOOLS` in `src/content/lab.ts`): personal-os, the resume template and Steal this portfolio need a coding agent and your own files, so the Lab links to GitHub.
- **CSV data-quality checker** (`/lab/data-quality`): drop a CSV (≤ 50 MB; the first 300,000 rows are checked) or "Try a sample" (`src/content/lab-sample.ts`, served at `/lab/sample-orders.csv`; fictional, made for the tool with planted problems). Shows a score out of 100, problems ordered "Fix first / Should fix / Worth a look", each with steps for Excel/Power Query and a pandas line, plus column-by-column details. Downloads the report as Markdown.
- **Code:** `src/lib/lab/profile.ts` (all checks and the score; pure, no DOM), `analyze.ts` (Papa Parse), `profile.worker.ts` (Web Worker, main-thread fallback), `fixes.ts` (fix texts), `src/components/lab/QualityChecker.tsx`.
- **Checks:** blanks hiding as NA/null/-, empty share ≥ 5%, stray spaces, casing variants, numbers with commas/currency/%, mixed types, several date formats, dates readable two ways, extreme values (outside 3× IQR *and* far from the median, so normal skew isn't flagged), constant columns, duplicate/blank/spaced headers, duplicate rows, rows with the wrong number of cells, broken characters.
- To test the profiler alone: copy `profile.ts` to a scratch folder and run it with `node --experimental-strip-types` on the sample (see the 2026-12-19 session log).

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
- `RESEND_API_KEY` turns email on. Hozaifa signs up at resend.com with hozaifa.dev@gmail.com and creates a key.
- `EMAIL_FROM` (later) is a sender on a domain verified in Resend, e.g. `Hozaifa Moustafa <notes@yourdomain>`. **Until it's set, mail goes from Resend's test sender, which only reaches the Resend account's own address:** alerts to Hozaifa work, emails to subscribers stay off.
- `ALERT_EMAIL` (optional) changes where alerts go; default is the site email. `RESEND_API_URL` is only for local tests against a mock.

Pieces:
- **Contact form** in the home Contact section (`src/components/ContactForm.tsx`, action `src/app/contact/actions.ts`). Honeypot + 3-second minimum + 5/hour per visitor. Saved to `messages`, emailed to Hozaifa with Reply-To set to the visitor, listed at **/admin/messages** (mark read, delete, reply). The mailto button always stays. Shown only when the DB is set. No separate `/contact` page: the home section is enough (the plan mentioned one).
- **Newsletter** box on `/notes` and each note (`src/components/notes/SubscribeBox.tsx`, actions in `src/app/subscribe/actions.ts`). Double opt-in: sign-ups are `pending` in `subscribers` until the person presses Confirm on `/subscribe/confirm?t=…` (a button, so email scanners can't confirm). `/subscribe/unsubscribe?t=…` deletes the address. Without `EMAIL_FROM`, sign-ups wait as pending; **/admin/subscribers** then shows a button to send each the confirmation email once the sender exists.
- **Emailing a note:** on a published note's admin page, "Email this note to N subscribers" sends title, summary and link (batch API, per-person unsubscribe link and `List-Unsubscribe` header). Only once per note (`emailedAt`).
- **Alerts:** new contact messages and new showcase submissions email Hozaifa. A failed alert never fails the visitor's action.
- Email builders live in `src/lib/newsletter.ts`, outside the `"use server"` files, so visitors can't call them to send mail.
- Tested with a mock Resend server (scratch `mock-resend.js` pattern: a Node http server that logs requests; start the app with `RESEND_API_URL=http://localhost:3999`).

## How the roadmaps work

`/roadmaps` is a map of the data world: what every track shares, then three tracks. Only **data analysis** is built; data engineering and data science are dashed "Coming soon" cards (set `ready: true` in `TRACKS` once written). `/roadmaps/data-analysis` asks a few questions in a chat and reshapes the course path around the answers.

- **Credit:** the data analysis roadmap is by **Hozaifa Moustafa and Asma Magdy** (Hozaifa asked for joint credit on 2026-12-21; the course materials spell it "Magdy", Hozaifa typed "Magdi" once, so check with them if it should change). One constant, `DA_AUTHORS` in `src/content/roadmaps.ts`, feeds the track page, hub card, preview card and print. The Teaching card and the Ask context also say it.
- **Content:** `src/content/roadmaps.ts` holds the modules (tool, title, outcome, topics, guided hours, Windows-only flag), the capstone line per tool, `COURSE_PATH` and `TRACKS`. It is a summary of the private `roadmaps` repo (DA diploma + the private-client builder). Never link that repo or copy its datasets, answer keys or fictional company names.
- **Engine:** `src/lib/roadmap/engine.ts`, pure functions. Students and career switchers get the full course path (with "skip" or "review" per tool from their level); people who already work with data, and managers, get a short path built from what data they have and who they show it to. Hours = guided × 2 (capped on the short path); a deadline cuts the plan but always keeps the essentials and moves the rest to "Later". Mac users get a note on Windows-only modules. Answers are encoded as a short code in `?r=`, so a plan link can be shared and reopened.
- **Chat:** `src/components/roadmap/RoadmapGuide.tsx` (client). The last step is an optional free-text note, shown only when the DB and `ANTHROPIC_API_KEY` both exist.
- **AI tailoring:** `src/app/api/roadmap/route.ts` sends the answers, the current plan and the note to `ASK_MODEL` with structured output (`zodOutputFormat`, module ids as an enum), so the model can only add, drop or annotate real catalog modules and write a short intro. 20/hour per visitor, shares the Ask daily cap. Without the key, the plan is rules-only and works the same.
- **Logging:** every finished plan is saved to the `roadmaps` collection (answers, code, note, tailoring result, tokens; no IP). /admin → Roadmaps shows tallies and each plan with a "See their roadmap" link.
- **Print:** "Print or save as PDF" opens every "What it covers" section first, and print CSS turns the page light.
- **Tests:** `roadmap-e2e.js` (27 checks) and `nav-check.js` in the session scratchpad; recreate from the session log if needed.

## Design upgrades (2026-12-21)

From the critique (design review + detector), in three batches:
1. **Recruiter path and hygiene** (done, see session log).
2. **Student flow** (done): the roadmap chat has "← Back", "Question N of M" with dots, and an unfinished chat survives a refresh (sessionStorage `roadmap-chat-v1`). Focus moves to the plan when it appears. In the plan, each module has "Mark as done"; ticks live in localStorage (`roadmap-done:<code>`) and light a constellation at the top ("X of N modules · Y of Z hours"). Roadmaps the visitor built are remembered (`roadmap-mine:<code>`), so their own link says "Your saved roadmap" instead of "Someone shared…". The plan ends with "When you get stuck": a mailto that carries the plan link, and student projects. The full catalog is compact rows; topics open per module.
3. **Signature moves** (done):
   - **Search or ask from any page:** press `/` or Ctrl/Cmd+K (or the search button in the nav; "Search or ask" in the phone More menu). Type to filter pages and case studies; when Ask is on, the first option sends the text to `/ask?q=…`. Files: `src/components/CommandPalette.tsx` (client, native `<dialog>`), `src/components/SitePalette.tsx` (server, builds the list; add new pages to `PAGES`), mounted in `src/app/layout.tsx`.
   - **"Why the H is made of stars" on About:** the mark draws itself as you read three short steps (sky → six stars and stems → the feather whose shaft is the crossbar). Built from `src/lib/markGeometry.ts`, so the finished drawing equals `mark-night.svg`. Reduced motion shows the finished mark. Copy follows the brand README story; the line "Data work is the same move, joining points until a shape appears" is mine, so change it if it doesn't sound like you. File: `src/components/about/MarkStory.tsx`.
Open from the critique, not planned yet: work-card covers repeat a headline above the card title (F13); case-study closing band (F15); a sticky "four stars" reading rail on case studies (R4); hero stars as touchable facts (R2).

## How the student showcase works

Students submit at **`/showcase/submit`** (our own form, stored in **MongoDB Atlas**). Hozaifa reviews at **`/admin`** and approves; approved projects appear on `/showcase` with their own page `/showcase/<slug>` and a sitemap entry, automatically. The Google Form (`SITE.showcaseForm`) stays as a fallback link and is used for the submit button when the database isn't configured.

**Setup (Vercel → portfolio → Settings → Environment Variables, all environments):**
- `MONGODB_URI`: the Atlas connection string (`mongodb+srv://…`). Database name defaults to `portfolio` (override with `MONGODB_DB`). Atlas cluster: free M0, AWS us-east-1 (next to Vercel's iad1); Network Access must allow 0.0.0.0/0. Free M0 clusters pause after ~60 days with no connections; resume them in Atlas.
- `ADMIN_PASSWORD`: the only login for `/admin`. Changing it logs out every session. Never put either value in chat or git.
- Without `MONGODB_URI` everything degrades safely: the site builds, `/showcase` shows only `SHOWCASE` from `src/content/showcase.ts`, and the submit button goes to the Google Form.

**Code:**
- `src/lib/db.ts`: Mongo client singleton + indexes (`submissions` by status/date, unique `slug`; `ratelimits` with a 1-hour TTL).
- `src/lib/showcase-db.ts`: `SubmissionDoc`, `toEntry()` (DB doc → `ShowcaseEntry`; credit choice → names; link → embed kind), `getShowcase()` = hand-added `SHOWCASE` + approved DB entries, cached with `"use cache"` + `cacheTag("showcase")`.
- `src/app/showcase/submit/actions.ts`: server action with zod validation, honeypot field, 4-second minimum fill time, 5 submissions/hour per hashed IP, screenshot ≤ 1.5 MB (PNG/JPG/WebP; the browser shrinks it to WebP ≤ 1600 px first). `next.config.ts` raises the action body limit to 2 MB.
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

Phase 2 (later): accounts for students, open submissions from across the region, a subdomain. The submissions model and review flow here are the base for it.

## Next up (agreed 2026-12-18)

Work happens in **cloud Claude sessions** from now on; Hozaifa views results on the Vercel link. In order:
1. ~~Header~~ ✅ (soft background after scroll, Process/Work/Contact links, Skip to content)
2. ~~404 page and README fix~~ ✅
3. ~~Vercel~~ ✅ live at https://hozaifamoustafa.vercel.app

## Round 2 plan (approved 2026-12-19)

Phases run in order; tick them off in the session log. Status: Phase 0 waiting on Hozaifa (Atlas + Vercel env vars); **Phases 1–9 done** (2026-12-19). Waiting on Hozaifa: env vars in Vercel (MongoDB, Resend, GitHub token, Anthropic key) and approval of the /now draft. /now is waiting for Hozaifa's approval.

### Context
The site has its core pages: home, /work, case studies, /about, /showcase, and the MongoDB submission system. Hozaifa wants it to be more than a regular portfolio, so this round adds:
- Notes (articles)
- the Lab (practical tools)
- /now
- preview cards
- interactive figures
- newsletter and contact form
- GitHub stars in Contact
- an "Ask my work" AI

It also adds home sections that preview the new pages.

Hozaifa's answers:
- Ignore the photo for now. No photo work in this round.
- Notes are written in /admin and saved in MongoDB.
- In scope: newsletter and contact form, Ask my work AI, GitHub stars.
- Arabic version stays for later.

Rules that apply throughout:
- Never invent content (DESIGN.md "Content honesty").
- Never name the third startup.
- Every phase ends with tsc, eslint, build, a Playwright check, then commit and push to `claude/portfolio-v1` and `master`, plus a HANDOFF update.
- Everything must still build and work without the new env vars. Each feature hides itself or falls back.

### Phase 0: finish what's in progress (mostly Hozaifa)
- MongoDB: Hozaifa finishes the Atlas and Vercel steps. Then I check the deploy, and we do one live test submission (submit, approve, delete).
- Reviews and Google indexing: Hozaifa's side. I'll send the list of pages to request in Search Console.
- Google Form styling: later, as a separate identity form.

### Phase 1: Admin shell + Notes
- Split `/admin` into tabs: Submissions (today's queue), Notes, Now, Messages, Subscribers, Questions.
  - Keep the `Gate` and auth from `src/lib/admin-auth.ts` and `src/app/admin/actions.ts`.
- `notes` collection with these fields: title, slug, summary, body (Markdown), tags, status (draft/published), publishedAt, updatedAt, readingMinutes, cover imageId.
  - New `src/lib/notes-db.ts`, following the pattern of `src/lib/showcase-db.ts`: `"use cache"`, `cacheTag("notes")`, `updateTag` on save. Reuse `slugify` and the `uniqueSlug` logic.
- Editor in admin, with live preview:
  - Markdown textarea, `dir="auto"` for Arabic.
  - Save draft and Publish.
  - Image upload into `images`, using the client-side WebP shrink from `SubmitForm.tsx`.
- Extend `src/app/showcase/media/[id]/route.ts` (or add `/media/[id]`) so note images are public once the note is published.
- Public pages:
  - `/notes`: list, tag filter, reading time.
  - `/notes/[slug]`: rendered with `react-markdown` + `remark-gfm`. No raw HTML. Code highlighting through `rehype-highlight`, styled with the night tokens.
  - `/notes/rss.xml` route.
  - Sitemap entries.
  - JSON-LD `Article`.
- Without a DB, `/notes` shows "First notes coming soon" and the home preview hides.

### Phase 2: Lab, starting with the CSV data-quality checker
- `/lab` index (one card per tool) and `/lab/data-quality`.
- 100% in the browser, so no file leaves the device. Parse with `papaparse`, in a Web Worker for large files.
- Report:
  - rows and columns
  - inferred type per column
  - missing % (blank, "NA", "null")
  - duplicate rows
  - unique counts
  - mixed types
  - leading and trailing spaces
  - dates that don't parse
  - numeric outliers (IQR)
  - a score with plain-language fixes
- Small per-column bar charts built with the dataviz method (validated palette, tooltips, table view).
- "Try a sample" button using a small fictional CSV made for the tool, labelled as fictional.
- Export the report as Markdown.

### Phase 3: Home previews and navigation
- New home order: Hero, Intro, Pipeline, Work, **Lab teaser**, Teaching (+ **Student showcase teaser**: approved count + latest cards, or a "Submit your project" call to action when empty), Reviews, **Latest notes** (3 cards, hidden when none), Contact (+ newsletter).
- Nav: Work, Notes, Lab, About, Contact (mobile menu included). Footer links: /now, /showcase, RSS.
- New components go in `src/components/home/`: `LabTeaser.tsx`, `ShowcaseTeaser.tsx`, `LatestNotes.tsx`.
- Data comes from `getShowcase()` and the notes cache.

### Phase 4: Preview cards for each page
- `opengraph-image.tsx` (next/og) for `/work/[slug]`, `/notes/[slug]`, `/showcase/[slug]`, `/about`, `/lab`, `/notes`.
- Desert Night card: the mark, the title in embedded Fraunces (from the existing font files), and a one-line subtitle.
- Keep the current site card as the fallback.

### Phase 5: Interactive figures in case studies
- Add an optional `figures` field to `CaseStudy` in `src/content/projects.ts`.
- Use only numbers already recorded in the repos or the case-study text: STC notebook outputs, RAG evaluation numbers, taxi pipeline counts. No made-up series.
- `src/components/figures/` holds an SVG line chart and a bar chart with hover tooltips, keyboard focus, a table view and dark/light tokens, all following the dataviz skill.
- If a project has no real data, it gets no figure.

### Phase 6: /now
- Single `now` document edited in admin (text + "updated on" date). Fallback: a static draft in `src/content/now.ts`.
- I draft it only from facts we already have (what's "Building now", current teaching), and Hozaifa approves it before it goes live.

### Phase 7: Contact form, newsletter, email alerts (Resend)
- Env var `RESEND_API_KEY`. Hozaifa signs up at resend.com with hozaifa.dev@gmail.com.
  - Without a verified domain, Resend only sends to that account email. Alerts to Hozaifa work now; emails to subscribers wait for the domain (end of month).
- Contact form on home and `/contact`:
  - server action, zod, honeypot, rate limit (`underLimit`)
  - saved to `messages`, emailed to Hozaifa
  - shown in the admin Messages tab
  - the mailto button stays
- Newsletter:
  - "Get new notes by email" box, saved to `subscribers` with double opt-in, token, and an unsubscribe link
  - "Email subscribers" button on a published note, turned on once the domain is verified
- New showcase submission sends Hozaifa an alert email.
- Without the key: the forms still save to MongoDB and show in admin. Without the DB: back to mailto only.

### Phase 8: GitHub contribution stars in Contact
- Env var `GITHUB_TOKEN`: a fine-grained token, public read only.
- GraphQL contribution calendar: the same query as `scripts/render_profile.py` in the profile repo, in `src/lib/github.ts`, cached daily.
- Drawn as a quiet canvas/SVG star field (one star per day, brightness by count), with the year total and streak. Hidden without the token. Reduced motion means static.

### Phase 9: "Ask my work" AI
- Load the `claude-api` skill before writing any code (SDK, model and streaming details).
- Env var `ANTHROPIC_API_KEY`. A small, cheap model (Haiku class).
- `/ask` page plus an entry from home and the case studies.
- Streaming route handler.
- The system prompt is built only from site content: `PROJECTS`, about, teaching, published notes, showcase entries.
  - It answers only about Hozaifa's work, links to the page it used, and says "I don't know" otherwise.
  - Never private repos, the third startup, or names not on the site.
- Limits:
  - 15 questions/hour per visitor hash plus a daily global cap
  - short max output
- Questions are logged (no IP) in the admin Questions tab, so Hozaifa can see what people ask.
- Hidden without the key.

### Env vars Hozaifa will add in Vercel (never in chat)
`MONGODB_URI`, `ADMIN_PASSWORD` (Phase 0) · `RESEND_API_KEY` (7), later `EMAIL_FROM` once a domain is verified · `GITHUB_TOKEN` (8) · `ANTHROPIC_API_KEY` (9; optional `ASK_DAILY_CAP`)

### Verification (every phase)
- `npx tsc --noEmit`, `npx eslint src`, and `npm run build`, both with and without env vars.
- Local MongoDB 7 in Docker (`sudo dockerd`, `docker run mongo:7`). Playwright e2e for the phase's flow:
  - note publish → /notes, home preview, RSS, sitemap
  - Lab with the sample CSV and a messy CSV
  - contact form → Messages tab
  - subscribe → confirm token
- Check that private data (emails, drafts, pending images) never appears in public HTML.
- Screenshots at desktop and phone width: no horizontal scroll, reduced motion respected.
- Lighthouse on home, /notes and /lab: accessibility, best practices and SEO stay at 100, and performance stays at or above today's numbers.
- After pushing: Vercel commit status is `success`.
- Phases 7–9 need real keys, so live checks happen once Hozaifa adds them. Locally I test the no-key fallback, plus mocked calls.

## Starting a new chat
1. Open a Claude Code session with this repo (and the profile repo) attached, and say: "Read HANDOFF.md and DESIGN.md, then continue."
2. The design skills are plugins on Hozaifa's claude.ai account. The same account has them in every new session; another account has to add them again. A skill holds general know-how only: what we decided lives in this file and `DESIGN.md`.
3. Skills this site was built with: `frontend-design` (pages), `impeccable` (critique and polish), `gsap-react` + `gsap-scrolltrigger` (motion), `threejs-react-three-fiber` (3D), `dataviz` (charts), `claude-api` (Ask my work). The last two come with Claude Code.

## Session log

**2026-12-28 (cloud, live form check)**
- Sent one labelled test through each live form with a browser: contact (desktop), newsletter and showcase with a screenshot (phone). All saved; a bad email shows its error and keeps the answers; the pending project stays off `/showcase`; no console errors. They were the only entries in `messages`, `subscribers` and `submissions`.
- `RESEND_API_KEY` is not set, so nothing emails Hozaifa about a new message or project: check `/admin` by hand until it is.
- Fixed: on phones the "Thank you. Your project is in." heading landed partly under the header; the success box in `SubmitForm.tsx` now has `scroll-mt-28`. To see that screen without saving anything, fill the hidden `website` field (the honeypot) and submit.
- Hozaifa asked for chat replies in Arabic (2026-12-28).

**2026-12-28 (cloud, Samsung reviews: repo, case study, dashboard)**
- Hozaifa found the 2024 files and sent them in chat. New public repo `HozaifaMoustafa/amazon-review-sentiment` (its `main`): cleaning, subjects, five methods on the same splits, 22 tests, CI. **The reviews, the paper and the IEEE form never go in any repo** (other people's text, personal data, copyright); only counts and word weights are published.
- `/work/samsung-reviews` (case study) and `/work/samsung-reviews/dashboard`, built like the STC one. Shared `Panel` and `Rows` moved to `src/components/dash/parts.tsx`. Data copied from the repo's `results/`: `dashboard.json` → `src/content/samsung-reviews.json`, `models.json` → `src/content/samsung-reviews-models.json`, `browser_model.json` → `public/work/samsung-reviews/model.json`. "Try the model" runs in the browser (`src/lib/review-model.ts`), nothing is sent anywhere.
- The old card said "a deep sequential model". Hozaifa couldn't reach that code, so two Keras Sequential networks were trained fresh. They found 56% and 59% of unhappy buyers; simple word weights found 62%, the 2024 TextBlob list 50%. Say it that way.
- Hozaifa supplied the Samsung and Amazon logos (`public/work/samsung-logo.webp`, `amazon-logo.webp`). Keep the line that it is an independent project. `logo` in `projects.ts` is now `logos`, a list.
- Design review of the dashboard the same day (Impeccable by hand, because its launcher can't run here; design critique; accessibility review with axe: no violations in both themes, desktop and phone). Changed: the first panel opens with the answer in one sentence and follows the filters; subjects are grouped by whether the gap is clear (99%, `SURE` in `Dashboard.tsx`) or could be chance; the model has its own section (`ModelSection.tsx`) below the filters it ignores, linked from the header; each method has a plain explanation and its 95% range. Not done: filters in the page address, so a view can't be shared yet.
- Asma Magdy is credited as co-author (Hozaifa's decision). Hozaifa (2026-12-28): both worked on everything. **To confirm with Hozaifa:** the paper's 68/22/10% split, which the files don't give (stars give 78/13/10 on all rows).

**2026-12-27 (cloud, Words, the right-to-left novel and its admin)**
- **Words** (`/halcyon/words` and `/halcyon/words/[id]`): seven texts by Hozaifa in `src/content/words.ts`, wording exactly as sent; 20 plain spelling slips were corrected with Hozaifa's OK (don't change more without asking). "Ayn" in the loneliness text is an imaginary character. Each has its own scene in `src/lib/halcyon/scenes/` drawn in code on a canvas. The text is cut into steps (`data-step`); each step that reaches the reading line adds its objects (`on(k)` in a scene is how far step k has arrived). `Painting.tsx` runs them. New text: add it to `WORKS`, write a scene, register it in `SCENES`.
- **Novel** (`LivingBook`): **Arabic is the default edition and turns right to left**; the English switch turns left to right. Text is cut into pages in the browser; upright phones show one page. Pages fold like paper (`src/lib/halcyon/fold.ts`): pull any corner, or drag anywhere by touch; buttons and arrow keys play the same fold, and with reduced motion the page just changes. With nothing published, it shows only three true facts.
- **Chapters admin** (`/admin/novel`): drop a .docx, .txt or .md (read in the browser with `mammoth`, the file is never uploaded), edit Arabic and English, insert pixel scenes, preview in the real book, then Hidden / Excerpt / Full. The excerpt is cut at `::end::` **on the server**, so the rest never leaves it. Data: `chapters` and one `settings` document. Format in `src/lib/halcyon/manuscript.ts`. Verse is `> ` at the start of each line, a heading inside a chapter is `### `; Word headings and Shift+Enter verse are converted on import, and "Chapter one:" is dropped from a title because the book writes the number itself. Hozaifa sent chapter one in chat (2026-12-27): it goes in through the admin by Hozaifa, never through git. The cover picture is uploaded in the same admin tab (`CoverBox`, `saveCover`): one image in `images` with `cover: true`, always public, its id in the `novel` settings doc as `cover`; without one the leather cover shows. The lettered cover was sent to Hozaifa in chat (2026-12-27; Rakkas and Metamorphous, both OFL) and is not in git either. **`/api/novel`** (2026-12-27) lets the assistant add chapters itself, with `NOVEL_KEY`: GET all chapters, PUT `{number, ar?, en?, scene?, autoEn?}` (`en` sent this way is marked `autoEn`: the book prints that it is an automatic AI translation and not the author's; a checkbox in the editor turns it off), POST form `image` for the cover. New chapters are always hidden; it can never publish, hide or delete, and the version before the last change is kept in `previous`. Off (404) unless `NOVEL_KEY` in Vercel has 24+ characters. The same value sits in this cloud environment as a network secret for `hozaifamoustafa.vercel.app`, so the proxy adds the header and nobody sees it: call it with plain `curl`, no Authorization header. Publishing is Hozaifa's decision. The network secret was saved on 2026-12-27; after changing `NOVEL_KEY` in Vercel, redeploy and update the secret too. Checked working on the live site the same day (read only). Chapter one is **published in full** by Hozaifa (2026-12-27), with an AI translation in English marked as such, and the final cover. The book keeps the reader's place (chapter + words before it, in `localStorage` as `halcyon-novel-ar` / `-en`, so it survives a change of screen; not in the admin preview), says how many pages are left in the chapter, and the arrow keys work without clicking it first. Hozaifa declined a special picture for the city. **No story text in this public repo.** `ADMIN_PASSWORD` is set, so it is open.
- **Lamento for Piano** (`Lament.tsx`): the official Spotify player, loaded on click only; Für Elise stops first. YouTube was not used because its embeds can show ads to visitors. Spotify normally plays a 30-second preview to people who aren't logged in. The player itself couldn't be tested from the cloud session (host blocked).
- **Library:** a "Data" shelf with the three titles Hozaifa gave; `author`, `year` and `note` are optional and still missing.
- **Tested locally with MongoDB:** drop a Word file, bad file refused, edit, preview, excerpt (hidden text absent from the public HTML), full, every paragraph reachable, both directions, phone, hide, delete; the seven texts compared letter by letter with what was sent; chess and music checks still pass.
- **Waiting on Hozaifa:** book authors, YouTube lessons, full-size photos.

**2026-12-27 (cloud, The Halcyon Continent, second version, live at `/halcyon`)**
- **Direction from Hozaifa (replaces the notes below where they differ):** stars only at the start, then an old treasure map; the map is **red like the feather**; every place has its own room and look; no separate music page, no Spotify, no Chicago; chess flat (not 3D), no frame, black and white board, white against red pieces.
- All content is in **`src/content/halcyon.ts`** (photos, books, lines, worlds). Pages in `src/app/halcyon/`, parts in `src/components/halcyon/`, engine and music in `src/lib/halcyon/`, all styling in `src/app/halcyon/halcyon.css`. Fonts: IM Fell English, Alegreya, Amiri. No site nav or footer there (`FooterGate`). Way in: `HalcyonDoor` on the home page, footer, search.
- **Red mark** (asked for 2026-12-27): `public/brand/mark-red.svg` is a wax seal on the map (`Seal.tsx`) and stays in the header of every Halcyon page. The flight opens with the book constellation: Hozaifa tried the mark there and wanted the book back. Its red is `#e0574b` at 62% (Hozaifa chose the first board's red over the crimson), and every red in Halcyon follows it: map dye and ink, `--red`, chess pieces, book leather, the door on the home page; on phones it replaces the name.
- **Map:** `StarFlight` flies through the stars and lands on `OldMap`. The two pictures (wide, tall) are drawn by `scripts/draw-halcyon-map.js` on textures from `scripts/make-halcyon-textures.py` (run the Python one first). Place positions are in both the script and `OldMap.tsx`: change them together. A world in `WORLDS` without `href` shows "Not reached yet". Ship, hat and block are the games (decoration only, our own art).
- **Music:** Für Elise on real piano samples (`public/halcyon/piano/`, Salamander Grand by Alexander Holm, CC BY 3.0, credited on the map page: keep the credit). Starts on entering through the door, or on the first tap if someone opens the link directly (browsers block sound before that). The birds button mutes it, and the choice is remembered. Never host copyrighted songs.
- **Novel:** see the entry above (written in `/admin/novel`).
- **Library** (`OldLibrary`): books without a title on the spine are decoration; real ones come from `BOOKS`.
- **Photos** (`Spectrum`): ordered by colour, each with its own `bg`/`ink`, and the page takes that colour. Crops from Instagram screenshots; replace a file with the original under the same name and update `w`/`h`.
- **Chess** (`ChessTable`, `ChessBoard`): against the computer (three levels, web worker), someone on the same device, or a friend by link. Online games: `src/app/api/chess/route.ts`, collection `games`. Each player has a secret seat key kept in their browser, every move is checked on the server, a third visitor only watches, and a game deletes itself three days after the last move. No names stored. Without a database the link option is off. Pieces are drawn by `scripts/draw-chess-men.js`.
- **Words:** open, see the entry above.
- **Waiting on Hozaifa:** quotes with their original language; exact titles of the statistics, data science and neural-network books, and one line per book (`note`); which Hunter x Hunter piano theme plays while reading (only through an official player); first chapter; YouTube videos; full-size photos.

**2026-12-27 (cloud, red feather world: prototypes)**
- Hozaifa wants a portal on the site into a second world for the non-tech side, in the red-feather identity. Three working prototypes are in `docs/red-world/` (paper theatre, living book, floating 3D islands). They are plain HTML/JS samples, not part of the site build. To run: `python3 -m http.server` in that folder.
- **Hozaifa's verdict:** a story, not three doors. Theatre suits film, the living book suits the novel but as a Minecraft-style pixel book in English only (Arabic doesn't fit that book), floating islands dropped. Pieces of a puzzle are collected along the journey, with music playing throughout.
- **Current prototype: `docs/red-world/story/`.** The red feather broke into six pieces. Each world hides one piece and one word, and that piece opens the next world: novel (pixel book) → film (paper theatre, snap the clapper) → pictures (darkroom, develop prints) → music (birds on strings) → shelf (odd red book) → Minecraft (craft the feather whole). Sentence: "Behind the work, there is joy." (stand-in). Score is original, made in the browser in `sound.js`; sound starts only if the visitor chooses it. All pixel art is our own: never use Mojang's textures, font or sounds.
- **Newer decisions (these replace the story above):**
  - Separate worlds reached from an **open map**, any order. **No puzzle and no feather pieces.**
  - **Novel:** the living book (`docs/red-world/book.js`) is the main theme, with pixel characters and small animations appearing inside the story. Fantasy/adventure in a historical desert setting. English and Arabic.
  - **Lessons:** the theatre plays Hozaifa's public YouTube teaching videos only, no films section.
  - **Library:** three shelves (novels, tech, science); pulling a book shows title, author and one line on why it matters.
  - **Photos:** the darkroom, with photos Hozaifa took.
  - **Music:** songs Hozaifa loves, through an embedded player (never hosted files).
  - **Games** (Minecraft and others): floating decorations on the map, each in its game's mood, not worlds to enter. Original art only.
  - **Map:** the **night** constellation (`docs/red-world/maps/2-constellation.png`). The white theme was tried and rejected.
  - **Name:** **The Halcyon Continent** (confirmed 2026-12-27).
  - **Games so far:** Minecraft, Red Dead Redemption, Assassin's Creed Black Flag. More later.
  - **Music so far:** Michael Jackson "Chicago", Beethoven "Für Elise", a Hunter x Hunter theme. The Hunter x Hunter theme plays while reading the novel and can be muted. Embed the copyrighted songs, never host them; Für Elise is public domain as a composition, so we can perform it ourselves in the browser.
  - **Library so far:** novels and manga: A Song of Ice and Fire, The Lord of the Rings, Dune, Monster, Hunter x Hunter. Tech: statistics, intro to data science, neural networks and deep learning, system design (exact titles and authors not confirmed).
  - **Lessons:** the YouTube channel isn't ready yet, so the theatre needs a "coming soon" state.
- **This repo is public:** never commit the novel's title, characters, summary or unpublished text. They stay in chat until Hozaifa publishes them.
- Built for real the same day: see "The Halcyon Continent is live" below.
- Decided: the novel is in Arabic and English; every chapter is published in full while it is being written, month by month, then later cut to the opening plus excerpts, so visibility must be switchable per chapter in /admin. Other scenes: film and directing, photography/drawing, music, reading and favourites, Minecraft.
- All words and drawings in the prototypes are stand-ins. Don't invent novel text, titles or favourites.

**2026-12-26 (cloud, GitHub ranks)**
- "Where I rank on GitHub" in the home page's Contact section: worldwide, Egypt and top-language ranks from the public GitRanks badge (`src/lib/gitranks.ts`, `src/components/GitRanks.tsx`). Cached for about a day by Next, so it updates itself with no job or key. The badge draws its text as outlines; we reuse those outlines in our colours and leave out the avatar (no photo on the site). If GitRanks is down or changes its layout, the block hides and retries within hours.
- The profile README has the same ranks as a Desert Night panel, rendered by its daily GitHub Action.
- The cloud environment "Hozaifa profile and portfolio" allows gitranks.com and the live site, for testing.

**2026-12-21 (cloud, brand folder)**
- Copied the profile repo's `brand/` folder into this repo as `brand/` (README, marks, avatars, favicons, banner, generators), at profile commit `f813650`. The profile repo stays the source of truth; re-copy when it changes (see DESIGN.md, "The brand folder"). DESIGN.md's file references now resolve (Impeccable doctor: no dead paths).

**2026-12-21 (cloud, teaching wording)**
- Hozaifa asked to drop the EraaSoft class size (it reads low) and to stop presenting the course as EraaSoft's: the course and roadmap come from all their teaching. Removed "25 students / class of 25" (Teaching, About, /now); the Teaching heading is now "How my data analysis course is built"; showcase text says "my data analysis classes"; the submit form offers EraaSoft, Arabian Academy or Other. Don't reintroduce per-class numbers.

**2026-12-21 (cloud, design upgrades, batch 3: signature moves)**
- Site-wide search-or-ask palette (`/`, Ctrl/Cmd+K, nav button) and the drawn-mark story on About. Details in "Design upgrades".
- Checked: tsc, eslint, build, palette + mark e2e 15/15, roadmap 27/27, roadmap flow 16/16, nav 11/11, ask 11/11, desktop and phone screenshots, Impeccable detector clean. (notes-e2e's "draft not on /notes" fails locally only when the build ran with a published test note in the DB; test-data artifact.)

**2026-12-21 (cloud, design upgrades, batch 2: student flow)**
- Roadmap chat: back step, progress, saved draft, focus on the plan, skills picker fits phones, 44px option buttons. Plan: tickable modules + progress constellation, "When you get stuck" ending, warnings in a box instead of a side bar. Catalog collapsed. Details in "Design upgrades".
- Checked: tsc, eslint, build, roadmap e2e 27/27 (the shared-link check now uses a fresh browser), new back/restore/progress e2e 16/16, nav 11/11, phone screenshots.

**2026-12-21 (cloud, design critique + upgrades, batch 1)**
- Hozaifa asked for an audit of the whole site and "make it cool", with full permission. Ran a two-part critique (design review 28/40 "Good"; detector + Lighthouse 96–100). Findings and the plan: see "Design upgrades (2026-12-21)" below.
- Batch 1 shipped:
  - Hero: no label above the name; role in the body ("Full-stack data scientist in Alexandria, raised in KSA"); "See the work" goes to the work, "Get in touch" to the contact section; a Resume link; the scroll cue fades with the copy.
  - Home: the Intro line is gone (it repeated the hero). Pipeline heading is now "Every project walks the same four stars."; the data packet is bigger, the active step lights in feather, the pin is shorter (170%).
  - Nav: "you are here" dot + `aria-current`, 44px targets, one "Get in touch"/"Contact" button to `/#contact` (no more bare mailto).
  - New `SiteFooter` (horizon: dust stars, dune ridge, warm lights, the mark on the ridge) on every page except /admin; the old footer inside Contact is gone.
  - Section labels above headings removed site-wide; mono labels moved to Inter; `alert` token replaces stray rose hex values; one primary button style (404 button contrast fixed); Teaching intro is sticky on desktop; Ask keeps the question and offers "Try again" on errors; Lab score has "How the score works"; filter chips are 44px; `text-wrap: balance/pretty` and themed scrollbars.
  - Performance: `WorkSky` imported `skyPointer` from `SkyBackdrop`, which pulled all of three.js (900 KB) into /work's bundle, and every page prefetched it. Moved to `sky/skyPointer.ts`.
  - **Bug fixed (was in production):** with Cache Components, `/notes/[slug]`, `/work/[slug]` and `/showcase/[slug]` returned 500 when rendered at request time (a note published after a deploy, or a page revalidated by a tag). They now export `instant = false`. The nav's current-path links sit behind Suspense for the same reason.
- Checked: tsc, eslint, build, roadmap e2e 27/27, nav 11/11, notes/ask/showcase e2e pass on a fresh test DB (now-e2e's two "404 while unpublished" checks fail by design since /now is approved).

**2026-12-21 (cloud, roadmaps)**
- Built `/roadmaps` and `/roadmaps/data-analysis` (see "How the roadmaps work"), with share links, print, AI tailoring, admin tab, preview cards, sitemap and Ask context. Joint credit to Asma Magdy at Hozaifa's request.
- Copy lines (Contact heading + pipeline steps): approved by Hozaifa. Function region moved to Singapore (`vercel.json`). Soft Skills masterclass deck added to Teaching as a free PDF (`public/teaching/`), checked to hold no other names.
- Nav: six links didn't fit on phones, so below `sm` the bar shows Work, Roadmaps, Contact and a "More" menu (Notes, Lab, About, Get in touch; Escape and outside click close it).
- Checked: tsc, eslint, build, 27/27 roadmap e2e (twice), 11/11 nav checks, print PDF has all topics and the credit.

**2026-12-21 (cloud, open questions with Hozaifa)**
- /now approved and live. Profile repo: the LinkedIn banner commits were fast-forwarded into `main` (Hozaifa approved).
- Arcay Booking: Hozaifa will give repo access; the session couldn't attach `Arcay-Ai/booking-product-` yet.
- Soft Skills PDF: Hozaifa didn't remember it; identified as their own masterclass deck, decision pending.

**2026-12-20 (cloud, setup with Hozaifa)**
- Walked through Atlas on the phone: cluster `portfolio-showcase` is active (Singapore, free), `0.0.0.0/0` added to the IP access list, database user `portfolio` created. Stopped before the connection string went into Vercel. Next steps are in "Start here" at the top.
- Hozaifa continues in another session that has the MongoDB and Vercel connectors.
- That session created the `portfolio-app` user, set `MONGODB_URI` in Vercel and redeployed. The live site connected and created its collections.

**2026-12-19 (cloud, round 2 wrap-up)**
- Lighthouse (local production build, no env vars): home 90/100/100/100 (performance varies 81–90 between runs), /notes 96/100/100/100, /lab 96/100/100/100, /work/stc-tv 93/100/100/100.
- Fixed: links inside running text are now underlined (`main p a` in globals.css, and the /lab "Tell me" link), and figure panel titles are h3 (heading order).
- Next, all on Hozaifa's side: add the env vars in Vercel (`MONGODB_URI`, `ADMIN_PASSWORD`, `RESEND_API_KEY`, `GITHUB_TOKEN`, `ANTHROPIC_API_KEY`), redeploy, then one live test of each feature; approve or edit the /now draft; `EMAIL_FROM` once a domain is verified in Resend.

**2026-12-19 (cloud, round 2 / Phase 9: Ask my work)**
- `/ask` with streaming answers from site content, home box, case-study links, admin Questions tab, share card. See "How "Ask my work" works". Added `@anthropic-ai/sdk`. Moved the about-page facts and the course text into `src/content/about.ts`.
- Checked against a mock Messages API: request shape (model, effort low, adaptive thinking, cached system block), context has every project and no private names, streaming, follow-up history, refusal fallback, short-question error, 15/hour limit, daily cap, question log, admin tab, phone layout, no console errors (11/11 e2e). Without the key: everything hidden and both routes 404. `npm audit`: 0.

**2026-12-19 (cloud, round 2 / Phase 8: GitHub stars)**
- Contribution star field in Contact (see "How the GitHub star field works"). Tested against a mock GraphQL API with made-up counts: desktop and phone screenshots, no sideways scroll, twinkle off under reduced motion, no console errors, hidden without the token.
- Waiting on Hozaifa: `GITHUB_TOKEN` in Vercel.

**2026-12-19 (cloud, round 2 / Phase 7: email)**
- Contact form, newsletter with double opt-in, note emailing, alerts for messages and showcase submissions, admin Messages and Subscribers tabs. See "How email works".
- Checked against a mock Resend API: 22/22 e2e (field errors, thank-you, alert with Reply-To, admin read/delete, HTML shown as text, sign-up dedupe and lowercase, pending without a sender, confirmation email once a sender exists, confirm button, bad token, note emailed once with unsubscribe header, unsubscribe deletes, phone layout, no console errors). Showcase e2e still passes and sends its alert. Without the key the form still saves (alerted false); without the DB the form and box are hidden.
- Waiting on Hozaifa: `RESEND_API_KEY` in Vercel (and later `EMAIL_FROM` with the domain).

**2026-12-19 (cloud, round 2 / Phase 6: /now)**
- `/now` page, admin "Now" tab with draft/publish, footer link and sitemap entry only when published, share card. See "How the now page works".
- Not live yet: no published text and the fallback isn't approved. Hozaifa can publish it from /admin/now once MongoDB is set up, or approve the draft in `src/content/now.ts`.
- Checked: 12/12 e2e (draft stays hidden, publish shows on first visit, draft edits don't touch live, unpublish 404s, phone layouts, no console errors); build with and without the DB.

**2026-12-19 (cloud, round 2 / Phase 5: figures)**
- Case-study figures (see "How case-study figures work"). STC gets two, from the recorded 2024 outputs; the other projects have no real series, so none.
- Checked: tsc, eslint, build, desktop and phone screenshots (no sideways scroll), hover and keyboard focus show the notes, table view fits a phone, no console errors.

**2026-12-19 (cloud, round 2 / Phase 1: Notes)**
- `/admin` now has tabs (Submissions, Notes) in `AdminShell`; admin pages are always rendered per request.
- Notes: editor, publish flow, image upload, `/notes`, note pages with JSON-LD, RSS, sitemap. See "How notes work".
- Fixed: a just-approved showcase project (and a just-published note) showed "not found" on its first visit. Both detail pages now use per-slug cached lookups.
- Images moved to `/media/[id]` (`/showcase/media/[id]` still works).
- Phase 4: every page type has its own share card (`opengraph-image.tsx` in about, work, work/[slug], lab, lab/data-quality, notes, notes/[slug], showcase, showcase/[slug]) drawn by `src/lib/og/card.tsx` (mark, eyebrow, Fraunces title, subtitle; fonts are Latin subsets in `src/lib/og/fonts`, SIL OFL). Home keeps `src/app/opengraph-image.png`. Font loading is a `"use cache"` function, or cards for notes/projects added after the build fail as uncached IO. **Fixed a sharing bug:** the layout hard-coded `og:title`, `og:description` and `og:url` to the home page, so every shared link looked like home; social tags now come from each page's own title and description.
- Phase 3: home order is now Hero, Intro, Pipeline, Work, **Lab teaser** (`src/components/home/LabTeaser.tsx`: the checker's real output on the sample, computed at build), Teaching (+ the 2 newest showcase projects, or links to the showcase and the submit form), Reviews, **Latest notes** (`LatestNotes.tsx`, hidden until a note is published), Contact. Nav: Work, Notes, Lab, About, Contact ("Process" dropped; the pipeline is on home). Footer adds Notes and Lab. The sample CSV now lives in `src/content/lab-sample.ts`, served by the route `/lab/sample-orders.csv`.
- Phase 2: the Lab and the CSV data-quality checker (see "How the Lab works"). Lighthouse /lab/data-quality: 87 / 100 / 100 / 100.
- MongoDB driver upgraded 6 → 7.10 (critical advisory GHSA-qmhq-mh7j-xr7c); notes and showcase tests pass on it.
- Tested on local MongoDB 7: 22 notes checks (draft privacy, publish, XSS stripped, unpublish, RSS, sitemap, phone layout) and the showcase flow again.

**2026-12-19 (cloud, showcase database)**
- Hozaifa chose MongoDB. Built our own submission system: `/showcase/submit` form → MongoDB → `/admin` review → automatic `/showcase` pages (see "How the student showcase works"). Tested end to end against a local MongoDB.
- **Waiting on Hozaifa:** create the Atlas cluster (free M0, AWS us-east-1, no sample data, network 0.0.0.0/0) and add `MONGODB_URI` + `ADMIN_PASSWORD` in Vercel, then redeploy. Until then the site behaves as before (submit button → Google Form).
- Next after this: Notes (articles), then the Lab (data-quality checker), then newsletter/contact.

**2026-12-19 (cloud, showcase form + next plan)**
- `scripts/showcase-form.gs`: a Google Apps Script that builds the student submission form (bilingual help text, domain/tool choices, credit choice, consent + fictional-data checkboxes, responses sheet). Hozaifa ran it on 2026-12-19: the form is `SITE.showcaseForm` (https://forms.gle/7BsCx6xnZJpspFTv6); responses go to a Google Sheet in Hozaifa's Drive. `/showcase` now opens the form, with email as the fallback. (The Drive connector can only create an empty form, hence the script.)
- Resumes (technical + instructor) sent to Hozaifa as files; site copies match the repo.
- Proposed next (waiting on Hozaifa's pick): Notes/articles (`/notes`, MDX), a Lab of small in-browser tools (first: a CSV data-quality checker), per-page preview cards, a `/now` page, interactive figures in case studies, later an "Ask my work" AI assistant (needs an API key) and an Arabic version.

**2026-12-19 (cloud, Google Search Console)**
- ✅ Verified on 2026-12-19 (Hozaifa's account, hozaifa.dev@gmail.com). `sitemap.xml` submitted: Success, 8 pages discovered. The home page is already indexed ("URL is on Google"). Indexing requests hit Google's daily quota; the other pages will come from the sitemap.
- Added Hozaifa's Search Console HTML-tag token (`SELOO6…`; the first one sent, `oE0m…`, was a DNS token and was replaced) as `verification.google` in `layout.tsx` metadata (renders `<meta name="google-site-verification">`). Hozaifa then verified with the HTML file method: `public/google30f023b5f7c07a3a.html`. Don't remove either. Property: URL prefix `https://hozaifamoustafa.vercel.app/`. After verifying: submit `sitemap.xml`, request indexing for the main pages. When the domain is bought, add a Domain property (DNS TXT at the registrar) and use Search Console's Change of address.

**2026-12-19 (cloud, first review live)**
- Hozaifa sent Sara Beshir's LinkedIn recommendation. It's live in the Reviews section as a featured quote (excerpt + link to the full text). The section now shows from one review (`MIN_REVIEWS = 1`).

**2026-12-19 (cloud, reviews section ready)**
- Built the Reviews section (see "How reviews work"). It stays hidden until 3 real quotes are in. Checked with temporary sample data on desktop and phone, then removed it.
- Tidied the gap lists (projects, teaching, About and photo are done).

**2026-12-19 (cloud, Lighthouse pass on the new pages)**
- Phone Lighthouse (lab): home 74 → 89, `/work` 92, `/about` 93, case studies 92–95, `/showcase` 92. Accessibility, best practices and SEO 100 on every page.
- Fixes: the hero text now rises in with CSS instead of GSAP (it was hidden until hydration, which put home LCP at 4.8 s), and the nav logo loads eagerly. Under reduced motion the text shows at once.
- Known and accepted: ~240 KiB of three.js is fetched during idle on every page because the router prefetches `/` and `/work` from the nav. It doesn't block paint (boot cost ~70 ms) and makes those pages open faster.

**2026-12-19 (cloud, ventures trimmed)**
- Ventures now name only **Arcay and Paradox Academy**, on `/about` and the managerial resume. Hozaifa asked not to mention the third startup anywhere; don't add it back.

**2026-12-19 (cloud, student showcase phase 1)**
- Built `/showcase` and `/showcase/[slug]` (see "How the student showcase works"). Linked from the Teaching section and the footer; in the sitemap. Empty until the first EraaSoft teams finish and agree.
- Hozaifa confirmed the course tools (Excel, Power BI, SQL, Python), the class of 25, and that publishing Power BI with the course's fictional data is fine.
- Domain: `hozaifamoustafa.com`, `.net` and `.dev` were all free on 2026-12-19 (RDAP). Hozaifa will buy at the end of the month (Cloudflare Registrar suggested). Then: point it at Vercel, change `SITE.url`, set up email.
- Review-request message given to Hozaifa in Arabic and English.

**2026-12-19 (cloud, ventures, reviews, showcase idea, domain)**
- Ventures: Hozaifa is co-founder of **Arcay and Paradox Academy** (plus one more startup that is not to be mentioned) and invests time and contacts in them. Wanted present, not a focal point: one row on `/about` and a "Ventures" line on the managerial resume (Paradox's "Operations Manager" entry removed: "not the one exactly").
- Reviews: Hozaifa is collecting them (friends, teachers, coworkers; one LinkedIn recommendation exists). Each needs: quote, full name, role + organisation, how they know Hozaifa, written OK to publish, optional photo/link. Build the Reviews section when the first 3 arrive.
- **Student showcase (proposed; phase 1 built the same day, see above):** Hozaifa wants students (EraaSoft first) to publish their projects, and later a regional platform on a subdomain for anyone's data projects. Plan: phase 1 = curated showcase on this site (`/showcase`): a submission form → Hozaifa approves → entry in a content file; embeds from an allowlist (Tableau Public, Power BI "Publish to web", Looker Studio, GitHub, Kaggle, Streamlit, Hugging Face Spaces) inside sandboxed iframes, with a cover image fallback. Phase 2 = own app on a subdomain with accounts, uploads, moderation and a database. Needs: consent wording, a name, the domain.
- Domain + email: Hozaifa wants a professional domain and email. Waiting on the domain choice (availability couldn't be checked from the cloud session). When the domain exists: point it at Vercel, change `SITE.url`, set up mail (Zoho free or Google Workspace, or Cloudflare Email Routing to Gmail), and Resend for a contact form.

**2026-12-28 (cloud, STC dashboard, certificates, IEEE photo)**
- `/work/stc-tv/dashboard`: interactive (type, month range by click/drag or selects, genre, title search with item-KNN suggestions). Components in `src/components/stc/`. Data is `src/content/stc-dashboard.json`, a copy of `results/dashboard.json` in the STC repo (`src/stc_tv/dashboard.py`): totals only, titles need 100+ viewers, monthly cells 10+.
- `src/content/certificates.ts` + `CertificateCard`: listed on /about#certificates; a case study shows one through `caseStudy.certificate`. Describe a certificate exactly as it describes itself. The STC one is a **7-hour virtual work experience** by Misk Skills and STC, so the case study says that.
- The dashboard wears STC's identity at Hozaifa's request (`.stc` tokens in `globals.css`: logo purple `#4f008c`, coral = selected, Inter headings), the one page outside Desert Night. The logos are Hozaifa's SVGs: `public/work/stc-logo-white.svg` on the dashboard's purple band, `stc-logo.svg` (purple, always on white) on the case study through `logo` in `projects.ts`, and the header says it is independent, not an STC product. Keep that line.
- Organisation logos on /about: `logos` on a role in `about.ts`, files in `public/logos/` on white. `RoleLogo` blends the white away (straight on the page in light, a starlight tile at night) and gives each logo the same visual area. `tile` is for a logo with its own background (Arcay's, only 100 px: swap in the official SVG when it comes). Pharos Foresight has no logo. Only next to a real role, and only files Hozaifa sent.
- STC is a **virtual work experience through Misk Skills**, never an internship (Hozaifa agreed 2026-12-28): /about, both resumes and the STC repo say so. The rows of confidential data printed in that repo's old notebooks were removed the same day; its git history still has them.
- /about has two photos (IEEE orientation day, Pharos Foresight launch), both cropped so only Hozaifa shows.
- The GDSC core-team certificate and the longer Pharos Foresight dates (from LinkedIn: to Jul 2025) are on /about; the teaching resume still says Jun 2024.
- Waiting for: ECPC and TIEC certificates (the Drive links aren't open to the connected account).

**2026-12-28 (cloud, one identity everywhere)**

- The work map is the brand's night sky in **both** themes (`.night-panel` in `globals.css`). The pale blue sky with white stars was off the identity and is gone.
- A star on the work map now **opens** its project (before, it only changed the card under the map). Touch: the first tap shows the card, the second opens it.
- The framed taxi dashboard follows the site's theme. `scripts/sync-taxi-dashboard.sh` adds the light colours and stops if the chart colours in the taxi repo were renamed.
- 404 pages inside a section (`/work/x`, `/notes/x`) kept the night theme for light visitors. Fixed with `RestoreTheme` (`src/lib/theme.ts`).
- Case study covers never grow taller than the screen: `.cover-stage` caps the height at `100svh - 9rem` and `.cover-fade` melts the sides of the drawing into the same sky. The PayTrack cover frames its dashboard whole.
- `/work/nyc-taxi-weather` was reported as not opening. The address itself always answered; the likely cause is the star that did not open anything.

**2026-12-28 (cloud, PayTrack page, white stars, night default again)**
- New page `/work/paytrack`: what the app does, before any link out. The cover is a screenshot of the real app with sample numbers (`scripts/assets/paytrack-dashboard.png`).
- **The old "Live app" link was wrong.** paytrack.vercel.app is another person's Next.js app that shares the name (our app is Vite, and none of its routes exist there). The link is removed. When Hozaifa sends the real address, add `href` and `hrefLabel: "Live app"` to the `paytrack` entry.
- The PayTrack repo has a new landing page for signed-out visitors (merged to `main`, be251f3). `frontend/vercel.json` there still has a placeholder for the backend address.

**2026-12-28 (cloud, STC rerun on the original files)**
- Hozaifa found the original STC files. The STC repo's code now ran on them for the first time; its README, figures and `results/real_extract.json` are new. The files are confidential: they stay in a private place Hozaifa controls, never in this repo, the STC repo or the site. Only aggregates are published.
- The 2024 recorded numbers matched the files exactly. What changed is the reading: the session file is a thinned sample (not cut off), the daily file lacks weekends only, the falling trend is real, the "ratings" are session length in quartiles, and recent popularity beats item-KNN (a blend of both beats it on average).
- The site now shows cleaned numbers (662,660 sessions): 9,529 / 3,259 viewers, 7.9 / 57.3 hours each. The 71% headline did not change. The resume needed no change.

**2026-12-28 (cloud, light theme, taxi article draft)**
- Light theme: `src/lib/theme.ts` (state, localStorage `theme`), `ThemeToggle.tsx` (nav, More on phones), tokens in `globals.css`, rules in DESIGN.md. **Night is the default** (light was the default for a few hours on 2026-12-28, then Hozaifa changed it back). Both 3D skies have an ink-on-paper version.
- `drafts/rain-and-taxis.md` + `drafts/rain-effect.svg`: article about how the rain effect went from +10.6% to +4.1%. **Not published: waiting for Hozaifa's review.** Every number is from the taxi repo's `docs/progress.md` and `docs/notes/`. To publish: move the figure to `public/notes/rain-effect.svg`, then put the text in /admin/notes (or in `articles.ts` with `source` made optional).

**2026-12-28 (cloud, taxi at week 18, new project: live Wikipedia edits)**
- Scanned both repos. Taxi: `hozaifa/main` has weeks 1-18 merged and CI is green; `main` is still at week 2, so the card keeps linking to `tree/hozaifa/main`. Weeks 19-23 are not described in the repo.
- `/work/nyc-taxi-weather` rewritten from the README and `docs/progress.md` (43.6M rides, rain and snow with their 95% ranges, the correction from +10.6%). BigQuery, GCS and Looker Studio are gone: the project uses Databricks.
- The dashboard is copied into this site: `/dashboards/nyc-taxi.html`, because the repo's GitHub Pages link is not switched on. **After it is rebuilt in the taxi repo, run `scripts/sync-taxi-dashboard.sh`.** Projects have a new optional `live` link, shown as the first button on their page.
- Hozaifa swapped the home page case studies: **UpHeal, NYC taxi, STC TV**. Media monitoring moved to the list below them and keeps its page. That list is now called "More projects", because it holds client work too.
- The dashboard also sits inside `/work/nyc-taxi-weather` (`live.embed` in `projects.ts`, `LiveEmbed.tsx`): a same-origin frame that grows with its content. The sync script adds the small style that hides the title and margins when framed.
- New side project `/work/live-wiki-edits` (Kafka, week 18 of the same roadmap). New covers for both, `/now` updated.

**2026-12-19 (cloud, taxi gets its own page)**
- Hozaifa asked why the taxi project didn't show under data engineering. Only case studies had proof links in "How I work" and their own pages (so Google had no taxi page to index).
- Now any project with a `caseStudy` gets `/work/[slug]` (`WITH_PAGE` in `projects.ts`) and a sitemap entry. The taxi project has one (facts from its `docs/progress.md`, weeks 1–4; update as weeks land). It stays a side project on the home page, but its row links to its page, and it's the second proof in the Pipeline stage ("Rerun-safe ingestion, reproduced byte for byte in Docker").
- Google: the site went live on 2026-12-18, so it isn't indexed yet. Hozaifa needs Google Search Console (verify the site, submit `/sitemap.xml`). If they send the verification code, add it as `verification.google` in `layout.tsx` metadata.

**2026-12-19 (cloud, night sky of work)**
- `/work` opens with the **night sky of work**: each project is a star above the pipeline stage it mainly shows (Data engineering → Analysis → Data science & AI → Product, the home page's order), with a solid line to that stage and dashed lines to the others it touches. Case studies are the big stars. Hover, tap or Tab to a star to see it in the panel below (link to the case study, the live app or GitHub). The discipline filter dims the other stars.
- Built as SVG + DOM buttons (keyboard, screen reader, reduced motion and no-WebGL all work). The 3D layer behind is depth only, loads after idle on a real GPU, and pauses off screen. To add a project to the sky: a position in `POS` (desktop and phone) and a name in `SHORT` in `WorkSky.tsx`.
- Arcay title decided: **Operation & Automation Engineer** everywhere (resumes, site; Hozaifa to update LinkedIn from "COO"). No personal photo on the site (Hozaifa's choice). Resume LaTeX now mentions the 512 LinkedIn reactions on its launch post (site + teaching resume).

**2026-12-19 (cloud, About page + LinkedIn banner)**
- New `/about` (in the nav and sitemap): bio, experience timeline (Arcay, EraaSoft, Arabian Academy, Zewail City, STC with a link to its case study, Pharos volunteer teaching), leadership and education, and resume downloads.
- Resumes are served from `public/resume/` (technical and teaching only). The **managerial** resume is left off because it mentions Paradox Academy; asked Hozaifa whether to add it.
- Footer now links Resume, LinkedIn and GitHub. Person JSON-LD `sameAs` includes LinkedIn.
- Zewail City added to the technical resume (Dec 2024 – Jul 2025). LinkedIn banner made in the profile repo (`brand/linkedin-banner-*.png`, generator `brand/source/banner.py`): 1.01^365 = 37.78 drawn as the real curve.
- Open for Hozaifa: a photo for About (still unanswered: is `assets/1to1.jpg` you?); managerial resume on the site or not; reviews; student work with consent; Arcay repo access for the Booking case study.

**2026-12-19 (cloud, email + EraaSoft course)**
- Decided: one email everywhere, **hozaifa.dev@gmail.com** (site already used it; resumes switched, commit 91279ae). Arcay is "Arcay" only: "(formerly Alshaya AI)" removed.
- Teaching section now has "How the EraaSoft course is built": Excel, Power BI, SQL, Python; each tool ends in a capstone; 6 domains (retail, engineering, medical, finance, e-commerce, sports), each a fictional company with a brief, a self-built messy dataset and an answer key. Source: Hozaifa's **private** repo `HozaifaMoustafa/roadmaps`, co-written with a co-instructor. Don't link it (it holds answer keys) and don't name the co-instructor without asking.
- Arcay-Ai repos: Hozaifa doesn't have admin rights to grant access; they'll try. Until then the site and resumes describe Booking and Studio from what Hozaifa said.

**2026-12-19 (cloud, resume answers applied)**
- Resume repo (`HozaifaMoustafa/hozaifamoustafa-resume-latex`, commit c12a11a): Arcay starts **Jun 2026** in every version. EraaSoft line now says a class of 25 taught in Arabic and English. New **managerial** version `hozaifamoustafa_resume_managerial.tex` (Operations Manager at Arcay: operations system, meetings, vision, the booking system and Arcay Studio; Paradox Academy co-founder; IEEE leadership). All three are one page.
- Still waiting on Hozaifa: Zewail City "Applied ML Researcher" dates (Hozaifa will take them from LinkedIn; goes on the technical resume once known).
- Arcay-Ai repos (`Arcay-Studio`, `booking-product-`) are still not readable from the cloud session; the Booking case study waits on that.

**2026-12-19 (cloud, story restructure: built)**
- Hozaifa approved the story structure. Home now reads: Hero → Intro → **How I work** (the 4 pipeline steps, each with 2 proof links to case studies) → **Selected work** (3 case studies: UpHeal, media monitoring, STC; the first wide) → **Side projects** shelf (one row each: Taxi, personal-os, Resume LaTeX, PayTrack, Samsung reviews research) → **Teaching** (400+ graduates; EraaSoft 25 students in Arabic & English; Arabian Academy; Pharos) → Contact.
- New pages: `/work` (everything, filter by discipline: `WorkIndex.tsx`) and `/work/[slug]` for each `tier: "selected"` project. Every case study has the same structure: the question → the data (source & pipeline) → the method (model) → what shipped (product) → my part.
- Data model (`src/content/projects.ts`): `tier` ("selected" | "side"), `oneLiner`, `headline`, `disciplines`, `caseStudy`, `href`/`hrefLabel`. Keep 3 selected; swap Booking in for STC when its repo is readable. Proof lines in `Pipeline.tsx` repeat case-study facts; keep them in sync.
- Nav "Work" now goes to `/work`. Sitemap lists `/work` and each case study. `SITE.email` lives in `src/lib/site.ts` (server pages can't import constants from a client file like `Nav.tsx`).
- With `cacheComponents`, `dynamicParams` isn't allowed; an unknown `/work/<slug>` shows the 404 page with `noindex` (first byte can be 200 because it streams).
- Pinned "How I work" must fit one screen on desktop: the path viewBox is cropped (y 35–205), and below 800 px tall each step shows one proof line. Checked at 1366×768 and 1280×720.
- Email settled 2026-12-19: hozaifa.dev@gmail.com everywhere.

**2026-12-19 (cloud, targeted resumes)**
- Alshaya AI is now **Arcay** (same company). There Hozaifa built the AI-agent **booking system** and ran operations for **Arcay Studio**, an AI agent for architectural engineering (`Arcay-Ai/Arcay-Studio`). Neither Arcay repo is open to this session yet. Hozaifa's LinkedIn also lists COO at Arcay (company name is "Arcay", not "Arcay AI"; Jun 2026–now), EraaSoft Data Analysis Instructor (Sep 2026–now) and Paradox Academy (don't mention Paradox, except maybe in a managerial resume later).
- Resume repo now has one resume per kind of role (commit 1db9612), sharing `resume-preamble.tex`: `hozaifamoustafa_resume.tex` (technical, title at Arcay: Operation & Automation Engineer) and `hozaifamoustafa_resume_instructor.tex`. Both one page. A managerial version (Operations Manager at Arcay, maybe Paradox) is the next one when Hozaifa gives details.
- Arabian Academy ends Oct 2026 on both resumes. The heading now links github.com/HozaifaMoustafa and the portfolio.

**2026-12-19 (cloud, answers + story rethink)**
- Hozaifa's answers: PayTrack card OK. (The address given then, paytrack.vercel.app, turned out on 2026-12-28 to be someone else's app.) Fix the resume: yes. Arcay: show **Booking only**, as proof of AI agents in a real company (repo `Arcay-Ai/booking-product-`; access not granted to this session yet).
- Resume (`hozaifamoustafa-resume-latex`, commit aa3b323): STC "28%" removed and replaced with verified findings; UpHeal, Media Station (now "Arabic Media-Monitoring Platform") and PayTrack lines match the code. The STC date still says Aug 2024 (Hozaifa said "2023 I think"); not changed until confirmed. The original STC notebooks did use TF-IDF and SVD.
- From the resume, useful for later sections: Data Analysis Instructor at Arabian Academy (400+ graduates, Sep 2025–now); Operation & Automation Engineer at Alshaya AI; "Amazon Reviews Sentiment Analysis" (Oct 2024, presented at ESPC IEEE) may be the Samsung research Hozaifa couldn't find.
- PayTrack repo: branch `fix/node-ical-lock` (cf1da3b) upgrades node-ical to ^0.27.7 so clean installs work again, and keeps the 400 for broken repeat rules. 359 tests pass. Not merged; no PR opened.
- `payments.csv` was **not** scrubbed from PayTrack history: GitHub keeps the 22 merged PRs' commits under `refs/pull/*`, which a force-push can't change. Options: accept it (5 rows of Hozaifa's own pay), ask GitHub Support to purge after a rewrite, or publish a fresh repo with clean history.
- **Hozaifa's feedback on the site:** too many project cards side by side, it feels like scrolling, not a story. It should show the daily data analysis, data science and data engineering process behind "full-stack data scientist", and scale to many side projects. Proposal sent (below); waiting for a go-ahead before building.
  - Home tells one story along the existing 4 pipeline stages, with real proof from projects at each stage.
  - Home shows 3 selected case studies only; side projects become a compact shelf (one line each, no images).
  - `/work` lists everything with discipline filters; `/work/[slug]` case studies all follow the same stages.

**2026-12-18 (cloud, SalaryTracker draft)**
- Read `tracking-bad-managers-salary-payment` (private; product name PayTrack). It began as Hozaifa's Python CLI (Google Calendar hours vs. late, partial salary) and became an Express + React SaaS with a teammate. 62 commits; Hozaifa's own work: the original app, ICS import, UX phase (dark mode, PWA, onboarding), smart ICS import, payment due windows, and QA phases 0–5.
- Checks: 359 tests pass (306 backend, 53 frontend; Playwright e2e not run). No CI. No real secrets in history (only placeholders). A clean `npm install` fails: the lockfile pins `node-ical` 0.20.1, which is gone from npm (tests ran with 0.20.0 in a scratch copy).
- Before it goes public: `payments.csv` with real salary rows was removed in May but is still in git history.
- Don't name the teammate on the card (Hozaifa asked the same for the RAG card).

**2026-12-18 (cloud, RAG lead card, Media Station on site, taxi week 5)**
- Hozaifa: UpHeal RAG is one of the most important projects, more than STC. It is now the first card in `PROJECTS` with `featured: true` (wide card, cover left, text right on `lg`).
- Hozaifa approved Media Station under the generic title **"Arabic media-monitoring platform"**. Private, so `repo` is left out: the card renders as an `<article>` with no link and says "Private code · happy to walk through it". Its cover shows architecture only (no names, data or brand).
- Hozaifa asked to **remove the teammate's name** from the RAG card: it says "a teammate's" now, and the cover says "Agent layer · teammate". Don't name teammates without asking.
- Hozaifa will rotate the leaked keys and fix the RAG repo later; nothing to do from here for now.
- Taxi: Hozaifa says the work is at week 5 on their branch. On GitHub, `hozaifa/main` has weeks 1–4 merged (week 5 not pushed yet); the default `main` is stale at week 2, so the card links to `tree/hozaifa/main` via the new `href` field. BigQuery moved to planned.
- `Work.tsx` now shows every project. If one card is left alone on the last row, it goes wide too (currently Resume LaTeX). Wide cards keep the whole 16:10 cover, centred, with faded top and bottom edges.
- `repo` is optional in the `Project` type; `page.tsx` only asks GitHub for stars on cards that have one.

**2026-12-18 (cloud, Media Station + RAG drafts)**
- Read the Media Station repos (private client work) and the UpHeal RAG repo. Draft cards were sent to Hozaifa for approval; **nothing about Media Station goes public until approved** (no client name, brand, people's names, data or screenshots). Its product brand appears in the UI, so the public title may need to be generic.
- Both repos contain committed credentials; Hozaifa was told privately (details are deliberately not written in this public file).
- UpHeal RAG facts that limit the wording: the agents are a typed sequential pipeline run by a custom orchestrator (no agent framework, agents don't converse); no LLM generation at request time (LLMs only in the offline Formatter: gpt-4o-mini / gemini-2.0-flash / qwen2.5:7b); embeddings all-mpnet-base-v2 in ChromaDB (HNSW, cosine); 539 tests with CI; no retrieval evaluation recorded. The Hozaifa (data layer) / teammate (agent layer) plan with the A-HOZ-06 gate is documented in its `docs/implementation/`.

**2026-12-18 (cloud, project covers)**
- Each project card now has a 1600 × 1000 cover in `public/work/<slug>.png`, drawn by `scripts/make-project-covers.js` (HTML/SVG rendered with Playwright: `PW_EXECUTABLE=/opt/pw-browsers/chromium node scripts/make-project-covers.js [slug]`). No AI image generation; each cover shows something true: Taxi's planned pipeline with the built stage lit, STC's recorded hours per viewer, personal-os's inbox → triage → lanes flow, Resume LaTeX's agent prompts and an illustrated page (no personal details). The Resume cover's "★ 109" is fixed at render time; re-run after big star changes.
- Flagged to Hozaifa: the resume says the STC recommender used "hybrid TF-IDF… driving a 28% increase in content personalization metrics". The notebooks show a genre-only model with no evaluation and no 28% figure, so the resume and the STC case study disagree. Hozaifa to decide how to reword the resume.

**2026-12-18 (cloud, STC case study)**
- Hozaifa couldn't find the STC data or the Samsung research. Samsung is skipped for now.
- STC repo rebuilt and pushed to its `main` (commit f768512, CI green): original notebooks kept unchanged in `archive/2024-notebooks/`; new `src/stc_tv` package (loaders with truncation/gap checks, cleaning rules, analysis, backtested forecasting vs baselines, item-kNN recommender vs popularity on a time split), 17 tests on synthetic data, 5 figures in the Desert Night palette, README written as a case study. Every reported number comes from `results/recorded_2024.json` (copied from the saved notebook outputs, with cell references).
- Key findings: sessions cut at Excel's 1,048,575-row limit (row ids to 1,247,852, ~16% missing); daily file has 86 of 120 days, so the 2024 "decline" isn't supported; 471,589 episode views counted as movies in the 2024 recommender; movies 11,355 viewers at 9.1 h each vs series 3,901 at 65.4 h each; HD is 68% of movie sessions, 13% of series sessions; merging a trailing-space duplicate moves The Amazing Spider-Man to #3.
- Portfolio: STC card added (2nd); Work section now shows up to 4 cards in a 2×2 grid; "Done so far" shows only on cards marked `building`, others say "Highlights".
- To confirm with Hozaifa: the internship year (notebook path says Jul 2024; Hozaifa remembered 2023), and the credits line in the STC README (team project; descriptive analysis and forecasting Hozaifa's, contributed to the recommender).
- Hozaifa to do on GitHub (this session can't change repo settings): set the STC repo description and topics; optionally rename the repo (it says "Entanglement", meant "Engagement").

**2026-12-18 (cloud, first three projects)**
- Production work now shows three cards from `src/content/projects.ts`: NYC taxi × weather (Building now · week 2 of 23), personal-os (Building now · v0.1), Resume LaTeX (Open source · maintained, live star count). Wording approved by Hozaifa.
- Cards link to each GitHub repo (new tab) until `/work/[slug]` pages exist. New fields: `status`, `building` (live dot), `done`, `planned` (dashed chips), `repo`, `license`, `stars` (fallback).
- `src/lib/github.ts` fetches star counts with `"use cache"` + `cacheLife("days")`; the home page now revalidates daily. This supersedes the earlier "skip the star field" decision: Hozaifa wants the Resume stars shown.
- Hozaifa approved an MIT licence for personal-os; added to that repo (`LICENSE` + README section, commit bc3fac6).
- Possible copy change to raise with Hozaifa: the heading "Work that people use to decide things." fits client work better than in-progress projects.
- Next: project 2, the Samsung CX research (later: not found, skipped).

**2026-12-18 (cloud)**
- Hozaifa's laptop is dead: all work is in cloud sessions from now on. Removed the laptop load rules from `CLAUDE.md`; kept "Always commit and push".
- Content collection started, one question at a time (projects first).

**2026-12-18 (cloud, accessibility + performance)**
- Lighthouse on a production build (`npx -y lighthouse@12 http://localhost:3100 --chrome-flags="--headless=new --no-sandbox"`, `CHROME_PATH=/opt/pw-browsers/chromium` in cloud sessions). Before: phone 70 / a11y 96. After: phone 91, desktop 100, accessibility, best practices and SEO 100 on both.
- Hero: 3D loads after idle and only with real GPU (`canRun3D`, `?3d=1` to force); text no longer waits for the stars; new `public/brand/mark-night-transparent.svg` (the night mark without its square background) for the still version, preloaded.
- Contrast fixes: `dim` token, intro start opacity, pipeline dimming (see Gaps → Accessibility).
- Screenshot scripts now show the still mark by default (headless = software rendering); append `?3d=1` to their URL to capture the 3D.

**2026-12-18 (cloud, SEO and sharing)**
- Added `src/lib/site.ts`, full metadata in `layout.tsx`, canonical + Person JSON-LD on the home page, `robots.ts` (previews blocked), `sitemap.ts`, and the share image via `scripts/make-og-image.js`. Checked with a production build: tags render, `/robots.txt`, `/sitemap.xml` and the image return 200, the 404 gets its own title.
- `npm run lint` covered `scripts/` and failed on `require()` there; `eslint.config.mjs` now allows it in `scripts/**/*.js` only. Lint is clean project-wide.
- Scripts accept `PW_EXECUTABLE=/opt/pw-browsers/chromium` in cloud sessions, where the project's Playwright version doesn't match the installed browser.
- After pushing, test the preview with LinkedIn Post Inspector or opengraph.xyz using the live URL.

**2026-12-18**
- Built Pipeline to production (pinned SVG scroll story), Production work (data file + empty state) and Contact (email, copy button, GitHub, footer).
- Decisions by Hozaifa: the old `master` projects were placeholders, so drop them. Skip the GitHub star field for now. The contact email is `hozaifa.dev@gmail.com`.
- Added `scripts/screenshot-pipeline.js` and Playwright as a dev dependency. Visual checks ran on the dev server, not a production build.
- Ran a gap audit (see **Gaps and next steps**). Suggested next: Vercel preview import (first real build), then nav section links + phone header background, and a 404 page.
- Tip: if `next dev` says another dev server is already running, use that one (port 3000) instead of starting a second.
- Cloud session check: first production build passed. Screenshots confirm the header gap: page headings scroll visibly under the clear nav on desktop and phone.
- Rule added to `CLAUDE.md`: commit and push after every update, and update this file in the same push, because work may move to another chat or account at any time.

- Cloud session: header (client component, bg after 24px scroll, links to `/#pipeline`, `/#work`, `/#contact`, skip link to `#main`), `not-found.tsx`, README fix. Checked with screenshots on desktop and phone. Phone shows links only (no name text or Get in touch button) to fit.
- 404 double-check: returns a real 404 status with noindex and the title "Page not found"; fixed its text lining up with the logo on desktop; skip link works on it too.
- Main address switched to `hozaifamoustafa.vercel.app` (Vercel domain added via the connector; `SITE.url` in `src/lib/site.ts` updated to match).
- Tip: if `tsc` says `LayoutProps` is missing, run `npx next typegen` first.

## Gaps and next steps (audit, 2026-12-18)

Tick these off as they're done. **[me]** = needs Hozaifa. **[code]** = can be done without new content.

**Risk first**
- [x] **[code]** Production build: passed in a cloud session on 2026-12-18 at `baedf97` (`tsc`, `eslint` and `npm run build` all clean; full-page screenshots on desktop and phone with no console errors). Run it again before merging to `master`.
- [x] **[me]** Deployed on Vercel (live from `master`).
- [x] **[code]** `README.md` said the site is "deployed on Vercel". Not true yet.

**Waiting on content [me]**
- [x] Projects → Selected work, the night sky on `/work` and `/work/[slug]` pages (2026-12-19)
- [x] Teaching: places and numbers (2026-12-19). Student work goes to `/showcase`, with consent
- [ ] More reviews with name, role and OK to publish (1 live: Sara Beshir; see "How reviews work")
- [x] About: bio done (2026-12-19). No personal photo anywhere on the site (Hozaifa's call)
- [ ] `Soft Skills and Personal Branding for Data Analysts.pdf` (on `master`): Hozaifa didn't remember it (2026-12-21). It's a Google Slides export titled "Interactive Soft Skills Masterclass: Personal Branding & Impact for Modern Data Analysts", by Eng. Hozaifa Moustafa. Ask whether to show it in Teaching; until then leave it unlinked.
- [ ] Approve the copy lines: Work "Work that people use to decide things.", Contact "Have data that should be doing more? Let's talk.", and the four pipeline step texts
- [x] LinkedIn in the footer and About (2026-12-19)
- [x] Domain: `hozaifamoustafa.vercel.app` (use it for `metadataBase`, sitemap and robots)

**Code gaps [code]**
- [x] Sharing and SEO (2026-12-18): `metadataBase`, page titles and description, Open Graph + Twitter tags, share image, canonical link on the home page, Person JSON-LD, `robots.ts`, `sitemap.ts`. All use `SITE.url` (the Vercel URL) from `src/lib/site.ts`; switch it when a domain is connected. New pages need their own `alternates.canonical` and a sitemap entry.
- [x] Nav: section links and scrolled background done
- [x] Custom 404 page done
- [x] Accessibility (2026-12-18): Lighthouse 100 on phone and desktop. `dim` lightened to `#8285b3`; intro words start at 0.4 opacity; upcoming pipeline steps at 0.8; phone step fade-ups start fully hidden. Rules in DESIGN.md → Accessibility.
- [x] Performance (2026-12-18): Lighthouse phone 91 (was 70; blocking time 1.2 s → 0.14 s), desktop 100, CLS 0. 3D loads after idle and is skipped without a real GPU. Still to do: try the 3D on a real low-end phone. Phone LCP (3.3 s simulated) is the still mark appearing after idle.
- [x] `/work` and `/work/[slug]` (2026-12-19)
- [x] `/about` (2026-12-19): bio, experience, leadership and education, resume downloads
- [x] Contact form (Phase 7): on the home Contact section, no separate /contact page
- [x] GitHub contribution star field in Contact (Phase 8; shows once `GITHUB_TOKEN` is set)

## Landing page plan (in order)

1. ~~Hero (3D constellation)~~ ✅
2. ~~Intro line~~ ✅
3. ~~Pipeline to production~~ ✅
4. ~~Selected work + side projects~~ ✅ (3 case studies at `/work/[slug]`, side-project shelf, `/work` index)
5. ~~Night sky of work~~ ✅ (2026-12-19) built at the top of **`/work`**, not on the home page, to keep home short (Hozaifa found it overwhelming). `src/components/sky/WorkSky.tsx` + `SkyBackdrop.tsx`
6. ~~Teaching~~ ✅ (numbers and places; student gallery later, with consent)
7. ~~Reviews~~ ✅ (2026-12-19) `Reviews.tsx`, first quote live; add more in `src/content/reviews.ts`
8. ~~Contact~~ ✅ (the live GitHub contribution star field was skipped on 2026-12-18; add it later if wanted, it needs a GitHub token)

Later pages: `/work` (production + student gallery), `/work/[slug]` (case study), `/about`, `/contact` (server action for the form).

## Project list (from Hozaifa, 2026-12-18)

Hozaifa chose these. Collect each one in turn: read the repo, draft the card, get approval, then add it to `src/content/projects.ts`.
Private repos: show only what Hozaifa approves (description, screenshots), never code or client data.
**Decision (2026-12-18):** work in progress is shown with a **"Building now"** label on its card (option A), updated as it advances. Hozaifa is actively building **personal-os, Resume LaTeX and Taxi**, so all three carry it. Hozaifa later agreed Resume LaTeX shows **"Open source · maintained"** instead, since it's finished and starred.

| # | Project | Repo (to confirm) | Visibility | Meant to show | Status |
|---|---|---|---|---|---|
| 1 | NYC Taxi + weather pipeline | `HozaifaMoustafa/nyc-taxi-weather-pipeline` | public | Data engineering | on site (Building now) |
| 2 | Samsung products CX research on Amazon | `HozaifaMoustafa/amazon-review-sentiment` | public | Data science | on site with a page and a dashboard (2026-12-28) |
| 3 | Media Station (scraping, media, microservices) | private client repos (backend + frontend) | private | Scraping, microservices architecture | on site as "Arabic media-monitoring platform" (approved; no link, private) |
| 4 | SalaryTracker (tracking freelance salary payments) | maybe `HozaifaMoustafa/tracking-bad-managers-salary-payment` | private, Hozaifa wants it public | Practical problem-solving | card approved; has a page at /work/paytrack; no live link until Hozaifa sends the real address |
| 5 | Studio (Arcay): an architectural-engineer AI agent | `HozaifaMoustafa/arcay` is empty | private | AI agents, product | dropped: Hozaifa chose Booking only |
| 6 | Booking (Arcay) | `Arcay-Ai/booking-product-` | private | AI agents in a real company | waiting: Hozaifa will give repo access (2026-12-21). Adding it failed: the Claude GitHub App needs access to the Arcay-Ai org (github.com/settings/installations, an org admin approves). Card shows no code or client data |
| 7 | Resume LaTeX | `HozaifaMoustafa/hozaifamoustafa-resume-latex` | public | Open source (stars) | on site (Open source · maintained) |
| 8 | personal-os | `HozaifaMoustafa/personal-os` | public | Open source | on site (Building now, MIT added) |
| 9 | RAG system | `Upheal1/Upheal-RAG-System` | public | AI architecture, project management | on site, **lead (featured) card**: Hozaifa ranks it above STC |
| 10 | STC TV viewing analytics + recommender (internship) | `HozaifaMoustafa/Enhance-User-Entanglement-STC-TV-Recommendation-System` | public | Data analytics | on site (rebuilt from recorded outputs; data lost) |

### STC internship project (added 2026-12-18)

**Done (2026-12-18):** rebuilt from the saved notebook outputs, since the data is lost; see the session log. The notes below are the original audit.

Hozaifa asked for this repo to be rebuilt end to end so it shows data analytics well. It holds 3 Colab notebooks only (T1 viewing EDA, T2 daily watch-time forecasting, T3 recommender); **the .xlsb data files are not in the repo** (they lived in Hozaifa's Google Drive `MyDrive/STC tv/` and on the dead laptop). The Drive connector in this session found nothing. Hozaifa is looking for them. Whether the data may be public is unknown: treat it as private (publish code, charts and aggregates only, keep raw data out of git).

Problems found in the current notebooks (fix in the rebuild, never paper over):
- T1 has exactly 1,048,575 rows = Excel's row limit, so the export is probably truncated. Say so.
- T1 charts put hours and user counts on one axis; Excel serial dates converted by hand.
- T2: the ARIMA cell fits on the *test* set and errors; `ad_test` prints data values instead of ADF stats; training metrics compare train actuals with test forecasts; ARIMA(12,1,12) on 86 daily points overfits; seasonal period 12 on daily data (weekly = 7 fits). The "views are declining" claim rests on Jan–Mar 2018 only.
- T3: "content-based" uses genre alone, so recommendations are just same-genre lists; series detected by the substring "Ep"; no evaluation.

Rebuild plan (once the data arrives): a `src/` package with a loader (xlsb → parquet, typed, validated), one analytics story in a clean notebook/report, forecasting with time-based backtests against naive and seasonal-naive baselines, a collaborative-filtering recommender from the user × program watch matrix (T1 has user IDs and durations) scored with precision@k / recall@k on a time split, a static HTML or Streamlit dashboard, tests and CI, and a README case study. Credit it honestly: "built during the STC internship (the notebook path says Jul 2024; Hozaifa remembered 2023, so confirm), rebuilt and extended in 2026."

## Content still needed from Hozaifa

Never invent any of these (see "Content honesty" in `DESIGN.md`):

- [x] Projects to feature (done 2026-12-19). The old Power BI and SQL placeholder projects were not carried over.
- [ ] Student projects for `/showcase`, each with the team's consent
- [ ] Reviews, each with name and role
- [x] Teaching numbers: 400+ graduates at Arabian Academy; a class of 25 at EraaSoft (Arabic and English)
- [x] No personal photo on the site (decided 2026-12-19).

The old site's "ABC Corp / XYZ Solutions" experience entries were placeholders. Don't carry them over.

## Checking visual work

```bash
npm run build && npx next start -p 3100 &   # or, lighter on the laptop: npx next dev -p 3100
node scripts/screenshot-hero.js ./shots     # writes h1–h5.png (desktop timeline + scroll) and m1.png (iPhone 13)
PW_CHANNEL=chrome node scripts/screenshot-pipeline.js ./shots   # p0–p4, pr, pm1–pm2
```

`PW_CHANNEL=chrome` uses the installed Google Chrome, so no Playwright browser download is needed.

Playwright is a dev dependency. Without `PW_CHANNEL=chrome`, it also needs `npx playwright install chromium`. Look at the screenshots before you call a visual change done.

## Continue on your own computer

Your local copy of this repo is still at the old site, from before this work. Paste this into Claude Code, started in your local `portfolio` folder, and it will do the sync for you:

> Sync this folder with GitHub and get it running. Run `git status`, and if there are local changes, `git stash` them and tell me. Then `git fetch origin`, `git checkout claude/portfolio-v1`, `git pull`, and `npm install`. Then read HANDOFF.md, DESIGN.md and AGENTS.md, start `npm run dev`, and tell me where we are and what's next.

Or do it by hand:

```bash
cd path/to/portfolio
git status                     # if it lists changes: git stash
git fetch origin
git checkout claude/portfolio-v1
git pull
npm install
npm run dev
```

To push from your computer: `git add -A && git commit -m "..." && git push`. You're already on `claude/portfolio-v1`, so it goes there. When you're ready to make it the main site, run `git checkout master && git merge claude/portfolio-v1 && git push`.
