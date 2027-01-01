import { preloadImports } from "../core/preload.js?v=026efb1c50";
// Lazy visualization registry: each viz is its own module exporting mount(host, opts) -> { destroy }.
// Page changes release the entire set. Each mounted illustration also has
// its own idempotent handle, so a preview can release just its drawing.
import { h, loadPart } from "../core/util.js?v=026efb1c50";
const live = new Map();
function track(node, destroy) {
  const handle = {destroy() {
    if (!live.delete(handle)) return;
    destroy();
  }};
  live.set(handle, node);
  return handle;
}
function loadDiagram(spec) {
  // Keep the shared plane3d identity for saved progress and follow-ups.
  // A student opening a taxi exercise doesn't need the ramp, inspection
  // or systems modules. Start the selected model's imports immediately.
  let name = spec.type;
  if (name === "plane3d") {
    if (spec.opts?.mode === "taxi") name = "taxiwind";
    if (spec.opts?.mode === "walk") name = "walkaround";
  }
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
  let view, leave, stopped=false, failed=false;
  const active=()=>!stopped && ph.isConnected;
  async function draw() {
    ph.dataset.mounting="";
    try {
      const mod=await loadDiagram(spec);
      if (!active()) return;
      ph.replaceChildren();
      view=await mod.mount(ph,spec.opts || {});
      if (!active()) { view?.destroy?.(); return; }
      leave=spec.onMount?.(ph);
    } catch (error) {
      if (!active()) return;
      if (spec.opts?.ramp) {
        // A lost connection can interrupt both the model and its fallback.
        try {
          const { staticRamp } = await loadPart(import.meta.url,"./ramp.js");
          if (!active()) return;
          view=staticRamp(ph, spec.opts);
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
      delete ph.dataset.mounting;
    }
  }
  await draw();
  if (!active()) return;
  return track(ph, ()=>{
    stopped=true;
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
