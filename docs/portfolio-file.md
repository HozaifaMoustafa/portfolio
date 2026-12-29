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

So that sessions in that repo keep the file up to date, add this to its `CLAUDE.md`:

> When a piece of work is finished, update PORTFOLIO.md: status, Done, Now, Next and the date. Real results only.
