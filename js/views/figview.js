import { findInGroups } from "./find.js?v=026efb1c50";
// FAA figure viewer and the Figure practice pages (/figures, /figures/<n>).
// The viewer is a native scroll box: at Fit the figure fills the box exactly, so a one-finger swipe scrolls the page; zoomed
// in, the box scrolls in both directions and hands the swipe back to the page at its edges (no scroll trap). Two-finger pinch,
// Ctrl+wheel, double-click/double-tap and the − / + / Fit buttons zoom about a point. Nothing animates: 0 frames when idle.
import { buildQueue, onlyReached } from "../core/progress.js?v=026efb1c50";
import { nextReviewAt } from "../core/srs.js?v=026efb1c50";
import { h, esc, reviewTime, shuffle } from "../core/util.js?v=026efb1c50";
import { FIGS, GROUPS, SUPP, credit, figLink, figureName } from "../../data/figures.js?v=026efb1c50";
import { LESSONS } from "../../data/catalog.js?v=026efb1c50";
import { FIGURE_ITEMS } from "../../data/references.js?v=026efb1c50";
import { withQuestions } from "./practice.js?v=026efb1c50";
const STEPS = [1, 1.5, 2, 3, 4, 6];
// The band of the viewport left clear by the fixed header and navigation.
function clearView() {
  const nav = document.getElementById("nav"), head = document.getElementById("top");
  return [(head && ["sticky", "fixed"].includes(getComputedStyle(head).position) ? head.getBoundingClientRect().bottom : 0) + 8,
    innerHeight - (nav && getComputedStyle(nav).position === "fixed" ? nav.offsetHeight : 0) - 8];
}
export function figViewer(nums, { compact = false, guided = false, finish = null, questionId = null } = {}) {
  nums = [].concat(nums).filter((n) => FIGS[n]); const wrap = h("div", { class: "figv" + (compact ? " compact" : "") });
  if (!nums.length) return wrap;
  let F = FIGS[nums[0]], z = 1, fit = 1, boxW = 0;
  let focus = null;
  const bar = h("div", { class: "figv-bar", role: "group", "aria-label": "Figure controls" });
  const tabs = h("div", { class: "figv-tabs" }); const tabBtns = nums.length < 2 ? [] : nums.map((n) => { const b = h("button", { type: "button", class: "chip" + (n === F.n ? " on" : "") }, "Figure " + n); b.onclick = () => show(n); tabs.append(b); return b; });
  if (nums.length < 2) tabs.append(h("span", { class: "figv-name" }, "Figure " + F.n));
  const out = h("button", { type: "button", class: "chip figv-z", "aria-label": "Zoom out" }, "−"), lvl = h("span", { class: "figv-lvl", "aria-live": "polite" }, "1×"), inn = h("button", { type: "button", class: "chip figv-z", "aria-label": "Zoom in" }, "+"), fitB = h("button", { type: "button", class: "chip figv-fit" }, "Fit");
  const zg = h("div", { class: "figv-zoom" }, out, lvl, inn, fitB); bar.append(tabs, zg);
  const img = h("img", { alt: "", decoding: "async", draggable: "false" }); const box = h("div", { class: "figv-box", tabindex: "0" }, img);
  const cap = h("p", { class: "src figv-cap" }); wrap.append(bar, box, cap);
  // Sectional excerpts get an on-demand plotter for distance and course.
  let plot = null, plotHost = null, plotB = null;
  if (!finish && nums.some(n => FIGS[n].g === "chart")) {
    plotB = h("button", { type: "button", class: "chip plot-toggle", "aria-expanded": "false" }, "Measure distance and course");
    plotHost = h("div", { class: "plot" }, plotB);
    cap.before(plotHost);
    plotB.onclick = async e => {
      if (plot) { closePlot(); if (!focus) layout(); return; }
      if (plotB.hasAttribute("aria-busy")) return;
      const chart = F, keyboard = e.detail === 0;
      plotB.setAttribute("aria-busy", "true");
      try {
        const { plotter } = await import("./fig-measure.js?v=026efb1c50");
        if (chart !== F || !wrap.isConnected) return;
        plotB.textContent = "Done";
        plotB.setAttribute("aria-expanded", "true");
        plotHost.classList.add("on");
        plot = plotter({ F, box, img, panel: plotHost, toggle: plotB });
        if (!focus) layout();
        if (keyboard) plot.seed(); else plotB.focus({ preventScroll: true });
        const [ceiling, floor] = clearView();
        const room = wrap.getBoundingClientRect().top - ceiling;
        const below = plotHost.getBoundingClientRect().bottom + 40 - floor; // room for the longer hint
        const by = room < 0 ? room : Math.min(Math.max(below, 0), room);
        if (by) window.scrollBy({ top: by, behavior: "instant" });
      } catch {
        plotB.textContent = "Couldn’t load. Try again";
      } finally { plotB.removeAttribute("aria-busy"); }
    };
  }
  function closePlot() {
    if (!plotHost) return;
    const focused = plotHost.contains(document.activeElement);
    plot?.remove(); plot = null;
    plotHost.classList.remove("on");
    plotB.textContent = "Measure distance and course";
    plotB.setAttribute("aria-expanded", "false");
    if (focused) plotB.focus({ preventScroll: true });
  }
  const mark = h("div", { class:"figv-frame", "aria-hidden":"true", hidden:true });
  if (guided) box.append(mark);
  const maxZ = () => Math.max(2, 1.6 / fit);
  let fitHeight = 0;
  const guideHeight = () => Math.max(156, Math.min(innerHeight * .42, innerHeight - 430, 460));
  function layout() {
    boxW = box.clientWidth || wrap.clientWidth || 340;
    const vh = window.innerHeight || 800;
    let maxH = Math.min(compact ? vh * .56 : vh * .60, compact ? 560 : 780);
    // While measuring, keep the chart and the readout on screen together.
    if (plot) { const [ceiling, floor] = clearView(); maxH = Math.max(220, Math.min(maxH, floor - ceiling - 230)); }
    fit = Math.min(boxW / F.w, maxH / F.h);
    fitHeight = Math.floor(F.h * fit);
    size();
  }
  function size() {
    const w = Math.floor(F.w * fit * z), hh = Math.floor(F.h * fit * z);
    const vh = window.innerHeight || 800;
    // A single-line table can be as short as 60px at Fit on a phone.
    // Make room to read it when magnified, keeping the controls nearby.
    const height = focus ? Math.min(hh, guideHeight()) :
      Math.min(hh, Math.max(fitHeight, Math.min(vh * .31, 245)));
    box.style.height = Math.floor(height + 2) + "px";
    img.style.width = w + "px";
    img.style.height = hh + "px";
    box.classList.toggle("zoomed", z > 1.001);
    lvl.textContent = z > 1.001 ? (Math.round(z * 10) / 10) + "×" : "1×";
    out.disabled = z <= 1.001;
    fitB.disabled = z <= 1.001 && !focus;
    inn.disabled = z >= maxZ() - .001;
    mark.hidden = !focus;
    plot?.draw();
    if (!focus) return;
    const [l,t,r,b] = focus;
    Object.assign(mark.style, {
      left: (img.offsetLeft + w*l) + "px", top: (img.offsetTop + hh*t) + "px",
      width: (w*(r-l)) + "px", height: (hh*(b-t)) + "px"
    });
  }
  function locate(rect) {
    focus = rect;
    if (!focus) {
      z = 1;
      size();
      box.scrollTo(0,0);
      return;
    }
    const [l,t,r,b] = rect;
    const w = box.clientWidth, h = guideHeight();
    const scale = Math.min((w-22)/(F.w*(r-l)), (h-22)/(F.h*(b-t)));
    z = Math.min(maxZ(), Math.max(1,scale/fit));
    size();
    box.scrollLeft = img.offsetLeft + img.offsetWidth*(l+r)/2 - box.clientWidth/2;
    box.scrollTop = img.offsetTop + img.offsetHeight*(t+b)/2 - box.clientHeight/2;
  }
  // zoom to z2 keeping the content point under (cx, cy) (box coordinates) fixed
  function zoomTo(z2, cx = box.clientWidth / 2, cy = box.clientHeight / 2) { z2 = Math.max(1, Math.min(maxZ(), z2)); if (Math.abs(z2 - z) < 1e-3) return;
    const w0 = img.offsetWidth || 1, h0 = img.offsetHeight || 1, ox = img.offsetLeft, oy = img.offsetTop;
    const nx = (box.scrollLeft + cx - ox) / w0, ny = (box.scrollTop + cy - oy) / h0; z = z2; size();
    box.scrollLeft = nx * img.offsetWidth + img.offsetLeft - cx; box.scrollTop = ny * img.offsetHeight + img.offsetTop - cy; }
  const step = d => zoomTo(d > 0 ? STEPS.find(v => v > z + .001) ?? maxZ()
    : STEPS.slice().reverse().find(v => v < z - .001) ?? 1);
  out.onclick = () => step(-1);
  inn.onclick = () => step(1);
  fitB.onclick = () => locate(null);
  function show(n) { F = FIGS[n]; z = 1;
    if (plotHost) { closePlot(); plotHost.hidden = F.g !== "chart"; } tabBtns.forEach((b, i) => { b.classList.toggle("on", nums[i] === n); b.setAttribute("aria-pressed", String(nums[i] === n)); });
    img.src = F.src; img.alt = `${credit(F.n)}: ${F.t}`; box.setAttribute("aria-label", `${credit(F.n)}, ${F.t}. Zoomable: use the plus and minus buttons, pinch, or Ctrl and the scroll wheel.`);
    cap.innerHTML = `<span>${esc(credit(F.n))} · ${esc(F.t)}</span> <a href="${esc(figLink(F.n))}" target="_blank" rel="noopener">FAA PDF ↗</a> <a href="${esc(F.src)}" target="_blank" rel="noopener">Full size ↗</a>`;
    layout(); box.scrollTo(0, 0); }
  // Two-finger pinch (touch). One finger is never handled here, so it scrolls natively.
  let pin = null; const mid = (t) => { const r = box.getBoundingClientRect(); return [(t[0].clientX + t[1].clientX) / 2 - r.left, (t[0].clientY + t[1].clientY) / 2 - r.top]; };
  const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  box.addEventListener("touchstart", (e) => { if (e.touches.length === 2) { pin = { d: dist(e.touches), z }; } }, { passive: true });
  box.addEventListener("touchmove", (e) => { if (!pin || e.touches.length !== 2) return; e.preventDefault(); const [cx, cy] = mid(e.touches); zoomTo(pin.z * dist(e.touches) / pin.d, cx, cy); }, { passive: false });
  box.addEventListener("touchend", (e) => { if (e.touches.length < 2) pin = null; }, { passive: true });
  box.addEventListener("gesturestart", (e) => e.preventDefault());   // Safari: keep the page itself from zooming
  // Desktop: Ctrl/⌘ + wheel zooms (a plain wheel scrolls), drag pans when zoomed, double-click toggles 2× / Fit.
  box.addEventListener("wheel", (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const r = box.getBoundingClientRect(); zoomTo(z * Math.exp(-e.deltaY * 0.0025), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  let drag = null; box.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || z <= 1.001 || e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, l: box.scrollLeft, t: box.scrollTop }; box.setPointerCapture(e.pointerId); box.classList.add("drag"); });
  box.addEventListener("pointermove", (e) => { if (!drag) return; box.scrollLeft = drag.l - (e.clientX - drag.x); box.scrollTop = drag.t - (e.clientY - drag.y); });
  const endDrag = () => { drag = null; box.classList.remove("drag"); }; box.addEventListener("pointerup", endDrag); box.addEventListener("pointercancel", endDrag);
  box.addEventListener("dblclick", (e) => { const r = box.getBoundingClientRect(); if (z > 1.001) { zoomTo(1); box.scrollTo(0, 0); } else zoomTo(2.5, e.clientX - r.left, e.clientY - r.top); });
  box.addEventListener("keydown", (e) => { if (e.key === "+" || e.key === "=") { e.preventDefault(); step(1); } else if (e.key === "-") { e.preventDefault(); step(-1); } else if (e.key === "0") { e.preventDefault(); fitB.onclick(); } });
  // Measure the stable wrapper width rather than any scrollbars inside
  // the chart. Never resize an observed box from its notification callback.
  let previousWidth = 0, frame = 0;
  const resize = () => {
    frame = 0;
    if (!wrap.isConnected) { ro.disconnect(); return; }
    const width = wrap.clientWidth;
    if (!width || width === previousWidth) return;
    previousWidth = width;
    layout();
    if (focus) locate(focus);
  };
  const ro = new ResizeObserver(() => {
    if (!frame && (!wrap.isConnected || wrap.clientWidth !== previousWidth)) frame = requestAnimationFrame(resize);
  });
  ro.observe(wrap);
  queueMicrotask(resize);
  show(F.n);
  if (guided) {
    const guide = makeGuide(F.n, (entry) => {
      mark.replaceChildren();
      if (entry?.aim) {
        const [x,y]=entry.aim;
        mark.append(h("span",{class:"fig-trace",style:`width:${100*x}%;height:${100*(1-y)}%`}));
      }
      locate(entry?.rect || null);
    }, wrap, finish, questionId);
    // Adjacent to the chart for both touch users and screen readers.
    cap.before(guide);
  }
  return wrap;
}

function makeGuide(n, focusStep, wrap, finish, questionId) {
  const host = h("section", { class:"fig-guide", "aria-label":"Guided reading" });
  const next = h("button", {type:"button", class:"btn pri arrow"}, "Walk me through it");
  const prev = h("button", {type:"button", class:"btn", hidden:true}, "Back");
  const reset = h("button", {type:"button", class:"fig-center", hidden:true}, "Recenter");
  const story = h("div", { class:"fig-story", "aria-live":"polite", "aria-atomic":"true" });
  const actions = h("div", { class:"fig-steps" }, prev, next, reset);
  host.append(story, actions);
  let steps = null, index = -1;
  function update(i) {
    index = i;
    const entry = steps[i];
    const reading = !!entry;
    if (!reading && finish) { finish(); return; }
    story.replaceChildren();
    reset.hidden = !reading;
    prev.hidden = !reading || (!!finish && i === 0);
    host.classList.toggle("is-reading",reading);
    next.textContent = !reading ? "Walk me through it" : i < steps.length-1 ? "Next" : "Finish";
    prev.textContent = i > 0 ? "Back" : "Close";
    if (reading) {
      if (steps.length>1) story.append(h("span", { class:"label" }, `Step ${i+1} of ${steps.length}`));
      story.append(h("h2", {}, entry.title), h("p", {}, entry.text));
    }
    focusStep(entry);
    if (!reading) next.focus({preventScroll:true});
    if (finish) {
      // Enter/Escape and scrolling stay in the walkthrough. Do not advance
      // the question or move the lesson underneath the dialog.
      const dialog = host.closest("dialog");
      if (dialog) dialog.scrollTop = 0;
      return;
    }
    // Show the evidence and its explanation together. Leave the zoom
    // buttons accessible if the page began below the top of the screen.
    const top = wrap.getBoundingClientRect().top;
    const offset = document.getElementById("top")?.offsetHeight || 0;
    const nav = document.getElementById("nav");
    const bottom = nav && getComputedStyle(nav).position === "fixed" ? nav.offsetHeight : 0;
    if (top < offset || actions.getBoundingClientRect().bottom > innerHeight - bottom - 10) {
      window.scrollBy({top:top-offset-10, behavior:"instant"});
    }
  }
  prev.onclick = () => update(index-1);
  reset.onclick = () => focusStep(steps[index]);
  next.onclick = async () => {
    if (!steps) {
      if (next.hasAttribute("aria-busy")) return;
      next.setAttribute("aria-busy","true");
      try {
        if (questionId) {
          const { FIGURE_ANSWERS } = await import("../../data/figure-answers.js?v=026efb1c50");
          steps = FIGURE_ANSWERS[n]?.(questionId);
        } else {
          const { FIGURE_GUIDES } = await import("../../data/figure-guides.js?v=026efb1c50");
          steps = FIGURE_GUIDES[n];
        }
        if (!steps?.length) throw new Error("Missing figure guide");
      } catch {
        story.textContent = "The walkthrough couldn’t load. You can still use the figure or try again.";
        return;
      } finally { next.removeAttribute("aria-busy"); }
    }
    if (host.isConnected && steps) update(index+1 < steps.length ? index+1 : -1);
  };
  if (finish) queueMicrotask(() => { if (host.isConnected) next.click(); });
  return host;
}

// The student can get back to the very same question, chart zoom and
// position. Only the answer feedback and the lesson offer this action.
export function walkButton(n, title = "Read Figure " + n + " step by step", questionId = null) {
  const trigger = h("button", { type:"button", class:"walk-button", "aria-haspopup":"dialog" }, title);
  trigger.onclick = () => {
    const F = FIGS[n];
    const dialog = h("dialog", { class:"study-help walk-dialog", "aria-label":"Reading Figure " + n });
    const close = () => dialog.close();
    const leave = h("button", { type:"button", "aria-label":"Close walkthrough", autofocus:true, onclick:close }, "×");
    const head = h("div", {class:"study-head"}, h("h2",{},figureName(F)), leave);
    const view = figViewer(n, {guided:true, compact:true, finish:close, questionId});
    dialog.append(head, view, h("p",{class:"fig-disclaimer"}, "2018 study figure. Use current charts for flight."));
    dialog.onkeydown = e => e.stopPropagation();
    dialog.onclick = e => { if (e.target === dialog) close(); };
    dialog.onclose = () => {
      dialog.remove();
      if (trigger.isConnected) trigger.focus({preventScroll:true});
    };
    document.querySelector("main").append(dialog);
    dialog.showModal();
  };
  return trigger;
}

// Questions per figure, in source order
export function figQuestions(n) { return (FIGURE_ITEMS[+n] || []).slice(); }
const where = (F) => { const [l, s] = F.at.split("/"); const L = LESSONS[l]; return { href: `/lesson/${l}/${s}`, name: L ? `${L.code ? L.code + " · " : ""}${L.title}` : l }; };
const page = (host) => { const p = h("div", { class: "page figpage" }); host.append(p); return p; };
// Figure practice uses the same page and review eligibility as topic practice.
// Give the list and each figure a small session with an explicit way back.
function figureStart(host, ids, n = null) {
  const group = h("div", { class:"btns mt figure-start" });
  const available = onlyReached(ids);
  const { queue } = buildQueue(shuffle(available), {max:3, newMax:3});
  if (queue.length) {
    const title = n ? "Figure " + n : "Figure practice";
    const start = h("button", { type:"button", class:"btn pri arrow" },
      `Try ${queue.length} question${queue.length > 1 ? "s" : ""}`);
    start.onclick = withQuestions(queue, ({session}) => {
      host.replaceChildren();
      window.scrollTo({top:0,behavior:"instant"});
      session(page(host), { queue, mode:"learn", title, label:title, onExit:() => {
        host.replaceChildren();
        figures(host,n);
        window.scrollTo({top:0,behavior:"instant"});
      } });
    });
    group.append(start);
  } else if (available.length) {
    const when = nextReviewAt(available);
    if (Number.isFinite(when)) group.append(h("p", {class:"dim"}, "Next figure review " + reviewTime(when) + "."));
  }
  if (n) {
    const at = where(FIGS[n]);
    group.append(h("a", {class:"btn arrow",href:at.href}, "Read the lesson"));
    if (!available.length) group.append(h("p", {class:"dim"}, "Practice questions follow the lesson page."));
  } else {
    group.append(h("a", {class:"btn arrow",href:"/figures/36"}, "Explore a wind chart"));
    if (!available.length) group.append(h("p", {class:"dim"}, "Walkthroughs are open now. Questions follow the pages you read."));
  }
  return group;
}
export function figures(host, n) {
  if (n != null && FIGS[n]) return figurePage(host, +n);
  const p = page(host);
  const ids = [...new Set(Object.values(FIGS).flatMap(F => figQuestions(F.n)))];
  p.innerHTML = `<section class="hero"><span class="label">Figure practice · ${esc(SUPP.code)}</span><h1>Read the FAA figures</h1><p>Pick a chart for a three-step walkthrough. Then try a few questions with the original figure and no hints.</p></section>`;
  p.append(figureStart(host,ids));
  for (const [g, name] of GROUPS) { const fs = Object.values(FIGS).filter((F) => F.g === g); if (!fs.length) continue;
    const sec = h("section", { class: "mt figgroup" }); sec.innerHTML = `<span class="label">${esc(name)}</span>`;
    for (const F of fs) { const k = figQuestions(F.n).length; const w = where(F);
      const a = h("a", { class: "row grow figrow", href: `/figures/${F.n}` }); a.innerHTML = `<span class="code">FIG ${F.n}</span><div><div class="t">${esc(figureName(F))}</div><div class="s">${k ? `${k} question${k > 1 ? "s" : ""}` : "Reference for other figures"} · taught in ${esc(w.name)}</div></div><span class="go">→</span>`; sec.append(a); }
    p.append(sec); }
  findInGroups(p, ".figrow", "Search by figure number or topic");
  const credit = h("p", { class:"src mt", style:"white-space:normal" },
    `Source · ${SUPP.code} (FAA, ${SUPP.year}). Historical illustrations for study only. Use current charts for flight. `);
  credit.append(h("a", {href:SUPP.page,target:"_blank",rel:"noopener"}, "FAA supplements ↗"));
  p.append(credit);
}
function figurePage(host, n) {
  const F = FIGS[n], p = page(host);
  p.innerHTML = `<a class="label" href="/figures">← Figure practice</a><h1 class="mt figh">${esc(figureName(F))}</h1>`;
  p.append(figViewer([n],{guided:true}));
  p.append(figureStart(host,figQuestions(n),n));
  p.append(h("p", {class:"dim fig-note"}, "Study figure from 2018. Use current publications for flight."));
  const others = Object.values(FIGS).filter((x) => x.g === F.g && x.n !== n); if (others.length) { const s = h("p", { class: "src mt", style: "white-space:normal" }); s.innerHTML = "More in this group: " + others.map((x) => `<a href="/figures/${x.n}">Figure ${x.n}</a>`).join(" · "); p.append(s); } }
// Open the teaching overlay here, or use the dedicated figure practice page.
export function figLinks(lesson, sec) {
  const fs = Object.values(FIGS).filter(F => F.at === `${lesson}/${sec}`);
  if (!fs.length) return null;
  const d = h("div", {class:"figlinks mt"}, h("span", {class:"label"}, "Read a figure together"));
  for (const F of fs) {
    const k = figQuestions(F.n).length;
    const practice = h("a", {class:"figlink", href:"/figures/"+F.n,
      "aria-label":(k ? "Practice with " : "Open ") + "Figure " + F.n}, k ? "Practice →" : "Full figure →");
    d.append(h("div", {class:"fig-resources"},
      walkButton(F.n, `Figure ${F.n} · ${figureName(F)}`), practice));
  }
  return d;
}
