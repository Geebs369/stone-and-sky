/* Build Your Own Megalith — archaeoastronomy sandbox. No dependencies. */
(function () {
  "use strict";
  var root = document.getElementById("megalith-builder");
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var NS = "http://www.w3.org/2000/svg";
  var D2R = Math.PI / 180, R2D = 180 / Math.PI;
  var LUNAR_INC = 5.145, SUN_DIAM = 0.533, TOL = 1.5;
  var SITES = [
    ["Stonehenge", 51.18], ["Newgrange", 53.69], ["Giza", 29.98], ["Göbekli Tepe", 37.22],
    ["Angkor Wat", 13.41], ["Cahokia Woodhenge", 38.66], ["Chichén Itzá", 20.68], ["Custom", null]
  ];
  var EVENTS = [
    { id: "jun", label: "June Solstice", body: "sun", dec: function (e) { return e; } },
    { id: "eq", label: "Vernal & Autumnal Equinox", body: "sun", dec: function () { return 0; } },
    { id: "dec", label: "December Solstice", body: "sun", dec: function (e) { return -e; } },
    { id: "majN", label: "Major Lunar Standstill (northern)", body: "moon", dec: function (e) { return e + LUNAR_INC; } },
    { id: "majS", label: "Major Lunar Standstill (southern)", body: "moon", dec: function (e) { return -(e + LUNAR_INC); } },
    { id: "minN", label: "Minor Lunar Standstill (northern)", body: "moon", dec: function (e) { return e - LUNAR_INC; } },
    { id: "minS", label: "Minor Lunar Standstill (southern)", body: "moon", dec: function (e) { return -(e - LUNAR_INC); } }
  ];
  var st = { lat: 51.18, year: -2500, hor: 0, ev: "jun", rise: true, az: 49 };

  // Laskar et al. (1986) obliquity polynomial, valid about ±10,000 years from J2000; sinusoid beyond.
  function obliquity(y) {
    function lask(yy) {
      var U = (yy - 2000) / 10000, c = [23 + 26 / 60 + 21.448 / 3600, -4680.93, -1.55, 1999.25, -51.38, -249.67, -39.05, 7.12, 27.87, 5.79, 2.45];
      var e = c[0], p = 1;
      for (var i = 1; i < c.length; i++) { p *= U; e += c[i] * p / 3600; }
      return e;
    }
    if (y >= -10000) return lask(y);
    var s = function (yy) { return 23.2 + 1.1 * Math.cos(2 * Math.PI * (yy + 8200) / 41000); };
    return s(y) + (lask(-10000) - s(-10000));
  }
  // Rise azimuth (deg east of north) or null if the body never crosses the horizon at this latitude.
  function azimuth(dec, lat, hor, rise) {
    var h = (hor - 0.833) * D2R; // 0.5° refraction + ~0.27° semi-diameter, upper limb
    var phi = lat * D2R, d = dec * D2R;
    var c = (Math.sin(d) - Math.sin(phi) * Math.sin(h)) / (Math.cos(phi) * Math.cos(h));
    if (c > 1 || c < -1) return null;
    var A = Math.acos(c) * R2D;
    return rise ? A : 360 - A;
  }
  function yearLabel(y) { return y < 0 ? Math.abs(y).toLocaleString("en-US") + " BCE" : y + " CE"; }
  function fmt(x, n) { return x.toFixed(n === undefined ? 2 : n); }
  function norm(a) { a = a % 360; return a < 0 ? a + 360 : a; }
  function angDiff(a, b) { var d = norm(a - b); return d > 180 ? d - 360 : d; }
  function cur() { return EVENTS.filter(function (e) { return e.id === st.ev; })[0]; }
  function compute() {
    var ev = cur(), eps = obliquity(st.year), dec = ev.dec(eps);
    var A = azimuth(dec, st.lat, st.hor, st.rise);
    var eps0 = obliquity(2026), dec0 = ev.dec(eps0), A0 = azimuth(dec0, st.lat, st.hor, st.rise);
    return { ev: ev, eps: eps, dec: dec, A: A, eps0: eps0, dec0: dec0, A0: A0 };
  }

  // ---- build UI ----
  var el = {};
  function build() {
    var presets = $("mb-presets");
    SITES.forEach(function (s, i) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = s[0] + (s[1] !== null ? " " + s[1].toFixed(2) + "°" + (s[1] >= 0 ? "N" : "S") : "");
      b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      b.addEventListener("click", function () {
        if (s[1] !== null) { st.lat = s[1]; $("mb-lat").value = s[1]; }
        sync(); render();
      });
      presets.appendChild(b);
    });
    var sel = $("mb-event");
    EVENTS.forEach(function (e) { var o = document.createElement("option"); o.value = e.id; o.textContent = e.label; sel.appendChild(o); });
    sel.addEventListener("change", function () { st.ev = sel.value; render(); });
    $("mb-lat").addEventListener("input", function (e) { st.lat = +e.target.value; sync(); render(); });
    $("mb-year").addEventListener("input", function (e) { st.year = +e.target.value; render(); });
    $("mb-hor").addEventListener("input", function (e) { st.hor = +e.target.value; render(); });
    $("mb-az").addEventListener("input", function (e) { st.az = +e.target.value; render(); });
    $("mb-snap").addEventListener("click", function () { var r = compute(); if (r.A !== null) { st.az = r.A; render(); } });
    Array.prototype.forEach.call(document.querySelectorAll("#mb-rs button"), function (b) {
      b.addEventListener("click", function () { st.rise = b.dataset.rs === "rise"; render(); });
    });
    var svg = $("mb-svg"), drag = false;
    function setFromPointer(ev) {
      var r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 600 - 300, y = (ev.clientY - r.top) / r.height * 600 - 300;
      st.az = norm(Math.atan2(x, -y) * R2D); render();
    }
    svg.addEventListener("pointerdown", function (e) { drag = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} setFromPointer(e); e.preventDefault(); });
    svg.addEventListener("pointermove", function (e) { if (drag) setFromPointer(e); });
    svg.addEventListener("pointerup", function () { drag = false; });
    svg.addEventListener("pointercancel", function () { drag = false; });
    svg.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
      if (d) { st.az = norm(st.az + d * (e.shiftKey ? 5 : 0.5)); render(); e.preventDefault(); }
    });
  }
  function sync() {
    var near = -1;
    SITES.forEach(function (s, i) { if (s[1] !== null && Math.abs(s[1] - st.lat) < 0.005) near = i; });
    if (near < 0) near = SITES.length - 1;
    Array.prototype.forEach.call($("mb-presets").children, function (b, i) { b.setAttribute("aria-pressed", i === near ? "true" : "false"); });
  }
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function pt(az, r) { var a = az * D2R; return [300 + r * Math.sin(a), 300 - r * Math.cos(a)]; }

  function render() {
    var r = compute(), svg = $("mb-svg"), locked = false, diff = null;
    if (r.A !== null) { diff = angDiff(st.az, r.A); locked = Math.abs(diff) <= TOL; }
    $("mb-lat-out").textContent = Math.abs(st.lat).toFixed(2) + "° " + (st.lat >= 0 ? "N" : "S");
    $("mb-year-out").textContent = yearLabel(st.year);
    $("mb-hor-out").textContent = st.hor.toFixed(1) + "°";
    $("mb-az-out").textContent = fmt(st.az, 1) + "°";
    $("mb-az").value = st.az;
    Array.prototype.forEach.call(document.querySelectorAll("#mb-rs button"), function (b) { b.setAttribute("aria-pressed", (b.dataset.rs === "rise") === st.rise ? "true" : "false"); });
    var moon = r.ev.body === "moon";
    var beamCol = moon ? "#a9c7e8" : "#f1cf7a";
    svg.innerHTML = "";
    var defs = S("defs", {}, svg);
    var g = S("radialGradient", { id: "mb-bg", cx: "50%", cy: "50%", r: "50%" }, defs);
    S("stop", { offset: "0", "stop-color": "#151c2a" }, g); S("stop", { offset: "1", "stop-color": "#080c14" }, g);
    var lg = S("linearGradient", { id: "mb-beam", gradientUnits: "userSpaceOnUse", x1: pt(st.az, 285)[0], y1: pt(st.az, 285)[1], x2: "300", y2: "300" }, defs);
    S("stop", { offset: "0", "stop-color": beamCol, "stop-opacity": "0.95" }, lg); S("stop", { offset: "1", "stop-color": beamCol, "stop-opacity": "0.25" }, lg);
    S("circle", { cx: 300, cy: 300, r: 290, fill: "url(#mb-bg)", stroke: "#d4b46a", "stroke-opacity": "0.5", "stroke-width": 2 }, svg);
    S("circle", { cx: 300, cy: 300, r: 262, fill: "none", stroke: "#d4b46a", "stroke-opacity": "0.2" }, svg);
    for (var a = 0; a < 360; a += 5) {
      var major = a % 45 === 0, p1 = pt(a, 290), p2 = pt(a, major ? 270 : a % 15 === 0 ? 277 : 283);
      S("line", { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], stroke: "#d4b46a", "stroke-opacity": major ? 0.8 : 0.35 }, svg);
    }
    [["N", 0], ["E", 90], ["S", 180], ["W", 270]].forEach(function (c) {
      var p = pt(c[1], 244), t = S("text", { x: p[0], y: p[1] + 5, "text-anchor": "middle", fill: "#e8d5a3", "font-size": 16, "font-family": "Cinzel, serif" }, svg);
      t.textContent = c[0];
    });
    // all event markers (faint) on ring
    EVENTS.forEach(function (e) {
      var A = azimuth(e.dec(r.eps), st.lat, st.hor, st.rise);
      if (A === null) return;
      var p = pt(A, 290), sel = e.id === st.ev;
      S("circle", { cx: p[0], cy: p[1], r: sel ? 7 : 3.5, fill: e.body === "moon" ? "#a9c7e8" : "#f1cf7a", "fill-opacity": sel ? 1 : 0.5, stroke: sel ? "#fff" : "none" }, svg);
    });
    // beam
    var A0 = r.A;
    if (locked) {
      var o = pt(st.az, 288), w = 14, ang = (st.az + 90) * D2R, dx = Math.sin(ang) * w, dy = -Math.cos(ang) * w;
      S("polygon", { points: (o[0] + dx) + "," + (o[1] + dy) + " " + (o[0] - dx) + "," + (o[1] - dy) + " 300,300", fill: "url(#mb-beam)", opacity: 0.85 }, svg);
    }
    // passage / trilithon (rotated group)
    var gr = S("g", { transform: "rotate(" + st.az + " 300 300)" }, svg);
    S("line", { x1: 300, y1: 300, x2: 300, y2: 20, stroke: "#d4b46a", "stroke-opacity": 0.35, "stroke-dasharray": "4 5" }, gr);
    [-16, 16].forEach(function (x) { S("rect", { x: 300 + x - 7, y: 150, width: 14, height: 120, rx: 3, fill: "#2a3446", stroke: "#8a6f35", "stroke-width": 1.5 }, gr); });
    S("rect", { x: 270, y: 140, width: 60, height: 14, rx: 3, fill: "#2a3446", stroke: "#d4b46a" }, gr);
    S("path", { d: "M292 40 L300 12 L309 40 Z", fill: locked ? beamCol : "#8a6f35", stroke: "#e8d5a3" }, gr); // heel stone
    S("circle", { cx: 300, cy: 300, r: 5, fill: "#e8d5a3" }, svg);
    var hit = S("circle", { cx: 300, cy: 300, r: 290, fill: "transparent" }, svg); hit.style.cursor = "grab";
    // readouts
    var badge = $("mb-badge"), rd = $("mb-readout");
    badge.className = "mb-badge" + (locked ? " on" + (moon ? " moon" : "") : "");
    badge.textContent = r.A === null ? "NO RISE/SET AT THIS LATITUDE" : locked ? "ALIGNMENT LOCKED" : "off target by " + fmt(Math.abs(diff), 1) + "°";
    var rows = [["Obliquity ε(" + yearLabel(st.year) + ")", fmt(r.eps) + "°"],
      [moon ? "Lunar declination δ" : "Solar declination δ", (r.dec >= 0 ? "+" : "") + fmt(r.dec) + "°"]];
    if (r.A === null) rows.push(["Azimuth", "circumpolar or never rises"]);
    else {
      rows.push([(st.rise ? "Rise" : "Set") + " azimuth", fmt(r.A) + "°"]);
      rows.push(["Your passage", fmt(st.az, 1) + "°"]);
      if (r.A0 === null) rows.push(["Drift to 2026 CE", "event no longer occurs here"]);
      else {
        var dr = r.A0 - r.A; if (Math.abs(dr) > 180) dr -= 360 * Math.sign(dr);
        rows.push(["2026 CE azimuth", fmt(r.A0) + "°"]);
        rows.push(["Drift to 2026 CE", (dr >= 0 ? "+" : "") + fmt(dr) + "° ≈ " + fmt(Math.abs(dr) / SUN_DIAM, 1) + " solar diameters"]);
      }
    }
    rd.innerHTML = rows.map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + x[1] + "</dd></div>"; }).join("");
    $("mb-sr").textContent = badge.textContent + ". Passage azimuth " + fmt(st.az, 1) + " degrees.";
  }
  build(); sync(); render();
})();
