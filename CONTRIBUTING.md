# How we work

Nothing reaches the live site without being seen on staging first.

| Branch | What it is | Link |
|---|---|---|
| `master` | The live site. Changes only by a release from `staging`. | https://hozaifamoustafa.vercel.app |
| `staging` | The next version, for review before it goes live. | https://hozaifamoustafa-staging.vercel.app |
| `feat/…`, `fix/…`, `content/…`, `chore/…` | One change each, short-lived. | Vercel makes a preview link for every push |

## A change, start to finish

1. Branch from `staging`: `git switch -c feat/short-name origin/staging`.
2. Make the change. Update the matching section of `docs/` in the same branch if how something works, or a decision, changed.
3. Run the checks below and look at the result on a desktop and a phone screen.
4. Push. Check the preview, then merge into `staging` and delete the branch.
5. **Release:** when Hozaifa approves what is on staging, merge `staging` into `master`. Vercel publishes it.

An urgent fix branches from `master` as `fix/…`, goes live with Hozaifa's approval, and is merged back into `staging` right away.

To undo a release, use Instant Rollback on the last good deployment in Vercel, then revert the commit.

## Checks

GitHub runs these on every push to a change branch, `staging` and `master`:

```bash
npm ci
npx next typegen
npm run typecheck
npm run lint
npm run build
```

For anything visual, also run it and look:

```bash
npx next start -p 3100
node scripts/screenshot-hero.js ./shots
node scripts/screenshot-pipeline.js ./shots
```

In cloud sessions, add `PW_EXECUTABLE=/opt/pw-browsers/chromium`. Browsers without a graphics card show the still mark; add `?3d=1` to the address to see the 3D.

## Commits

One change per commit, with a subject that says what is different for the reader of the site: "Samsung dashboard: lead with the answer". The commit history is the project's log, so no daily log is kept in the repo.

## Staging and data

- Staging and previews use their own database, `portfolio_staging`, set by `MONGODB_DB` for the Preview environment. Test messages and projects sent there never mix with real ones. Notes, chapters and projects published on the live site don't appear there.
- Search engines are told not to index staging or previews.
- Secrets live in Vercel only, never in the repo or in chat.
