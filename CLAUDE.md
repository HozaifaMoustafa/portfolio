@AGENTS.md
@DESIGN.md
@HANDOFF.md

## Working rules
- All work happens in cloud sessions; Hozaifa has no local computer and views the site on Vercel. Run `npx tsc --noEmit`, `npx eslint .` and `npm run build` before every push.
- Check visual changes with Playwright screenshots (desktop and phone) and look at them before calling them done. Headless browsers have no GPU, so the hero shows its still mark; add `?3d=1` to the URL to capture the 3D.
- Never invent reviews, metrics, student work or experience. Use a designed empty state until real content exists.
- Keep `HANDOFF.md` current: update Status and the landing plan when a section ships.

## Always commit and push
Work may continue in a different chat, session or Claude account at any time, with no memory of this one. GitHub is the only shared memory, so:
- **After every update, commit and push.** No change is left only on a local disk or in a cloud container, even small ones and doc edits.
- Update `HANDOFF.md` in the same push: what changed, decisions Hozaifa made, and what comes next, so a fresh session can continue from the repo alone.
- Before starting work, `git fetch` and `git pull` first: another session may have pushed since.
