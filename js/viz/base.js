// Shared building blocks for every visualization: frame, corner labels, caption, sliders, chips,
// and the signature "point of light" line draw (a bright head with a glowing tail lays the line down).
import { inputField } from "./input-state.js?v=c2f8d58401";
import { h, s, esc, ease, reduced, clamp } from "../core/util.js?v=c2f8d58401";
export const ACC = "#ffad42", INK = "#F2F1EC";
export const FAINT = "rgba(184,207,230,.29)", FAINT2 = "rgba(201,220,241,.57)";

// These captions range from a single label to several lines of feedback.
// Keep the controls above them, including when text wraps on a phone.
const CONTROLS_FIRST = new Set(["shelf-flight","convoutlook","gfa","fbcalc","aoa","speeds","pressurization","cabinheat","icing","standby","pitotstatic","fueltab","fuel-entry","slip","wake","rightofway","circulation","pressure-compare","station","cloud-field","fogtypes","fog-sight","front-chart","ice-shapes",
  "pic-condition","tslife","airspace","airchart","asi","sectional","lights","chartread","earth-grid","latlong","windtri","wind-plot","taxi-turn","nose-gear","e6b","navlog","leg-wind","night-distance","charlie-calls","taxi-change","taxi-corner","trim-pressure","frost","briefing-time","runup-limits","wind-axis","landing-length","diversion-budget","bus-feed","stall-arc","final-turn","storm-time","vor","bearing-card","dme","nightvision","poslights","nightclock","vision-systems","night-field","pilot-ratings","radar-shadow","sky-scan","obstruction","oxygen-types","hypervent","earblock","sinus","spatialdis","turnsense","scanblock","blindspot","cabin-clues","stresscurve","sleep-log","ramp-health","alcohol","medicine","divewait","medexpiry","basicmed","workload","flight-ready","diversion","runway-choice"]);

// On wider lesson pages, put a diagram and its controls in one working area.
// The picture keeps its own dimensions as feedback changes. Specialized
// activities (cockpit, scenarios, maps, etc.) handle their own layout.
const PAIRED = new Set(`
  pilotpath certladder cutaway speeds fueltab structure vg asi gyro mtr vfr-routes suachart sua-crossing airchart chartread sectional wxchart convoutlook airspace shelf-flight
  plane3d axes forces3d engine4 combustion flaptypes magcheck carbice fuel-entry mixture prop fuel3d
  elecsys standby pitotstatic gear3d heat3d icing3d cabinheat icing ap3d pressurization aoa flightprinciples wing-stall
  dragcurve wake loadfactor leftturn turn-space clear-turn surveillance sight-picture stability groundeffect lapse densalt
  pattern readback tower-final wind-chart lee air-mile bounce rightofway compass final-view hot-spots holdmarks lahso lights segcircle lightgun perf slip
  groundref gliderange arm climbcompare climb-plan cruise-table perfchart circulation pressure-compare station cloud-field localwind parcel
  cloudbase fogtypes fog-sight front front-chart tslife ice-shapes radarage satellite fbcalc gfa efloor vfrmins cruisealt equipment pic-condition emergency-report safe-altitude solo-route turn-cost landing-choice crashenergy sunset-light maintenance ad-parts hangar-damage
  asrsgate near-pass seat-swap costshare currency fieldprof steepturn spin altimeter
  vsilag turncoord attind compasserr oatcheck turn180 earth-grid latlong windtri wind-plot taxi-turn nose-gear e6b navlog leg-wind night-distance charlie-calls taxi-change taxi-corner trim-pressure frost briefing-time runup-limits wind-axis landing-length diversion-budget bus-feed stall-arc final-turn storm-time
  vor bearing-card dme nightvision approachillusion poslights nightclock vision-systems night-field pilot-ratings radar-shadow sky-scan obstruction oxygen-types hypervent earblock sinus
  spatialdis turnsense scanblock blindspot cabin-clues stresscurve sleep-log ramp-health alcohol medicine divewait medexpiry basicmed workload flight-ready diversion runway-choice`.trim().split(/\s+/));

// Long debriefs need a full reading line. Keep the choice of layout stable
// while the result changes, including when a different answer is shorter.
const FULL_DEBRIEF = new Set(`
  structure vg mtr vfr-routes suachart sua-crossing airchart sectional convoutlook shelf-flight
  forces3d engine4 combustion flaptypes magcheck carbice fuel-entry mixture prop fuel3d elecsys
  pitotstatic heat3d icing3d cabinheat icing ap3d pressurization loadfactor stability densalt pattern
  holdmarks lahso segcircle readback tower-final lee air-mile bounce lightgun climb-plan cruise-table perf groundref perfchart parcel
  front fbcalc gfa vfrmins equipment pic-condition emergency-report safe-altitude solo-route turn-cost landing-choice crashenergy sunset-light maintenance ad-parts hangar-damage asrsgate near-pass costshare currency steepturn altimeter vsilag gyro turncoord attind compasserr oatcheck turn180
  earth-grid latlong windtri wind-plot taxi-turn nose-gear e6b navlog charlie-calls taxi-change taxi-corner briefing-time runup-limits wind-axis landing-length leg-wind vor bearing-card dme nightvision poslights nightclock vision-systems night-field pilot-ratings radar-shadow sky-scan obstruction oxygen-types hypervent earblock sinus spatialdis turnsense scanblock blindspot cabin-clues stresscurve sleep-log ramp-health alcohol medicine divewait medexpiry basicmed workload flight-ready diversion runway-choice`.trim().split(/\s+/));

function pairControls(type, root, stage, ctrl, cap, ex) {
  if (stage.parentElement !== root || !ctrl.children.length && !root.querySelector(".ctrl-live")) return;
  if (root.matches(".ramp-figure,.ctrl-top") || ctrl.compareDocumentPosition(stage) & Node.DOCUMENT_POSITION_FOLLOWING) return;
  const key = stage.nextElementSibling?.matches(".viz-key") ? stage.nextElementSibling : null;
  const view = (key || stage).nextElementSibling;
  const picture = h("div",{class:"viz-picture"});
  stage.before(picture);
  picture.append(stage);
  if (key) picture.append(key);
  if (view?.classList.contains("viewctl")) picture.append(view);
  if (cap.parentElement === root && cap.nextElementSibling === ctrl) {
    if (type === "structure") ctrl.after(cap);
    else ex.before(cap);
  }
  const meters=ctrl.querySelector(":scope > .elec-meters");
  if(meters) picture.append(meters);
  if (type === "prop" || type === "carbice") {
    const strip = root.querySelector(":scope > .vstrip");
    if (strip) picture.append(strip);
  }
  root.classList.add("paired");
  if (FULL_DEBRIEF.has(type) || root.classList.contains("walk")) root.classList.add("full-result");
}

// On a phone the tallest panels separate a drawing from the controls that
// change it. Keep one compact part pinned under the lesson bar while the
// rest of that panel scrolls. CSS decides when pinning applies.
const PINS = {
  prop: [".ctrl-live", "sliders"],
  carbice: [".ctrl-live", "sliders"],
  elecsys: [".elec-meters", "readout"],
  vg: [".viz-picture", "picture"]
};

function pinOnPhone(type, root, cleanup) {
  const pin = PINS[type];
  if (!pin || !root.closest(".reader")) return;
  const part = root.querySelector(pin[0]);
  if (!part) return;
  root.classList.add("pin-phone", "pin-" + pin[1]);
  part.classList.add("pinned");
  const measure = () => root.style.setProperty("--pin-h", part.offsetHeight + "px");
  const size = new ResizeObserver(measure);
  size.observe(part);
  measure();
  // Keyboard focus must never land underneath the pinned part.
  root.addEventListener("focusin", e => {
    if (part.contains(e.target) || getComputedStyle(part).position !== "sticky" || !e.target.matches(":focus-visible")) return;
    requestAnimationFrame(() => {
      const cover = part.getBoundingClientRect().bottom, box = e.target.getBoundingClientRect();
      if (box.top < cover + 6 && box.bottom > part.getBoundingClientRect().top) scrollBy({ top: box.top - cover - 12, behavior: "instant" });
    });
  });
  cleanup(() => size.disconnect());
}

export function frame(host, { cls = "", corners = {}, heading = false, caption = null, explain = "", clamp = false } = {}) {
  const root = h("figure", { class: "viz " + cls }); const stage = h("div", { class: "stage" }); root.append(stage);
  // Leave the whole plot available for labels on dense charts. A heading
  // wraps with the text size and never covers a tick, reading or hit area.
  const bar = heading ? h("div", { class:"viz-heading" }) : null;
  if (bar) stage.before(bar);
  for (const k of ["tl", "tr", "bl", "br"]) {
    if (corners[k]) (bar && k.startsWith("t") ? bar : stage).append(h("div", { class:"corner " + k }, corners[k]));
  }
  const cap = h("div", { class: "caption" }); stage.append(cap);
  const ctrl = h("div", { class: "ctrl" }); const ex = h("div", { class: "explain" });
  const vt = host.closest?.("[data-viz]");
  root.append(ctrl, ex);
  if (cls.includes("capin")) root.insertBefore(cap, CONTROLS_FIRST.has(vt?.dataset.viz) ? ex : ctrl);
  host.append(root);
  const api = { root, stage, ctrl, explainEl: ex, cleanup: [],
    // update the caption text in place so the headline underline draws on once per visual, never again on a value or label change
    caption(label, big) { if (!label && !big) { cap.innerHTML = ""; return; } const l = cap.querySelector(".label"), b = cap.querySelector(".big"); if (!!l === !!label && !!b === !!big && (l || b)) { if (l && l.textContent !== label) l.textContent = label; if (b && b.textContent !== big) b.textContent = big; return; } cap.innerHTML = `${label ? `<span class="label">${esc(label)}</span>` : ""}${big ? `<span class="big">${esc(big)}</span>` : ""}`; },
    explain(html) { ex.innerHTML = html || ""; ex.style.display = html ? "" : "none"; if (clamp) fold(); },
    corner(k, text) { let c = root.querySelector(".corner." + k); if (!c) { c = h("div", { class: "corner " + k }); stage.append(c); } c.textContent = text || ""; },
    on(fn) { api.cleanup.push(fn); }, destroy() { api.cleanup.forEach((f) => { try { f(); } catch (e) {} }); root.remove(); } };
  // clamp: a long explanation shows four lines and a More button (the full text, sources included, stays in the page)
  let more = null; function fold() { if (!more) { ex.classList.add("ex-clamp"); more = h("button", { type: "button", class: "ex-more", "aria-expanded": "false" }, "Full explanation ▾"); ex.before(more);   // above the text, so it never moves when the text opens
      more.addEventListener("click", () => { const o = ex.classList.toggle("open"); more.textContent = o ? "Shorter ▴" : "Full explanation ▾"; more.setAttribute("aria-expanded", String(o)); }); }
    requestAnimationFrame(() => { if (ex.classList.contains("open")) return; more.style.display = ex.scrollHeight > ex.clientHeight + 2 ? "" : "none"; }); }
  if (caption) api.caption(caption[0], caption[1]); api.explain(explain);
  if (!ctrl.childNodes.length) queueMicrotask(() => { if (!ctrl.childNodes.length) ctrl.style.display = "none"; });
  if (vt && PHONE_FIT.has(vt.dataset.viz)) root.classList.add("pfit");   // phones: compact control grid, picture first, text last (see .pfit in app.css)
  if (vt && LIVE_FIRST.has(vt.dataset.viz)) { root.classList.add("slfirst"); queueMicrotask(() => liveFirst(root, stage, ctrl, cap, ex)); }
  if (vt?.closest(".page-visual") && PAIRED.has(vt.dataset.viz)) queueMicrotask(() => { pairControls(vt.dataset.viz,root,stage,ctrl,cap,ex); pinOnPhone(vt.dataset.viz,root,api.on); });
  return api;
}
// Play-while-you-watch layout (GL2 systems visuals): the live sliders sit directly under the stage so the visual and every
// slider fit on one phone screen; then the option chips (compact, wrapping rows), then any strip, chart or readout drawn
// under the stage, and the headline last. Runs once after mount, when the controls exist; nothing moves afterwards.
// Visuals laid out for one phone screen (picture, controls, then text). Add a visual here once its phone layout is checked (PHONEFIT_PROGRESS.md).
export const PHONE_FIT = new Set(["holdmarks", "structure", "elecsys", "pitotstatic", "vspeeds", "perf", "vfrmins", "fus3d", "groundref", "vg", "mixture", "xwind", "elec3d", "densalt"]);
export const LIVE_FIRST = new Set(["stability", "flaptypes", "prop", "mixture", "carbice", "combustion", "engine4", "magcheck", "starter", "vg", "fuel3d", "elecsys", "icing", "icing3d", "hypoxia", "koel", "pressurization", "cabinheat", "heat3d", "autopilot", "ap3d", "gear", "gear3d"]);
function liveFirst(root, stage, ctrl, cap, ex) {
  const items = [...ctrl.children].filter((c) => c.classList.contains("slider") || (c.classList.contains("ctrl-row") && c.querySelector(".slider")));
  const top = stage.nextElementSibling?.matches(".viewctl,.viz-key") ? stage.nextElementSibling : stage;   // keep the View slider or key with its picture
  let live = null; if (items.length) { live = h("div", { class: "ctrl ctrl-live" }); items.forEach((c) => live.append(c)); top.after(live); }
  if (!ctrl.children.length) ctrl.style.display = "none"; else (live || top).after(ctrl);   // chips next, before any strip, chart or readout under the stage
  if (root.classList.contains("capin")) { const m = ex.previousElementSibling; root.insertBefore(cap, m && m.classList.contains("ex-more") ? m : ex); }
}
// A control row that always takes its own full line in the controls bar, with a small mono label in front.
// Groups placed in separate rows never end up side by side, whatever the selection.
export function row(parent, label) { const r = h("div", { class: "ctrl-row" }); if (label) r.append(h("span", { class: "label ctrl-lab" }, label)); parent.append(r); return r; }
export function slider(parent, { label, min, max, step = 1, value, fmt = (v) => v, oninput, id }) {
  const uid = id || "s" + Math.random().toString(36).slice(2, 8);
  const inp = h("input", { type: "range", min, max, step, value, id: uid, "aria-label": label });
  const out = h("output", { for: uid }, fmt(+value));
  const w = h("div", { class: "slider" }, h("label", { for: uid }, label), inp, out); parent.append(w);
  const set = (v, fire = true) => {
    if (inp.value !== String(v)) inp.value = v;
    const text = String(fmt(+inp.value));
    if (out.textContent !== text) out.textContent = text;
    if (fire && oninput) oninput(+inp.value);
  };
  inputField(w, () => +inp.value, set);
  inp.addEventListener("input", () => set(inp.value));
  return { el: w, input: inp, get value() { return +inp.value; }, set };
}
// toggle: tapping the active chip again clears it and calls onchange(null).
export function chips(parent, options, value, onchange, { label, toggle = false } = {}) {
  const wrap = h("div", { class: "chips", role: "group", "aria-label": label || "options" });
  const btns = options.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; const b = h("button", { class: "chip" + (v === value ? " on" : ""), type: "button", "aria-pressed": v === value ? "true" : "false" }, t);
    b.addEventListener("click", () => { const nv = toggle && String(value) === String(v) ? null : v; api.set(nv); onchange && onchange(nv); }); b.dataset.v = v; wrap.append(b); return b; });
  const api = {
    el: wrap,
    enable(keys) {
      const ok = new Set(keys.map(String));
      for (const b of btns) {
        const disabled = !ok.has(b.dataset.v);
        if (b.disabled !== disabled) b.disabled = disabled;
      }
    },
    set(v) {
      value = v;
      for (const b of btns) {
        const on = b.dataset.v === String(v);
        b.classList.toggle("on", on);
        if (b.getAttribute("aria-pressed") !== String(on)) b.setAttribute("aria-pressed", on);
      }
    },
    get value() { return value; }
  };
  inputField(wrap, () => value, v => { api.set(v); onchange?.(v); });
  parent.append(wrap); return api;
}
export function readout(parent, items) { const w = h("div", { class: "readout" }); const els = {};
  items.forEach(([k, label]) => { const b = h("b", {}, "–"); w.append(h("div", {}, b, h("span", {}, label))); els[k] = b; }); parent.append(w);
  return (k, v) => {
    if (els[k].textContent !== String(v)) els[k].textContent = v;
  };
}

// ---------- SVG helpers ----------
// Fragment references resolve across the whole document. Give each mounted
// SVG its own filters and arrowheads, even in a second view of a lesson.
let sceneId = 0;
export function scopeDefs(svg, defs) {
  const prefix = "scene-" + (++sceneId) + "-";
  svg.dataset.defs = prefix;
  for (const def of defs.children) if (def.id) def.id = prefix + def.id;
}
export function defUrl(node, id) {
  const owner = node.ownerSVGElement || node;
  return "url(#" + (owner.dataset.defs || "") + id + ")";
}
export function svg(stage, vb, { cls = "full" } = {}) {
  const el = s("svg", { viewBox: vb, class: cls, preserveAspectRatio: "xMidYMid meet", role: "img" }); stage.prepend(el);
  const defs = s("defs", {}, el);
  // userSpaceOnUse so perfectly horizontal or vertical lines (zero-area bounding box) still glow
  const [vx, vy, vw, vh] = vb.split(/[ ,]+/).map(Number); const R = `filterUnits="userSpaceOnUse" x="${vx - vw}" y="${vy - vh}" width="${vw * 3}" height="${vh * 3}"`;
  defs.innerHTML = `<filter id="gw" ${R}><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="gw2" ${R}><feGaussianBlur stdDeviation="5"/></filter>
  <radialGradient id="dotg"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${ACC}"/><stop offset="1" stop-color="${ACC}" stop-opacity="0"/></radialGradient>
  <marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${ACC}"/></marker>
  <marker id="ahw" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${INK}"/></marker>`;
  scopeDefs(el, defs);
  return el;
}
// Draw a path on with a moving point of light + glowing tail. Returns a cancel fn. Works for <path>, <line>, <polyline>, <circle>.
const running = new WeakMap();
export function drawOn(el, { dur = 1300, delay = 0, tail = 0.12, light = true, done } = {}) {
  if (running.has(el)) running.get(el)();
  let L = 0; try { L = el.getTotalLength(); } catch (e) {}
  if (!L || reduced()) { el.style.strokeDasharray = ""; el.style.strokeDashoffset = ""; done && done(); return () => {}; }
  el.style.strokeDasharray = `${L} ${L}`; el.style.strokeDashoffset = L;
  const parent = el.parentNode; let tailEl = null, dot = null;
  if (light) {
    tailEl = el.cloneNode(); tailEl.removeAttribute("id"); tailEl.removeAttribute("marker-end"); tailEl.removeAttribute("marker-start"); tailEl.setAttribute("stroke", "#cfe0ff"); tailEl.setAttribute("filter", defUrl(el,"gw"));
    tailEl.setAttribute("stroke-width", (parseFloat(el.getAttribute("stroke-width")) || 1.5) * 1.6); tailEl.style.opacity = 1; tailEl.setAttribute("fill", "none"); parent.appendChild(tailEl);
    dot = s("circle", { r: 7, fill: defUrl(el,"dotg") }, parent);
  }
  let raf, t0 = null, stopped = false;
  const tl = Math.max(8, L * tail);
  const step = (ts) => { if (stopped) return; if (!el.isConnected) { cancel(); return; } /* scene was redrawn: drop the stale draw-on */ if (t0 == null) t0 = ts + delay; const k = clamp((ts - t0) / dur, 0, 1), p = ease(k), d = L * p;
    el.style.strokeDashoffset = L - d;
    if (light) { const seg = Math.min(tl, d); tailEl.style.strokeDasharray = `0 ${d - seg} ${seg} ${L + 10}`; tailEl.style.strokeDashoffset = 0; const pt = el.getPointAtLength(d); dot.setAttribute("cx", pt.x); dot.setAttribute("cy", pt.y); const o = Math.sin(Math.PI * p) ** 0.4; dot.style.opacity = o; tailEl.style.opacity = o; }
    if (k < 1) raf = requestAnimationFrame(step); else finish(); };
  const finish = () => { tailEl && tailEl.remove(); dot && dot.remove(); el.style.strokeDasharray = ""; el.style.strokeDashoffset = ""; running.delete(el); done && done(); };
  raf = requestAnimationFrame(step);
  const cancel = () => { stopped = true; cancelAnimationFrame(raf); tailEl && tailEl.remove(); dot && dot.remove(); el.style.strokeDasharray = ""; el.style.strokeDashoffset = ""; running.delete(el); };
  running.set(el, cancel); return cancel;
}
// Highlight one group in an SVG scene: everything else drops to faint wireframe; the chosen element is redrawn in the accent.
export function isolate(groups, key, { draw = true } = {}) {
  for (const [k, g] of Object.entries(groups)) { const on = k === key; g.classList.toggle("hl", on); g.style.opacity = key && !on ? 0.55 : 1;
    g.querySelectorAll("[data-ink]").forEach((p) => { p.setAttribute("stroke", on ? ACC : p.dataset.ink); if (p.dataset.fillink) p.setAttribute("fill", on ? ACC : p.dataset.fillink); p.setAttribute("filter", on ? defUrl(p,"gw") : ""); });
    if (on && draw) g.querySelectorAll("[data-ink]").forEach((p, i) => drawOn(p, { dur: 1100, delay: i * 60, light: i < 3 })); }
}
// tween helper (rAF, eased). Uses GSAP when present for the ease curve.
export function tween(from, to, dur, onUpdate, done) {
  if (reduced()) { onUpdate(to, 1); done && done(); return () => {}; }
  let raf, t0; const keys = Object.keys(to); const st = (ts) => { t0 ??= ts; const k = clamp((ts - t0) / dur, 0, 1), e = ease(k); const v = {}; keys.forEach((kk) => (v[kk] = from[kk] + (to[kk] - from[kk]) * e)); onUpdate(v, k); if (k < 1) raf = requestAnimationFrame(st); else done && done(); };
  raf = requestAnimationFrame(st); return () => cancelAnimationFrame(raf);
}
export const fmt = { kt: (v) => `${Math.round(v)} kt`, deg: (v) => `${Math.round(v)}°`, ft: (v) => `${Math.round(v).toLocaleString()} ft`, lb: (v) => `${Math.round(v).toLocaleString()} lb` };
export const D2R = Math.PI / 180;

// When a learner has scrolled down to Play, the action can take place
// entirely behind the lesson toolbar. Move only a cropped lesson picture,
// on a deliberate playback request. Never follow a slider or an auto-loop.
export function showPlayback(stage) {
  if(!stage.closest(".page-visual"))return;
  const rail=stage.closest(".reader")?.querySelector(":scope > .prog");
  if(!rail)return;
  const top=rail.getBoundingClientRect().bottom, rect=stage.getBoundingClientRect();
  if(stage.closest(".flight-active")){
    // The lesson rail scrolls away on short screens. Its current position
    // is not the boundary of the visible page in that layout.
    const start=parseFloat(getComputedStyle(stage).scrollMarginTop)||top;
    const nav=document.querySelector(".top > .nav")?.getBoundingClientRect();
    const bottom=nav?.top>start?nav.top:innerHeight;
    const strip=stage.nextElementSibling;
    const end=strip?.matches(".flight-strip")?strip.getBoundingClientRect().bottom:rect.bottom;
    if(rect.top<start-13||rect.bottom>bottom||(end>bottom&&end-rect.top<=bottom-start))
      window.scrollBy({top:rect.top-start,behavior:"instant"});
    return;
  }
  if(rect.top+20<top){
    stage.scrollIntoView({block:rect.height>innerHeight-top?"center":"start",behavior:"instant"});
  }
}

// A pause button for repeating CSS traces. The picture stays readable
// with no animation. There is no JS frame loop, even while playing.
export function traceControl(scene, slot, name) {
  const toggle=h("button",{class:"trace-control",type:"button"});
  let inView=false, paused=false, rested=false, timer=0;
  const host=scene.closest("figure")||scene;
  function update(){
    const still=paused||rested;
    scene.style.setProperty("--trace-state",inView && !still?"running":"paused");
    toggle.classList.toggle("stopped",still);
    toggle.setAttribute("aria-label",(still?"Resume ":"Pause ")+name);
    clearTimeout(timer);
    // Rest after a few passes. The same button resumes.
    if(inView && !still)timer=setTimeout(()=>{rested=true;update();},12000);
  }
  const wake=e=>{if(e.target===toggle||paused)return;rested=false;update();};
  for(const type of WAKE)host.addEventListener(type,wake,true);
  toggle.onclick=()=>{if(rested)rested=false;else paused=!paused;update();};
  const observer=new IntersectionObserver(entries=>{
    inView=entries[entries.length-1].isIntersecting;
    if(inView)rested=false;
    update();
  });
  observer.observe(scene);
  update();
  slot.append(toggle);
  return {toggle,destroy:()=>{observer.disconnect();clearTimeout(timer);for(const type of WAKE)host.removeEventListener(type,wake,true);}};
}

// Shared replay button for motion that has come to rest.
export function replayButton(onreplay) {
  const b = h("button", { type:"button", class:"motion-replay", "aria-label":"Replay motion", title:"Replay motion", hidden:true, onclick:onreplay });
  b.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16 10a6 6 0 1 1-1.8-4.3M16 3v4h-4"/></svg>';
  return b;
}
const WAKE = ["click", "input", "change", "keydown"];

// Animation loop that only runs while the visual is on screen and motion is allowed.
// fn(now, dt) may return false to stop. Returns { start, stop }.
// ambient: decorative motion rests after that many ms of play (once canRest()
// agrees). Input in the figure, returning to it, or a replay button wakes it.
// onRest replaces the shared replay button when the figure has its own control.
export function loop(F, fn, { always = false, threshold = 0, ambient = 0, canRest = null, onRest = null, quiet = false } = {}) {
  let raf = 0, vis = false, on = true, last = 0, seen = false, spent = 0, resting = false, again = null;
  const rest = value => { resting = value; if (again) again.hidden = !value; F.root?.toggleAttribute("data-resting", value); };
  const wake = () => { spent = 0; if (resting) { rest(false); api.start(); } };
  const settle = () => {
    if (onRest) { on = false; onRest(); return; }
    if (!again && !quiet) {
      again = replayButton(() => {
        wake();
        F.root.querySelector(".ctrl button:enabled,.ctrl input:enabled,.ctrl select")?.focus({ preventScroll:true });
      });
      (F.root.querySelector(":scope > .viz-heading") || F.stage).append(again);
    }
    on = false; rest(true);
  };
  const tick = (now) => { raf = 0; if (!on || !vis) return; const dt = last ? Math.min(64, now - last) : 16; last = now; if (fn(now, dt) === false) { on = false; return; }
    if (ambient && on && (spent += dt) >= ambient && (!canRest || canRest())) { settle(); return; }
    if (on && !raf) raf = requestAnimationFrame(tick); };   // never double-schedule if fn() called start()
  const io = new IntersectionObserver(es=>{
    const entry=es.at(-1);
    vis=entry.isIntersecting && entry.intersectionRatio>=threshold;
    last=0;
    if (vis && seen && ambient && !onRest) wake();
    seen = true;
    if(vis && on && !raf)raf=requestAnimationFrame(tick);
  },{threshold});
  io.observe(F.stage);
  const api = { start() { if (!always && reduced()) { fn(performance.now(), 0); return; } if (ambient) { spent = 0; if (resting) rest(false); } on = true; if (vis && !raf) raf = requestAnimationFrame(tick); }, stop() { on = false; if (resting) rest(false); cancelAnimationFrame(raf); raf = 0; } };
  if (ambient && !onRest) for (const type of WAKE) F.root.addEventListener(type, wake, true);
  F.on(() => { api.stop(); io.disconnect(); });
  if (!always && reduced()) on = false;
  return api;
}

// Keep motion local to a visible figure. A redraw can replace its moving
// marks without resetting elapsed time or starting a second frame loop.
// canRest(seconds) holds off rest until the scene reaches a useful frame.
export function sceneClock(F, { ambient = 10000, canRest = null, onWake = null, quiet = false } = {}) {
  let pending = 0;
  const clock = { seconds: 0, update: () => {} };
  const driver=loop(F, (_, dt) => {
    pending += dt;
    if (pending < 33) return;
    clock.seconds += pending / 1000;
    pending = 0;
    clock.update(clock.seconds);
  }, { ambient, quiet, canRest: canRest && (() => canRest(clock.seconds)) });
  if (onWake) {
    const start = driver.start;
    driver.start = () => { if (F.root.hasAttribute("data-resting")) onWake(clock); start(); };
  }
  clock.start=driver.start;
  clock.stop=driver.stop;
  clock.start();
  return clock;
}
