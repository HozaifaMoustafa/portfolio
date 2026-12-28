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
sed -E 's#\.\./notes/pdf/design/(fonts/)?#assets/#g' <<<"$page" > "$out/nyc-taxi.html"
