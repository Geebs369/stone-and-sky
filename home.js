/* Stone & Sky — home: animated hero sky, Deep-Time Scrubber + timeline, Draw a Leap */
(function () {
  "use strict";
  const SNS = window.SNS;

  /* ---------- Hero sky canvas ---------- */
  function initHeroSky() {
    const hero = SNS.$(".hero");
    if (!hero) return;
    const cv = SNS.el("canvas", { class: "hero-sky", "aria-hidden": "true" });
    hero.insertBefore(cv, hero.firstChild);
    const ctx = cv.getContext("2d");
    let w = 0, h = 0, dpr = 1, stars = [], links = [], raf = 0, running = false, meteor = null, nextMeteor = 4000;
    let seed = 20261201;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }

    function build() {
      const r = hero.getBoundingClientRect();
      w = Math.max(320, Math.round(r.width)); h = Math.max(240, Math.round(r.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      cv.style.width = w + "px"; cv.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed = 20261201;
      const cx = w * 0.5, cy = h * 0.42, maxR = Math.hypot(w, h) * 0.62;
      const n = Math.max(70, Math.min(170, Math.round(w * h / 7500)));
      stars = [];
      for (let i = 0; i < n; i++) {
        const rr = Math.sqrt(rnd()) * maxR, th = rnd() * Math.PI * 2;
        stars.push({ rr: rr, th: th, s: 0.5 + rnd() * rnd() * 1.9, a: 0.25 + rnd() * 0.6, ph: rnd() * 6.28, sp: 0.4 + rnd() * 1.4, cx: cx, cy: cy, bright: false });
      }
      // Pick brighter stars and link each to its nearest neighbours: a few constellation-like figures.
      const picks = stars.filter(function (s, i) { return i % 4 === 0; });
      picks.forEach(function (s) { s.bright = true; s.s = Math.max(s.s, 1.3); s.a = Math.max(s.a, 0.7); });
      links = [];
      picks.forEach(function (a, i) {
        let best = [], ax = a.cx + a.rr * Math.cos(a.th), ay = a.cy + a.rr * Math.sin(a.th);
        picks.forEach(function (b, j) {
          if (i === j) return;
          const bx = b.cx + b.rr * Math.cos(b.th), by = b.cy + b.rr * Math.sin(b.th);
          const d = Math.hypot(ax - bx, ay - by);
          if (d < Math.min(150, w * 0.2)) best.push([d, j]);
        });
        best.sort(function (p, q) { return p[0] - q[0]; });
        best.slice(0, 1 + (i % 2)).forEach(function (p) { if (i < p[1]) links.push([i, p[1]]); });
      });
      links.forEach(function (l) { l.push(rnd() * 6.28); });
      links._picks = picks;
    }

    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      const rot = SNS.reduced ? 0 : t * 0.00000125;   // one turn in ~80 minutes
      function pos(s) { const a = s.th + rot; return [s.cx + s.rr * Math.cos(a), s.cy + s.rr * Math.sin(a) * 0.82]; }
      // faint pole rings
      ctx.strokeStyle = "rgba(212,180,106,0.06)"; ctx.lineWidth = 1;
      [0.18, 0.34, 0.52].forEach(function (f) { ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.42, w * f, w * f * 0.82, 0, 0, 6.2832); ctx.stroke(); });
      const picks = links._picks || [];
      links.forEach(function (l) {
        const a = pos(picks[l[0]]), b = pos(picks[l[1]]);
        const al = 0.10 + 0.07 * Math.sin(t * 0.0007 + l[2]);
        ctx.strokeStyle = "rgba(232,213,163," + al.toFixed(3) + ")";
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      });
      stars.forEach(function (s) {
        const p = pos(s);
        if (p[0] < -4 || p[0] > w + 4 || p[1] < -4 || p[1] > h + 4) return;
        const tw = SNS.reduced ? 1 : 0.72 + 0.28 * Math.sin(t * 0.001 * s.sp + s.ph);
        ctx.fillStyle = "rgba(243,235,216," + (s.a * tw).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(p[0], p[1], s.s, 0, 6.2832); ctx.fill();
        if (s.bright) {
          ctx.strokeStyle = "rgba(232,213,163," + (0.35 * tw).toFixed(3) + ")";
          ctx.beginPath(); ctx.moveTo(p[0] - s.s * 3, p[1]); ctx.lineTo(p[0] + s.s * 3, p[1]);
          ctx.moveTo(p[0], p[1] - s.s * 3); ctx.lineTo(p[0], p[1] + s.s * 3); ctx.stroke();
        }
      });
      if (!SNS.reduced) {
        if (!meteor && t > nextMeteor) {
          meteor = { x: w * (0.15 + Math.random() * 0.7), y: h * (0.05 + Math.random() * 0.3), t0: t, dx: 1, dy: 0.55 };
          nextMeteor = t + 7000 + Math.random() * 6000;
        }
        if (meteor) {
          const k = (t - meteor.t0) / 900;
          if (k > 1) meteor = null; else {
            const x = meteor.x + k * 220 * meteor.dx, y = meteor.y + k * 220 * meteor.dy;
            const g = ctx.createLinearGradient(x, y, x - 90 * meteor.dx, y - 90 * meteor.dy);
            g.addColorStop(0, "rgba(255,240,205," + (0.85 * (1 - k)).toFixed(3) + ")"); g.addColorStop(1, "rgba(255,240,205,0)");
            ctx.strokeStyle = g; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 90 * meteor.dx, y - 90 * meteor.dy); ctx.stroke(); ctx.lineWidth = 1;
          }
        }
      }
    }

    function loop(t) { if (!running) return; draw(t); raf = requestAnimationFrame(loop); }
    function start() { if (running || SNS.reduced || document.hidden) return; running = true; raf = requestAnimationFrame(loop); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    build(); draw(0);
    let visible = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(hero);
    } else start();
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : (visible && start()); });
    let rt = 0;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { build(); draw(performance.now()); }, 150); });
    start();
  }

  /* ---------- Timeline + Scrubber ---------- */
  const SEG = [[-12000, -4000, 0, 13], [-4000, -2000, 13, 24], [-2000, -200, 24, 50], [-200, 1700, 50, 66], [1700, 2500, 66, 100]];
  function yearToPct(y) {
    if (y <= SEG[0][0]) return 0;
    if (y >= SEG[SEG.length - 1][1]) return 100;
    for (let i = 0; i < SEG.length; i++) {
      const s = SEG[i];
      if (y >= s[0] && y <= s[1]) return s[2] + (y - s[0]) / (s[1] - s[0]) * (s[3] - s[2]);
    }
    return 0;
  }
  function pctToYear(p) {
    for (let i = 0; i < SEG.length; i++) {
      const s = SEG[i];
      if (p >= s[2] && p <= s[3]) return s[0] + (p - s[2]) / (s[3] - s[2]) * (s[1] - s[0]);
    }
    return p <= 0 ? -12000 : 2500;
  }

  const TICKS = [-12000, -8000, -4000, -2000, 1, 1000, 2000, 2500];

  const EVENTS = [
    { id: "yd", year: -10800, cat: "impacts", label: "Younger Dryas", yl: "c. 10,800 BCE", title: "Younger Dryas begins", kicker: "Climate · c. 10,800 BCE", blurb: "A sharp return to near-glacial conditions in the Northern Hemisphere, lasting roughly 1,200 years. The cause is still debated; an impact is one contested proposal.", href: "fire-from-above.html#younger-dryas" },
    { id: "gobekli", year: -9600, cat: "monuments", label: "Göbekli Tepe", yl: "c. 9600 BCE", title: "Göbekli Tepe", kicker: "Monument · c. 9600 BCE", blurb: "Earliest monumental enclosures of a Pre-Pottery Neolithic ceremonial site in southeastern Anatolia, with carved T-shaped pillars.", href: "stone-and-stars.html#gobekli" },
    { id: "plato9", year: -9600, cat: "myths", label: "Plato’s 9,000 yrs", yl: "a literal reading", title: "Plato’s “9,000 years before Solon”", kicker: "A reading of the text · c. 9600 BCE", blurb: "If the “nine thousand years” in the Timaeus and Critias were taken literally, the sinking of Atlantis would fall near 9600 BCE. Most classicists treat the tale as philosophy, not a date.", href: "ancient-echoes.html#atlantis" },
    { id: "giza", year: -2560, cat: "monuments", label: "Giza", yl: "c. 2560 BCE", title: "Giza pyramids", kicker: "Monument · c. 2560 BCE", blurb: "The Great Pyramid of Khufu, aligned to true north within a few arcminutes, in Egypt’s Fourth Dynasty.", href: "stone-and-stars.html#giza" },
    { id: "stonehenge", year: -2500, cat: "monuments", label: "Stonehenge", yl: "c. 2500 BCE", title: "Stonehenge sarsen circle", kicker: "Monument · c. 2500 BCE", blurb: "The great sarsen circle and trilithons. The main axis faces summer-solstice sunrise and winter-solstice sunset.", href: "stone-and-stars.html#stonehenge" },
    { id: "atrahasis", year: -1800, cat: "myths", label: "Atrahasis", yl: "early 2nd mill. BCE", title: "Atrahasis", kicker: "Text · early 2nd millennium BCE", blurb: "An Old Babylonian flood story: the gods resolve to destroy humankind, and one man is warned and builds a boat. Among the oldest written flood narratives.", href: "ancient-echoes.html#gilgamesh" },
    { id: "gilgamesh", year: -1200, cat: "myths", label: "Gilgamesh XI", yl: "c. 1200 BCE", title: "Gilgamesh, Tablet XI", kicker: "Text · c. 1200 BCE", blurb: "The Standard Babylonian epic includes Utnapishtim’s flood and the birds released over the waters, drawn from older Mesopotamian sources.", href: "ancient-echoes.html#gilgamesh" },
    { id: "matsya", year: -800, cat: "myths", label: "Manu / Matsya", yl: "1st mill. BCE", title: "Manu and the fish (early texts)", kicker: "Text · 1st millennium BCE", blurb: "Early written forms of the Manu flood story, later told as the Matsya avatāra of Viṣṇu. Dates are approximate; the tradition is older than any one book.", href: "ancient-echoes.html#yugas" },
    { id: "genesis", year: -600, cat: "myths", label: "Genesis Flood", yl: "1st mill. BCE", title: "Genesis flood (written form)", kicker: "Text · 1st millennium BCE", blurb: "The Hebrew Bible’s Flood narrative, in its present literary form generally dated by scholars to the first millennium BCE, within a wider Near Eastern tradition.", href: "ancient-echoes.html#genesis" },
    { id: "plato", year: -360, cat: "myths", label: "Timaeus", yl: "c. 360 BCE", title: "Plato’s Timaeus & Critias", kicker: "Text · c. 360 BCE", blurb: "Plato writes of Atlantis, swallowed by earthquakes and floods in a day and a night, and of periodic destructions of humankind by fire and water. Philosophical works.", href: "ancient-echoes.html#atlantis" },
    { id: "angkor", year: 1150, cat: "monuments", label: "Angkor Wat", yl: "c. 1150 CE", title: "Angkor Wat", kicker: "Monument · c. 1150 CE", blurb: "A temple-mountain begun under Suryavarman II. From the western causeway, the equinox sun rises over the central tower.", href: "stone-and-stars.html#angkor" },
    { id: "edda", year: 1220, cat: "myths", label: "Fimbulwinter", yl: "13th century CE", title: "Fimbulwinter written down", kicker: "Text · 13th century CE", blurb: "The Poetic Edda and Snorri’s Prose Edda record Fimbulvetr, the mighty winter before Ragnarök, preserving older oral lore.", href: "ancient-echoes.html#ragnarok" },
    { id: "biela", year: 1846, cat: "impacts", label: "Biela splits", yl: "1846", title: "Comet Biela splits", kicker: "Sky event · 1846", blurb: "Comet 3D/Biela is seen in two pieces and is not recovered on later returns. Its debris later produces Andromedid meteor storms.", href: "fire-from-above.html#andromedids" },
    { id: "hopi", year: 1900, cat: "myths", label: "Hopi Four Worlds", yl: "living tradition", title: "Hopi Four Worlds", kicker: "Living oral tradition", blurb: "Hopi tradition speaks of successive worlds, earlier ones ended by fire and by water. The tradition is far older than any publication; this mark only notes that it is alive.", href: "ancient-echoes.html#hopi" },
    { id: "tunguska", year: 1908, cat: "impacts", label: "Tunguska", yl: "30 June 1908", title: "Tunguska airburst", kicker: "Sky event · 30 June 1908", blurb: "An airburst over a remote part of Siberia flattens roughly 2,000 square kilometers of forest. The body was tens of meters across; a Taurid link is hypothesized, not proven.", href: "fire-from-above.html#taurids" },
    { id: "swarm", year: 2034, cat: "impacts", label: "Taurid swarm", yl: "2032 & 2036", title: "Taurid resonant swarm windows", kicker: "Predicted windows · 2032 & 2036", blurb: "Dynamical work flags these years as encounters with a denser resonant swarm in the Taurid complex: predictions of enhanced meteor activity, not of an impact.", href: "fire-from-above.html#taurids" }
  ];

  const PRESETS = [
    ["Younger Dryas", -10800], ["Göbekli Tepe", -9600], ["Pyramid Age", -2560], ["Flood texts", -1800],
    ["Plato", -360], ["Angkor", 1150], ["Tunguska", 1908], ["Taurid window", 2034]
  ];

  function initTimeline() {
    const root = SNS.$("#timeline");
    if (!root) return;
    const canvas = SNS.$(".timeline-canvas", root), plot = SNS.$(".timeline-plot", root), scroller = SNS.$(".timeline-scroll", root);
    const detail = SNS.$(".timeline-detail", root);
    const erasEl = SNS.$(".timeline-eras", plot), axisEl = SNS.$(".timeline-axis", plot);
    const tracks = { monuments: SNS.$(".track-monuments", plot), impacts: SNS.$(".track-impacts", plot), myths: SNS.$(".track-myths", plot) };
    const nowLine = SNS.$(".now-line", plot), scrubLine = SNS.$(".scrub-line", plot);
    const range = SNS.$("#scrub-range"), presetsEl = SNS.$(".scrub-presets", root);

    // pole-star rail
    erasEl.innerHTML = SNS.STARS.filter(function (s) { return s.closestYear >= -12000 && s.closestYear <= 2500; }).map(function (s) {
      return '<div class="era' + (s.main ? "" : " is-minor") + '" style="left:' + yearToPct(s.closestYear) + '%"><svg class="star" viewBox="0 0 16 16" aria-hidden="true"><polygon points="8,0 9,7 16,8 9,9 8,16 7,9 0,8 7,7" fill="currentColor"/></svg><span class="era-name">' + s.name + '</span><span class="era-year">c. ' + SNS.fmtYear(s.closestYear) + "</span></div>";
    }).join("");
    axisEl.innerHTML = TICKS.map(function (y) {
      return '<div class="tick" style="left:' + yearToPct(y) + '%"><span>' + (y === 1 ? "1 CE" : SNS.fmtYear(y)) + "</span></div>";
    }).join("");
    nowLine.style.left = yearToPct(2026) + "%";

    // row layout per track
    const rowH = 2.55, trackGap = 1.35;
    let top = 7.9;
    ["monuments", "impacts", "myths"].forEach(function (cat) {
      const list = EVENTS.filter(function (e) { return e.cat === cat; }).sort(function (a, b) { return a.year - b.year; });
      const lastPct = [-99, -99, -99];
      let maxRow = 0;
      list.forEach(function (ev) {
        ev.pct = yearToPct(ev.year);
        let row = -1, bestRow = 0, bestD = -1;
        for (let r = 0; r < 3; r++) {
          const d = ev.pct - lastPct[r];
          if (d >= 7.4) { row = r; break; }
          if (d > bestD) { bestD = d; bestRow = r; }
        }
        if (row < 0) row = bestRow;
        lastPct[row] = ev.pct; ev.row = row; maxRow = Math.max(maxRow, row);
      });
      const h = 0.95 + (maxRow + 1) * rowH;
      tracks[cat].style.top = top + "rem"; tracks[cat].style.height = h + "rem";
      top += h + trackGap;
    });
    canvas.style.height = (top + 0.2) + "rem";

    EVENTS.forEach(function (ev) {
      const b = SNS.el("button", { type: "button", class: "event", "data-cat": ev.cat, "data-id": ev.id, "aria-pressed": "false", "aria-label": ev.title + ", " + ev.yl });
      b.style.left = ev.pct + "%";
      b.innerHTML = '<span class="dot"></span><span class="ev-copy" style="top:' + (0.95 + ev.row * rowH) + 'rem"><span class="ev-year">' + ev.yl + '</span><span class="ev-label">' + ev.label + "</span></span>";
      b.addEventListener("click", function () { selectEvent(ev.id); });
      tracks[ev.cat].appendChild(b);
    });

    function renderDetail(d) {
      detail.innerHTML = '<p class="detail-kicker">' + d.kicker + "</p><h3>" + d.title + "</h3><p>" + d.blurb + "</p>" +
        (d.href ? '<div class="detail-links"><a href="' + d.href + '">Read the entry →</a></div>' : "");
    }
    function selectEvent(id) {
      const ev = EVENTS.filter(function (e) { return e.id === id; })[0];
      SNS.$$(".event", canvas).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-id") === id ? "true" : "false"); });
      if (ev) renderDetail(ev);
    }
    renderDetail({ kicker: "Deep-time thread", title: "Scrub the thread, or pick a mark", blurb: "Drag the scrubber to travel from 12,000 BCE to 2500 CE. The era, the pole star of that time, and the nearby marks light up. Tap any mark for a short note and a path into the wings.", href: null });

    // filters
    const filters = SNS.$$(".filters button", root);
    filters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const cat = btn.getAttribute("data-filter");
        filters.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        SNS.$$(".event", canvas).forEach(function (e) { e.classList.toggle("is-hidden", !(cat === "all" || e.getAttribute("data-cat") === cat)); });
      });
    });

    // scrubber
    const out = {
      year: SNS.$("#scrub-year"), era: SNS.$("#scrub-era"), note: SNS.$("#scrub-note"),
      poleHead: SNS.$("#scrub-pole-head"), poleText: SNS.$("#scrub-pole-text"), near: SNS.$("#scrub-near")
    };
    const dial = SNS.buildDial(SNS.$("#scrub-dial"), { big: false });
    presetsEl.innerHTML = PRESETS.map(function (p) {
      return '<button type="button" data-year="' + p[1] + '" aria-pressed="false">' + p[0] + "</button>";
    }).join("");
    const presetBtns = SNS.$$("button", presetsEl);

    function scrubTo(year, smooth) {
      const pct = yearToPct(year);
      range.value = String(Math.round(pct * 10));
      applyScrub(smooth);
    }
    function applyScrub(smooth) {
      const pct = parseInt(range.value, 10) / 10, year = Math.round(pctToYear(pct));
      const era = SNS.eraFor(year), pole = SNS.poleStatus(year);
      const pctSnap = Math.round(pct * 10) / 10;
      out.year.textContent = (year < 0 ? "c. " : "") + SNS.fmtYear(year);
      out.era.textContent = era.name; out.note.textContent = era.note;
      out.poleHead.textContent = pole.head; out.poleText.textContent = pole.text;
      range.setAttribute("aria-valuetext", SNS.fmtYear(year) + ", " + era.name);
      dial.update(year);
      scrubLine.style.left = pctSnap + "%";
      SNS.$("span", scrubLine).textContent = SNS.fmtYear(year);
      const lit = [];
      SNS.$$(".event", canvas).forEach(function (b) {
        const ev = EVENTS.filter(function (e) { return e.id === b.getAttribute("data-id"); })[0];
        const near = Math.abs(ev.pct - pctSnap) <= 5.2;
        b.classList.toggle("is-lit", near); b.classList.toggle("is-dim", !near);
        if (near) lit.push(ev);
      });
      out.near.innerHTML = lit.length
        ? lit.map(function (ev) { return '<button type="button" class="chip chip-' + ev.cat + '" data-id="' + ev.id + '">' + ev.label + "</button>"; }).join("")
        : '<span class="near-empty">Nothing marked here yet. The thread is quiet; the record is thinner than the sky.</span>';
      SNS.$$("button", out.near).forEach(function (c) { c.addEventListener("click", function () { selectEvent(c.getAttribute("data-id")); }); });
      presetBtns.forEach(function (pb) { pb.setAttribute("aria-pressed", Math.abs(yearToPct(parseInt(pb.getAttribute("data-year"), 10)) - pctSnap) < 0.25 ? "true" : "false"); });
      // keep the scrub line in view
      const cr = canvas.getBoundingClientRect(), pr = plot.getBoundingClientRect();
      const x = (pr.left - cr.left) + pr.width * pctSnap / 100;
      const target = Math.max(0, Math.min(canvas.scrollWidth - scroller.clientWidth, x - scroller.clientWidth / 2));
      if (smooth && !SNS.reduced && scroller.scrollTo) scroller.scrollTo({ left: target, behavior: "smooth" }); else scroller.scrollLeft = target;
    }
    range.addEventListener("input", function () { applyScrub(false); });
    presetBtns.forEach(function (b) { b.addEventListener("click", function () { scrubTo(parseInt(b.getAttribute("data-year"), 10), true); }); });
    scrubTo(-2560, false);
    window.addEventListener("resize", function () { applyScrub(false); });
  }

  /* ---------- Draw a Leap ---------- */
  const DECK = [
    ["Giza’s Great Pyramid is aligned to true north within a few arcminutes.", "What if the builders chose that line because one particular star sat near the pole when the first stones were set?", "stone-and-stars.html#giza"],
    ["Stonehenge’s main axis faces midsummer sunrise and midwinter sunset.", "If a calendar can be carved in stone, what else did its builders believe the sky was telling them?", "stone-and-stars.html#stonehenge"],
    ["The pole star changes: Thuban held the role in the pyramid age, and Polaris holds it today.", "If the pole wanders for 25,772 years, did anyone ever record the last time it stood where it stands now?", "stone-and-stars.html#wheel"],
    ["Göbekli Tepe’s earliest enclosures date to about 9600 BCE, before pottery and farming.", "If hunter-gatherers could organize this, what else might we be underestimating about them?", "stone-and-stars.html#gobekli"],
    ["Angkor Wat’s central tower is framed by the equinox sunrise from the western causeway.", "Do temple builders write the cosmos into their floor plans on purpose?", "stone-and-stars.html#angkor"],
    ["Comet 3D/Biela was seen to split in 1846 and later left a meteor storm behind.", "Could a far larger comet breakup, long ago, have seeded a stream with boulders instead of dust?", "fire-from-above.html#andromedids"],
    ["The Younger Dryas cold snap began about 12,900 years ago, and its cause is still argued.", "What if a single sky event explains both the freeze and the flood stories?", "fire-from-above.html#younger-dryas"],
    ["The Leonids meet Earth head-on at about 71 km/s, among the fastest showers.", "Would an ancient skywatcher have read a storm like the one in 1833 as an omen, or as a warning?", "fire-from-above.html#leonids"],
    ["Atrahasis and Gilgamesh XI both tell of a man warned of a flood who builds a boat.", "Did one real drowning start the story, or does “flood” simply feel like the end of the world?", "ancient-echoes.html#gilgamesh"],
    ["Plato’s Timaeus mentions destructions by fire and water and ties the Phaethon myth to bodies in the heavens.", "If that line remembers a real sky event, which one could it be?", "ancient-echoes.html#atlantis"],
    ["Ice cores record a volcanic dust-veil cooling in the 530s and 540s CE.", "Did northern storytellers carry a dark-sun memory like that into Fimbulwinter?", "ancient-echoes.html#ragnarok"],
    ["Random sequences naturally contain streaks and clusters.", "What would count as a miss for a coincidence you love?", "signal-lab.html#noise"],
    ["Boltzmann and Shannon gave entropy precise meanings; Wheeler’s “It from Bit” remains a provocation, not a textbook result.", "What if accident is not a flaw in the world, but the engine that keeps a story from repeating?", "the-great-play.html#it-from-bit"],
    ["Some Aboriginal Australian oral traditions appear to recall coastal flooding more than 7,000 years ago.", "If a human memory can last that long, what else in the world’s flood literature might be history, rewritten as myth—without anyone arriving from the sky?", "the-great-play.html#garbled-memory"],
    ["Turing asked whether a machine’s answers could be hard to tell from a human’s; Weizenbaum’s ELIZA showed how readily we project a mind onto responsive text.", "If the constraints we complain about—forgetting, feeling, mortality, having skin in the game—are what give a life its weight, what is a mirror of the collective mind for?", "the-great-play.html#ai-mirror"],
    ["The vernal equinox has stood in Pisces since about 83 BCE and will, on IAU boundaries, until about 2,601 CE; equal 30° ages start Aquarius around 2,064 CE.", "If two honest clocks disagree by five centuries, what exactly is the Age of Aquarius a date of?", "equinox-streams.html#dates-disagree"]
  ];

  function initLeap() {
    const root = SNS.$("#leap-card");
    if (!root) return;
    const solid = SNS.$("#leap-solid"), q = SNS.$("#leap-q"), link = SNS.$("#leap-link"), body = SNS.$(".leap-body", root);
    const prog = SNS.$("#leap-progress"), streakEl = SNS.$("#leap-streak"), label = SNS.$("#leap-label");
    const now = new Date();
    const ymd = now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate();
    const doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    const todayIdx = doy % DECK.length;

    // visit streak
    const v = SNS.store.get("sns-visit", { last: "", streak: 0 });
    if (v.last !== ymd) {
      const y = new Date(now.getTime() - 86400000);
      const yst = y.getFullYear() + "-" + (y.getMonth() + 1) + "-" + y.getDate();
      v.streak = v.last === yst ? v.streak + 1 : 1; v.last = ymd; SNS.store.set("sns-visit", v);
    }
    streakEl.textContent = v.streak + (v.streak === 1 ? " day" : " days") + " in a row";

    let seen = SNS.store.get("sns-leaps-seen", []);
    let cur = -1, order = [], pos = 0;
    function shuffle() {
      order = DECK.map(function (_, i) { return i; });
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = order[i]; order[i] = order[j]; order[j] = t; }
      pos = 0;
    }
    function dots() {
      prog.innerHTML = DECK.map(function (_, i) {
        return '<span class="pip' + (seen.indexOf(i) >= 0 ? " is-seen" : "") + (i === cur ? " is-cur" : "") + '"></span>';
      }).join("");
      prog.setAttribute("aria-label", seen.length + " of " + DECK.length + " leaps seen");
    }
    function show(i, isToday) {
      cur = i;
      if (seen.indexOf(i) < 0) { seen.push(i); SNS.store.set("sns-leaps-seen", seen); }
      body.classList.remove("is-in"); void body.offsetWidth;
      solid.textContent = DECK[i][0]; q.textContent = DECK[i][1]; link.setAttribute("href", DECK[i][2]);
      label.textContent = isToday ? "Today’s curiosity" : "A leap drawn at random";
      body.classList.add("is-in"); dots();
    }
    SNS.$("#leap-draw").addEventListener("click", function () {
      if (!order.length || pos >= order.length) shuffle();
      let i = order[pos++]; if (i === cur && pos < order.length) i = order[pos++];
      show(i, false);
    });
    SNS.$("#leap-today").addEventListener("click", function () { show(todayIdx, true); });
    shuffle(); show(todayIdx, true);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initHeroSky();
    initTimeline();
    initLeap();
  });
})();
