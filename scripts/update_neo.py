#!/usr/bin/env python3
"""Refresh data/neo-snapshot.json from NASA/JPL CNEOS Close-Approach Data (CAD) API.

Usage:  python3 scripts/update_neo.py
Only real JPL results are stored; nothing is invented or edited. The browser
cannot call the JPL API directly (no CORS headers), so the site reads this file.
"""
import json, os, urllib.request
from datetime import datetime, timezone

QUERY = "https://ssd-api.jpl.nasa.gov/cad.api?dist-max=0.05&date-min=now&sort=date&limit=12&diameter=true&fullname=true"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "neo-snapshot.json")

with urllib.request.urlopen(QUERY, timeout=60) as r:
    raw = json.load(r)
snap = {
    "source": "NASA/JPL SBDB Close Approach Data API (CNEOS)",
    "source_url": "https://ssd-api.jpl.nasa.gov/doc/cad.html",
    "cneos_url": "https://cneos.jpl.nasa.gov/ca/",
    "query_url": QUERY,
    "fetched_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    "total_matching": raw.get("total"),
    "fields": raw["fields"],
    "data": raw["data"],
}
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(snap, f, indent=1, ensure_ascii=False)
print("wrote", os.path.normpath(OUT), "rows:", len(raw["data"]))
