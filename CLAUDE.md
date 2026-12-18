@AGENTS.md
@DESIGN.md
@HANDOFF.md

## Working rules
- Run `npx tsc --noEmit` and `npx eslint src` before every commit (a full `npm run build` only when the load rules below allow it).
- Check visual changes in a real browser or with `scripts/screenshot-hero.js` before calling them done.
- Never invent reviews, metrics, student work or experience. Use a designed empty state until real content exists.
- Keep `HANDOFF.md` current: update Status and the landing plan when a section ships.

## This laptop: keep the load light
The laptop (Dell G3 3500) has a hardware fault and can freeze hard under heavy load. Until it is repaired:
- **Keep the Docker containers `WinApps` and `sql1` stopped** unless Hozaifa asks for them. Never start them yourself.
- **npm installs:** always `npm install --maxsockets=2 --no-audit --no-fund`. Never run an install, a build and the dev server at the same time.
- Prefer short steps over long jobs. Do not run `npm run build` locally unless asked; let Vercel or the cloud session build.
- **Save often:** commit and push after every small working step, so a freeze loses nothing. Remind Hozaifa to do the same.
- If the project sits on the **Work drive** (NTFS, /dev/sda5), remind Hozaifa to run `umount-work` before shutting down. After a freeze, `mount-work` clears the dirty flag.
- **Never** suggest NVIDIA drivers, GPU acceleration, or commands that probe the GPU (lspci -v, lshw, nvidia-smi, nvtop, sensors-detect). The GTX 1650 has failed and is switched off on purpose.

## Always commit and push
Work may continue in a different chat, session or Claude account at any time, with no memory of this one. GitHub is the only shared memory, so:
- **After every update, commit and push.** No change is left only on a local disk or in a cloud container, even small ones and doc edits.
- Update `HANDOFF.md` in the same push: what changed, decisions Hozaifa made, and what comes next, so a fresh session can continue from the repo alone.
- Before starting work, `git fetch` and `git pull` first: another session may have pushed since.
