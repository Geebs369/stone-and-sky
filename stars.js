/* Stone & Stars — draggable Precession Sky Wheel + Monument Sightline & Horizon diagram */
(function () {
  "use strict";
  const SNS = window.SNS, D = SNS.D;

  /* ---------- Precession Sky Wheel ---------- */
  function initWheel() {
    const root = SNS.$("#sky-wheel");
    if (!root) return;
    const MIN = -12000, MAX = MIN + SNS.P - 1;
    const slider = SNS.$("#wheel-year"), svg = SNS.$(".wheel-svg", root);
    const dial = SNS.buildDial(svg, { big: true });
    const o = {
      year: SNS.$(".year-readout", root), head: SNS.$("#wheel-pole-head"), text: SNS.$("#wheel-pole-text"),
      coords: SNS.$("#wheel-coords"), era: SNS.$("#wheel-era"), note: SNS.$("#wheel-era-note")
    };
    // Precession Clock context: zodiac age, tilt and day-length notes
    const AGES = [["Pisces", 351.6], ["Aries", 29.1], ["Taurus", 53.5], ["Gemini", 90.4], ["Cancer", 118], ["Leo", 138], ["Virgo", 174], ["Libra", 218], ["Scorpius", 241], ["Ophiuchus", 248], ["Sagittarius", 266.6], ["Capricornus", 299.7], ["Aquarius", 327.5]];
    function ageFor(y) {
      const lon = (((-(y - 2000) * 360 / SNS.P) % 360) + 360) % 360;
      let best = AGES[0][0], bs = -1;
      AGES.forEach(function (a) { const d = ((lon - a[1]) % 360 + 360) % 360; if (bs < 0 || d < bs) { bs = d; best = a[0]; } });
      return best;
    }
    const clockEl = document.createElement("div"); clockEl.className = "clock-panel"; clockEl.id = "wheel-clock";
    const heads = SNS.STARS.filter(function (st) { return st.main; }).sort(function (a, b) { return a.closestYear - b.closestYear; }).map(function (st) { return st.name + " (" + (st.closestYear < 0 ? "c. " : "") + SNS.fmtYear(st.closestYear) + ")"; }).join(" · ");
    clockEl.innerHTML = '<h3>The Precession Clock</h3><p class="ro-sub" style="margin:0 0 .5rem">Five headline pole stars on one turn: ' + heads + '.</p>' +
      '<p class="clock-sub">Zodiac age (constellation behind the March equinox)</p><div class="clock-ages" id="clock-ages"></div>' +
      '<ul class="clock-notes"><li id="clock-tilt"></li><li>Precession itself does not change the tilt. The tilt has its own cycle, from about 22.1° to 24.5° over roughly 41,000 years, and it is currently falling by about 0.013° per century.</li>' +
      '<li>Day length is not set by precession either. Tidal friction lengthens the day by roughly 1.7 milliseconds per century, which adds up to well under a second across recorded history.</li>' +
      '<li>Precession also slowly shifts which season Earth is closest to the Sun, on a cycle of about 21,000 years once the orbit’s own turning is included.</li></ul>' +
      '<p class="ro-sub" style="margin:.5rem 0 0">Zodiac ages use IAU constellation boundaries on the ecliptic, rounded, so start dates are good to a few decades. Astrological sign systems differ.</p>';
    const ctl = SNS.$(".wheel-controls", root); if (ctl) ctl.appendChild(clockEl);
    const agesEl = SNS.$("#clock-ages"), tiltEl = SNS.$("#clock-tilt");
    ["Gemini", "Taurus", "Aries", "Pisces", "Aquarius", "Capricornus"].forEach(function (n) { const c = document.createElement("span"); c.className = "clock-age"; c.textContent = n; c.setAttribute("data-age", n); agesEl.appendChild(c); });
    function updateClock(y) {
      const age = ageFor(y);
      SNS.$$(".clock-age", agesEl).forEach(function (c) { c.classList.toggle("is-on", c.getAttribute("data-age") === age); });
      if (!SNS.$(".clock-age.is-on", agesEl)) { let x = SNS.$(".clock-age.is-other", agesEl); if (!x) { x = document.createElement("span"); x.className = "clock-age is-other"; agesEl.appendChild(x); } x.textContent = age; x.classList.add("is-on"); } else { const x = SNS.$(".clock-age.is-other", agesEl); if (x) x.remove(); }
      if (Math.abs(y - 2000) <= 3500) {
        const t = 23.4393 - 0.0130042 * (y - 2000) / 100;
        tiltEl.textContent = "Axial tilt then: about " + t.toFixed(1) + "°. That puts the Arctic Circle near " + (90 - t).toFixed(1) + "° N and the tropics at " + t.toFixed(1) + "° latitude.";
      } else {
        tiltEl.textContent = "Axial tilt: a simple straight-line estimate only works within about 3,500 years of today (now 23.4°), so none is shown for this year.";
      }
    }
    let year = 2026;
    function set(y, fromSlider) {
      year = Math.max(MIN, Math.min(MAX, y));
      if (!fromSlider) slider.value = String(Math.round(year));
      const era = SNS.eraFor(year), pole = SNS.poleStatus(year), rd = SNS.poleRaDec(year);
      o.year.textContent = (year < 0 ? "c. " : "") + SNS.fmtYear(year);
      o.head.textContent = pole.head; o.text.textContent = pole.text;
      o.coords.textContent = "RA " + SNS.fmtRA(rd.raH) + " · Dec " + (rd.dec >= 0 ? "+" : "−") + Math.abs(rd.dec).toFixed(1) + "°";
      o.era.textContent = era.name; o.note.textContent = era.note;
      slider.setAttribute("aria-valuetext", SNS.fmtYear(year) + ". " + pole.head + ". " + era.name);
      dial.update(year); updateClock(year);
      SNS.$$(".presets button", root).forEach(function (b) {
        b.setAttribute("aria-pressed", Math.abs(parseInt(b.getAttribute("data-year"), 10) - year) <= 150 ? "true" : "false");
      });
    }
    slider.addEventListener("input", function () { stopPlay(); set(parseInt(slider.value, 10), true); });

    // drag the pointer around the circle
    let dragging = false;
    function yearFromEvent(e) {
      const r = svg.getBoundingClientRect(), sc = r.width / dial.size;
      const dx = e.clientX - (r.left + dial.center * sc), dy = e.clientY - (r.top + dial.center * sc);
      const ang = Math.atan2(dx, -dy) / D;
      let y = 2100 + ang / 360 * SNS.P;
      while (y < MIN) y += SNS.P; while (y > MAX) y -= SNS.P;
      return y;
    }
    dial.handle.addEventListener("pointerdown", function (e) { dragging = true; stopPlay(); dial.handle.setPointerCapture(e.pointerId); dial.handle.style.cursor = "grabbing"; e.preventDefault(); });
    dial.handle.addEventListener("pointermove", function (e) { if (dragging) set(yearFromEvent(e), false); });
    function endDrag(e) { if (!dragging) return; dragging = false; dial.handle.style.cursor = "grab"; try { dial.handle.releasePointerCapture(e.pointerId); } catch (x) { /* ok */ } }
    dial.handle.addEventListener("pointerup", endDrag); dial.handle.addEventListener("pointercancel", endDrag);
    // click anywhere on the ring area also jumps the pointer
    svg.addEventListener("click", function (e) {
      if (e.target === dial.handle) return;
      const r = svg.getBoundingClientRect(), sc = r.width / dial.size;
      const dx = e.clientX - (r.left + dial.center * sc), dy = e.clientY - (r.top + dial.center * sc);
      const dist = Math.hypot(dx, dy) / sc;
      if (dist > 120 && dist < 275) { stopPlay(); set(yearFromEvent(e), false); }
    });

    // presets
    const presets = SNS.$(".presets", root);
    const jumps = ["tau", "thuban", "polaris", "errai", "alderamin", "vega"].map(SNS.starById);
    presets.innerHTML = jumps.map(function (s) { return '<button type="button" data-year="' + s.closestYear + '" aria-pressed="false">' + s.name + "</button>"; }).join("");
    SNS.$$("button", presets).forEach(function (b) {
      b.addEventListener("click", function () { stopPlay(); tweenTo(parseInt(b.getAttribute("data-year"), 10)); });
    });

    // play / tween
    let raf = 0, playing = false;
    const playBtn = SNS.$("#wheel-play");
    function stopPlay() { playing = false; cancelAnimationFrame(raf); if (playBtn) playBtn.textContent = "Play the cycle"; }
    function tweenTo(target) {
      cancelAnimationFrame(raf);
      if (SNS.reduced) { set(target, false); return; }
      const from = year, t0 = performance.now(), dur = 700;
      (function step(t) {
        const k = Math.min(1, (t - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        set(from + (target - from) * e, false);
        if (k < 1) raf = requestAnimationFrame(step);
      })(t0);
    }
    if (playBtn) playBtn.addEventListener("click", function () {
      if (playing) { stopPlay(); return; }
      playing = true; playBtn.textContent = "Pause";
      if (year > MAX - 200) set(MIN, false);
      let last = performance.now();
      (function step(t) {
        if (!playing) return;
        const dt = Math.min(64, t - last); last = t;
        const ny = year + dt * 2.6;       // about 2,600 years per second
        if (ny >= MAX) { set(MAX, false); stopPlay(); return; }
        set(ny, false); raf = requestAnimationFrame(step);
      })(last);
    });
    set(2026, false);
  }

  /* ---------- Monument Sightline & Horizon ---------- */
  const W = 800, H = 440, HZ = 290, KALT = 3.0, ORIGIN = [400, 266];
  const ORION = { vec: SNS.vecFor(85.19, -1.94) }, SIRIUS = { vec: SNS.vecFor(101.29, -16.72) };
  function azX(az) { let a = ((az % 360) + 540) % 360 - 180; return 400 + a * (760 / 360); }
  function obl(year) { return 23.4393 - 0.0130042 * (year - 2000) / 100; }
  function compass(az) {
    const n = ["north", "north-northeast", "northeast", "east-northeast", "east", "east-southeast", "southeast", "south-southeast", "south", "south-southwest", "southwest", "west-southwest", "west", "west-northwest", "northwest", "north-northwest"];
    return n[Math.round((((az % 360) + 360) % 360) / 22.5) % 16];
  }
  function risingAz(decDeg, lat) { return Math.acos(Math.max(-1, Math.min(1, Math.sin(decDeg * D) / Math.cos(lat * D)))) / D; }

  const SIL = {
    giza: '<path d="M287 290 L322 246 L357 290Z"/><path d="M443 290 L482 240 L521 290Z"/><path d="M336 290 L400 206 L464 290Z"/><path d="M400 206 L464 290 L440 290Z" class="shade"/>',
    gobekli: (function () {
      const xs = [316, 340, 364, 392, 408, 436, 460, 484], hs = [34, 40, 48, 66, 66, 48, 40, 34]; let s = '<path d="M300 288 Q400 270 500 288" class="wall"/>';
      xs.forEach(function (x, i) { const h = hs[i]; s += '<rect x="' + (x - 5) + '" y="' + (290 - h) + '" width="10" height="' + h + '"/><rect x="' + (x - 14) + '" y="' + (290 - h - 8) + '" width="28" height="9" rx="1.5"/>'; });
      return s;
    })(),
    stonehenge: (function () {
      let s = '';
      [[340, 62], [400, 74], [460, 62]].forEach(function (a) { const x = a[0], h = a[1];
        s += '<rect x="' + (x - 21) + '" y="' + (290 - h) + '" width="12" height="' + h + '"/><rect x="' + (x + 9) + '" y="' + (290 - h) + '" width="12" height="' + h + '"/><rect x="' + (x - 27) + '" y="' + (290 - h - 11) + '" width="54" height="11" rx="1"/>'; });
      [296, 316, 484, 504].forEach(function (x) { s += '<rect x="' + (x - 6) + '" y="252" width="12" height="38" rx="1"/>'; });
      return s;
    })(),
    angkor: '<rect x="316" y="280" width="168" height="10"/><rect x="332" y="270" width="136" height="10"/><path d="M388 270 V240 Q388 214 400 184 Q412 214 412 240 V270Z"/><path d="M356 270 V248 Q356 232 364 214 Q372 232 372 248 V270Z"/><path d="M428 270 V248 Q428 232 436 214 Q444 232 444 248 V270Z"/><path d="M334 270 V256 Q334 244 341 232 Q348 244 348 256 V270Z"/><path d="M452 270 V256 Q452 244 459 232 Q466 244 466 256 V270Z"/>'
  };

  const MON = [
    { id: "giza", name: "Giza Plateau", short: "Giza", byear: -2560, ylabel: "c. 2560 BCE", lat: 29.98, link: "#giza",
      blurb: "Four faces set to the cardinal directions, with the northern view anchored on the pole.",
      items: [
        { id: "axis", type: "pole", status: "documented", label: "North axis", note: "The Great Pyramid’s sides face the cardinal directions, true north to within a few arcminutes. That is measured, not proposed." },
        { id: "orion", type: "star", at: "culminate", vec: ORION.vec, status: "proposed", label: "Orion’s Belt, south", note: "A hypothesis reads a southern shaft as aimed at Orion’s Belt. It is debated; ritual and ventilation explanations also exist." }
      ] },
    { id: "gobekli", name: "Göbekli Tepe", short: "Göbekli Tepe", byear: -9600, ylabel: "c. 9600 BCE", lat: 37.22, link: "#gobekli",
      blurb: "No confirmed astronomical alignment. Orientations of the enclosures are argued, with Sirius and Deneb among the stars proposed.",
      items: [
        { id: "pole", type: "pole", status: "context", label: "Celestial pole", note: "Context only: where the pole sat in the builders’ sky, and which bright star was nearest to it." },
        { id: "sirius", type: "star", at: "rising", vec: SIRIUS.vec, status: "proposed", label: "Sirius rising", note: "One proposal ties an enclosure’s orientation to the rising of Sirius. Another points to Deneb. Neither is established." }
      ] },
    { id: "stonehenge", name: "Stonehenge", short: "Stonehenge", byear: -2500, ylabel: "c. 2500 BCE", lat: 51.18, link: "#stonehenge",
      blurb: "One of the clearest solar alignments in European prehistory, with lunar ideas layered on top.",
      items: [
        { id: "ss", type: "sun", at: "solstice-rise", status: "documented", label: "Midsummer sunrise", note: "The monument’s principal axis faces the midsummer sunrise on the local horizon, and the opposite end faces midwinter sunset." },
        { id: "ws", type: "sun", at: "solstice-set", status: "documented", label: "Midwinter sunset", note: "The same axis, looked at from the other end." },
        { id: "moon", type: "moon", at: "standstill", status: "proposed", label: "Major-standstill moonrise", note: "The Station Stones have been argued to mark the Moon’s extreme risings. Researchers disagree on how deliberate that is." },
        { id: "pole", type: "pole", status: "context", label: "Celestial pole", note: "Context only: the pole’s nearest bright star then and now." }
      ] },
    { id: "angkor", name: "Angkor Wat", short: "Angkor Wat", byear: 1150, ylabel: "c. 1150 CE", lat: 13.41, link: "#angkor",
      blurb: "A west-facing temple-mountain where the equinox sun is framed by the central tower.",
      items: [
        { id: "eq", type: "sun", at: "equinox-rise", status: "documented", label: "Equinox sunrise", note: "From the western causeway, the equinox sun rises over the central tower, a well-observed solar alignment." },
        { id: "draco", type: "draco", status: "proposed", label: "Draco as a site map", note: "Some writers read the layout of Angkor’s temples as a map of Draco. The shape is stylized here and the idea is a leap, not a finding." },
        { id: "pole", type: "pole", status: "context", label: "Celestial pole", note: "Context only: the pole’s nearest bright star then and now." }
      ] }
  ];

  function decOf(vecObj, year) {
    const p = SNS.poleVec(year), v = vecObj.vec;
    return Math.asin(Math.max(-1, Math.min(1, p[0] * v[0] + p[1] * v[1] + p[2] * v[2]))) / D;
  }
  function computeItems(mon, mode) {
    const year = mode === "builder" ? mon.byear : 2026, lat = mon.lat, e = obl(year), res = [];
    mon.items.forEach(function (it) {
      const r = { it: it, year: year, kind: it.type };
      if (it.type === "pole") { r.near = SNS.nearest(year); r.az = 0; r.alt = lat; r.x = azX(0); r.y = HZ - lat * KALT; }
      else if (it.type === "draco") { r.az = 345; r.alt = lat + 16; r.x = azX(-15); r.y = HZ - r.alt * KALT; }
      else {
        if (it.type === "sun") {
          r.az = it.at === "equinox-rise" ? 90 : (it.at === "solstice-rise" ? risingAz(e, lat) : 360 - risingAz(-e, lat)); r.alt = 0;
        } else if (it.type === "moon") { r.az = risingAz(e + 5.145, lat); r.alt = 0; }
        else {
          const dec = decOf(it, year); r.dec = dec;
          if (it.at === "rising") { r.az = risingAz(dec, lat); r.alt = 0; }
          else { r.az = 180; r.alt = Math.max(2, 90 - lat + dec); }
        }
        r.x = azX(r.az); r.y = HZ - Math.max(r.alt * KALT, 0) - (r.alt === 0 ? 14 : 0);
      }
      res.push(r);
    });
    return layoutLabels(res);
  }

  function layoutLabels(res) {
    const placed = [];
    res.slice().filter(function (r) { return r.kind !== "pole" && r.kind !== "draco"; }).sort(function (a, b) { return a.x - b.x; }).forEach(function (r) {
      const w = r.it.label.length * 7.4 + 8;
      r.anchor = r.x > 540 ? "end" : "start"; r.dx = r.anchor === "end" ? -16 : 16;
      const x1 = r.anchor === "end" ? r.x + r.dx - w : r.x + r.dx, x2 = x1 + w;
      let lvl = 0;
      while (placed.some(function (p) { return p.lvl === lvl && x1 < p.x2 + 6 && x2 > p.x1 - 6; })) lvl++;
      r.lvl = lvl; placed.push({ x1: x1, x2: x2, lvl: lvl });
    });
    return res;
  }
  function labelY(r) { return r.kind === "pole" ? r.y + 24 : (r.alt === 0 ? r.y - 22 - r.lvl * 18 : r.y - 4 - r.lvl * 16); }

  function initSight() {
    const root = SNS.$("#sightline");
    if (!root) return;
    const svg = SNS.$("#sight-svg"), info = SNS.$("#sight-info"), tabs = SNS.$$("#sight-tabs button"), modeBtns = SNS.$$("#sight-mode button");
    let monIdx = 0, mode = "builder", nodes = {}, tweenRaf = 0, silGroup, itemsGroup, dialGroup, captionEl;
    const NS = "http://www.w3.org/2000/svg";

    function buildStatic() {
      svg.innerHTML = "";
      const defs = SNS.svgEl("defs");
      defs.innerHTML = '<linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060a14"/><stop offset="0.7" stop-color="#121b30"/><stop offset="1" stop-color="#2a2c3c"/></linearGradient><linearGradient id="gndg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d121c"/><stop offset="1" stop-color="#080b12"/></linearGradient>';
      svg.appendChild(defs);
      svg.appendChild(SNS.svgEl("rect", { width: W, height: HZ, fill: "url(#skyg)" }));
      svg.appendChild(SNS.svgEl("rect", { y: HZ, width: W, height: H - HZ, fill: "url(#gndg)" }));
      let s = 777; function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
      for (let i = 0; i < 70; i++) svg.appendChild(SNS.svgEl("circle", { cx: (r() * W).toFixed(1), cy: (r() * (HZ - 20)).toFixed(1), r: (0.5 + r() * 1.1).toFixed(2), fill: "#f3ebd8", "fill-opacity": (0.18 + r() * 0.5).toFixed(2) }));
      svg.appendChild(SNS.svgEl("line", { x1: 0, y1: HZ, x2: W, y2: HZ, stroke: "#d4b46a", "stroke-opacity": 0.7, "stroke-width": 1.2 }));
      // azimuth ticks
      const names = [["N", 0], ["NE", 45], ["E", 90], ["SE", 135], ["S", 180], ["SW", -135], ["W", -90], ["NW", -45]];
      for (let a = -180; a <= 180; a += 15) {
        const x = azX(a), major = a % 45 === 0;
        svg.appendChild(SNS.svgEl("line", { x1: x, y1: HZ, x2: x, y2: HZ + (major ? 9 : 5), stroke: "#d4b46a", "stroke-opacity": major ? 0.7 : 0.35 }));
      }
      names.forEach(function (n) {
        const x = n[0] === "S" ? 780 : azX(n[1]);
        const t = SNS.svgEl("text", { x: x, y: HZ + 24, "text-anchor": n[0] === "S" ? "end" : "middle", class: "sl-compass" }); t.textContent = n[0]; svg.appendChild(t);
      });
      const s2 = SNS.svgEl("text", { x: 20, y: HZ + 24, "text-anchor": "start", class: "sl-compass" }); s2.textContent = "S"; svg.appendChild(s2);
      silGroup = SNS.svgEl("g", { class: "sl-sil" }); svg.appendChild(silGroup);
      itemsGroup = SNS.svgEl("g"); svg.appendChild(itemsGroup);
      // azimuth dial (inset)
      dialGroup = SNS.svgEl("g", { transform: "translate(702 372)" });
      dialGroup.innerHTML = '<circle r="46" fill="#0a0f19" stroke="#d4b46a" stroke-opacity=".6"/><circle r="30" fill="none" stroke="#d4b46a" stroke-opacity=".18"/><text class="sl-compass" y="-52" text-anchor="middle">N</text><text class="sl-compass" x="54" y="4" text-anchor="start">E</text><text class="sl-compass" y="63" text-anchor="middle">S</text><text class="sl-compass" x="-54" y="4" text-anchor="end">W</text><g class="dial-needles"></g>';
      svg.appendChild(dialGroup);
      captionEl = SNS.svgEl("text", { x: 24, y: HZ + 66, class: "sl-caption" }); svg.appendChild(captionEl);
      const leg = SNS.svgEl("g", { transform: "translate(24 " + (HZ + 96) + ")" });
      leg.innerHTML = '<line x1="0" y1="0" x2="34" y2="0" stroke="#8fc9bc" stroke-width="2.2"/><text class="sl-legend" x="42" y="4">documented</text><line x1="0" y1="22" x2="34" y2="22" stroke="#e0a56a" stroke-width="2.2" stroke-dasharray="6 5"/><text class="sl-legend" x="42" y="26">proposed (a leap)</text><line x1="0" y1="44" x2="34" y2="44" stroke="#8e8676" stroke-width="1.4" stroke-dasharray="2 4"/><text class="sl-legend" x="42" y="48">context</text>';
      svg.appendChild(leg);
    }

    function glyph(r) {
      const g = SNS.svgEl("g");
      if (r.kind === "sun") {
        let s = '<circle r="9" fill="#f0cf8a"/>';
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s += '<line x1="' + (13 * Math.cos(a)).toFixed(1) + '" y1="' + (13 * Math.sin(a)).toFixed(1) + '" x2="' + (19 * Math.cos(a)).toFixed(1) + '" y2="' + (19 * Math.sin(a)).toFixed(1) + '" stroke="#f0cf8a" stroke-width="1.6"/>'; }
        g.innerHTML = s;
      } else if (r.kind === "moon") {
        g.innerHTML = '<circle r="9" fill="#dfe3ee"/><circle cx="4" cy="-2" r="8" fill="#17203a"/>';
      } else if (r.kind === "star") {
        g.innerHTML = '<polygon points="0,-11 2,-2 11,0 2,2 0,11 -2,2 -11,0 -2,-2" fill="#f3ebd8"/>';
      } else if (r.kind === "pole") {
        g.innerHTML = '<circle r="8" fill="none" stroke="#f3ebd8" stroke-width="1.3" stroke-dasharray="3 3"/><line x1="-12" y1="0" x2="12" y2="0" stroke="#f3ebd8" stroke-opacity=".7"/><line x1="0" y1="-12" x2="0" y2="12" stroke="#f3ebd8" stroke-opacity=".7"/>';
      }
      return g;
    }
    function lineStyle(st) {
      return st === "documented" ? { c: "#8fc9bc", w: 2.2, d: "" } : (st === "proposed" ? { c: "#e0a56a", w: 2.2, d: "6 5" } : { c: "#8e8676", w: 1.4, d: "2 4" });
    }

    function renderItems(rs, animateFrom) {
      itemsGroup.innerHTML = ""; nodes = {};
      const needles = SNS.$(".dial-needles", dialGroup); needles.innerHTML = "";
      rs.forEach(function (r, idx) {
        const ls = lineStyle(r.it.status), g = SNS.svgEl("g");
        if (r.kind === "draco") {
          const base = [[-34, 0], [-14, -22], [8, -30], [28, -16], [34, 6], [18, 24]];
          const pts = base.map(function (p) { return (r.x + p[0]) + "," + (r.y + p[1]); }).join(" ");
          const poly = SNS.svgEl("polyline", { points: pts, fill: "none", stroke: ls.c, "stroke-width": 1.4, "stroke-dasharray": ls.d });
          g.appendChild(poly);
          base.forEach(function (p) { g.appendChild(SNS.svgEl("circle", { cx: r.x + p[0], cy: r.y + p[1], r: 2.6, fill: "#f3ebd8" })); });
          const t = SNS.svgEl("text", { x: r.x + 44, y: r.y - 4, class: "sl-label", "text-anchor": "start" }); t.textContent = r.it.label; g.appendChild(t);
          itemsGroup.appendChild(g); nodes[r.it.id] = { g: g, r: r }; return;
        }
        const line = SNS.svgEl("line", { x1: ORIGIN[0], y1: ORIGIN[1], x2: r.x, y2: r.y, stroke: ls.c, "stroke-width": ls.w, "stroke-dasharray": ls.d, "stroke-linecap": "round", "stroke-opacity": 0.95 });
        const gl = glyph(r); gl.setAttribute("transform", "translate(" + r.x + " " + r.y + ")");
        g.appendChild(line); g.appendChild(gl);
        let near = null, nearLine = null;
        if (r.kind === "pole") {
          const k = r.near, off = k.sep * KALT, ang = -38 * D;
          const nx = r.x + off * Math.cos(ang) * (r.x > 0 ? 1 : 1), ny = r.y + off * Math.sin(ang);
          nearLine = SNS.svgEl("line", { x1: r.x, y1: r.y, x2: nx, y2: ny, stroke: "#f3ebd8", "stroke-opacity": 0.35, "stroke-dasharray": "2 3" });
          near = SNS.svgEl("g", { transform: "translate(" + nx + " " + ny + ")" });
          near.innerHTML = '<polygon points="0,-9 1.7,-1.7 9,0 1.7,1.7 0,9 -1.7,1.7 -9,0 -1.7,-1.7" fill="#e8d5a3"/>';
          g.appendChild(nearLine); g.appendChild(near);
          const t2 = SNS.svgEl("text", { x: nx + 12, y: ny + 4, class: "sl-label is-strong", "text-anchor": "start" });
          t2.textContent = k.star.name + " · " + k.sep.toFixed(1) + "° from the pole"; g.appendChild(t2);
        }
        const lx = r.kind === "pole" ? r.x : r.x + r.dx;
        const t = SNS.svgEl("text", { x: lx, y: labelY(r), class: "sl-label", "text-anchor": r.kind === "pole" ? "middle" : r.anchor }); t.textContent = r.it.label;
        g.appendChild(t);
        itemsGroup.appendChild(g);
        nodes[r.it.id] = { g: g, line: line, gl: gl, r: r, near: near, nearLine: nearLine, t: t };
        // azimuth needle on the inset dial
        const a = r.az * D, nd = SNS.svgEl("line", { x1: 0, y1: 0, x2: 42 * Math.sin(a), y2: -42 * Math.cos(a), stroke: ls.c, "stroke-width": 2, "stroke-dasharray": ls.d });
        needles.appendChild(nd); nodes[r.it.id].needle = nd;
      });
    }

    function tweenItems(from, to) {
      cancelAnimationFrame(tweenRaf);
      const t0 = performance.now(), dur = SNS.reduced ? 0 : 750;
      function frame(t) {
        const k = dur ? Math.min(1, (t - t0) / dur) : 1, e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        to.forEach(function (rt, i) {
          const rf = from[i], n = nodes[rt.it.id]; if (!n || !n.line) return;
          const x = rf.x + (rt.x - rf.x) * e, y = rf.y + (rt.y - rf.y) * e;
          n.line.setAttribute("x2", x); n.line.setAttribute("y2", y);
          n.gl.setAttribute("transform", "translate(" + x + " " + y + ")");
          n.t.setAttribute("y", labelY({ kind: rt.kind, y: y, alt: rt.alt, lvl: rt.lvl }));
          n.t.setAttribute("x", rt.kind === "pole" ? x : x + rt.dx); if (rt.anchor) n.t.setAttribute("text-anchor", rt.anchor);
          if (n.near) {
            const kk = rf.near.sep + (rt.near.sep - rf.near.sep) * e;
            const off = kk * KALT, ang = -38 * D, nx = x + off * Math.cos(ang), ny = y + off * Math.sin(ang);
            n.near.setAttribute("transform", "translate(" + nx + " " + ny + ")");
            n.nearLine.setAttribute("x2", nx); n.nearLine.setAttribute("y2", ny);
          }
          if (n.needle) { const a = (rf.az + (rt.az - rf.az) * e) * D; n.needle.setAttribute("x2", 42 * Math.sin(a)); n.needle.setAttribute("y2", -42 * Math.cos(a)); }
        });
        if (k < 1) tweenRaf = requestAnimationFrame(frame);
      }
      frame(t0);
    }

    let current = [];
    function renderInfo(rs, mon) {
      const then = SNS.poleStatus(mon.byear), now = SNS.poleStatus(2026);
      let h = '<h3>' + mon.name + '<span class="si-year">' + mon.ylabel + '</span></h3><p class="si-blurb">' + mon.blurb + "</p><ul class=\"si-list\">";
      rs.forEach(function (r) {
        const it = r.it; if (it.status === "context") return;
        const azTxt = r.kind === "draco" ? "stylized, to the north" : (r.kind === "pole" ? "due north" : "azimuth about " + Math.round(r.az) + "° (" + compass(r.az) + ")" + (r.kind === "star" && it.at === "culminate" ? ", about " + Math.round(r.alt) + "° up when due south" : ""));
        h += '<li><span class="chip chip-' + it.status + '">' + (it.status === "documented" ? "Documented" : "Proposed") + "</span> <strong>" + it.label + '</strong> <span class="si-az">' + azTxt + "</span><br>" + it.note + "</li>";
      });
      h += "</ul>";
      h += '<p class="si-sky"><strong>' + (mode === "builder" ? "Builder’s era sky" : "Modern sky") + ":</strong> " + (mode === "builder" ? then : now).head + ". " + (mode === "builder" ? then : now).text + '.' +
        (mode === "builder" ? " Today it is " + now.head + " (" + now.sep.toFixed(1) + "° away)." : " In the builders’ time it was " + then.head + " (" + then.sep.toFixed(1) + "° away).") + '</p>';
      h += '<p class="si-foot">Sun lines barely move across millennia; star lines drift. Azimuths and altitudes come from a simplified model on a flat horizon with no refraction. Silhouettes are stylized.</p>';
      h += '<p><a href="' + mon.link + '">Read the full entry ↓</a></p>';
      info.innerHTML = h;
    }

    function selectMon(i, animate) {
      monIdx = i; const mon = MON[i];
      tabs.forEach(function (b, k) { b.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      silGroup.innerHTML = SIL[mon.id]; silGroup.classList.remove("is-in"); void silGroup.getBoundingClientRect(); silGroup.classList.add("is-in");
      current = computeItems(mon, mode);
      renderItems(current);
      captionEl.textContent = mon.short.toUpperCase() + " · " + (mode === "builder" ? mon.ylabel + " · BUILDER’S ERA SKY" : "TODAY · MODERN SKY");
      renderInfo(current, mon);
      svg.setAttribute("aria-label", "Horizon diagram for " + mon.name + " showing " + (mode === "builder" ? "the builders’ era sky" : "the modern sky"));
      const fig = SNS.$(".sight-figure"); if (fig) fig.scrollLeft = Math.max(0, (fig.scrollWidth - fig.clientWidth) / 2);
    }
    function setMode(m) {
      if (m === mode) return; mode = m;
      modeBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-mode") === m ? "true" : "false"); });
      const mon = MON[monIdx], from = current; current = computeItems(mon, mode);
      tweenItems(from, current);
      captionEl.textContent = mon.short.toUpperCase() + " · " + (mode === "builder" ? mon.ylabel + " · BUILDER’S ERA SKY" : "TODAY · MODERN SKY");
      renderInfo(current, mon);
    }
    buildStatic();
    tabs.forEach(function (b, i) { b.addEventListener("click", function () { selectMon(i); }); });
    modeBtns.forEach(function (b) { b.addEventListener("click", function () { setMode(b.getAttribute("data-mode")); }); });
    selectMon(0);
  }

  document.addEventListener("DOMContentLoaded", function () { initWheel(); initSight(); });
})();
