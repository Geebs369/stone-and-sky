/* Ancient Echoes — stylized world myth map, constellation-style arcs, motif filters */
(function () {
  "use strict";
  const SNS = window.SNS;

  const MOTIFS = [
    ["flood", "Great Flood"], ["fire", "Sky Fire / Darkness"], ["ark", "Warning / Ark"], ["cyclic", "Cyclic Ages"], ["winter", "Long Winter"]
  ];
  const TRAD = [
    { id: "gilgamesh", name: "Mesopotamia", text: "Gilgamesh & Atrahasis", x: 622, y: 142, motifs: ["flood", "ark"], lab: { dx: -6, dy: 24, a: "middle" } },
    { id: "genesis", name: "Levant", text: "Genesis Flood", x: 583, y: 125, motifs: ["flood", "ark"], lab: { dx: 0, dy: -18, a: "middle" } },
    { id: "atlantis", name: "Mediterranean", text: "Plato & Atlantis", x: 512, y: 124, motifs: ["flood", "fire", "cyclic"], lab: { dx: -14, dy: 22, a: "end" } },
    { id: "yugas", name: "India", text: "Matsya & the Yugas", x: 709, y: 168, motifs: ["cyclic", "flood", "ark"], lab: { dx: 16, dy: 5, a: "start" } },
    { id: "hopi", name: "American Southwest", text: "Hopi Four Worlds", x: 170, y: 128, motifs: ["cyclic", "fire", "flood"], lab: { dx: 16, dy: 5, a: "start" } },
    { id: "ragnarok", name: "Scandinavia", text: "Fimbulwinter & Ragnarök", x: 520, y: 52, motifs: ["winter", "fire", "cyclic", "flood"], lab: { dx: 16, dy: 5, a: "start" } }
  ];
  const MOT = {}; MOTIFS.forEach(function (m) { MOT[m[0]] = m[1]; });

  function shared(a, b) { return a.motifs.filter(function (m) { return b.motifs.indexOf(m) >= 0; }); }

  function init() {
    const root = SNS.$("#myth-map");
    if (!root) return;
    const svg = SNS.$("#myth-svg"), info = SNS.$("#myth-info"), tradBtns = SNS.$("#myth-trads"), pills = SNS.$("#motif-pills"), count = SNS.$("#motif-count");
    const NS = "http://www.w3.org/2000/svg";
    svg.setAttribute("viewBox", "0 -40 1000 430");
    svg.innerHTML = '<defs><radialGradient id="pinglow"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe3a0" stop-opacity="0"/></radialGradient></defs>';
    const img = SNS.svgEl("image", { href: "assets/worldmap-dots.svg", x: 0, y: 0, width: 1000, height: 388.6, opacity: 0.55 });
    svg.appendChild(img);
    // faint graticule
    const grat = SNS.svgEl("g", { stroke: "#d4b46a", "stroke-opacity": 0.07, fill: "none" });
    for (let x = 0; x <= 1000; x += 125) grat.appendChild(SNS.svgEl("line", { x1: x, y1: -20, x2: x, y2: 388 }));
    for (let y = 0; y <= 388; y += 97) grat.appendChild(SNS.svgEl("line", { x1: 0, y1: y, x2: 1000, y2: y }));
    svg.appendChild(grat);
    const arcsG = SNS.svgEl("g"), pinsG = SNS.svgEl("g");
    svg.appendChild(arcsG); svg.appendChild(pinsG);

    const pinNodes = {};
    TRAD.forEach(function (t) {
      const g = SNS.svgEl("g", { class: "pin", tabindex: "0", role: "button", "aria-label": t.name + ": " + t.text, "data-id": t.id, transform: "translate(" + t.x + " " + t.y + ")" });
      g.innerHTML = '<circle class="pin-hit" r="22" fill="transparent"/><circle class="pin-glow" r="16" fill="url(#pinglow)"/><circle class="pin-ring" r="8" fill="none" stroke="#ffe3a0" stroke-width="1.4"/><circle class="pin-core" r="4.2" fill="#ffe3a0"/>' +
        '<text class="pin-label" x="' + t.lab.dx + '" y="' + t.lab.dy + '" text-anchor="' + t.lab.a + '">' + t.name + "</text>";
      g.addEventListener("click", function () { selectTrad(t.id, true); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectTrad(t.id, true); } });
      pinsG.appendChild(g); pinNodes[t.id] = g;
    });

    tradBtns.innerHTML = TRAD.map(function (t) { return '<button type="button" data-id="' + t.id + '" aria-pressed="false">' + t.name + "</button>"; }).join("");
    SNS.$$("button", tradBtns).forEach(function (b) { b.addEventListener("click", function () { selectTrad(b.getAttribute("data-id"), true); }); });

    pills.innerHTML = '<button type="button" data-m="all" aria-pressed="true">All</button>' + MOTIFS.map(function (m) { return '<button type="button" data-m="' + m[0] + '" aria-pressed="false">' + m[1] + "</button>"; }).join("");
    const pillBtns = SNS.$$("button", pills);

    // motif chips on every entry
    const entries = {};
    TRAD.forEach(function (t) {
      const art = document.getElementById(t.id); if (!art) return;
      entries[t.id] = art;
      const head = SNS.$(".entry-head", art);
      const row = SNS.el("div", { class: "motifs" }, '<span class="motifs-label">Motifs</span>' + t.motifs.map(function (m) { return '<button type="button" class="motif" data-m="' + m + '">' + MOT[m] + "</button>"; }).join(""));
      head.appendChild(row);
      SNS.$$("button", row).forEach(function (b) { b.addEventListener("click", function () { setFilter(b.getAttribute("data-m")); }); });
    });

    let filter = "all", selected = null;
    function arc(a, b, strong) {
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dist = Math.hypot(a.x - b.x, a.y - b.y);
      const cy = Math.max(-34, Math.min(a.y, b.y) - dist * 0.17 - 10);
      const p = SNS.svgEl("path", { d: "M" + a.x + " " + a.y + " Q" + mx + " " + cy + " " + b.x + " " + b.y, class: "arc" + (strong ? " is-strong" : ""), fill: "none" });
      return p;
    }
    function drawArcs() {
      arcsG.innerHTML = "";
      if (selected) {
        const s = TRAD.filter(function (t) { return t.id === selected; })[0];
        TRAD.forEach(function (t) {
          if (t === s) return;
          const sh = shared(s, t).filter(function (m) { return filter === "all" || m === filter; });
          if (!sh.length) return;
          const p = arc(s, t, true); p.style.strokeWidth = (1 + sh.length * 0.7) + "px"; arcsG.appendChild(p);
        });
      } else if (filter !== "all") {
        const m = TRAD.filter(function (t) { return t.motifs.indexOf(filter) >= 0; });
        for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) arcsG.appendChild(arc(m[i], m[j], false));
      }
    }
    function selectTrad(id, scroll) {
      const t = TRAD.filter(function (x) { return x.id === id; })[0];
      if (filter !== "all" && t.motifs.indexOf(filter) < 0) { filter = "all"; applyFilter(); }
      selected = id;
      Object.keys(pinNodes).forEach(function (k) { pinNodes[k].classList.toggle("is-sel", k === id); });
      SNS.$$("button", tradBtns).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-id") === id ? "true" : "false"); });
      drawArcs();
      const links = TRAD.filter(function (o) { return o !== t && shared(t, o).length; }).map(function (o) { return o.name + " (" + shared(t, o).map(function (m) { return MOT[m].toLowerCase(); }).join(", ") + ")"; });
      info.innerHTML = '<p class="detail-kicker">' + t.name + "</p><h3>" + t.text + '</h3><p class="mi-motifs">' + t.motifs.map(function (m) { return '<span class="chip chip-motif">' + MOT[m] + "</span>"; }).join(" ") + "</p><p>Shares motifs with: " + links.join("; ") + ".</p>" +
        '<p class="mi-foot">Shared motifs are a map of resemblance, not of influence or a single origin.</p>';
      SNS.$$(".entry", document).forEach(function (a) { a.classList.toggle("is-focus", a.id === id); });
      if (scroll && entries[id]) {
        entries[id].scrollIntoView({ behavior: SNS.reduced ? "auto" : "smooth", block: "start" });
        entries[id].setAttribute("tabindex", "-1"); try { entries[id].focus({ preventScroll: true }); } catch (e) { /* ok */ }
      }
    }
    function applyFilter() {
      pillBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-m") === filter ? "true" : "false"); });
      let n = 0;
      TRAD.forEach(function (t) {
        const ok = filter === "all" || t.motifs.indexOf(filter) >= 0; if (ok) n++;
        if (entries[t.id]) entries[t.id].hidden = !ok;
        pinNodes[t.id].classList.toggle("is-off", !ok);
        const b = SNS.$('button[data-id="' + t.id + '"]', tradBtns); if (b) b.classList.toggle("is-off", !ok);
      });
      SNS.$$(".motif", document).forEach(function (m) { m.classList.toggle("is-on", filter !== "all" && m.getAttribute("data-m") === filter); });
      count.textContent = "Showing " + n + " of " + TRAD.length + " traditions" + (filter === "all" ? "" : " with the motif “" + MOT[filter] + "”");
    }
    function setFilter(m) {
      filter = m; selected = null;
      SNS.$$(".entry", document).forEach(function (a) { a.classList.remove("is-focus"); });
      Object.keys(pinNodes).forEach(function (k) { pinNodes[k].classList.remove("is-sel"); });
      SNS.$$("button", tradBtns).forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
      applyFilter(); drawArcs();
      info.innerHTML = m === "all"
        ? '<p class="detail-kicker">Stylized world map</p><h3>Tap a pin to follow its threads</h3><p>Each glowing pin is a tradition. Select one to see arcs to the traditions that share its motifs, and to jump to its entry below.</p>'
        : '<p class="detail-kicker">Motif · ' + MOT[m] + '</p><h3>' + TRAD.filter(function (t) { return t.motifs.indexOf(m) >= 0; }).length + ' traditions share this motif</h3><p>The arcs connect every tradition on the map that carries it. Resemblance is not proof of a common source.</p>';
    }
    pillBtns.forEach(function (b) { b.addEventListener("click", function () { setFilter(b.getAttribute("data-m")); }); });
    setFilter("all");
  }
  document.addEventListener("DOMContentLoaded", init);
})();
