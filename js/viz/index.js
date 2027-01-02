import { preloadImports } from "../core/preload.js?v=c2f8d58401";
// Lazy visualization registry: each viz is its own module exporting mount(host, opts) -> { destroy }.
// Page changes release the entire set. Each mounted illustration also has
// its own idempotent handle, so a preview can release just its drawing.
import { h, loadPart } from "../core/util.js?v=c2f8d58401";
const live = new Map();
function track(node, destroy) {
  const handle = {destroy() {
    if (!live.delete(handle)) return;
    destroy();
  }};
  live.set(handle, node);
  return handle;
}
// When to download a 3D lesson diagram. The rule depends only on the
// diagram type and the device, so it holds wherever a page sits in the course.
//   - Diagrams well below the fold wait until the reader scrolls near them.
//   - While a phone downloads 3D, a small still of the same scene shows.
//   - On data saver, slow connections and low-memory devices the still
//     stays until the reader asks for 3D. One request covers the visit.
// Settings stores "sqs.3d" = "ask" or "auto". Unset means automatic.

export const MODELS = new Set(`airspace ap3d axes carbice combustion controls elecsys engine4 flaptypes forces3d
  front fuel3d gear3d magcheck pattern plane3d prop stability startflow structure taxiwind walkaround`.split(/\s+/));

let chosen = false, loaded = false;
const read = (store, key) => { try { return window[store].getItem(key); } catch { return null; } };
const write = (store, key, value) => { try { value == null ? window[store].removeItem(key) : window[store].setItem(key, value); } catch {} };

export function needs3d(name, opts = {}) {
  return MODELS.has(name) && !(name === "controls" && opts.mode === "secondary");
}

// Opening pictures in /assets/stills, made by tools/render-stills.mjs.
// Checklists and inspections differ too much per page to share one.
// Lessons that open a 3D diagram in a set state have a still of that state.
const OPENINGS = { 'structure:{"type":"semi","sel":"spar"}': "structure-spar", 'stability:{"cg":0}': "stability-forward", 'pattern:{"mode":"high"}': "pattern-overfly" };
export function stillFor(spec) {
  const name = diagramName(spec), o = spec.opts || {};
  if (!needs3d(name, o) || name === "startflow" || o.inspection) return null;
  if (o.initial !== undefined) return OPENINGS[name + ":" + JSON.stringify(o.initial)] || null;
  if (o.ramp) return "ramp";
  if (name === "plane3d") return "plane3d-" + (o.mode || "explore");
  if (name === "pattern" && o.entries) return "pattern-entries";
  return name;
}
const stillUrl = name => "/assets/stills/" + name + ".webp";

// Download speed in kB/s from the files this page has already fetched.
// Works in every browser, including Safari, which reports no connection type.
export function measuredSpeed(entries) {
  // Count only time spent receiving bodies, so round trips don't look slow.
  const spans = entries.filter(e => e.transferSize > 0 && e.responseEnd > e.startTime)
    .map(e => [e.responseStart > e.startTime && e.responseStart < e.responseEnd ? e.responseStart : e.startTime, e.responseEnd, e.transferSize])
    .sort((a, b) => a[0] - b[0]);
  let bytes = 0, busy = 0, end = 0;
  for (const [start, stop, size] of spans) {
    bytes += size;
    const from = Math.max(start, end);
    if (stop > from) busy += stop - from;
    end = Math.max(end, stop);
  }
  return bytes > 100000 ? bytes / Math.max(busy, 1) : null;
}
const onPhone = () => typeof matchMedia === "function" && matchMedia("(pointer: coarse) and (max-width: 900px)").matches;
const build = new URL(import.meta.url).searchParams.get("v") || "";

export function askFirst(nav = navigator) {
  if (chosen || read("sessionStorage", "sqs.3d.ok")) return false;
  const choice = read("localStorage", "sqs.3d");
  if (choice === "ask") return true;
  if (choice === "auto") return false;
  const net = nav.connection || {};
  if (net.saveData || /(^|-)[23]g$/.test(net.effectiveType || "") || (nav.deviceMemory > 0 && nav.deviceMemory <= 2)) return true;
  if (loaded || !onPhone() || nav.onLine === false || read("localStorage", "sqs.3d.have") === build) return false;
  const entries = performance.getEntriesByType?.("resource") || [];
  const speed = measuredSpeed(entries);
  // Below about 2.5 Mbit/s the 3D download takes several seconds.
  if (speed !== null) return speed < 300;
  // Older Safari omits transfer sizes. Judge by how long the page took.
  const blind = entries.length > 20 && entries.every(e => !e.transferSize && e.encodedBodySize === undefined);
  return blind && performance.now() > 3500 && performance.now() < 30000;
}

export function allow3d() {
  chosen = true;
  write("sessionStorage", "sqs.3d.ok", "1");
}

export const mode3d = () => read("localStorage", "sqs.3d") || "";
export function setMode3d(mode) {
  chosen = false;
  write("sessionStorage", "sqs.3d.ok", null);
  write("localStorage", "sqs.3d", mode || null);
}

// Resolves when the host is near the viewport. Hidden hosts and anything
// within a screen of the fold start at once.
function nearView(host) {
  if (typeof IntersectionObserver === "undefined" || document.hidden) return null;
  const box = host.getBoundingClientRect();
  if (!box.width || box.top < innerHeight * 2) return null;
  let cancel;
  const ready = new Promise(resolve => {
    const io = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) cancel(); }, { rootMargin: "600px 0px" });
    cancel = () => { io.disconnect(); resolve(); };
    io.observe(host);
  });
  return { ready, cancel };
}

export function loadButton(label, onclick) {
  return h("button", { type: "button", class: "btn light-3d-load", onclick }, label);
}

function waitingCard(still, onload) {
  if (!still) return h("div", { class: "light-3d" },
    h("p", {}, "This interactive 3D view is waiting to save data and battery."), loadButton("Load 3D view", onload));
  return h("div", { class: "light-3d has-still" },
    h("img", { src: stillUrl(still), alt: "Still picture of this 3D diagram", width: 560, height: 400 }),
    h("div", { class: "light-3d-foot" }, h("p", {}, "Still picture"), loadButton("Load 3D view", onload)));
}

// Paint the still behind the empty host while 3D downloads on a phone.
function preview(host, still) {
  if (!still || loaded || !onPhone()) return () => {};
  const timer = setTimeout(() => {
    host.dataset.still = "";
    host.style.backgroundImage = `url("${stillUrl(still)}")`;
  }, 200);
  return () => { clearTimeout(timer); delete host.dataset.still; host.style.backgroundImage = ""; };
}

// These 3D views repeated the states and captions of a clearer cutaway.
// Saved links and follow-ups still use the old names.
const CUTAWAY = { heat3d:"cabinheat", icing3d:"icing" };
export function diagramName(spec) {
  // Keep the shared plane3d identity for saved progress and follow-ups.
  // A student opening a taxi exercise doesn't need the ramp, inspection
  // or systems modules. Start the selected model's imports immediately.
  let name = CUTAWAY[spec.type] || spec.type;
  if (name === "plane3d") {
    if (spec.opts?.mode === "taxi") name = "taxiwind";
    if (spec.opts?.mode === "walk") name = "walkaround";
  }
  return name;
}
function loadDiagram(spec) {
  const name = diagramName(spec);
  preloadImports("js/viz/"+name);
  return loadPart(import.meta.url,`./${name}.js`);
}
// WebKit can remember a failed static dependency even at a new URL for
// its parent module. Offer a fresh document only after a retry has failed.
// Never replace the page automatically or reload from inside a quiz.
export function diagramFailure(host, retry, reload, message) {
  const buttons=h("div",{class:"btns"},retry);
  if (reload) buttons.append(h("button",{type:"button",class:"btn ghost",onclick:()=>location.reload()},"Reload page"));
  host.replaceChildren(h("p",{class:"dim",role:"status"},message),buttons);
}
export async function mountViz(host, spec) {
  const ph = document.createElement("div");
  ph.dataset.viz = spec.type;
  host.append(ph);
  let view, leave, stopped=false, failed=false, opts=spec.opts || {}, waiting=null;
  // A still matches only an opening state it was rendered for.
  const plain=(opts.initial===undefined || !!stillFor(spec)) && !opts.focus && !opts.resume?.part && !opts.resume?.input && !(opts.draft && Object.keys(opts.draft).length);
  // The second icing pane asks about runback behind a heated edge.
  if (spec.type==="icing3d" && !opts.draft?.prot) opts={...opts,draft:Object.assign(opts.draft||{},{prot:"heated"})};
  const active=()=>!stopped && ph.isConnected;
  async function draw() {
    ph.dataset.mounting="";
    const heavy=needs3d(diagramName(spec),opts);
    const unpreview=heavy && plain ? preview(ph,stillFor(spec)) : ()=>{};
    try {
      const mod=await loadDiagram(spec);
      unpreview();
      if (heavy) { loaded=true; write("localStorage","sqs.3d.have",build); }
      if (!active()) return;
      ph.replaceChildren();
      view=await mod.mount(ph,opts);
      if (!active()) { view?.destroy?.(); return; }
      leave=spec.onMount?.(ph);
    } catch (error) {
      if (!active()) return;
      if (spec.opts?.ramp) {
        // A lost connection can interrupt both the model and its fallback.
        try {
          const { staticRamp } = await loadPart(import.meta.url,"./ramp.js");
          if (!active()) return;
          view=staticRamp(ph, opts);
          return;
        } catch (fallbackError) {
          if (!active()) return;
          error=fallbackError;
        }
      }
      if (spec.opts?.embedded) throw error; // A preview provides its own error UI.
      // Keep a single target and lifetime even across repeated disconnects.
      const retry=h("button",{type:"button",class:"btn"},"Retry diagram");
      retry.onclick=async()=>{
        if (!active() || !retry.isConnected) return;
        ph.replaceChildren(h("p",{class:"dim",role:"status"},"Opening diagram…"));
        ph.tabIndex=-1;
        ph.focus({preventScroll:true});
        await draw();
        if (active() && document.activeElement===ph) {
          const first=ph.querySelector("button:enabled,input:enabled,select:enabled");
          first?.focus({preventScroll:true});
        }
      };
      diagramFailure(ph,retry,failed,"The diagram couldn’t open. You can keep reading.");
      failed=true;
    } finally {
      unpreview();
      delete ph.dataset.mounting;
    }
  }
  // Only the lesson reader defers. Teaching links and previews were asked for.
  const name=diagramName(spec);
  const defer=needs3d(name,opts) && !opts.teaching && !opts.embedded && !!host.closest(".page-visual");
  async function start() {
    allow3d();
    view?.destroy?.(); view=null;
    ph.replaceChildren();
    ph.tabIndex=-1;
    ph.focus({preventScroll:true});
    await draw();
  }
  async function hold() {
    if (opts.ramp) {
      // The ramp has a complete 2D version. Carry its state into 3D.
      try {
        const { staticRamp } = await loadPart(import.meta.url,"./ramp.js");
        if (!active()) return;
        view=staticRamp(ph,{...opts,onProgress:value=>{ opts={...opts,resume:value}; opts.onProgress?.(value); }});
        ph.append(h("div",{class:"light-3d-bar"},loadButton("Switch to 3D view",start)));
        return;
      } catch { /* Fall through to the ordinary card. */ }
    }
    ph.replaceChildren(waitingCard(plain ? stillFor(spec) : null,start));
  }
  if (defer && askFirst() && (plain || opts.ramp || mode3d()==="ask")) await hold();
  else if (defer) {
    await null; // Let the reader finish arranging this page.
    if (!active()) return;
    if ((waiting=nearView(ph))) waiting.ready.then(()=>{ waiting=null; if (active()) draw(); });
    else await draw();
  } else await draw();
  if (!active()) return;
  return track(ph, ()=>{
    stopped=true; waiting?.cancel();
    try { leave?.(); } finally { view?.destroy?.(); }
  });
}
// Older open readers may still ask for scoped cleanup on dialog close.
export function destroyAll(scope) {
  for (const [handle, node] of live) {
    if (scope && !scope.contains(node)) continue;
    try { handle.destroy(); } catch {}
  }
}
