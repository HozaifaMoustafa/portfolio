# Design: Desert Night

The rules every page and section follows. The identity itself (story, mark, colors, type) lives in `brand/README.md` (a copy of the profile repo's `brand/` folder, which stays the source of truth; see `brand/` below). This file turns it into rules for the site.

## Story in one line
A calm desert sky with warm lights below: scattered points of data joined into something you can navigate by. Hozaifa grew up in KSA and lives in Alexandria. *Risho* means feathers.

## Tokens (see `src/app/globals.css`)
| Token | Hex | Use |
|---|---|---|
| `night` | `#13162e` | Page background |
| `night-deep` | `#0c0e20` | Deepest sky, behind 3D scenes |
| `night-raised` | `#1a1e3d` | Cards, raised surfaces |
| `line` | `#2a2f57` | Borders, dividers |
| `starlight` | `#f4efe2` | Primary text, the H |
| `muted` | `#a3a5c6` | Secondary text |
| `dim` | `#8285b3` | Labels, captions |
| `dust` | `#5c5f8f` | Background stars |
| `feather` | `#4f86e0` | **The only accent**: links, key numbers, the feather |
| `feather-soft` | `#6f9bea` | Accent text on night (better contrast) |
| `dune` | `#d9c7a0` | Rare secondary detail (charts, second data series, the footer horizon) |
| `alert` / `alert-soft` | `#f3a8a8` / `#f3c4c4` | **Status only**: errors and "fix first". Never decorative. |

Five exceptions: `/work/stc-tv/dashboard` uses STC's own colours through the `.stc` wrapper, and `/work/samsung-reviews/dashboard` uses Samsung's blue beside Amazon's orange through `.reviews`. There orange (`--bad`) means unhappy buyers and nothing else; a selection stays blue. The taxi dashboard and pipeline are the third (`.taxi`): cab yellow, black and the checker stripe, Inter headings, never New York City's or the TLC's logo. The live Wikipedia dashboard is paper, ink and link blue (`.wiki`): blue is a person, grey is a bot, and Wikipedia's W opens the heading as a two-line drop cap (`WithW.tsx`). UpHeal's page wears the teal and mint of its team's logo (`.upheal`).

**One sky, each project in its colour.** The layout, type and night sky stay ours; the colour is the project's. `color` in `projects.ts` is its star on the work map, `look` the class on its case study, and `LOOKS` in `scripts/make-project-covers.js` its cover. The rest of the site keeps the feather blue.

Rules: one accent. No orange or lantern star (retired). No gradients other than sky depth (night-deep to night). **Night is the default** (Hozaifa tried light as the default on 2026-12-28 and went back the same day); a **light theme** (nav button, "Light theme" in the phone menu) is the visitor's choice. The Halcyon Continent keeps its own dark look. The work map is a piece of night sky (`.night-panel`: navy, starlight stars) in **both** themes, like the covers; never tint it another colour.

**Light theme** (`:root[data-theme="light"]` in `globals.css`): the token *names* stay and the values change, so components never ask which theme is on. `night` is the page (`#fdfcf9`), `night-deep` the brand's starlight paper (`#f4efe2`), `starlight` the ink (`#13162e`), `feather` `#2f62b8`. Use tokens, never hex, in components. Text on a filled `feather-deep` button is `text-on-accent` (same in both). `night-only` / `light-only` show an element in one theme. Covers, the work map and the door to Halcyon stay dark on purpose; the framed taxi dashboard follows the theme; `/halcyon` ignores the theme.

## Type
- **Fraunces** 500–700 for display and headings. Large, tight leading (1.05), sentence case.
- **Inter** for body text, 16–18 px, lines under 70 characters.
- **JetBrains Mono** only for code, stack names and data values. Never for eyebrows or labels.

## Logos
- **A real logo has no frame.** It sits straight on the page through `ThemeLogo`, with a version for each theme (`scripts/make-seamless-logos.py`; only dark ink turns light, never the shape).
- **A mark we drew has a frame** (`public/marks/`: rounded square, 96 grid). Every project has a `mark` in `projects.ts`.

## Layout rules
- **The work map is a star wheel** (`src/components/sky/WorkSky.tsx`): the disciplines sit on the rim, the mark is the pole star, and each project is a constellation drawn from its own mark or subject, in its colour. Figures and names always stay upright. Phones see the top of a larger wheel over a horizon.
- **The header is a small constellation** (`src/components/nav/`): each link has a star, the page you are on is the lit one, and pointing at another draws the thread to it. Phones get the same stars down a full-screen menu. The links are listed once, in `nav/links.ts`. The header button is quiet at the top of a page and turns into the primary button after scrolling.
- **No eyebrow labels above headings.** The heading carries the section; a small grey label over it was the site's most repeated pattern, and it is gone (2026-12-21). Breadcrumbs and group headings are fine.
- **One primary button:** `bg-feather-deep text-on-accent hover:bg-feather` (5.1:1). The hero's "See the work" is the one inverse button (starlight on night). Secondary: `border border-line`, hover feather.
- **Tap targets:** 44px (`min-h-11`) for nav, chips and buttons on phones.
- **Every page ends with the horizon footer** (`SiteFooter`, rendered once in the root layout, hidden on /admin).
- **Search or ask from anywhere:** `/` or Ctrl/Cmd+K opens the palette (`CommandPalette`, list built on the server in `SitePalette`). The nav has a search button (desktop) and "Search or ask" in the phone menu. New top-level pages go in `PAGES` there.
- **The mark is drawn from geometry, never redrawn by hand:** `src/lib/markGeometry.ts` (brand grid: x = 305 + 100·x, y = 313 − 100·y). About uses it for the scroll story (`src/components/about/MarkStory.tsx`).
- **As an app on a phone:** `src/app/manifest.ts` and `src/app/apple-icon.png`, both from `scripts/make-app-icons.js`: the bold mark with a larger feather under a faint glow. Each phone cuts the tile to its own shape.

## Motion (GSAP + ScrollTrigger + Lenis)
- Motion explains something: data travelling, stars assembling, a path being drawn. No decorative bouncing.
- Use ease `power3.out` for entrances and `none` for scrubbed scroll. Durations 0.6–1.2 s.
- One pinned scroll story per page at most.
- **Opening a project** plays its own motion (`src/lib/openings.ts`, `OpeningLink`): its pieces cover the screen in 0.7 s, the page changes underneath, and they clear in 0.7 s. New projects get their own, built from their data. Reduced motion and new tabs open plainly. On the home page a click anywhere on a panel opens it.
- `prefers-reduced-motion`: every animation has a static end state that is shown instead.
- Animate only `transform` and `opacity`. Never animate filters or blurs on large areas.

## 3D (React Three Fiber)
- Two scenes only: the **constellation hero** and the **night sky of work**.
- Lazy-loaded with `next/dynamic` (`ssr: false`), with a static SVG poster first so the page never waits on WebGL.
- Cap the device pixel ratio at 2, pause when off screen, and show the static poster on low-power devices.

## Accessibility
- Text contrast meets WCAG AA: 4.5:1 for body and labels, 3:1 for large headings, including text dimmed by scroll effects. `dim` was lightened to `#8285b3` for this.
- Scroll-reveal start states are either fully hidden (opacity 0) or readable; never faint-but-visible text.
- Lighthouse (2026-12-18): accessibility 100 target; re-run after visual changes.

## Content honesty
- Reviews, numbers and student work are real and approved, or the section shows a designed empty state. Never sample testimonials or invented metrics.
- Student names and photos appear only with consent.

## The brand folder
`brand/` is a copy of `brand/` in the HozaifaMoustafa profile repo (copied at profile commit `f813650`, 2026-12-21): the identity README, every mark size, avatars, favicons, the LinkedIn banner and the generators in `brand/source/`. The profile repo is still the source of truth. When the brand changes there, copy the folder again (`cp -r ../HozaifaMoustafa/brand .`) and update the commit above. The site serves its own copies of the marks from `public/brand/`.

