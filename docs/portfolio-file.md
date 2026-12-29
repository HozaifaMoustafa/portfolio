# PORTFOLIO.md: how a project updates its own place on the site

Put a file called `PORTFOLIO.md` at the root of the project's repo, on the branch the site links to (the default one). It must be a public repo in Hozaifa's account.

```md
---
title: Eden ISS
status: In research · since Apr 2025
building: true
summary: One or two sentences: what it is and why it matters.
stack: [Python, pandas]
updated: 2026-12-29
---

## Done
- What is finished, with real numbers only

## Now
- What is being worked on

## Next
- What comes after

## For the portfolio
- Anything new to show: a result, a chart, a link
```

**Between the two `---` lines: read by the site itself**, about an hour after the push. Every line is optional; a line left out keeps the text in `src/content/projects.ts`.

| Line | Limit | Where it shows |
|---|---|---|
| `title` | 60 characters | everywhere the project is named, except the home gallery's questions |
| `status` | 90 characters | under the title |
| `building` | `true` or `false` | the pulsing dot |
| `summary` | 260 characters | cards, the work map, search results |
| `stack` | 14 tools | the tool chips |

A line that breaks a limit is ignored, and the Vercel log says which one.

**Below them: read by a person or a Claude session**, never by the site. Results, charts and case studies are built from it on staging, for Hozaifa to approve.

## The project's identity

A project that has no logo of its own designs one in its own repo:

- `brand/mark.svg`: the mark. `viewBox="0 0 96 96"`, on a rounded square (`rx="22"`) that fills it, plain shapes only (no text, scripts, filters, embedded images or outside links), and still clear at 24 px.
- An `## Identity` section in `PORTFOLIO.md`: the idea in one sentence, then the colours as hex: background, main, second, text. Say where each one comes from in the project.

A project that already has a real logo (its own team's, or the company it is about) puts that in `brand/` instead and says whose it is.

The site doesn't read these by itself. They are brought over on staging: the mark to `public/marks/`, the colours to `color` in `projects.ts`, the page's `look` and the cover's `LOOKS`. The night sky, type and layout stay the site's own, so colours are adjusted where contrast needs it.

## Hozaifa's signature

Each project keeps its own identity and is signed the same way at the end of its README, and once in the footer or about page of any app, dashboard or report it ships:

```html
<a href="https://hozaifamoustafa.vercel.app"><img src="https://hozaifamoustafa.vercel.app/app/bold-192.png" width="44" alt="Hozaifa Moustafa"></a>

**Made by [Hozaifa Moustafa](https://hozaifamoustafa.vercel.app)** · [LinkedIn](https://www.linkedin.com/in/hozaifamoustafa/) · [GitHub](https://github.com/HozaifaMoustafa)
```

Shared work names everyone who made it. Those READMEs load `/app/bold-192.png` from this site, so never remove or rename that file.

## Keeping it up to date

So that sessions in that repo keep the file up to date, add this to its `CLAUDE.md`:

> When a piece of work is finished, update PORTFOLIO.md: status, Done, Now, Next and the date. Real results only.
