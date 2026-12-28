"""Writes src/content/taxi-hours.json: average rides that start in each hour, by month and kind of day.

Reads the totals inside public/dashboards/nyc-taxi.html, so run it after scripts/sync-taxi-dashboard.sh.
"""

import json
import re
from collections import defaultdict
from datetime import date
from pathlib import Path

root = Path(__file__).resolve().parent.parent
page = (root / "public/dashboards/nyc-taxi.html").read_text()
data = json.loads(re.search(r'id="data"[^>]*>(.*?)</script>', page, re.S).group(1))

days = defaultdict(set)
for day, *_ in data["daily"]:
    days[day[:7], date.fromisoformat(day).weekday() >= 5].add(day)
rides = defaultdict(lambda: [0] * 24)
for month, _borough, weekend, hour, n in data["hourly"]:
    rides[month, bool(weekend)][hour] += n

months = {}
for (month, weekend), hours in sorted(rides.items()):
    entry = months.setdefault(month[5:], {"month": month})
    entry["weekend" if weekend else "weekday"] = [round(h / len(days[month, weekend])) for h in hours]
effect = {kind: {"best": b, "low": lo, "high": hi} for kind, m, _hours, b, lo, hi in data["effect"] if m == "all"}
assert len(months) == 12 and set(effect) == {"rain", "snow"}
(root / "src/content/taxi-hours.json").write_text(json.dumps({"months": months, "effect": effect}) + "\n")
print("wrote src/content/taxi-hours.json")
