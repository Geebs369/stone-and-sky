/* Fire from Above — inner solar system meteor-stream orbit map + parent-body scale comparison.
   Orbital elements: NASA/JPL Small-Body Database (rounded). Shower dates and speeds: standard shower tables (rounded). */
(function () {
  "use strict";
  const SNS = window.SNS, D = SNS.D;

  const STREAMS = [
    { id: "taurids", name: "Taurids", parent: "Comet 2P/Encke", color: "#e0a56a", el: { a: 2.22, e: 0.847, i: 11.3, om: 334.0, w: 187.0, q: 0.34, Q: 4.1 }, period: "about 3.3 years", doy: 309, cross: "Late October to November, peaking in early November", speed: "27–29", sp: 28,
      note: "The broad Taurid complex is the main suspect for debris coarser than dust. Published dynamical work flags the years 2032 and 2036 as passes through a denser resonant swarm: predicted enhanced activity, not an impact forecast." },
    { id: "perseids", name: "Perseids", parent: "Comet 109P/Swift–Tuttle", color: "#8fb7d4", el: { a: 26.1, e: 0.963, i: 113.0, om: 139.0, w: 153.0, q: 0.96, Q: 51.2 }, period: "about 133 years", doy: 224, cross: "Late July to late August, peaking about August 12", speed: "59", sp: 59,
      note: "The orbit runs retrograde, so Earth meets the debris almost head-on. It continues far off this map, to about 51 AU. The comet last reached perihelion in 1992 and is next due around 2126." },
    { id: "geminids", name: "Geminids", parent: "Asteroid 3200 Phaethon", color: "#8fc9bc", el: { a: 1.27, e: 0.89, i: 22.3, om: 265.0, w: 322.0, q: 0.14, Q: 2.4 }, period: "about 1.4 years", doy: 348, cross: "Early to mid December, peaking about December 14", speed: "35", sp: 35,
      note: "A “rock comet”: an asteroid-like body on a comet-like orbit that dives to 0.14 AU from the Sun. Rare among major showers for its asteroid-like parent. Classed as a Potentially Hazardous Asteroid, with no predicted impact for centuries." },
    { id: "leonids", name: "Leonids", parent: "Comet 55P/Tempel–Tuttle", color: "#e8d5a3", el: { a: 10.3, e: 0.906, i: 162.0, om: 235.0, w: 173.0, q: 0.98, Q: 19.7 }, period: "about 33 years", doy: 321, cross: "Mid-November, peaking about November 17", speed: "71", sp: 71,
      note: "Nearly head-on at about 71 km/s, among the fastest meteors. Storms such as 1833 and 1966 came when Earth crossed fresh debris trails; the practical risk is to satellites, not to the ground." },
    { id: "andromedids", name: "Andromedids", parent: "Comet 3D/Biela", color: "#c9a7e0", el: { a: 3.53, e: 0.751, i: 13.2, om: 251.0, w: 222.0, q: 0.88, Q: 6.2 }, period: "about 6.6 years (the comet is gone)", doy: 331, cross: "Late November: the storms of 1872 and 1885 arrived about November 27", speed: "16–18", sp: 17,
      note: "Biela was seen to split in 1846 and was last seen in 1852. Its debris trail gave spectacular storms in the 1870s and 1880s; today the shower is weak." }
  ];

  const CX = 360, CY = 360, PPA = 104, FR = 340;
  function ecl(el, E) {
    const b = el.a * Math.sqrt(1 - el.e * el.e), xp = el.a * (Math.cos(E) - el.e), yp = b * Math.sin(E);
    const w = el.w * D, O = el.om * D, i = el.i * D;
    const X = xp * Math.cos(w) - yp * Math.sin(w), Y = xp * Math.sin(w) + yp * Math.cos(w);
    return [X * Math.cos(O) - Y * Math.cos(i) * Math.sin(O), X * Math.sin(O) + Y * Math.cos(i) * Math.cos(O)];
  }
  function earthL(doy) { return (((doy - 79.5) * 0.9856 + 180) % 360 + 360) % 360; }
  function dateOf(doy) { return new Date(2026, 0, Math.round(doy)).toLocaleDateString("en-US", { month: "short", day: "numeric" }); }
  function sx(p) { return CX + p[0] * PPA; } function sy(p) { return CY - p[1] * PPA; }

  function initOrbits() {
    const root = SNS.$("#orbit-map");
    if (!root) return;
    const svg = SNS.$("#orbit-svg"), detail = SNS.$("#orbit-detail"), chips = SNS.$("#orbit-chips"), slider = SNS.$("#earth-date"), dateOut = SNS.$("#earth-date-out"), activeOut = SNS.$("#earth-active");
    svg.innerHTML = "";
    const defs = SNS.svgEl("defs");
    defs.innerHTML = '<clipPath id="orbit-clip"><circle cx="' + CX + '" cy="' + CY + '" r="' + FR + '"/></clipPath><radialGradient id="sunglow"><stop offset="0" stop-color="#ffe6a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe6a8" stop-opacity="0"/></radialGradient>';
    svg.appendChild(defs);
    svg.appendChild(SNS.svgEl("circle", { cx: CX, cy: CY, r: FR, fill: "#090e19", stroke: "#d4b46a", "stroke-opacity": 0.35 }));
    [[1, "1 AU"], [2, "2 AU"], [3, "3 AU"]].forEach(function (a) {
      svg.appendChild(SNS.svgEl("circle", { cx: CX, cy: CY, r: a[0] * PPA, fill: "none", stroke: "#d4b46a", "stroke-opacity": a[0] === 1 ? 0 : 0.14, "stroke-dasharray": "2 5" }));
      if (a[0] > 1) { const t = SNS.svgEl("text", { x: CX + a[0] * PPA * 0.7071 + 4, y: CY + a[0] * PPA * 0.7071 + 12, class: "om-tick" }); t.textContent = a[1]; svg.appendChild(t); }
    });
    [[0.72, "Venus"], [1.52, "Mars"]].forEach(function (p) {
      svg.appendChild(SNS.svgEl("circle", { cx: CX, cy: CY, r: p[0] * PPA, fill: "none", stroke: "#8e8676", "stroke-opacity": 0.28 }));
      const t = SNS.svgEl("text", { x: CX - p[0] * PPA * 0.7071 - 4, y: CY + p[0] * PPA * 0.7071 + 12, class: "om-tick", "text-anchor": "end" }); t.textContent = p[1]; svg.appendChild(t);
    });
    // 0 degree direction
    const ax = SNS.svgEl("text", { x: CX + FR - 6, y: CY - 7, class: "om-tick", "text-anchor": "end" }); ax.textContent = "0° · March-equinox direction"; svg.appendChild(ax);
    svg.appendChild(SNS.svgEl("line", { x1: CX, y1: CY, x2: CX + FR, y2: CY, stroke: "#d4b46a", "stroke-opacity": 0.12 }));

    const clipG = SNS.svgEl("g", { "clip-path": "url(#orbit-clip)" }); svg.appendChild(clipG);
    const topG = SNS.svgEl("g"); svg.appendChild(topG);
    const nodes = {};
    const placedLabels = [];
    STREAMS.forEach(function (s) {
      const pts = [], lab = { r: 0, p: null }; let best = null;
      const L = earthL(s.doy);
      for (let k = 0; k <= 1400; k++) {
        const E = -Math.PI + 2 * Math.PI * k / 1400, p = ecl(s.el, E), r = Math.hypot(p[0], p[1]);
        pts.push(p);
        if (r <= 2.45 && r > lab.r) { lab.r = r; lab.p = p; }
        if (Math.abs(r - 1) < 0.15) {
          let lon = Math.atan2(p[1], p[0]) / D; if (lon < 0) lon += 360;
          const d = Math.abs(((lon - L + 540) % 360) - 180);
          if (!best || d < best.d) best = { d: d, p: p };
        }
      }
      const d = "M" + pts.map(function (p) { return sx(p).toFixed(1) + " " + sy(p).toFixed(1); }).join("L");
      const g = SNS.svgEl("g", { class: "om-stream", "data-id": s.id });
      const path = SNS.svgEl("path", { d: d, fill: "none", stroke: s.color, "stroke-width": 1.8, "stroke-opacity": 0.85 });
      const hit = SNS.svgEl("path", { d: d, fill: "none", stroke: "transparent", "stroke-width": 18, style: "cursor:pointer" });
      g.appendChild(path); g.appendChild(hit); clipG.appendChild(g);
      // perihelion dot and label
      const pp = ecl(s.el, 0), tg = SNS.svgEl("g", { class: "om-top", "data-id": s.id });
      const ring = SNS.svgEl("circle", { cx: sx(best.p), cy: sy(best.p), r: 7, fill: "none", stroke: s.color, "stroke-width": 1.6 });
      tg.appendChild(ring);
      tg.appendChild(SNS.svgEl("circle", { cx: sx(pp), cy: sy(pp), r: 2.6, fill: s.color }));
      const lx = sx(lab.p), ly = sy(lab.p), ang = Math.atan2(ly - CY, lx - CX);
      const t = SNS.svgEl("text", { x: lx + Math.cos(ang) * 10, y: ly + Math.sin(ang) * 10 + 4, class: "om-label", fill: s.color, "text-anchor": Math.cos(ang) < -0.2 ? "end" : (Math.cos(ang) > 0.2 ? "start" : "middle"), style: "cursor:pointer" });
      t.textContent = s.name; tg.appendChild(t);
      { // nudge away from labels already placed
        let ty = parseFloat(t.getAttribute("y")), tx = parseFloat(t.getAttribute("x")), moved = true, guard = 0;
        while (moved && guard++ < 8) { moved = false; placedLabels.forEach(function (q) { if (Math.abs(q.x - tx) < 120 && Math.abs(q.y - ty) < 22) { ty += (ty >= q.y ? 24 : -24); moved = true; } }); }
        t.setAttribute("y", ty); placedLabels.push({ x: tx, y: ty });
      }
      topG.appendChild(tg);
      [hit, t, ring].forEach(function (n) { n.addEventListener("click", function () { select(s.id, true); }); });
      nodes[s.id] = { g: g, path: path, tg: tg, ring: ring };
    });
    // Sun
    svg.appendChild(SNS.svgEl("circle", { cx: CX, cy: CY, r: 22, fill: "url(#sunglow)" }));
    svg.appendChild(SNS.svgEl("circle", { cx: CX, cy: CY, r: 6.5, fill: "#ffd98a" }));
    // Earth orbit + Earth
    svg.appendChild(SNS.svgEl("circle", { cx: CX, cy: CY, r: PPA, fill: "none", stroke: "#e8d5a3", "stroke-width": 1.6, "stroke-opacity": 0.9 }));
    const earth = SNS.svgEl("g");
    earth.innerHTML = '<circle r="12" fill="#6fb2e8" fill-opacity=".18"/><circle r="5.2" fill="#6fb2e8" stroke="#f3ebd8" stroke-width="1"/><text class="om-earth" y="-12" text-anchor="middle">Earth</text>';
    svg.appendChild(earth);

    let selected = null;
    function setEarth(doy) {
      const L = earthL(doy) * D;
      earth.setAttribute("transform", "translate(" + (CX + PPA * Math.cos(L)).toFixed(1) + " " + (CY - PPA * Math.sin(L)).toFixed(1) + ")");
      dateOut.textContent = dateOf(doy);
      const act = STREAMS.filter(function (s) { return Math.abs(doy - s.doy) <= (s.id === "taurids" ? 28 : 12); });
      activeOut.innerHTML = act.length ? act.map(function (s) { return '<span class="chip" style="--c:' + s.color + '">' + s.name + "</span>"; }).join(" ") : '<span class="near-empty">No major stream peaks near this date.</span>';
      slider.setAttribute("aria-valuetext", dateOf(doy));
    }
    let raf = 0;
    function earthTo(doy) {
      cancelAnimationFrame(raf);
      const from = parseInt(slider.value, 10);
      if (SNS.reduced) { slider.value = doy; setEarth(doy); return; }
      const t0 = performance.now();
      (function step(t) { const k = Math.min(1, (t - t0) / 800), e = 1 - Math.pow(1 - k, 3), v = from + (doy - from) * e; slider.value = Math.round(v); setEarth(v); if (k < 1) raf = requestAnimationFrame(step); })(t0);
    }
    slider.addEventListener("input", function () { cancelAnimationFrame(raf); setEarth(parseInt(slider.value, 10)); });

    function bar(s) {
      return '<div class="speed" aria-hidden="true"><div class="speed-track">' + STREAMS.map(function (o) {
        return '<span class="speed-tick' + (o === s ? " is-on" : "") + '" style="left:' + (o.sp / 75 * 100) + '%;--c:' + o.color + '"></span>';
      }).join("") + '</div><div class="speed-scale"><span>0</span><span>25</span><span>50</span><span>75 km/s</span></div></div>';
    }
    function select(id, moveEarth) {
      selected = id;
      const s = STREAMS.filter(function (x) { return x.id === id; })[0];
      STREAMS.forEach(function (o) {
        const on = o.id === id;
        nodes[o.id].path.setAttribute("stroke-width", on ? 3.2 : 1.5); nodes[o.id].path.setAttribute("stroke-opacity", on ? 1 : 0.38);
        nodes[o.id].tg.style.opacity = on ? 1 : 0.5;
        nodes[o.id].ring.setAttribute("r", on ? 10 : 6);
      });
      nodes[id].g.parentNode.appendChild(nodes[id].g);
      SNS.$$("button", chips).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-id") === id ? "true" : "false"); });
      detail.innerHTML = '<p class="detail-kicker" style="color:' + s.color + '">' + s.parent + '</p><h3>' + s.name + "</h3>" +
        '<dl class="facts"><div><dt>Earth crossing</dt><dd>' + s.cross + '</dd></div><div><dt>Entry speed</dt><dd>about ' + s.speed + ' km/s</dd></div><div><dt>Orbit</dt><dd>' + s.period + "; " + s.el.q + " to " + s.el.Q + " AU from the Sun; tilted " + s.el.i + "°" + (s.el.i > 90 ? " (retrograde)" : "") + "</dd></div></dl>" +
        bar(s) + '<p class="od-note">' + s.note + '</p><p><a href="#' + s.id + '">Read the entry ↓</a></p>';
      if (moveEarth) earthTo(s.doy);
    }
    chips.innerHTML = STREAMS.map(function (s) { return '<button type="button" data-id="' + s.id + '" aria-pressed="false" style="--c:' + s.color + '"><i></i>' + s.name + "</button>"; }).join("");
    SNS.$$("button", chips).forEach(function (b) { b.addEventListener("click", function () { select(b.getAttribute("data-id"), true); }); });
    slider.value = STREAMS[1].doy; setEarth(STREAMS[1].doy); select("perseids", false);
  }

  /* ---------- Parent body scale comparison ---------- */
  const BODIES = [
    { id: "swift", name: "Swift–Tuttle", sub: "≈ 26 km", km: 26, kind: "rock", seed: 7, color: "#8fb7d4", note: "Comet 109P/Swift–Tuttle, parent of the Perseids: a nucleus about 26 km across, roughly twice the estimated size of the Chicxulub impactor." },
    { id: "chicx", name: "Chicxulub impactor", sub: "≈ 10–15 km (estimate)", km: 12.5, lo: 10, hi: 15, kind: "ref", color: "#e0895a", note: "A reference, not a stream parent: the body that struck the Yucatán about 66 million years ago is estimated at roughly 10–15 km. The ring marks that uncertainty." },
    { id: "phaethon", name: "Phaethon", sub: "≈ 5.8 km", km: 5.8, kind: "rock", seed: 3, color: "#8fc9bc", note: "Asteroid 3200 Phaethon, parent of the Geminids. Published size estimates run roughly 5–6 km." },
    { id: "encke", name: "Encke", sub: "≈ 4.8 km", km: 4.8, kind: "rock", seed: 11, color: "#e0a56a", note: "Comet 2P/Encke, parent of the Taurid complex." },
    { id: "tempel", name: "Tempel–Tuttle", sub: "≈ 3.6 km", km: 3.6, kind: "rock", seed: 5, color: "#e8d5a3", note: "Comet 55P/Tempel–Tuttle, parent of the Leonids." },
    { id: "tunguska", name: "Tunguska bolide", sub: "≈ 50–60 m", km: 0.055, kind: "tiny", color: "#f0cf8a", note: "The 1908 airburst body is estimated at roughly 50–60 meters across from the blast damage; no crater was found. At this scale it is smaller than a single pixel, so the bubble shows it magnified 100 times." }
  ];
  function blob(cx, cy, r, seed) {
    let s = seed * 9301 + 49297; function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    const n = 14, pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832, rr = r * (0.86 + rnd() * 0.16) * (1 + 0.1 * Math.cos(2 * a + seed)); pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a) * 0.9]); }
    let d = ""; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; d += (i === 0 ? "M" + ((p[0] + pts[n - 1][0]) / 2).toFixed(1) + " " + ((p[1] + pts[n - 1][1]) / 2).toFixed(1) : "") + "Q" + p[0].toFixed(1) + " " + p[1].toFixed(1) + " " + m[0].toFixed(1) + " " + m[1].toFixed(1); }
    return d + "Z";
  }

  function initScale() {
    const root = SNS.$("#scale-graphic");
    if (!root) return;
    const wrap = SNS.$("#scale-wrap"), note = SNS.$("#scale-note"), modeBtns = SNS.$$("#scale-mode button");
    let mode = "side", lastW = 0, svgNode = null;
    note.textContent = "Hover, tap, or focus a body to read about it. Everything except the Tunguska bubble is drawn to the same scale.";

    function draw() {
      const W = Math.max(300, Math.floor(wrap.clientWidth)); lastW = W;
      const s = Math.min(8.5, (W * 0.5) / 26);   // px per km
      const svg = SNS.svgEl("svg", { class: "scale-svg", role: "group", "aria-label": "Parent bodies drawn to scale", width: W });
      const defs = SNS.svgEl("defs");
      defs.innerHTML = '<radialGradient id="rockg" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#8d7e66"/><stop offset=".6" stop-color="#4a4234"/><stop offset="1" stop-color="#1d1a15"/></radialGradient><radialGradient id="refg" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#8a5a3c" stop-opacity=".9"/><stop offset="1" stop-color="#2a1a12" stop-opacity=".9"/></radialGradient>';
      svg.appendChild(defs);
      const items = [];
      function addBody(g, b, cx, cy, d) {
        const r = d / 2;
        if (b.kind === "ref") {
          g.appendChild(SNS.svgEl("circle", { cx: cx, cy: cy, r: b.hi / b.km * r, fill: "none", stroke: b.color, "stroke-dasharray": "4 4", "stroke-opacity": 0.8 }));
          g.appendChild(SNS.svgEl("circle", { cx: cx, cy: cy, r: r, fill: "url(#refg)", stroke: b.color, "stroke-width": 1.4 }));
          g.appendChild(SNS.svgEl("circle", { cx: cx, cy: cy, r: b.lo / b.km * r, fill: "none", stroke: b.color, "stroke-dasharray": "2 4", "stroke-opacity": 0.7 }));
        } else {
          g.appendChild(SNS.svgEl("circle", { cx: cx, cy: cy, r: r, fill: "none", stroke: b.color, "stroke-opacity": 0.5, "stroke-dasharray": "3 4" }));
          g.appendChild(SNS.svgEl("path", { d: blob(cx, cy, Math.max(r * 0.92, 1), b.seed || 1), fill: "url(#rockg)", stroke: b.color, "stroke-width": 1.3 }));
        }
      }
      function label(g, b, x, y, anchor) {
        const t1 = SNS.svgEl("text", { x: x, y: y, class: "sc-name", "text-anchor": anchor }); t1.textContent = b.name;
        const t2 = SNS.svgEl("text", { x: x, y: y + 17, class: "sc-sub", "text-anchor": anchor }); t2.textContent = b.sub;
        g.appendChild(t1); g.appendChild(t2);
      }
      function wire(g, b, i) {
        g.setAttribute("class", "sc-item"); g.setAttribute("style", "--i:" + i); g.setAttribute("tabindex", "0"); g.setAttribute("role", "img"); g.setAttribute("aria-label", b.name + ", " + b.sub);
        const on = function () { SNS.$$(".sc-item", svg).forEach(function (n) { n.classList.toggle("is-on", n === g); }); note.textContent = b.note; };
        g.addEventListener("mouseenter", on); g.addEventListener("focus", on); g.addEventListener("click", on);
      }
      let H;
      if (mode === "side") {
        const gap = 26, pad = 18; let x = pad, rowTop = 14, rowH = 0, row = [];
        const placed = [];
        BODIES.forEach(function (b) {
          const d = b.kind === "tiny" ? 0 : b.km * s, zoom = b.kind === "tiny" ? b.km * 100 * s : 0;
          const w = Math.max(b.kind === "tiny" ? zoom + 44 : d, 118);
          if (x + w > W - pad && row.length) { placed.push(row); row = []; x = pad; }
          row.push({ b: b, x: x, w: w, d: d, zoom: zoom }); x += w + gap;
        });
        if (row.length) placed.push(row);
        let y = 14;
        placed.forEach(function (rw) {
          const maxD = Math.max.apply(null, rw.map(function (it) { return Math.max(it.d, it.zoom); }));
          const base = y + maxD;
          rw.forEach(function (it, idx) {
            const g = SNS.svgEl("g"), cx = it.x + it.w / 2;
            if (it.b.kind === "tiny") {
              const dx = it.x + 8, zx = it.x + it.w - it.zoom / 2 - 4;
              g.appendChild(SNS.svgEl("line", { x1: dx, y1: base - 2, x2: zx - it.zoom / 2 + 2, y2: base - it.zoom / 2, stroke: it.b.color, "stroke-opacity": 0.55, "stroke-dasharray": "3 3" }));
              g.appendChild(SNS.svgEl("circle", { cx: dx, cy: base - 2, r: 2.2, fill: it.b.color }));
              g.appendChild(SNS.svgEl("circle", { cx: zx, cy: base - it.zoom / 2, r: it.zoom / 2 + 1, fill: "none", stroke: it.b.color, "stroke-width": 1.2 }));
              g.appendChild(SNS.svgEl("path", { d: blob(zx, base - it.zoom / 2, it.zoom / 2 * 0.9, 2), fill: "url(#rockg)", stroke: it.b.color }));
              const mt = SNS.svgEl("text", { x: zx, y: base - it.zoom / 2 + 4, class: "sc-zoom", "text-anchor": "middle" }); mt.textContent = "×100"; g.appendChild(mt);
              label(g, it.b, it.x + it.w / 2, base + 24, "middle");
            } else {
              addBody(g, it.b, cx, base - it.d / 2, it.d);
              label(g, it.b, cx, base + 24, "middle");
            }
            wire(g, it.b, idx + placed.indexOf(rw)); svg.appendChild(g);
          });
          y = base + 56;
        });
        // scale bar
        const bar = SNS.svgEl("g"); const bw = 10 * s;
        bar.innerHTML = '<line x1="' + 18 + '" y1="' + (y + 4) + '" x2="' + (18 + bw) + '" y2="' + (y + 4) + '" stroke="#d4b46a"/><line x1="18" y1="' + (y - 1) + '" x2="18" y2="' + (y + 9) + '" stroke="#d4b46a"/><line x1="' + (18 + bw) + '" y1="' + (y - 1) + '" x2="' + (18 + bw) + '" y2="' + (y + 9) + '" stroke="#d4b46a"/><text class="sc-sub" x="' + (28 + bw) + '" y="' + (y + 8) + '">10 km, same scale for all but the bubble</text>';
        svg.appendChild(bar); H = y + 22;
      } else {
        const dMax = 26 * s, baseY = 20 + dMax, cx = 18 + dMax / 2;
        const list = BODIES.slice();
        const lab = list.map(function (b) { return { b: b, y: baseY - (b.kind === "tiny" ? 4 : b.km * s) }; });
        // push labels apart, from the top down
        const sorted = lab.slice().sort(function (a, b) { return a.y - b.y; });
        sorted.forEach(function (l, i) { l._ly = i === 0 ? Math.max(l.y, 26) : Math.max(l.y, sorted[i - 1]._ly + 36); });
        const lx = 18 + dMax + 34;
        list.forEach(function (b, idx) {
          const g = SNS.svgEl("g"), l = lab[idx], d = b.kind === "tiny" ? 0 : b.km * s;
          if (b.kind === "tiny") { g.appendChild(SNS.svgEl("circle", { cx: cx, cy: baseY - 3, r: 2.4, fill: b.color })); }
          else addBody(g, b, cx, baseY - d / 2, d);
          const ty = l.y;
          g.appendChild(SNS.svgEl("polyline", { points: cx + "," + ty + " " + (lx - 14) + "," + l._ly + " " + (lx - 4) + "," + l._ly, fill: "none", stroke: b.color, "stroke-opacity": 0.6 }));
          g.appendChild(SNS.svgEl("circle", { cx: cx, cy: ty, r: 2.4, fill: b.color }));
          const t1 = SNS.svgEl("text", { x: lx, y: l._ly + 4, class: "sc-name", "text-anchor": "start" }); t1.textContent = b.name + " · " + b.sub; g.appendChild(t1);
          wire(g, b, idx); svg.appendChild(g);
        });
        H = baseY + 34;
        const nt = SNS.svgEl("text", { x: 18, y: H - 8, class: "sc-sub" }); nt.textContent = "Tunguska (≈ 55 m) is the gold speck at the bottom: far too small to see at this scale."; svg.appendChild(nt);
        H += 6;
      }
      svg.setAttribute("height", H); svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      wrap.innerHTML = ""; wrap.appendChild(svg); svgNode = svg;
      if (!SNS.reduced) svg.classList.add("is-anim");
    }
    modeBtns.forEach(function (b) { b.addEventListener("click", function () {
      mode = b.getAttribute("data-mode"); modeBtns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); draw();
    }); });
    draw();
    let rt = 0; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (Math.abs(wrap.clientWidth - lastW) > 4) draw(); }, 150); });
  }

  document.addEventListener("DOMContentLoaded", function () { initOrbits(); initScale(); });
})();
