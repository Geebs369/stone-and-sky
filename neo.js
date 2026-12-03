/* Fire from Above: NEO close-approach tracker. Reads data/neo-snapshot.json (real NASA/JPL CAD results). */
(function () {
  "use strict";
  const root = document.getElementById("neo-tracker");
  if (!root) return;
  const LD_PER_AU = 149597870.7 / 384400, KM_PER_AU = 149597870.7;
  const list = root.querySelector("#neo-list"), detail = root.querySelector("#neo-detail"), stamp = root.querySelector("#neo-stamp"),
    strip = root.querySelector("#neo-strip"), seg = root.querySelectorAll("#neo-sort button");
  let rows = [], sel = 0, sortKey = "date";

  const fmt = function (n, d) { return n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }); };
  function nowJD() { return Date.now() / 86400000 + 2440587.5; }
  function when(r) {
    const d = r.jd - nowJD();
    if (d < -1) return Math.round(-d) + " days ago";
    if (d < 0) return "passed within the last day";
    if (d < 1) return "in " + Math.max(1, Math.round(d * 24)) + " hours";
    return "in " + fmt(d, 1) + " days";
  }
  function build(snap) {
    const f = snap.fields, ix = function (k) { return f.indexOf(k); };
    rows = snap.data.map(function (a) {
      return { des: a[ix("des")].trim(), jd: parseFloat(a[ix("jd")]), cd: a[ix("cd")], au: parseFloat(a[ix("dist")]), v: parseFloat(a[ix("v_rel")]), h: parseFloat(a[ix("h")]), diam: a[ix("diameter")] === null ? null : parseFloat(a[ix("diameter")]) };
    });
    rows.forEach(function (r) { r.ld = r.au * LD_PER_AU; r.km = r.au * KM_PER_AU; });
    const t = new Date(snap.fetched_at_utc);
    stamp.innerHTML = "Real data from the NASA/JPL <a href=\"" + snap.source_url + "\">Close Approach Data API</a>, fetched " +
      t.toISOString().slice(0, 16).replace("T", " ") + " UTC. Showing the next " + rows.length + " of " + snap.total_matching +
      " known approaches inside 0.05 AU (about 19.5 lunar distances). Browsers cannot call the JPL service directly, so this page reads a saved snapshot; the full live table is at <a href=\"" + snap.cneos_url + "\">NASA CNEOS</a>.";
    sorted();
    render();
  }
  function sorted() {
    const k = sortKey;
    rows.sort(function (a, b) { return k === "date" ? a.jd - b.jd : k === "dist" ? a.au - b.au : b.v - a.v; });
    if (sel >= rows.length) sel = 0;
  }
  function render() {
    list.innerHTML = "";
    rows.forEach(function (r, i) {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.className = "neo-row"; b.setAttribute("aria-pressed", i === sel ? "true" : "false");
      b.innerHTML = '<span class="neo-des">' + r.des + '</span><span class="neo-date">' + r.cd.slice(5, 11).replace("-", " ") + '</span><span class="neo-ld">' + fmt(r.ld, r.ld < 10 ? 1 : 0) + ' LD</span>';
      b.addEventListener("click", function () { sel = i; render(); });
      li.appendChild(b); list.appendChild(li);
    });
    drawStrip(); drawDetail();
  }
  function drawStrip() {
    // distance strip: Earth at left, Moon at 1 lunar distance, square-root scale out to 0.05 AU
    const W = 1000, H = 150, x0 = 56, x1 = 960, maxLD = 0.05 * LD_PER_AU;
    const X = function (ld) { return x0 + Math.sqrt(ld / maxLD) * (x1 - x0); };
    let s = '<line x1="' + x0 + '" y1="84" x2="' + x1 + '" y2="84" stroke="#d4b46a" stroke-opacity=".35"/>';
    [1, 5, 10, 19.5].forEach(function (t) { s += '<line x1="' + X(t) + '" y1="78" x2="' + X(t) + '" y2="90" stroke="#d4b46a" stroke-opacity=".5"/><text x="' + X(t) + '" y="112" class="neo-tick" text-anchor="middle">' + (t === 1 ? "Moon · 1 LD" : t === 19.5 ? "0.05 AU" : t + " LD") + "</text>"; });
    s += '<circle cx="' + x0 + '" cy="84" r="14" fill="#4f86c6"/><circle cx="' + x0 + '" cy="84" r="14" fill="none" stroke="#9cc4f0"/><text x="' + x0 + '" y="132" class="neo-tick" text-anchor="middle">Earth</text>';
    s += '<circle cx="' + X(1) + '" cy="84" r="5" fill="#cfcabb"/>';
    rows.forEach(function (r, i) {
      const x = X(r.ld), y = 84 - 26 - (i % 3) * 14, on = i === sel;
      s += '<g class="neo-pt' + (on ? " is-on" : "") + '" data-i="' + i + '" tabindex="0" role="button" aria-label="' + r.des + ', ' + fmt(r.ld, 1) + ' lunar distances"><line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="84" stroke="#e0a56a" stroke-opacity="' + (on ? 0.9 : 0.3) + '"/><circle cx="' + x + '" cy="' + y + '" r="' + (on ? 8 : 5) + '" fill="' + (on ? "#ffd27a" : "#e0a56a") + '"/>' + (on ? '<text x="' + Math.min(x, 900) + '" y="' + (y - 14) + '" class="neo-pt-label" text-anchor="middle">' + r.des + "</text>" : "") + "</g>";
    });
    strip.innerHTML = s;
    strip.querySelectorAll(".neo-pt").forEach(function (g) {
      const go = function () { sel = parseInt(g.getAttribute("data-i"), 10); render(); };
      g.addEventListener("click", go);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
  }
  function drawDetail() {
    const r = rows[sel], size = r.diam !== null
      ? "Measured diameter about " + fmt(r.diam, 3) + " km."
      : "No measured diameter is listed for this object. Its absolute magnitude H = " + fmt(r.h, 1) + " is the only size clue (a higher H means a fainter, generally smaller body).";
    const moon = r.ld < 1 ? "closer than the Moon (" + fmt(r.ld, 2) + " lunar distances)" : fmt(r.ld, 1) + " lunar distances, about " + fmt(r.ld, 1) + " times as far as the Moon";
    detail.innerHTML = '<h3>' + r.des + '</h3><dl class="facts"><div><dt>Closest approach</dt><dd>' + r.cd + ' (TDB, within about a minute of UTC) · ' + when(r) + '</dd></div>' +
      '<div><dt>Miss distance</dt><dd>' + moon + '; ' + fmt(r.km, 0) + ' km; ' + fmt(r.au, 4) + ' AU</dd></div>' +
      '<div><dt>Relative speed</dt><dd>' + fmt(r.v, 1) + ' km/s</dd></div><div><dt>Size</dt><dd>' + size + '</dd></div></dl>' +
      '<p class="od-note">A close approach is a flyby, not an impact. Every object listed here is on a computed path that misses Earth.</p>';
  }
  seg.forEach(function (b) {
    b.addEventListener("click", function () { sortKey = b.getAttribute("data-sort"); seg.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); const cur = rows[sel]; sorted(); sel = Math.max(0, rows.indexOf(cur)); render(); });
  });
  fetch("data/neo-snapshot.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(build).catch(function () {
    stamp.textContent = "The saved close-approach snapshot could not be loaded. See the live table at NASA CNEOS (cneos.jpl.nasa.gov/ca).";
    list.innerHTML = "";
  });
})();
