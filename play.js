/* The Great Play — Entropy & Novelty Dial */
(function () {
  "use strict";

  const root = SNS.$("#novelty-dial");
  if (!root) return;

  const canvas = SNS.$("#dial-canvas", root);
  const slider = SNS.$("#dial-range", root);
  const nameEl = SNS.$("#dial-name", root);
  const memEl = SNS.$("#dial-memory", root);
  const stakesEl = SNS.$("#dial-stakes", root);
  const surpriseEl = SNS.$("#dial-surprise", root);
  const fillEl = SNS.$(".dial-track-fill", root);
  const winEl = SNS.$(".dial-window-mark", root);
  const ctx = canvas.getContext("2d");

  const N = 96;
  const parts = [];
  const trails = [];
  let tVal = 0.42; // default inside the Novelty Window
  let raf = 0, running = false, visible = true, time = 0, last = 0;

  function seed() {
    parts.length = 0; trails.length = 0;
    const cols = 12, rows = 8;
    for (let i = 0; i < N; i++) {
      const c = i % cols, r = Math.floor(i / cols);
      parts.push({
        lx: (c + 0.5) / cols, ly: (r + 0.5) / rows,
        x: (c + 0.5) / cols, y: (r + 0.5) / rows,
        vx: 0, vy: 0, phase: i * 0.37
      });
    }
  }

  function zone(t) {
    if (t < 0.08) return "Frozen Perfection";
    if (t < 0.28) return "Brittle Order";
    if (t <= 0.72) return "The Novelty Window";
    if (t < 0.92) return "Rising Chaos";
    return "Pure Chaos";
  }

  function copyFor(t) {
    if (t < 0.18) {
      return {
        memory: "Everything is preserved, and nothing happens. Memory has only a single frozen state to hold.",
        stakes: "Nothing can be lost, so nothing is at stake.",
        surprise: "Zero surprise. Tomorrow is identical to today."
      };
    }
    if (t < 0.28) {
      return {
        memory: "The pattern is still rigid, but tiny cracks appear. A memory could form if anything actually changed.",
        stakes: "A first sense of risk: a crystal can shatter, even if it almost never does.",
        surprise: "Rare disturbances. Most of the field is still a repeat."
      };
    }
    if (t <= 0.72) {
      return {
        memory: "Patterns last long enough to be remembered, and fade often enough that remembering matters.",
        stakes: "Things can be gained, kept, and lost. Choice has weight.",
        surprise: "Enough regularity to learn from, and enough novelty to stay awake. This is the window where a story can happen."
      };
    }
    if (t < 0.92) {
      return {
        memory: "Traces smear. You can almost hold a pattern, then it slips.",
        stakes: "Outcomes arrive too fast and too loudly to be tended.",
        surprise: "Surprise is constant, and meaning is getting hard to keep."
      };
    }
    return {
      memory: "No structure lasts a moment. There is nothing to remember.",
      stakes: "Nothing endures long enough to be at risk.",
      surprise: "Only noise. Surprise without a story."
    };
  }

  function renderReadout() {
    const t = tVal, z = zone(t), c = copyFor(t);
    nameEl.textContent = z;
    memEl.textContent = c.memory;
    stakesEl.textContent = c.stakes;
    surpriseEl.textContent = c.surprise;
    if (fillEl) fillEl.style.width = (t * 100) + "%";
    slider.setAttribute("aria-valuetext", Math.round(t * 100) + " percent. " + z);
  }

  function size() {
    const wrap = canvas.parentElement, w = Math.max(280, wrap.clientWidth), h = w < 560 ? 200 : 240;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function step(dt) {
    const t = tVal;
    const order = Math.pow(1 - t, 2);
    const chaos = t * t;
    const emerge = 4 * t * (1 - t);
    const W = canvas.clientWidth, H = canvas.clientHeight;
    time += dt;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const ox = (p.lx - p.x) * (0.012 + order * 0.08);
      const oy = (p.ly - p.y) * (0.012 + order * 0.08);
      const ang = time * 0.0007 + p.phase;
      const fx = Math.cos(ang + p.y * 9) * emerge * 0.00022;
      const fy = Math.sin(ang + p.x * 9) * emerge * 0.00022;
      const jx = (Math.random() - 0.5) * chaos * 0.012;
      const jy = (Math.random() - 0.5) * chaos * 0.012;
      p.vx = p.vx * (0.86 - chaos * 0.2) + ox + fx + jx;
      p.vy = p.vy * (0.86 - chaos * 0.2) + oy + fy + jy;
      p.x += p.vx * dt * 0.06;
      p.y += p.vy * dt * 0.06;
      if (p.x < -0.05) p.x += 1.1; if (p.x > 1.05) p.x -= 1.1;
      if (p.y < -0.05) p.y += 1.1; if (p.y > 1.05) p.y -= 1.1;
      if (emerge > 0.35 && i % 3 === 0) {
        trails.push({ x: p.x * W, y: p.y * H, a: 0.28 * emerge });
      }
    }
    if (trails.length > 260) trails.splice(0, trails.length - 260);
    for (let k = trails.length - 1; k >= 0; k--) { trails[k].a *= 0.96; if (trails[k].a < 0.02) trails.splice(k, 1); }
  }

  function draw() {
    const W = canvas.clientWidth, H = canvas.clientHeight, t = tVal;
    const emerge = 4 * t * (1 - t);
    ctx.clearRect(0, 0, W, H);
    // background wash
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "rgba(8, 14, 24, 1)");
    g.addColorStop(1, "rgba(14, 22, 36, 1)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // faint lattice under low entropy
    if (t < 0.55) {
      ctx.strokeStyle = "rgba(212,180,106," + ((0.55 - t) * 0.45).toFixed(3) + ")";
      ctx.lineWidth = 1;
      const cols = 12, rows = 8;
      ctx.beginPath();
      for (let c = 0; c <= cols; c++) { const x = (c + 0.5) / cols * W; ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      for (let r = 0; r <= rows; r++) { const y = (r + 0.5) / rows * H; ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();
    }

    // memory trails
    trails.forEach(function (tr) {
      ctx.fillStyle = "rgba(143,201,188," + tr.a.toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(tr.x, tr.y, 1.6, 0, Math.PI * 2); ctx.fill();
    });

    parts.forEach(function (p, i) {
      const x = p.x * W, y = p.y * H;
      const r = t > 0.85 ? 1.1 + Math.random() * 1.4 : 2.1 + emerge * 1.3;
      const gold = t < 0.72 ? 1 : Math.max(0, 1 - (t - 0.72) / 0.28);
      const a = t > 0.92 ? 0.25 + Math.random() * 0.5 : 0.55 + emerge * 0.35;
      ctx.fillStyle = gold > 0.5
        ? "rgba(232,213,163," + a.toFixed(3) + ")"
        : "rgba(180,196,214," + a.toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      if (emerge > 0.5 && i % 7 === 0) {
        ctx.strokeStyle = "rgba(212,180,106," + (0.18 * emerge).toFixed(3) + ")";
        ctx.beginPath();
        const q = parts[(i + 11) % parts.length];
        ctx.moveTo(x, y); ctx.lineTo(q.x * W, q.y * H); ctx.stroke();
      }
    });

    // noise dust at high chaos
    if (t > 0.78) {
      ctx.fillStyle = "rgba(243,235,216," + ((t - 0.78) * 0.5).toFixed(3) + ")";
      const extra = Math.floor((t - 0.78) * 400);
      for (let i = 0; i < extra; i++) ctx.fillRect(Math.random() * W, Math.random() * H, 1, 1);
    }
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min(48, now - (last || now)); last = now;
    if (!SNS.reduced) step(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running) return; running = true; last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  function apply(v, fromSlider) {
    tVal = Math.max(0, Math.min(1, v));
    if (!fromSlider) slider.value = String(Math.round(tVal * 100));
    renderReadout();
    if (SNS.reduced) { step(16); draw(); }
  }

  seed();
  size();
  if (winEl) {
    // Novelty window occupies 28%–72% of the track
    winEl.style.left = "28%"; winEl.style.width = "44%";
  }
  apply(0.42, false);
  if (SNS.reduced) { step(16); draw(); }

  slider.addEventListener("input", function () { apply(parseInt(slider.value, 10) / 100, true); });
  SNS.$$("[data-dial]", root).forEach(function (b) {
    b.addEventListener("click", function () { apply(parseFloat(b.getAttribute("data-dial")), false);
      SNS.$$("[data-dial]", root).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    });
  });
  window.addEventListener("resize", function () { size(); if (SNS.reduced) draw(); });
  if ("ResizeObserver" in window) new ResizeObserver(function () { size(); if (SNS.reduced) draw(); }).observe(canvas.parentElement);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible && !SNS.reduced) start(); else { stop(); if (visible) draw(); }
    }, { threshold: 0.05 }).observe(root);
  } else if (!SNS.reduced) start();
})();
