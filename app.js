/* Stone & Sky — shared core: nav, pole-position model, eras, Field Notebook.
   Page scripts (home.js, stars.js, fire.js, echoes.js, lab.js, play.js) build on window.SNS. */
(function () {
  "use strict";

  const D = Math.PI / 180;
  const P = 25772;                       // precession period in years (approx.)
  const SNS = (window.SNS = { P: P, D: D });

  SNS.$ = function (s, r) { return (r || document).querySelector(s); };
  SNS.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  SNS.reduced = mq.matches;
  if (mq.addEventListener) mq.addEventListener("change", function (e) { SNS.reduced = e.matches; });

  SNS.store = {
    get: function (k, fallback) {
      try { const v = window.localStorage.getItem(k); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
    },
    set: function (k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };

  SNS.fmtYear = function (y) {
    const n = Math.abs(Math.round(y));
    const body = n >= 10000 ? n.toLocaleString("en-US") : String(n);
    return y < 0 ? body + " BCE" : (n === 0 ? "1" : body) + " CE";
  };

  SNS.el = function (tag, attrs, html) {
    const e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html !== undefined) e.innerHTML = html;
    return e;
  };
  SNS.svgEl = function (tag, attrs) {
    const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  };

  /* ---------- Pole-position model ----------
     A simplified circular model: the north celestial pole circles the ecliptic pole at the
     obliquity radius once per ~25,772 years, anchored at the J2000 pole. Star coordinates are
     J2000 catalog values (proper motion ignored). Good to a degree or so over a few millennia;
     the labels on the site call all of it approximate. */
  const EPS0 = 23.4393 * D;

  SNS.poleVec = function (year) {
    const f = -2 * Math.PI * (year - 2000) / P;
    const s = Math.sin(EPS0), c = Math.cos(EPS0);
    return [-s * Math.sin(f), -s * c * (1 - Math.cos(f)), Math.cos(f) + c * c * (1 - Math.cos(f))];
  };
  function starVec(st) {
    const a = st.ra * D, d = st.dec * D;
    return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)];
  }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  SNS.STARS = [
    { id: "tau", name: "Tau Herculis", ra: 244.93, dec: 46.31, main: true },
    { id: "thuban", name: "Thuban", ra: 211.10, dec: 64.38, main: true },
    { id: "kochab", name: "Kochab", ra: 222.68, dec: 74.16, main: false },
    { id: "polaris", name: "Polaris", ra: 37.95, dec: 89.26, main: true },
    { id: "errai", name: "Errai", ra: 354.84, dec: 77.63, main: true },
    { id: "iotacep", name: "Iota Cephei", ra: 342.42, dec: 66.20, main: false },
    { id: "alderamin", name: "Alderamin", ra: 319.64, dec: 62.59, main: true },
    { id: "deneb", name: "Deneb", ra: 310.36, dec: 45.28, main: false },
    { id: "vega", name: "Vega", ra: 279.23, dec: 38.78, main: false }
  ];
  SNS.STARS.forEach(function (st) { st.vec = starVec(st); });
  SNS.vecFor = function (ra, dec) { return starVec({ ra: ra, dec: dec }); };
  SNS.starById = function (id) { return SNS.STARS.filter(function (s) { return s.id === id; })[0]; };

  SNS.sep = function (year, st) {
    return Math.acos(Math.max(-1, Math.min(1, dot(SNS.poleVec(year), st.vec)))) / D;
  };
  SNS.decAt = function (st, year) {   // declination of a J2000 star in the equator-of-date frame
    return Math.asin(Math.max(-1, Math.min(1, dot(SNS.poleVec(year), st.vec)))) / D;
  };
  SNS.nearest = function (year) {
    let best = null;
    SNS.STARS.forEach(function (st) {
      const s = SNS.sep(year, st);
      if (!best || s < best.sep) best = { star: st, sep: s };
    });
    return best;
  };
  SNS.poleRaDec = function (year) {
    const v = SNS.poleVec(year);
    let ra = Math.atan2(v[1], v[0]) / D; if (ra < 0) ra += 360;
    return { raH: ra / 15, dec: Math.asin(v[2]) / D };
  };
  SNS.fmtRA = function (h) {
    let hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    if (mm === 60) { hh = (hh + 1) % 24; mm = 0; }
    return hh + "h " + (mm < 10 ? "0" : "") + mm + "m";
  };
  SNS.poleStatus = function (year) {
    const n = SNS.nearest(year), s = n.sep.toFixed(1);
    if (n.sep <= 2) return { star: n.star, sep: n.sep, head: n.star.name, text: "Pole star, about " + s + "° from the pole" };
    if (n.sep <= 6) return { star: n.star, sep: n.sep, head: n.star.name, text: "Near-pole marker, about " + s + "° away" };
    return { star: n.star, sep: n.sep, head: "No bright pole star", text: "Nearest bright star: " + n.star.name + ", about " + s + "° away" };
  };
  // Dial angle (degrees clockwise from the top) for a year; the top is the 2100 CE Polaris era.
  SNS.angleFor = function (year) { return (year - 2100) / P * 360; };

  // Closest-approach year for every catalog star (model-derived), scanned once.
  SNS.STARS.forEach(function (st) {
    let best = 1e9, by = 0;
    for (let y = -12000; y <= 13800; y += 10) {
      const s = SNS.sep(y, st);
      if (s < best) { best = s; by = y; }
    }
    st.closestYear = Math.round(by / 100) * 100;
    st.closestSep = best;
  });

  SNS.ERAS = [
    { from: -1e9, to: -10900, name: "Late Glacial", note: "Ice sheets are retreating and people live as hunter-gatherers." },
    { from: -10900, to: -9700, name: "Younger Dryas", note: "A cold snap returns to the Northern Hemisphere. Its cause is still debated." },
    { from: -9700, to: -3500, name: "Early Holocene", note: "A warmer world: the first villages and the first monumental sites, such as Göbekli Tepe." },
    { from: -3500, to: -1200, name: "Bronze Age", note: "Writing begins. Cities, pyramids, and the first flood texts appear." },
    { from: -1200, to: 500, name: "Iron Age & Classical", note: "Greek and Roman astronomy. Plato writes of Atlantis." },
    { from: 500, to: 1500, name: "Medieval", note: "Polaris is nearing the pole. Angkor Wat rises in the twelfth century." },
    { from: 1500, to: 2027, name: "Modern", note: "Telescopes, comet science, and the first measured meteor storms." },
    { from: 2027, to: 1e9, name: "The projected future", note: "No records yet, only celestial geometry." }
  ];
  SNS.eraFor = function (year) {
    for (let i = 0; i < SNS.ERAS.length; i++) if (year >= SNS.ERAS[i].from && year < SNS.ERAS[i].to) return SNS.ERAS[i];
    return SNS.ERAS[SNS.ERAS.length - 1];
  };

  /* Reusable pole-path dial. opts: {big:true} adds labels. Returns {update(year)}. */
  SNS.buildDial = function (svg, opts) {
    opts = opts || {};
    const big = !!opts.big;
    const S = 640, C = S / 2, R = 190, RT = 252;
    svg.setAttribute("viewBox", "0 0 " + S + " " + S);
    svg.innerHTML = "";
    function pt(r, deg) { const a = deg * D; return [C + r * Math.sin(a), C - r * Math.cos(a)]; }
    const defs = SNS.svgEl("defs");
    defs.innerHTML = '<radialGradient id="dg' + (big ? "b" : "s") + '" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#d4b46a" stop-opacity=".10"/><stop offset="100%" stop-color="#d4b46a" stop-opacity="0"/></radialGradient>';
    svg.appendChild(defs);
    svg.appendChild(SNS.svgEl("circle", { cx: C, cy: C, r: 300, fill: "url(#dg" + (big ? "b" : "s") + ")" }));
    [RT, RT + 10].forEach(function (r, i) {
      svg.appendChild(SNS.svgEl("circle", { cx: C, cy: C, r: r, fill: "none", stroke: "#d4b46a", "stroke-opacity": i ? 0.18 : 0.32, "stroke-width": i ? 1 : 1.4 }));
    });
    // Ticks every 500 years; labelled every 5,000.
    for (let y = -12000; y < 13772; y += 500) {
      const a = SNS.angleFor(y), major = (y % 5000 === 0);
      const p1 = pt(RT - (major ? 14 : 7), a), p2 = pt(RT, a);
      svg.appendChild(SNS.svgEl("line", { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], stroke: "#d4b46a", "stroke-opacity": major ? 0.55 : 0.28, "stroke-width": major ? 1.4 : 1 }));
    }
    if (big) {
      [-10000, -5000, 0, 5000, 10000].forEach(function (y) {
        const clash = SNS.STARS.some(function (st) { let d = Math.abs(SNS.angleFor(st.closestYear) - SNS.angleFor(y)) % 360; if (d > 180) d = 360 - d; return d < 14; });
        if (clash) return;
        const p = pt(RT + 30, SNS.angleFor(y));
        const t = SNS.svgEl("text", { x: p[0], y: p[1] + 5, "text-anchor": "middle", class: "dial-year" });
        t.textContent = y === 0 ? "1 CE" : SNS.fmtYear(y);
        svg.appendChild(t);
      });
    }
    svg.appendChild(SNS.svgEl("circle", { cx: C, cy: C, r: R, fill: "none", stroke: "#d4b46a", "stroke-opacity": 0.85, "stroke-width": big ? 1.6 : 2.4 }));
    svg.appendChild(SNS.svgEl("circle", { cx: C, cy: C, r: 70, fill: "none", stroke: "#d4b46a", "stroke-opacity": 0.22 }));
    svg.appendChild(SNS.svgEl("line", { x1: C, y1: C - RT, x2: C, y2: C + RT, stroke: "#d4b46a", "stroke-opacity": 0.14 }));
    svg.appendChild(SNS.svgEl("line", { x1: C - RT, y1: C, x2: C + RT, y2: C, stroke: "#d4b46a", "stroke-opacity": 0.14 }));

    const starNodes = {};
    SNS.STARS.forEach(function (st) {
      const a = SNS.angleFor(st.closestYear), p = pt(R, a);
      const g = SNS.svgEl("g", { class: "dial-star" + (st.main ? " is-main" : "") });
      const dotEl = SNS.svgEl("circle", { cx: p[0], cy: p[1], r: st.main ? (big ? 6 : 9) : (big ? 4 : 6), fill: st.main ? "#d4b46a" : "#a8946a" });
      g.appendChild(dotEl);
      if (big) {
        const lp = pt(R + 46, a);
        let anchor = "middle"; const sx = Math.sin(a * D);
        if (sx > 0.35) anchor = "start"; else if (sx < -0.35) anchor = "end";
        const dx = anchor === "start" ? 6 : anchor === "end" ? -6 : 0;
        const dy = Math.cos(a * D) > 0.6 ? -6 : (Math.cos(a * D) < -0.6 ? 14 : 4);
        const t1 = SNS.svgEl("text", { x: lp[0] + dx, y: lp[1] + dy - 8, "text-anchor": anchor, class: "dial-label" + (st.main ? "" : " is-minor") });
        t1.textContent = st.name;
        const t2 = SNS.svgEl("text", { x: lp[0] + dx, y: lp[1] + dy + 8, "text-anchor": anchor, class: "dial-sub" });
        t2.textContent = "c. " + SNS.fmtYear(st.closestYear);
        g.appendChild(t1); g.appendChild(t2);
      }
      svg.appendChild(g);
      starNodes[st.id] = dotEl;
    });

    const trail = SNS.svgEl("path", { fill: "none", stroke: "#e8d5a3", "stroke-opacity": 0.5, "stroke-width": big ? 2.4 : 4, "stroke-linecap": "round" });
    const hand = SNS.svgEl("line", { x1: C, y1: C, x2: C, y2: C - R, stroke: "#e8d5a3", "stroke-width": big ? 1.6 : 2.6 });
    const ring = SNS.svgEl("circle", { cx: C, cy: C, r: big ? 9 : 14, fill: "none", stroke: "#f3ebd8", "stroke-width": big ? 2 : 3 });
    const core = SNS.svgEl("circle", { cx: C, cy: C, r: big ? 3.6 : 6, fill: "#f3ebd8" });
    const hit = SNS.svgEl("circle", { cx: C, cy: C, r: 26, fill: "transparent", class: "dial-handle", style: "cursor:grab;touch-action:none" });
    svg.appendChild(trail); svg.appendChild(hand);
    svg.appendChild(SNS.svgEl("circle", { cx: C, cy: C, r: big ? 4.5 : 7, fill: "#e8d5a3" }));
    svg.appendChild(ring); svg.appendChild(core);
    if (big) {
      const hub = SNS.svgEl("text", { x: C, y: C + 38, "text-anchor": "middle", class: "dial-hub" });
      hub.textContent = "ecliptic pole";
      svg.appendChild(hub);
      const hub2 = SNS.svgEl("text", { x: C, y: C + 58, "text-anchor": "middle", class: "dial-sub" });
      hub2.textContent = "one turn ≈ 25,772 years";
      svg.appendChild(hub2);
      svg.appendChild(hit);
    }

    function update(year) {
      const a = SNS.angleFor(year), p = pt(R, a);
      hand.setAttribute("x2", p[0]); hand.setAttribute("y2", p[1]);
      ring.setAttribute("cx", p[0]); ring.setAttribute("cy", p[1]);
      core.setAttribute("cx", p[0]); core.setAttribute("cy", p[1]);
      hit.setAttribute("cx", p[0]); hit.setAttribute("cy", p[1]);
      const a0 = a - 38, p0 = pt(R, a0);
      trail.setAttribute("d", "M " + p0[0].toFixed(1) + " " + p0[1].toFixed(1) + " A " + R + " " + R + " 0 0 1 " + p[0].toFixed(1) + " " + p[1].toFixed(1));
      const near = SNS.nearest(year);
      SNS.STARS.forEach(function (st) {
        const hot = near.star === st && near.sep < 6;
        starNodes[st.id].setAttribute("fill", hot ? "#f3ebd8" : (st.main ? "#d4b46a" : "#a8946a"));
        starNodes[st.id].setAttribute("r", (st.main ? (big ? 6 : 9) : (big ? 4 : 6)) * (hot ? 1.5 : 1));
      });
    }
    return { update: update, handle: hit, svg: svg, center: C, size: S };
  };

  /* ---------- Navigation ---------- */
  function initNav() {
    const toggle = SNS.$(".nav-toggle"), nav = SNS.$(".site-nav");
    if (!toggle || !nav) return;
    const close = function () { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); };
    toggle.addEventListener("click", function () {
      const open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    document.addEventListener("click", function (e) { if (!nav.contains(e.target) && !toggle.contains(e.target)) close(); });
  }

  /* ---------- Field Notebook ---------- */
  const REG = [
    ["giza", "Giza, true north, and Orion", "stone-and-stars.html"],
    ["gobekli", "Göbekli Tepe and the Vulture Stone", "stone-and-stars.html"],
    ["stonehenge", "Stonehenge and the solstices", "stone-and-stars.html"],
    ["angkor", "Angkor Wat and the equinoxes", "stone-and-stars.html"],
    ["taurids", "The Taurids", "fire-from-above.html"],
    ["perseids", "The Perseids", "fire-from-above.html"],
    ["geminids", "The Geminids", "fire-from-above.html"],
    ["leonids", "The Leonids", "fire-from-above.html"],
    ["andromedids", "The Andromedids", "fire-from-above.html"],
    ["younger-dryas", "The Younger Dryas impact hypothesis", "fire-from-above.html"],
    ["carolina-bays", "Carolina Bays", "fire-from-above.html"],
    ["agassiz", "Lake Agassiz and meltwater pulses", "fire-from-above.html"],
    ["gilgamesh", "Gilgamesh and Atrahasis", "ancient-echoes.html"],
    ["genesis", "The Genesis Flood", "ancient-echoes.html"],
    ["atlantis", "Plato’s Timaeus and Critias", "ancient-echoes.html"],
    ["yugas", "Hindu Yugas and Matsya", "ancient-echoes.html"],
    ["hopi", "Hopi Four Worlds", "ancient-echoes.html"],
    ["ragnarok", "Fimbulwinter and Ragnarök", "ancient-echoes.html"],
    ["gcp", "Global consciousness and RNGs", "signal-lab.html"],
    ["coincidences", "Cosmic and solar coincidences", "signal-lab.html"],
    ["noise", "Separating pattern from noise", "signal-lab.html"],
    ["it-from-bit", "Entropy, information, and It from Bit", "the-great-play.html"],
    ["simulation", "The simulation and interface arguments", "the-great-play.html"],
    ["lila", "Līlā and the dream of any life", "the-great-play.html"],
    ["cave", "Caves, contraction, and mind", "the-great-play.html"],
    ["garbled-memory", "Garbled human memory, not ancient aliens", "the-great-play.html"],
    ["ai-mirror", "The Mirror We Built", "the-great-play.html"],
    ["two-precessions", "Two clocks in the sky", "equinox-streams.html"],
    ["dates-disagree", "Why the years keep shifting", "equinox-streams.html"]
  ];
  const REACTIONS = [["intriguing", "Intriguing"], ["leap", "Wild Leap"], ["noise", "Pure Noise"]];
  const KEY = "sns-notebook-v1";
  SNS.notebook = {
    read: function () { return SNS.store.get(KEY, {}) || {}; },
    write: function (o) { SNS.store.set(KEY, o); document.dispatchEvent(new CustomEvent("sns:notebook")); }
  };

  function initReactions() {
    SNS.$$("article.entry[id]").forEach(function (entry) {
      const id = entry.id;
      const bar = SNS.el("footer", { class: "reactions", role: "group", "aria-label": "Your field notebook reaction" });
      bar.innerHTML = '<span class="reactions-label">Field notebook</span>';
      REACTIONS.forEach(function (r) {
        const b = SNS.el("button", { type: "button", class: "react react-" + r[0], "data-r": r[0], "aria-pressed": "false" }, r[1]);
        b.addEventListener("click", function () {
          const all = SNS.notebook.read();
          if (all[id] === r[0]) delete all[id]; else all[id] = r[0];
          SNS.notebook.write(all);
        });
        bar.appendChild(b);
      });
      entry.appendChild(bar);
      const sync = function () {
        const cur = SNS.notebook.read()[id];
        SNS.$$("button.react", bar).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-r") === cur ? "true" : "false"); });
      };
      document.addEventListener("sns:notebook", sync);
      sync();
    });
  }

  function initScorecard() {
    const root = SNS.$("#scorecard");
    if (!root) return;
    const tiles = SNS.$(".score-tiles", root), list = SNS.$(".score-list", root), meta = SNS.$(".score-meta", root);
    function render() {
      const all = SNS.notebook.read();
      const counts = { intriguing: 0, leap: 0, noise: 0 };
      REG.forEach(function (r) { if (all[r[0]] && counts[all[r[0]]] !== undefined) counts[all[r[0]]]++; });
      const total = counts.intriguing + counts.leap + counts.noise;
      tiles.innerHTML = REACTIONS.map(function (r) {
        return '<div class="score-tile score-' + r[0] + '"><span class="score-num">' + counts[r[0]] + '</span><span class="score-name">' + r[1] + "</span></div>";
      }).join("");
      meta.textContent = total === 0
        ? "Nothing marked yet. Open any entry on the six wings and tap a reaction. Your notebook stays on this device."
        : total + " of " + REG.length + " entries marked. Stored only in this browser.";
      list.innerHTML = REG.filter(function (r) { return all[r[0]]; }).map(function (r) {
        const rx = REACTIONS.filter(function (x) { return x[0] === all[r[0]]; })[0];
        return '<li><span class="chip chip-' + rx[0] + '">' + rx[1] + '</span> <a href="' + r[2] + "#" + r[0] + '">' + r[1] + "</a></li>";
      }).join("");
    }
    const clear = SNS.$(".score-clear", root);
    if (clear) clear.addEventListener("click", function () { SNS.notebook.write({}); });
    document.addEventListener("sns:notebook", render);
    render();
  }

  /* Run fn(entry) when an element first scrolls into view (or at once if unsupported). */
  SNS.whenVisible = function (el, fn, margin) {
    if (!("IntersectionObserver" in window)) { fn(); return; }
    const io = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); fn(); }
    }, { rootMargin: margin || "0px" });
    io.observe(el);
  };

  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initReactions();
    initScorecard();
  });
})();
