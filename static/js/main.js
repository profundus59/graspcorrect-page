/* GraspCorrect project page: charts, step-through viewer, compare sliders. No dependencies. */
(function () {
  "use strict";

  const R = window.GC_RESULTS;
  const A = window.GC_ASSETS || { steps: [], gallery: [] };
  const SVGNS = "http://www.w3.org/2000/svg";
  const fmt = (v) => v.toFixed(1);
  const signed = (v) => (v > 0 ? "+" : v < 0 ? "−" : "±") + Math.abs(v).toFixed(1);

  function el(tag, attrs, parent) {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function h(tag, attrs, children) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "html") e.innerHTML = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    (children || []).forEach((c) => c && e.appendChild(c));
    return e;
  }
  function text(parent, x, y, str, attrs) {
    const t = el("text", Object.assign({ x, y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }

  const measureCtx = document.createElement("canvas").getContext("2d");
  function labelWidth(labels, px) {
    const fam = getComputedStyle(document.body).fontFamily;
    measureCtx.font = `${px}px ${fam}`;
    return Math.ceil(Math.max(...labels.map((l) => measureCtx.measureText(l).width)));
  }

  /* ---------------- tooltip ---------------- */
  const tip = document.getElementById("tooltip");
  function showTip(evt, html) {
    tip.innerHTML = html;
    tip.hidden = false;
    const pad = 14, r = tip.getBoundingClientRect();
    let x = evt.clientX + pad, y = evt.clientY + pad;
    if (x + r.width > window.innerWidth - 8) x = evt.clientX - r.width - pad;
    if (y + r.height > window.innerHeight - 8) y = evt.clientY - r.height - pad;
    tip.style.left = x + "px";
    tip.style.top = y + "px";
  }
  function hideTip() { tip.hidden = true; }
  const sw = (cls) => `<span class="tip-key ${cls}"></span>`;

  /* ---------------- paired horizontal bars ---------------- */
  // rows: [{label, base:[m,s]|number, ours:[m,s]|number|null, group?}]
  function pairedBars(container, rows, opts) {
    const o = Object.assign({ baseName: "Base", oursName: "+ GraspCorrect", groupBreak: null }, opts);
    container.innerHTML = "";
    const W = Math.max(300, container.clientWidth);
    const narrow = W < 560;
    const fs = narrow ? 12 : 13;
    const labelW = labelWidth(rows.map((r) => r.label), fs) + 22, deltaW = narrow ? 46 : 64, top = 22, bar = narrow ? 8 : 9, gap = 2;
    const rowH = bar * 2 + gap + (narrow ? 12 : 14);
    const breakH = o.groupBreak != null ? 18 : 0;
    const H = top + rows.length * rowH + breakH + 6;
    const plotW = W - labelW - deltaW;
    const x = (v) => labelW + (v / 100) * plotW;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "svg-chart" }, container);

    // grid + axis labels (recessive)
    (plotW < 240 ? [0, 50, 100] : [0, 25, 50, 75, 100]).forEach((t) => {
      el("line", { x1: x(t), x2: x(t), y1: top - 6, y2: H - 4, class: "grid" }, svg);
      text(svg, x(t), 12, t + (t === 100 ? "%" : ""), { class: "axis-label", "text-anchor": "middle" });
    });
    text(svg, labelW + plotW + deltaW - 2, 12, "Δ", { class: "axis-label", "text-anchor": "end" });

    const val = (d) => (d == null ? null : Array.isArray(d) ? d[0] : d);
    const err = (d) => (Array.isArray(d) ? d[1] : null);

    rows.forEach((r, i) => {
      const y0 = top + i * rowH + (o.groupBreak != null && i >= o.groupBreak ? breakH : 0);
      const b = val(r.base), u = val(r.ours);
      const g = el("g", { class: "row", tabindex: "0" }, svg);
      el("rect", { x: 0, y: y0 - 4, width: W, height: rowH, class: "row-hit" }, g);
      text(g, labelW - 10, y0 + bar + 4, r.label, { class: "row-label", "text-anchor": "end", "font-size": fs });
      const bw = Math.max(0, x(b) - x(0));
      const barShape = (yy, w, cls) => {
        if (w <= 0.5) { el("rect", { x: x(0), y: yy, width: 2, height: bar, class: cls }, g); return; }
        const rr = Math.min(4, w / 2);
        // rounded only at the data end; anchored square at the baseline
        el("path", { d: `M${x(0)},${yy} h${w - rr} a${rr},${rr} 0 0 1 ${rr},${rr} v${bar - 2 * rr} a${rr},${rr} 0 0 1 -${rr},${rr} h-${w - rr} z`, class: cls }, g);
      };
      barShape(y0, bw, "bar-base");
      if (u != null) barShape(y0 + bar + gap, Math.max(0, x(u) - x(0)), "bar-ours");
      else text(g, x(0) + 4, y0 + 2 * bar + gap - 1, "inactive (no grasp)", { class: "inactive-label" });

      const d = u == null ? null : u - b;
      text(g, labelW + plotW + deltaW - 2, y0 + bar + 4, d == null ? "—" : signed(d),
           { class: "delta" + (d != null && d > 0.05 ? " delta-pos" : ""), "text-anchor": "end" });

      const tipHtml = () => {
        const eb = err(r.base), eu = err(r.ours);
        return `<strong>${r.label}</strong><br>${sw("k-base")}${o.baseName}: ${fmt(b)}%${eb != null ? " ± " + fmt(eb) : ""}` +
          (u == null ? `<br>${sw("k-ours")}${o.oursName}: inactive` :
            `<br>${sw("k-ours")}${o.oursName}: ${fmt(u)}%${eu != null ? " ± " + fmt(eu) : ""}<br>Δ ${signed(d)} pts`);
      };
      g.addEventListener("mousemove", (e) => showTip(e, tipHtml()));
      g.addEventListener("mouseleave", hideTip);
      g.addEventListener("focus", () => {
        const bb = g.getBoundingClientRect();
        showTip({ clientX: bb.left + labelW, clientY: bb.bottom }, tipHtml());
      });
      g.addEventListener("blur", hideTip);
    });

    if (o.groupBreak != null) {
      const yb = top + o.groupBreak * rowH + breakH / 2 - 2;
      el("line", { x1: 8, x2: W - 8, y1: yb, y2: yb, class: "group-rule" }, svg);
    }
  }

  /* ---------------- single-series bars (ablation) ---------------- */
  function singleBars(container, rows) {
    container.innerHTML = "";
    const W = Math.max(280, container.clientWidth);
    const narrow = W < 460;
    const fs = narrow ? 12 : 13;
    const labelW = labelWidth(rows.map((r) => r.label), fs) + 22, top = 18, bar = 14, rowH = 34;
    const H = top + rows.length * rowH;
    const plotW = W - labelW - 52;
    const x = (v) => labelW + (v / 100) * plotW;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "svg-chart" }, container);
    (plotW < 240 ? [0, 50, 100] : [0, 25, 50, 75, 100]).forEach((t) => {
      el("line", { x1: x(t), x2: x(t), y1: top - 4, y2: H - 6, class: "grid" }, svg);
      text(svg, x(t), 10, t + (t === 100 ? "%" : ""), { class: "axis-label", "text-anchor": "middle" });
    });
    rows.forEach((r, i) => {
      const y0 = top + i * rowH + 4;
      const g = el("g", { class: "row" }, svg);
      el("rect", { x: 0, y: y0 - 8, width: W, height: rowH, class: "row-hit" }, g);
      text(g, labelW - 10, y0 + bar - 3, r.label, { class: "row-label", "text-anchor": "end", "font-size": fs });
      const w = x(r.value) - x(0), rr = 4;
      el("path", { d: `M${x(0)},${y0} h${w - rr} a${rr},${rr} 0 0 1 ${rr},${rr} v${bar - 2 * rr} a${rr},${rr} 0 0 1 -${rr},${rr} h-${w - rr} z`,
                   class: i === rows.length - 1 ? "bar-ours" : "bar-ours bar-muted" }, g);
      text(g, x(r.value) + 6, y0 + bar - 3, fmt(r.value) + "%", { class: "value-label" });
      g.addEventListener("mousemove", (e) => showTip(e, `<strong>${r.label}</strong><br>${r.detail}<br>Success: ${fmt(r.value)}%`));
      g.addEventListener("mouseleave", hideTip);
    });
  }

  /* ---------------- small line chart (CALVIN) ---------------- */
  function lineChart(container, name, d) {
    container.innerHTML = "";
    const W = Math.max(220, container.clientWidth), H = 170;
    const m = { l: 34, r: 12, t: 10, b: 24 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const x = (i) => m.l + (i / 4) * pw;
    const y = (v) => m.t + (1 - v) * ph;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "svg-chart" }, container);
    [0, 0.5, 1].forEach((t) => {
      el("line", { x1: m.l, x2: W - m.r, y1: y(t), y2: y(t), class: "grid" }, svg);
      text(svg, m.l - 6, y(t) + 4, t === 0 ? "0" : t === 1 ? "1.0" : "0.5", { class: "axis-label", "text-anchor": "end" });
    });
    for (let i = 0; i < 5; i++) text(svg, x(i), H - 6, String(i + 1), { class: "axis-label", "text-anchor": "middle" });
    const path = (arr) => arr.map((v, i) => (i ? "L" : "M") + x(i) + "," + y(v)).join("");
    el("path", { d: path(d.base), class: "line-base" }, svg);
    el("path", { d: path(d.ours), class: "line-ours" }, svg);
    d.base.forEach((v, i) => el("circle", { cx: x(i), cy: y(v), r: 4, class: "dot-base" }, svg));
    d.ours.forEach((v, i) => el("circle", { cx: x(i), cy: y(v), r: 4, class: "dot-ours" }, svg));
    const cross = el("line", { x1: 0, x2: 0, y1: m.t, y2: H - m.b, class: "crosshair", visibility: "hidden" }, svg);
    const hit = el("rect", { x: m.l - 10, y: 0, width: pw + 20, height: H, class: "row-hit" }, svg);
    hit.addEventListener("mousemove", (e) => {
      const r = svg.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      const i = Math.max(0, Math.min(4, Math.round(((px - m.l) / pw) * 4)));
      cross.setAttribute("x1", x(i)); cross.setAttribute("x2", x(i)); cross.setAttribute("visibility", "visible");
      showTip(e, `<strong>${name}</strong> · ${i + 1} task${i ? "s" : ""} in a row<br>${sw("k-base")}Base: ${d.base[i].toFixed(2)}<br>${sw("k-ours")}+ GraspCorrect: ${d.ours[i].toFixed(2)}`);
    });
    hit.addEventListener("mouseleave", () => { cross.setAttribute("visibility", "hidden"); hideTip(); });
  }

  /* ---------------- teaser + ablation ---------------- */
  function renderPrelim() {
    const p = R.prelim;
    pairedBars(document.getElementById("prelim-chart"),
      p.tasks.map((t, i) => ({ label: t, base: p.original[i], ours: p.guided[i] })),
      { baseName: "Original", oursName: "Stable grasp provided" });
  }
  function renderAblation() { singleBars(document.getElementById("ablation-chart"), R.ablation.rows); }

  /* ---------------- RLBench ---------------- */
  const rl = R.rlbench;
  let curModel = rl.defaultModel, curView = "chart";

  function rlStats(model) {
    const m = rl.models[model];
    const active = m.ours.map((u, i) => (u == null ? null : u[0] - m.base[i][0]));
    const hard = active.slice(0, rl.challenging);
    const meanHard = hard.reduce((a, b) => a + b, 0) / hard.length;
    let best = -1, bestI = 0;
    active.forEach((d, i) => { if (d != null && d > best) { best = d; bestI = i; } });
    const degraded = active.filter((d) => d != null && d < 0).length;
    const nActive = active.filter((d) => d != null).length;
    return { meanHard, best, bestTask: rl.tasks[bestI], degraded, nActive };
  }

  function renderRL() {
    const m = rl.models[curModel];
    const s = rlStats(curModel);
    document.getElementById("legend-base").textContent = curModel;
    document.getElementById("rl-stats").innerHTML =
      `<div class="stat"><span class="stat-label">Mean gain, 5 hardest tasks</span><span class="stat-value">${signed(s.meanHard)}<small> pts</small></span></div>` +
      `<div class="stat"><span class="stat-label">Largest gain</span><span class="stat-value">${signed(s.best)}<small> pts</small></span><span class="stat-sub">${s.bestTask}</span></div>` +
      `<div class="stat"><span class="stat-label">Tasks degraded</span><span class="stat-value">${s.degraded}<small> / ${s.nActive}</small></span><span class="stat-sub">tasks where the module is active</span></div>`;

    const rows = rl.tasks.map((t, i) => ({ label: t, base: m.base[i], ours: m.ours[i] }));
    pairedBars(document.getElementById("rl-chart"), rows,
      { baseName: curModel, oursName: "+ GraspCorrect", groupBreak: rl.challenging });

    const tb = document.getElementById("rl-table");
    const pm = (d) => (d == null ? "—" : `${fmt(d[0])}<span class="pm">±${fmt(d[1])}</span>`);
    let html = `<table class="data-table"><caption>RLBench task success (%), ${curModel}, mean ± std</caption>` +
      `<thead><tr><th scope="col">Task</th><th scope="col">${curModel}</th><th scope="col">+ GraspCorrect</th><th scope="col">Δ</th></tr></thead><tbody>`;
    rl.tasks.forEach((t, i) => {
      const d = m.ours[i] == null ? null : m.ours[i][0] - m.base[i][0];
      html += `<tr${i === rl.challenging ? ' class="group-start"' : ""}><th scope="row">${t}</th><td>${pm(m.base[i])}</td><td>${pm(m.ours[i])}</td>` +
        `<td class="${d != null && d > 0.05 ? "pos" : ""}">${d == null ? "—" : signed(d)}</td></tr>`;
    });
    tb.innerHTML = html + "</tbody></table>";

    document.getElementById("rl-chart").hidden = curView !== "chart";
    document.querySelector(".results-card .chart-legend").hidden = curView !== "chart";
    tb.hidden = curView !== "table";
  }

  function initRL() {
    const tabs = document.getElementById("model-tabs");
    Object.keys(rl.models).forEach((name) => {
      const b = h("button", { type: "button", role: "tab", "aria-selected": String(name === curModel), text: name });
      b.addEventListener("click", () => {
        curModel = name;
        tabs.querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
        renderRL();
      });
      tabs.appendChild(b);
    });
    document.querySelectorAll("#view-tabs button").forEach((b) => {
      b.addEventListener("click", () => {
        curView = b.dataset.view;
        document.querySelectorAll("#view-tabs button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
        renderRL();
      });
    });
    renderRL();
  }

  /* ---------------- CALVIN ---------------- */
  function renderCalvin() {
    const grid = document.getElementById("calvin-grid");
    grid.innerHTML = "";
    Object.entries(R.calvin).forEach(([name, d]) => {
      const chart = h("div", { class: "chart", role: "img",
        "aria-label": `${name}: average length ${d.baseLen[0]} without and ${d.oursLen[0]} with GraspCorrect` });
      const card = h("div", { class: "card calvin-card" }, [
        h("div", { class: "calvin-head" }, [
          h("h4", { text: name }),
          h("p", { class: "calvin-len", html: `Avg. len <strong>${fmt(d.baseLen[0])} → ${fmt(d.oursLen[0])}</strong> <span class="delta-pos">${signed(d.oursLen[0] - d.baseLen[0])}</span>` }),
        ]),
        chart,
        h("p", { class: "axis-caption", text: "tasks completed in a row" }),
      ]);
      grid.appendChild(card);
      lineChart(chart, name, d);
    });
    if (!document.getElementById("calvin-legend")) {
      grid.insertAdjacentHTML("beforebegin",
        '<p class="chart-legend" id="calvin-legend" aria-hidden="true"><span class="li"><span class="key key-base"></span>Base policy</span><span class="li"><span class="key key-ours"></span>+ GraspCorrect</span></p>');
    }
    let html = '<table class="data-table"><caption>CALVIN ABC → D: success rate for each number of consecutive tasks, and average length</caption>' +
      '<thead><tr><th scope="col">Model</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>Avg. len</th></tr></thead><tbody>';
    Object.entries(R.calvin).forEach(([name, d]) => {
      html += `<tr class="group-start"><th scope="row">${name}</th>${d.base.map((v) => `<td>${v.toFixed(2)}</td>`).join("")}<td>${fmt(d.baseLen[0])}±${fmt(d.baseLen[1])}</td></tr>`;
      html += `<tr><th scope="row">+ GraspCorrect</th>${d.ours.map((v) => `<td>${v.toFixed(2)}</td>`).join("")}<td><strong>${fmt(d.oursLen[0])}±${fmt(d.oursLen[1])}</strong></td></tr>`;
    });
    document.getElementById("calvin-table").innerHTML = html + "</tbody></table>";
  }

  /* ---------------- step-through viewer ---------------- */
  const STAGE_NAMES = { input: "Input", stage1: "① Grasp detection", stage2: "② Visual goal", stage3: "③ Action" };
  function initStepper() {
    if (!A.steps.length) return;
    const tabs = document.getElementById("step-tabs");
    const img = document.getElementById("step-img");
    const chip = document.getElementById("step-chip");
    const label = document.getElementById("step-label");
    const note = document.getElementById("step-note");
    const count = document.getElementById("step-count");
    const range = document.getElementById("step-range");
    const strip = document.getElementById("filmstrip");
    const playBtn = document.getElementById("step-play");
    const track = document.querySelectorAll("#stage-track li");
    let ex = A.steps[0], idx = 0, timer = null;

    // preload all frames
    A.steps.forEach((e) => e.frames.forEach((f) => { const i = new Image(); i.src = f.src; }));

    function show(i) {
      idx = Math.max(0, Math.min(ex.frames.length - 1, i));
      const f = ex.frames[idx];
      img.src = f.src;
      img.alt = `${ex.title}: ${f.label}`;
      chip.textContent = STAGE_NAMES[f.stage];
      chip.dataset.stage = f.stage;
      label.textContent = f.label;
      note.textContent = f.note;
      count.textContent = `Step ${idx + 1} of ${ex.frames.length}`;
      range.value = idx;
      const order = ["input", "stage1", "stage2", "stage3"];
      track.forEach((li) => {
        li.classList.toggle("active", li.dataset.stage === f.stage);
        li.classList.toggle("done", order.indexOf(li.dataset.stage) < order.indexOf(f.stage));
      });
      strip.querySelectorAll("button").forEach((b, k) => {
        b.setAttribute("aria-current", k === idx ? "step" : "false");
        if (k === idx) b.scrollIntoView({ block: "nearest", inline: "nearest" });
      });
    }
    function load(e) {
      ex = e;
      range.max = e.frames.length - 1;
      strip.innerHTML = "";
      e.frames.forEach((f, k) => {
        const b = h("button", { type: "button", class: "thumb", "data-stage": f.stage, "aria-label": `Step ${k + 1}: ${f.label}` },
          [h("img", { src: f.src, alt: "", loading: "lazy", width: "64", height: "64" })]);
        b.addEventListener("click", () => { stop(); show(k); });
        strip.appendChild(b);
      });
      show(0);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; playBtn.classList.remove("playing"); playBtn.setAttribute("aria-label", "Play"); } }
    function play() {
      if (timer) return stop();
      if (idx >= ex.frames.length - 1) show(0);
      playBtn.classList.add("playing"); playBtn.setAttribute("aria-label", "Pause");
      timer = setInterval(() => { if (idx >= ex.frames.length - 1) stop(); else show(idx + 1); }, 1100);
    }

    A.steps.forEach((e, k) => {
      const b = h("button", { type: "button", role: "tab", "aria-selected": String(k === 0), text: e.title });
      b.addEventListener("click", () => {
        stop();
        tabs.querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
        load(e);
      });
      tabs.appendChild(b);
    });
    document.getElementById("step-prev").addEventListener("click", () => { stop(); show(idx - 1); });
    document.getElementById("step-next").addEventListener("click", () => { stop(); show(idx + 1); });
    playBtn.addEventListener("click", play);
    range.addEventListener("input", () => { stop(); show(+range.value); });
    document.getElementById("stepper").addEventListener("keydown", (e) => {
      if (e.target === range) return;
      if (e.key === "ArrowRight") { stop(); show(idx + 1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { stop(); show(idx - 1); e.preventDefault(); }
    });
    load(ex);
  }

  /* ---------------- before/after compare sliders ---------------- */
  function initGallery() {
    const g = document.getElementById("gallery");
    A.gallery.forEach((it) => {
      const wrap = h("figure", { class: "compare" }, [
        h("div", { class: "compare-frame" }, [
          h("img", { src: it.after, alt: `${it.task}: grasp after GraspCorrect`, loading: "lazy", width: "256", height: "256" }),
          h("div", { class: "compare-before" }, [h("img", { src: it.before, alt: `${it.task}: base-policy grasp before correction`, loading: "lazy", width: "256", height: "256" })]),
          h("span", { class: "compare-handle", "aria-hidden": "true" }),
          h("span", { class: "tag tag-l", text: "before" }),
          h("span", { class: "tag tag-r", text: "after" }),
          h("input", { type: "range", min: "0", max: "100", value: "50", "aria-label": `${it.task}: reveal before or after` }),
        ]),
        h("figcaption", { text: it.task }),
      ]);
      const frame = wrap.querySelector(".compare-frame");
      const input = wrap.querySelector("input");
      const set = (v) => frame.style.setProperty("--pos", v + "%");
      input.addEventListener("input", () => set(input.value));
      set(50);
      g.appendChild(wrap);
    });
  }

  /* ---------------- figure 7 grid ---------------- */
  function initFig7() {
    const root = document.getElementById("fig7");
    const cols = [["insert_peg", "insert peg"], ["sort_shape_star", "sort shape (star)"], ["cupboard_mustard", "put in cupboard (mustard)"], ["place_cups", "place cups"]];
    const rows = [["gt", "Ground truth"], ["contact_graspnet", "Contact-GraspNet"], ["ours", "Ours"]];
    root.appendChild(h("div", { class: "fig7-corner" }));
    cols.forEach(([, t]) => root.appendChild(h("div", { class: "fig7-col", text: t })));
    rows.forEach(([rid, rt]) => {
      root.appendChild(h("div", { class: "fig7-row" + (rid === "ours" ? " is-ours" : ""), text: rt }));
      cols.forEach(([cid, ct]) => root.appendChild(h("img", { src: `static/images/paper/fig7/${rid}_${cid}.png`, alt: `${rt}, ${ct}`, loading: "lazy", width: "256", height: "256" })));
    });
  }

  /* ---------------- BibTeX copy ---------------- */
  function initCopy() {
    const btn = document.getElementById("copy-bib");
    btn.addEventListener("click", async () => {
      const txt = document.getElementById("bib-text").textContent;
      try { await navigator.clipboard.writeText(txt); btn.textContent = "Copied"; }
      catch (_) {
        const r = document.createRange(); r.selectNodeContents(document.getElementById("bib-text"));
        const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = "Press Ctrl+C";
      }
      setTimeout(() => (btn.textContent = "Copy"), 1600);
    });
  }

  /* ---------------- boot ---------------- */
  function renderCharts() { renderPrelim(); renderAblation(); renderRL(); renderCalvin(); }
  document.addEventListener("DOMContentLoaded", () => {
    initStepper();
    initGallery();
    initFig7();
    initCopy();
    initRL();
    renderPrelim(); renderAblation(); renderCalvin();
    let t = null, lastW = window.innerWidth;
    window.addEventListener("resize", () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      clearTimeout(t); t = setTimeout(renderCharts, 150);
    });
  });
})();
