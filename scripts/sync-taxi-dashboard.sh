#!/usr/bin/env bash
# Copies the public dashboard of nyc-taxi-weather-pipeline into this site (/dashboards/nyc-taxi.html).
# Usage: scripts/sync-taxi-dashboard.sh [path to the taxi repo]     Run it after the dashboard was built again there.
set -euo pipefail
repo="${1:-../nyc-taxi-weather-pipeline}"
ref="origin/hozaifa/main"
out="$(dirname "$0")/../public/dashboards"
design="docs/notes/pdf/design"
git -C "$repo" fetch -q origin
mkdir -p "$out/assets"
page="$(git -C "$repo" show "$ref:docs/dashboard/index.html")"
grep -o '\.\./notes/pdf/design/[A-Za-z0-9_./-]*' <<<"$page" | sort -u | while read -r f; do
  git -C "$repo" show "$ref:docs/${f#../}" > "$out/assets/$(basename "$f")"
done
for l in fraunces inter; do git -C "$repo" show "$ref:$design/fonts/LICENSE-$l" > "$out/assets/LICENSE-$l"; done
# Inside the case study (src/components/LiveEmbed.tsx) the page hides its own title and margins.
embed='<script>if(self!==top)document.documentElement.classList.add("embed")</script><style>.embed{overflow:hidden}.embed body{display:flow-root;background:var(--night)}.embed header,.embed footer p:first-child{display:none}.embed .wrap{max-width:none;padding:0}.embed main>section:first-child{margin-top:0}.embed footer{margin-top:1.5rem;padding:0;background:none;font-size:.875rem}</style>'
sed -E 's#\.\./notes/pdf/design/(fonts/)?#assets/#g' <<<"$page" | sed "s#^</head>#$embed\n</head>#" > "$out/nyc-taxi.html"
grep -q 'classList.add("embed")' "$out/nyc-taxi.html"
