/* The Signal Lab — live random-walk and "world event" simulator (HTML5 canvas).
   Everything plotted is fresh pseudo-random noise; nothing here is real data. */
(function () {
  "use strict";
  const SNS = window.SNS;

  function randn() { let u = 0, v = 0; while (u === 0) u = Math.random(); v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function erf(x) { const s = x < 0 ? -1 : 1; x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; }
  function tail2(z) { return 1 - erf(z / Math.SQRT2); }   // P(|Z| >= z)

  function init() {
    const root = SNS.$("#sim");
    if (!root) return;
    const cv = SNS.$("#sim-canvas"), ctx = cv.getContext("2d"), wrap = SNS.$(".sim-canvas-wrap", root);
    const sN = SNS.$("#sim-n"), sT = SNS.$("#sim-thr"), sW = SNS.$("#sim-win");
    const oN = SNS.$("#sim-n-out"), oT = SNS.$("#sim-thr-out"), oW = SNS.$("#sim-win-out");
    const readout = SNS.$("#sim-readout"), probe = SNS.$("#sim-probe"), trialsBox = SNS.$("#sim-trials"), tiles = SNS.$("#sim-tiles"), summary = SNS.$("#sim-summary");
    let N = 365, thr = 2.5, win = 2, z = [], c = [], events = [], W = 0, H = 0, dpr = 1, hoverIdx = -1, trialAnim = 0;
    const L = 46, R = 12, T = 16;

    function gen() {
      z = []; c = []; let s = 0;
      for (let i = 0; i < N; i++) { const v = randn(); z.push(v); s += v; c.push(s); }
    }
    function nearEvent(i) { return events.some(function (e) { return Math.abs(e.i - i) <= win; }); }
    function xAt(i) { return L + (i + 0.5) / N * (W - L - R); }
    function idxAt(x) { return Math.max(0, Math.min(N - 1, Math.round((x - L) / (W - L - R) * N - 0.5))); }

    function layout() {
      W = Math.max(300, Math.floor(wrap.clientWidth)); H = W < 600 ? 360 : 400; dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      const pw = W - L - R, hw = Math.round((H - T - 56) * 0.58), y1 = T, y2 = y1 + hw, gapY = 30, hb = H - 28 - (y2 + gapY), yb = y2 + gapY;
      let maxAbs = 0; c.forEach(function (v) { maxAbs = Math.max(maxAbs, Math.abs(v)); });
      const yr = Math.max(maxAbs, 2.2 * Math.sqrt(N)) * 1.08;
      function wy(v) { return y1 + hw / 2 - v / yr * hw / 2; }
      ctx.font = "11px 'Source Sans 3', system-ui, sans-serif"; ctx.textBaseline = "middle";
      // panel backgrounds
      ctx.fillStyle = "rgba(16,23,32,0.7)"; ctx.fillRect(L, y1, pw, hw); ctx.fillRect(L, yb, pw, hb);
      // envelope ±2 sqrt(n)
      ctx.beginPath(); for (let i = 0; i < N; i++) { const x = xAt(i), y = wy(2 * Math.sqrt(i + 1)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      for (let i = N - 1; i >= 0; i--) ctx.lineTo(xAt(i), wy(-2 * Math.sqrt(i + 1)));
      ctx.closePath(); ctx.fillStyle = "rgba(143,201,188,0.09)"; ctx.fill();
      ctx.strokeStyle = "rgba(212,180,106,0.25)"; ctx.beginPath(); ctx.moveTo(L, wy(0)); ctx.lineTo(L + pw, wy(0)); ctx.stroke();
      ctx.fillStyle = "#8e8676"; ctx.textAlign = "right";
      ctx.fillText("walk", L - 6, y1 + 8); ctx.fillText("0", L - 6, wy(0));
      ctx.fillText("+" + Math.round(yr * 0.8), L - 6, wy(yr * 0.8)); ctx.fillText("−" + Math.round(yr * 0.8), L - 6, wy(-yr * 0.8));
      // event windows
      events.forEach(function (e) {
        const xa = xAt(Math.max(0, e.i - win)) - 2, xb = xAt(Math.min(N - 1, e.i + win)) + 2;
        ctx.fillStyle = "rgba(111,178,232,0.11)"; ctx.fillRect(xa, y1, xb - xa, hw); ctx.fillRect(xa, yb, xb - xa, hb);
      });
      // walk
      ctx.beginPath(); for (let i = 0; i < N; i++) { const x = xAt(i), y = wy(c[i]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = "#e8d5a3"; ctx.lineWidth = 1.8; ctx.lineJoin = "round"; ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = "#f3ebd8"; ctx.beginPath(); ctx.arc(xAt(N - 1), wy(c[N - 1]), 3.4, 0, 6.2832); ctx.fill();
      ctx.fillStyle = "#8e8676"; ctx.textAlign = "left"; ctx.fillText(W < 560 ? "Running total; band = typical range" : "Cumulative sum of daily z-scores; shaded band = typical range (±2√n)", L + 6, y1 + 10);
      // bars panel
      const zr = 4.5; function zy(v) { return yb + hb / 2 - v / zr * hb / 2; }
      ctx.strokeStyle = "rgba(212,180,106,0.25)"; ctx.beginPath(); ctx.moveTo(L, zy(0)); ctx.lineTo(L + pw, zy(0)); ctx.stroke();
      ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(224,165,106,0.7)";
      [thr, -thr].forEach(function (v) { ctx.beginPath(); ctx.moveTo(L, zy(v)); ctx.lineTo(L + pw, zy(v)); ctx.stroke(); }); ctx.setLineDash([]);
      ctx.fillStyle = "#8e8676"; ctx.textAlign = "right"; ctx.fillText("z", L - 6, yb + 8); ctx.fillText("+" + thr.toFixed(1), L - 6, zy(thr)); ctx.fillText("−" + thr.toFixed(1), L - 6, zy(-thr));
      const bw = Math.max(1, pw / N - (pw / N > 3 ? 1 : 0.2));
      let spikes = 0, hits = 0;
      for (let i = 0; i < N; i++) {
        const v = z[i], big = Math.abs(v) >= thr, near = nearEvent(i);
        if (big) { spikes++; if (near) hits++; }
        ctx.fillStyle = big ? (near ? "#ffd27a" : "#e0895a") : "rgba(243,235,216,0.28)";
        const x = xAt(i) - bw / 2, y0 = zy(0), y = zy(Math.max(-zr, Math.min(zr, v)));
        ctx.fillRect(x, Math.min(y0, y), bw, Math.max(1, Math.abs(y - y0)));
        if (big && near) { ctx.strokeStyle = "#ffd27a"; ctx.beginPath(); ctx.arc(xAt(i), y + (v > 0 ? -7 : 7), 4.5, 0, 6.2832); ctx.stroke(); }
      }
      ctx.fillStyle = "#8e8676"; ctx.textAlign = "left"; ctx.fillText(W < 560 ? "Daily z; spikes orange, gold near a pin" : "Daily z-scores; spikes past the threshold are orange, gold if next to a marked event", L + 6, yb + 10);
      // axis ticks
      ctx.fillStyle = "#8e8676"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      const ticks = W < 600 ? 4 : 8;
      for (let k = 0; k <= ticks; k++) { const i = Math.round(k / ticks * (N - 1)); ctx.fillText(String(i + 1), xAt(i), H - 8); }
      ctx.textAlign = "left"; ctx.fillText("day", 6, H - 8); ctx.textBaseline = "middle";
      // event pins
      const tags = [];
      events.forEach(function (e) {
        const x = xAt(e.i);
        ctx.setLineDash([3, 3]); ctx.strokeStyle = "#6fb2e8"; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, yb + hb); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = "600 11px 'Source Sans 3', system-ui, sans-serif";
        const tw = ctx.measureText(e.name).width + 12, fx = Math.max(L, Math.min(W - R - tw, x - tw / 2));
        let lv = 0; while (tags.some(function (q) { return q.lv === lv && fx < q.x2 + 4 && fx + tw > q.x1 - 4; })) lv++;
        tags.push({ x1: fx, x2: fx + tw, lv: lv });
        const ty = y1 + hw - 22 - lv * 21;
        ctx.fillStyle = "#6fb2e8"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(fx, ty, tw, 18, 4) : ctx.rect(fx, ty, tw, 18); ctx.fill();
        ctx.fillStyle = "#07101c"; ctx.textAlign = "center"; ctx.fillText(e.name, fx + tw / 2, ty + 9); ctx.font = "11px 'Source Sans 3', system-ui, sans-serif";
      });
      // crosshair
      if (hoverIdx >= 0) {
        const x = xAt(hoverIdx); ctx.strokeStyle = "rgba(243,235,216,0.35)"; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, yb + hb); ctx.stroke();
        ctx.fillStyle = "#f3ebd8"; ctx.beginPath(); ctx.arc(x, wy(c[hoverIdx]), 3.2, 0, 6.2832); ctx.fill();
      }
      const expected = N * tail2(thr);
      readout.innerHTML = "<strong>This walk:</strong> " + spikes + " day" + (spikes === 1 ? "" : "s") + " with |z| ≥ " + thr.toFixed(1) + " out of " + N +
        " (pure chance predicts about " + expected.toFixed(1) + "). " + (events.length ? "<strong>" + hits + "</strong> of them land within ±" + win + " day" + (win === 1 ? "" : "s") + " of a marked event." : "Click the chart to mark a “world event” and see whether noise lands beside it.");
      cv.setAttribute("aria-label", "Random walk of " + N + " daily z-scores with " + events.length + " marked events and " + spikes + " spikes past the threshold.");
    }

    function addEvent(i, name) {
      if (events.length >= 6) events.shift();
      events.push({ i: i, name: name || "Event " + (events.length + 1) }); renderAll();
    }
    function renderAll() { draw(); trialsBox.hidden = true; cancelAnimationFrame(trialAnim); }

    cv.addEventListener("pointermove", function (e) {
      const r = cv.getBoundingClientRect(); hoverIdx = idxAt(e.clientX - r.left);
      probe.textContent = "Day " + (hoverIdx + 1) + " · z = " + (z[hoverIdx] >= 0 ? "+" : "−") + Math.abs(z[hoverIdx]).toFixed(2) + " · walk = " + (c[hoverIdx] >= 0 ? "+" : "−") + Math.abs(c[hoverIdx]).toFixed(1);
      draw();
    });
    cv.addEventListener("pointerleave", function () { hoverIdx = -1; probe.textContent = "Hover or tap the chart to read a day."; draw(); });
    cv.addEventListener("click", function (e) {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, i = idxAt(x);
      const near = events.findIndex(function (ev) { return Math.abs(xAt(ev.i) - x) < 9; });
      if (near >= 0) { events.splice(near, 1); events.forEach(function (ev, k) { if (/^Event \d$/.test(ev.name)) ev.name = "Event " + (k + 1); }); renderAll(); }
      else addEvent(i);
    });

    function sync() {
      N = parseInt(sN.value, 10); thr = parseFloat(sT.value); win = parseInt(sW.value, 10);
      oN.textContent = N + " days"; oT.textContent = "|z| ≥ " + thr.toFixed(1); oW.textContent = "± " + win + " day" + (win === 1 ? "" : "s");
    }
    sN.addEventListener("input", function () { const old = N; sync(); if (N !== old) { events.forEach(function (e) { e.i = Math.min(N - 1, e.i); }); gen(); } renderAll(); });
    sT.addEventListener("input", function () { sync(); renderAll(); });
    sW.addEventListener("input", function () { sync(); renderAll(); });
    SNS.$("#sim-new").addEventListener("click", function () { gen(); renderAll(); });
    SNS.$("#sim-clear").addEventListener("click", function () { events = []; renderAll(); });
    SNS.$$("[data-preset]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        const names = { storm: "Solar storm", eclipse: "Eclipse", news: "Big news day" };
        let i = 0, tries = 0;
        do { i = Math.floor(N * (0.12 + Math.random() * 0.76)); tries++; } while (tries < 12 && events.some(function (e) { return Math.abs(e.i - i) < N * 0.07; }));
        addEvent(i, names[b.getAttribute("data-preset")] || b.getAttribute("data-preset"));
      });
    });

    SNS.$("#sim-run").addEventListener("click", function () {
      cancelAnimationFrame(trialAnim);
      const p = tail2(thr); const rnd = !events.length;
      const idxSet = {}; (rnd ? [Math.floor(N / 2)] : events.map(function (e) { return e.i; })).forEach(function (i) { for (let k = Math.max(0, i - win); k <= Math.min(N - 1, i + win); k++) idxSet[k] = 1; });
      const m = Object.keys(idxSet).length, theory = 1 - Math.pow(1 - p, m);
      const out = []; let hits = 0;
      for (let t = 0; t < 100; t++) {
        const evIdx = rnd ? [win + Math.floor(Math.random() * Math.max(1, N - 2 * win))] : events.map(function (e) { return e.i; });
        let hit = false;
        for (let j = 0; j < evIdx.length && !hit; j++) for (let k = Math.max(0, evIdx[j] - win); k <= Math.min(N - 1, evIdx[j] + win); k++) { if (Math.abs(randn()) >= thr) { hit = true; break; } }
        out.push(hit); if (hit) hits++;
      }
      trialsBox.hidden = false;
      tiles.innerHTML = out.map(function () { return '<span class="tile"></span>'; }).join("");
      const tl = SNS.$$(".tile", tiles);
      const finish = function () {
        summary.innerHTML = "<strong>" + hits + " of 100</strong> fresh, 100% random trials produced a spike (|z| ≥ " + thr.toFixed(1) + ") within ±" + win + " day" + (win === 1 ? "" : "s") + " of " + (rnd ? "a random date" : (events.length === 1 ? "your marked event" : "one of your " + events.length + " marked events")) +
          ". The math for these exact settings says about <strong>" + (theory * 100).toFixed(0) + "%</strong>. A spike beside a date you care about is not evidence of anything until it beats that number, in a test you fixed in advance.";
      };
      if (SNS.reduced) { tl.forEach(function (t, i) { if (out[i]) t.classList.add("hit"); t.classList.add("on"); }); finish(); return; }
      let k = 0; summary.textContent = "Running 100 random trials…";
      (function step() { for (let q = 0; q < 4 && k < 100; q++, k++) { tl[k].classList.add("on"); if (out[k]) tl[k].classList.add("hit"); } if (k < 100) trialAnim = requestAnimationFrame(step); else finish(); })();
    });

    sync(); gen(); layout();
    // seed one preset so first paint shows the idea
    events = [{ i: Math.floor(N * 0.42), name: "Solar storm" }];
    draw();
    if ("ResizeObserver" in window) new ResizeObserver(function () { if (Math.abs(wrap.clientWidth - W) > 2) { layout(); draw(); } }).observe(wrap);
    else window.addEventListener("resize", function () { layout(); draw(); });
    document.fonts && document.fonts.ready && document.fonts.ready.then(draw);
  }
  document.addEventListener("DOMContentLoaded", init);
})();
