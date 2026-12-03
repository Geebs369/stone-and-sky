/* Ice-Core Climate & Sea-Level vs. Precession — dual-track paleoclimate chart. No dependencies. */
(function () {
  "use strict";
  var root = document.getElementById("ice-core-pulse");
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var NS = "http://www.w3.org/2000/svg";
  var Y0 = -20000, Y1 = 2026;
  // Smoothed representative anchors (year CE, value). Not raw data points.
  var TEMP = [[-20000, -15], [-17500, -14.5], [-15000, -13], [-13500, -11.5], [-12800, -10.5], [-12650, -3], [-12000, -4.5], [-11000, -4], [-10850, -11.5], [-10300, -12.5], [-9750, -11.5], [-9650, -1.5], [-9000, -0.8], [-8300, -0.2], [-6350, 0.3], [-6200, -2.6], [-6050, 0.5], [-5500, 1.0], [-4500, 1.2], [-3000, 0.6], [-2200, 0.2], [-1000, -0.6], [0, -0.3], [900, 0.1], [1450, -0.5], [1700, -1.2], [1850, -0.8], [2000, 0], [2026, 0.2]];
  var SEA = [[-20000, -125], [-17000, -121], [-15000, -112], [-13500, -102], [-12700, -96], [-12100, -76], [-11000, -72], [-10000, -61], [-9500, -57], [-9000, -44], [-8000, -31], [-7000, -19], [-6000, -12], [-5000, -6], [-4000, -2], [-3000, -0.8], [-1000, -0.3], [0, -0.1], [2026, 0]];
  var AGES = [["Capricornus", 299.7], ["Sagittarius", 266.6], ["Scorpius", 241], ["Libra", 218], ["Virgo", 174], ["Leo", 138], ["Cancer", 118], ["Gemini", 90.4], ["Taurus", 53.5], ["Aries", 29.1], ["Pisces", 351.6]];
  var AGE_COL = ["#6f7fa6", "#7a6aa6", "#a66a7a", "#a68a5a", "#d5c9a0", "#e8d5a3", "#8fc9bc", "#7fb0d4", "#c6a35a", "#e0a56a", "#8fa8d8"];
  var EVENTS = [
    { y: -19000, t: "Last Glacial Maximum", d: "c. 19,000 BCE", tr: "temp", solid: "Ice sheets reach maximum extent; global sea level sits roughly 120–130 m below today (Clark et al. 2009). Greenland is about 15 °C colder than the Holocene baseline. Continental shelves such as Sundaland, Sahul, Beringia and Doggerland are dry land.", leap: "That a globally advanced ice-age civilization lived on those now-drowned shelves. No settlements, tools or cities have been recovered from them to support it; the shelves hold ordinary hunter-gatherer archaeology where it has been explored." },
    { y: -12600, t: "Meltwater Pulse 1A", d: "c. 12,600 BCE (≈14.6 ka)", tr: "sea", solid: "Coral records at Barbados and Tahiti (Fairbanks 1989; Deschamps et al. 2012) show roughly 14–20 m of rise in about 350–500 years, probably from collapsing ice sheets. Shorelines on flat shelves could retreat many kilometres in a lifetime.", leap: "That one catastrophic worldwide “deluge” ended a lost civilization in a single event. The pulse was fast for geology but still multi-generational: several metres per century." },
    { y: -10900, t: "Younger Dryas Onset", d: "c. 10,900 BCE · Age of Leo (IAU)", tr: "temp", solid: "Greenland cools about 8–10 °C within decades and stays cold for about 1,200 years (Alley 2000). The leading explanation is a freshwater pulse from glacial Lake Agassiz that weakened Atlantic overturning circulation.", leap: "The Younger Dryas Impact Hypothesis: a comet fragment, tied to the Taurid stream, triggered it. Nanodiamond and platinum-spike evidence is disputed, and many replication attempts disagree. See Fire from Above." },
    { y: -9600, t: "Göbekli Tepe Monumental Phase", d: "c. 9600 BCE · Younger Dryas ends", tr: "temp", solid: "Radiocarbon dates place the earliest enclosures at about 9600–8200 BCE, built by hunter-gatherers as Greenland warmed abruptly by roughly 10 °C. It is the oldest known monumental architecture.", leap: "That the site memorialises an impact or encodes a cosmic catastrophe. Pillar 43’s carvings are real; reading them as a dated star chart is speculation." },
    { y: -9300, t: "Meltwater Pulse 1B & Flooding of Doggerland / the Gulf", d: "c. 9,300–6,200 BCE", tr: "sea", solid: "Sea level climbs roughly 40 m between about 9500 and 7000 BCE. The North Sea’s Doggerland shrinks to an island by about 6500 BCE and is overrun by about 6200 BCE (helped by the Storegga tsunami); the Persian Gulf basin floods about 8000–6000 BCE.", leap: "That these floods sit behind the world’s flood myths as direct memory. Oral tradition rarely survives 8,000 years intact; the link is plausible for some local stories and unproven for most." },
    { y: -6200, t: "8.2 ka Cooling Event", d: "c. 6200 BCE", tr: "temp", solid: "A roughly 150-year cold dip (about 2–3 °C in Greenland) after the final drainage of Lakes Agassiz and Ojibway into Hudson Bay, with about 0.4 m of sea-level jump (Barber et al. 1999).", leap: "That it triggered a specific migration or the “Black Sea flood.” Some Near-Eastern settlement shifts coincide with it; a direct cause is debated." },
    { y: -3150, t: "Rise of Sumer & Dynastic Egypt", d: "c. 3300–3000 BCE · Age of Taurus", tr: "temp", solid: "After the Holocene Thermal Maximum, drying of the Sahara and stable river floodplains concentrate people along the Nile and the Tigris–Euphrates. Writing, cities and the first Egyptian state arise.", leap: "That a surviving ice-age remnant seeded these civilizations. The record shows gradual local development from Neolithic roots, with no gap for an outside source." },
    { y: -2200, t: "4.2 ka Megadrought", d: "c. 2200 BCE", tr: "temp", solid: "A multi-century aridification event documented in Mesopotamian, Egyptian, Indus and Chinese records coincides with the collapse of the Akkadian Empire and the Egyptian Old Kingdom (Weiss et al. 1993).", leap: "That a Taurid impact or comet airburst caused it. Climate cycles of the monsoon and North Atlantic explain much of it without an impactor." },
    { y: -1600, t: "Thera / Santorini Eruption", d: "c. 1600 BCE", tr: "temp", solid: "A very large Aegean eruption, radiocarbon-dated near 1600 BCE and tree-ring-linked to a short northern cooling. It devastated Minoan coastal sites.", leap: "That it is the seed of Atlantis. Plato’s account is a literary tale set 9,000 years before Solon; Thera is at best an echo." }
  ];
  var state = { y: -9600, layers: { temp: true, sea: true, ins: false, pins: true }, ev: null };

  function interp(a, y) {
    if (y <= a[0][0]) return a[0][1];
    for (var i = 1; i < a.length; i++) if (y <= a[i][0]) { var u = (y - a[i - 1][0]) / (a[i][0] - a[i - 1][0]); return a[i - 1][1] + u * (a[i][1] - a[i - 1][1]); }
    return a[a.length - 1][1];
  }
  function obliquity(y) {
    function lask(yy) {
      var U = (yy - 2000) / 10000, c = [23 + 26 / 60 + 21.448 / 3600, -4680.93, -1.55, 1999.25, -51.38, -249.67, -39.05, 7.12, 27.87, 5.79, 2.45], e = c[0], p = 1;
      for (var i = 1; i < c.length; i++) { p *= U; e += c[i] * p / 3600; }
      return e;
    }
    if (y >= -10000) return lask(y);
    var s = function (yy) { return 23.2 + 1.1 * Math.cos(2 * Math.PI * (yy + 8200) / 41000); };
    return s(y) + (lask(-10000) - s(-10000));
  }
  // Schematic 65°N summer insolation anomaly (W/m²): obliquity + precession terms; not a full Berger solution.
  function insol(y) { return 25 * (obliquity(y) - 23.44) + 32 * (Math.cos(2 * Math.PI * (y + 9000) / 23000) - Math.cos(2 * Math.PI * (2000 + 9000) / 23000)); }
  function lonAt(y) { return (((2000 - y) * 0.0139697) % 360 + 360) % 360; }
  function ageIdx(y) {
    var L = lonAt(y), best = 0;
    // pick the IAU constellation whose start longitude is the greatest not exceeding L (wrap for Pisces)
    var sorted = AGES.map(function (a, i) { return [a[1], i]; }).sort(function (a, b) { return a[0] - b[0] });
    var res = sorted[sorted.length - 1][1];
    for (var i = 0; i < sorted.length; i++) if (sorted[i][0] <= L) res = sorted[i][1];
    return res;
  }
  function yl(y) { return y < 0 ? Math.abs(Math.round(y)).toLocaleString("en-US") + " BCE" : Math.round(y) + " CE"; }

  var W = 900, H = 520, L = 56, R = 52, bandY = 14, bandH = 26, t1 = [60, 215], t2 = [235, 400], insY = [425, 480];
  function X(y) { return L + (y - Y0) / (Y1 - Y0) * (W - L - R); }
  function Yinv(x) { return Y0 + (x - L) / (W - L - R) * (Y1 - Y0); }
  function S(tag, attrs, parent, txt) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (txt !== undefined) n.textContent = txt; if (parent) parent.appendChild(n); return n; }
  function path(a, f) { var d = ""; for (var y = Y0; y <= Y1; y += 25) d += (d ? "L" : "M") + X(y).toFixed(1) + " " + f(interp(a, y)).toFixed(1); return d; }

  var svg = $("ic-svg"), cursor;
  function draw() {
    svg.innerHTML = "";
    var bot = state.layers.ins ? insY[1] : t2[1]; H = bot + 45;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var tf = function (v) { return t1[1] - (v + 16) / 18 * (t1[1] - t1[0]); };       // -16..2 °C
    var sf = function (v) { return t2[1] - (v + 130) / 135 * (t2[1] - t2[0]); };    // -130..5 m
    S("rect", { x: 0, y: 0, width: W, height: H, fill: "#0b111b" }, svg);
    // age bands
    var bounds = [];
    for (var y = Y0; y <= Y1; y += 10) { var i = ageIdx(y); if (!bounds.length || bounds[bounds.length - 1].i !== i) bounds.push({ i: i, s: y }); }
    bounds.forEach(function (b, k) {
      var e = k + 1 < bounds.length ? bounds[k + 1].s : Y1, x0 = X(b.s), x1 = X(e);
      S("rect", { x: x0, y: bandY, width: x1 - x0, height: bandH, fill: AGE_COL[b.i], "fill-opacity": 0.35 }, svg);
      S("rect", { x: x0, y: 40, width: x1 - x0, height: bot - 40, fill: AGE_COL[b.i], "fill-opacity": k % 2 ? 0.05 : 0.02 }, svg);
      if (x1 - x0 > 46) S("text", { x: (x0 + x1) / 2, y: bandY + 17, "text-anchor": "middle", "font-size": 11, fill: "#f3ebd8", "font-family": "Cinzel, serif" }, svg, AGES[b.i][0]);
    });
    S("text", { x: L, y: 10, "font-size": 9, fill: "#8e8676" }, svg, "Vernal-equinox constellation (IAU)");
    // axes
    [[-20000], [-15000], [-10000], [-5000], [0]].forEach(function (a) {
      S("line", { x1: X(a[0]), y1: 40, x2: X(a[0]), y2: bot + 4, stroke: "#d4b46a", "stroke-opacity": 0.15 }, svg);
      S("text", { x: X(a[0]), y: bot + 20, "text-anchor": "middle", "font-size": 11, fill: "#c6beab" }, svg, a[0] === 0 ? "1 CE" : Math.abs(a[0]) / 1000 + "k BCE");
    });
    S("text", { x: L, y: 56, "font-size": 10, fill: "#8fc9bc" }, svg, "Greenland ΔT (°C vs. modern)");
    S("text", { x: L, y: 232, "font-size": 10, fill: "#7fb0d4" }, svg, "Global sea level (m vs. modern)");
    [-15, -10, -5, 0].forEach(function (v) { S("text", { x: L - 6, y: tf(v) + 3, "text-anchor": "end", "font-size": 9, fill: "#8e8676" }, svg, v); S("line", { x1: L, x2: W - R, y1: tf(v), y2: tf(v), stroke: "#fff", "stroke-opacity": v === 0 ? 0.25 : 0.06 }, svg); });
    [-120, -80, -40, 0].forEach(function (v) { S("text", { x: L - 6, y: sf(v) + 3, "text-anchor": "end", "font-size": 9, fill: "#8e8676" }, svg, v); S("line", { x1: L, x2: W - R, y1: sf(v), y2: sf(v), stroke: "#fff", "stroke-opacity": v === 0 ? 0.25 : 0.06 }, svg); });
    if (state.layers.temp) S("path", { d: path(TEMP, tf), fill: "none", stroke: "#8fc9bc", "stroke-width": 2.2, "stroke-linejoin": "round" }, svg);
    if (state.layers.sea) S("path", { d: path(SEA, sf), fill: "none", stroke: "#7fb0d4", "stroke-width": 2.2 }, svg);
    if (state.layers.ins) {
      var d = ""; for (var yy = Y0; yy <= Y1; yy += 50) d += (d ? "L" : "M") + X(yy).toFixed(1) + " " + (insY[1] - (insole(yy) + 40) / 80 * (insY[1] - insY[0])).toFixed(1);
      S("text", { x: L, y: insY[0] - 4, "font-size": 10, fill: "#e0a56a" }, svg, "65°N summer insolation anomaly (W/m², schematic) + obliquity");
      S("path", { d: d, fill: "none", stroke: "#e0a56a", "stroke-width": 2 }, svg);
      var d2 = ""; for (yy = Y0; yy <= Y1; yy += 50) d2 += (d2 ? "L" : "M") + X(yy).toFixed(1) + " " + (insY[1] - (obliquity(yy) - 22.5) / 2 * (insY[1] - insY[0])).toFixed(1);
      S("path", { d: d2, fill: "none", stroke: "#e8d5a3", "stroke-width": 1.4, "stroke-dasharray": "5 4" }, svg);
    }
    if (state.layers.pins) EVENTS.forEach(function (e, i) {
      var cy = e.tr === "sea" ? sf(interp(SEA, e.y)) : tf(interp(TEMP, e.y)), g = S("g", { "class": "ic-pin" + (state.ev === i ? " on" : ""), tabindex: 0, role: "button", "aria-label": e.t + ", " + e.d, "data-i": i }, svg);
      S("circle", { cx: X(e.y), cy: cy, r: 12, fill: "transparent" }, g);
      S("circle", { cx: X(e.y), cy: cy, r: state.ev === i ? 7 : 5, fill: state.ev === i ? "#e8d5a3" : "#d4b46a", stroke: "#0b111b", "stroke-width": 2 }, g);
      S("text", { x: X(e.y), y: cy + 3.5, "text-anchor": "middle", "font-size": 8, fill: "#0b111b", "font-weight": 700, "pointer-events": "none" }, g, i + 1);
    });
    cursor = S("g", { "class": "ic-cursor" }, svg);
    S("line", { id: "ic-cl", x1: 0, x2: 0, y1: 40, y2: bot + 4, stroke: "#f3ebd8", "stroke-width": 1.5 }, cursor);
    S("rect", { x: -9, y: bot + 27, width: 18, height: 12, rx: 3, fill: "#f3ebd8" }, cursor);
    S("rect", { x: 0, y: 0, width: W, height: H, fill: "transparent", id: "ic-hit" }, svg).style.cursor = "ew-resize";
    // pins above hit rect
    Array.prototype.forEach.call(svg.querySelectorAll(".ic-pin"), function (p) { svg.appendChild(p); });
    updateCursor();
  }
  function insole(y) { return insol(y); }
  function updateCursor() {
    var x = X(state.y);
    document.getElementById("ic-cl").setAttribute("x1", x); document.getElementById("ic-cl").setAttribute("x2", x);
    cursor.setAttribute("transform", "translate(" + 0 + ",0)");
    cursor.lastChild.setAttribute("x", x - 9);
    var t = interp(TEMP, state.y), s = interp(SEA, state.y);
    $("ic-yr").textContent = yl(state.y);
    $("ic-dt").textContent = (t > 0 ? "+" : "") + t.toFixed(1) + " °C";
    $("ic-sl").textContent = (-s).toFixed(1) + " m below modern";
    $("ic-con").textContent = AGES[ageIdx(state.y)][0];
    $("ic-ob").textContent = obliquity(state.y).toFixed(2) + "°";
    $("ic-slider").value = state.y;
  }
  function setFromPointer(e) {
    var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W;
    state.y = Math.max(Y0, Math.min(Y1, Yinv(x))); updateCursor();
  }
  function showEvent(i) {
    state.ev = i; var e = EVENTS[i];
    $("ic-card").hidden = false;
    $("ic-card").innerHTML = "<h3>" + (i + 1) + ". " + e.t + "</h3><p class=\"ic-date\">" + e.d + "</p><div class=\"ic-two\"><div class=\"panel solid\"><h3>Solid Ground</h3><p>" + e.solid + "</p></div><div class=\"panel leap\"><h3>The Leap</h3><p>" + e.leap + "</p></div></div>";
    state.y = e.y; draw();
  }
  var drag = false;
  svg.addEventListener("pointerdown", function (e) {
    var pin = e.target.closest && e.target.closest(".ic-pin");
    if (pin) { showEvent(+pin.getAttribute("data-i")); e.preventDefault(); return; }
    drag = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} setFromPointer(e); e.preventDefault();
  });
  svg.addEventListener("pointermove", function (e) { if (drag) setFromPointer(e); });
  svg.addEventListener("pointerup", function () { drag = false; });
  svg.addEventListener("pointercancel", function () { drag = false; });
  svg.addEventListener("keydown", function (e) {
    var pin = e.target.closest && e.target.closest(".ic-pin");
    if (pin && (e.key === "Enter" || e.key === " ")) { showEvent(+pin.getAttribute("data-i")); e.preventDefault(); }
  });
  $("ic-slider").addEventListener("input", function (e) { state.y = +e.target.value; updateCursor(); });
  Array.prototype.forEach.call(document.querySelectorAll("#ic-layers button"), function (b) {
    b.addEventListener("click", function () { var k = b.dataset.l; state.layers[k] = !state.layers[k]; b.setAttribute("aria-pressed", state.layers[k] ? "true" : "false"); draw(); });
  });
  draw();
  showEvent(3);
})();
