# Stone & Sky

A v1 static notebook for monument–star alignments, impact and meteor-stream stories, and flood or sky-change traditions. Every entry in the six wings is split between **Solid Ground** (what the record supports) and **The Leap** (where imagination takes over).

This is a speculative site, not a scientific journal. It is independent of any data-logging or live-science project.

## Pages

- `index.html` — masthead, deep-time timeline, and doors into the six wings
- `stone-and-stars.html` — precession sky wheel; Giza, Göbekli Tepe, Stonehenge, Angkor Wat
- `statue-symmetry.html` — 3-D test of facial symmetry on Egyptian, Roman and modern portrait heads, including Christopher Dunn’s claim about granite Ramesses II statues
- `equinox-streams.html` — vernal-equinox eastern horizon years, zodiac-radiant meteor streams, and associated monuments
- `fire-from-above.html` — Taurids, Perseids, Geminids, Leonids, Andromedids; Younger Dryas impact hypothesis, Carolina Bays, Lake Agassiz
- `ancient-echoes.html` — Gilgamesh/Atrahasis, Genesis, Plato, yugas and Matsya, Hopi Four Worlds, Fimbulwinter
- `the-great-play.html` — The Great Play: entropy and novelty, simulation arguments, līlā, and garbled human memory (not ancient aliens).
- `signal-lab.html` — a thought-experiment lab for randomness, coincidences, and signal versus noise

## How to open it

Open `index.html` in a browser, or serve this folder with any static file server. There is no build step. The live site is at [geebs369.github.io/stone-and-sky](https://geebs369.github.io/stone-and-sky/).

Bundled fonts in `fonts/` are under the SIL Open Font License (see `fonts/ATTRIBUTION.txt`).

## v2 — interactive layer

Static HTML/CSS/vanilla JS, no build step. Scripts: `app.js` (shared model, dial, Field Notebook), plus `home.js`, `stars.js`, `equinox.js`, `fire.js`, `neo.js`, `echoes.js`, `lab.js`, `play.js`.

- **Home:** hero starfield canvas, Deep-Time Scrubber (12,000 BCE–2500 CE) with era presets, Draw a Leap card.
- **Equinox & Streams:** clickable 12-zodiac explorer with a vernal-equinox dawn horizon, meteor-stream orbit paths, monument map, IAU vs equal 30° toggle, year jump, and Great Year sweep.
- **Stone & Stars:** Precession Sky Wheel with the Precession Clock panel (zodiac age, tilt and day-length notes), Monument Sightlines (Giza, Göbekli Tepe, Stonehenge, Angkor Wat; builder's vs modern sky).
- **Interactive labs:** Build Your Own Megalith (`stone-and-stars.html#megalith-builder`, `megalith.js`) and Ice-Core Climate & Sea Level vs. Precession (`fire-from-above.html#ice-core-pulse`, `icecore.js`).
- **Fire from Above:** Orbit Map (JPL elements), NEO Close-Approach Tracker, Parent Body scale graphic.
- **Ancient Echoes:** Myth Map with motif arcs and motif filters.
- **Signal Lab:** random-walk simulator with 100-trial test, Field Notebook scorecard, link card to the RealAether sister lab.

**NEO data:** `data/neo-snapshot.json` holds real NASA/JPL CAD results with a fetch timestamp. The JPL API sends no CORS headers, so browsers cannot call it directly. A daily GitHub Action refreshes the snapshot; you can also run `python3 scripts/update_neo.py` yourself.

To preview a local copy, open `index.html` or serve this folder with any static file server. There is no build step.
