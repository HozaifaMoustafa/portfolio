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
# Inside the case study (src/components/LiveEmbed.tsx) the page hides its own title and margins, and follows the site's theme.
embed='<script>if(self!==top){const h=document.documentElement,p=parent.document.documentElement,t=()=>h.classList.toggle("light",p.dataset.theme==="light");h.classList.add("embed");t();new MutationObserver(t).observe(p,{attributes:true,attributeFilter:["data-theme"]})}</script><style>.light{color-scheme:light;--night:#fdfcf9;--deep:#ffffff;--raised:#ffffff;--line:#ddd6c6;--star:#13162e;--muted:#4d5073;--blue:#2f62b8;--soft:#2a58a8;--dune:#79602a}.light .panel{border:1px solid var(--line)}.embed{overflow:hidden}.embed body{display:flow-root;background:var(--night)}.embed header,.embed footer p:first-child{display:none}.embed .wrap{max-width:none;padding:0}.embed main>section:first-child{margin-top:0}.embed footer{margin-top:1.5rem;padding:0;background:none;font-size:.875rem}</style>'
# The charts name their colours in the script: point them at the page's variables, so they follow the theme too.
colours="s/BLUE='#4f86e0',DUNE='#d9c7a0',LINE='#2a2f57',NIGHT='#1a1e3d',MUTED='#a3a5c6'/BLUE='var(--blue)',DUNE='var(--dune)',LINE='var(--line)',NIGHT='var(--raised)',MUTED='var(--muted)'/; s/fill:#f4efe2/fill:var(--star)/g"
sed -E 's#\.\./notes/pdf/design/(fonts/)?#assets/#g' <<<"$page" | sed "s|^</head>|$embed\n</head>|" | sed "$colours" > "$out/nyc-taxi.html"
grep -q 'classList.add("embed")' "$out/nyc-taxi.html"
grep -q "BLUE='var(--blue)'" "$out/nyc-taxi.html"
python3 "$(dirname "$0")/make-taxi-hours.py"
