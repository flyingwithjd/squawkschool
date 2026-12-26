// Lazy visualization registry: each viz is its own module exporting mount(host, opts) -> { destroy }.
// Page changes release the entire set. Each mounted illustration also has
// its own idempotent handle, so a preview can release just its drawing.
const live = new Map();
function track(node, view, leave) {
  if (!view && !leave) return;
  const handle = {destroy() {
    if (!live.delete(handle)) return;
    try { leave?.(); } finally { view?.destroy?.(); }
  }};
  live.set(handle, node);
  return handle;
}
export async function mountViz(host, spec) {
  const ph = document.createElement("div"); ph.dataset.viz = spec.type; host.append(ph);
  try { const mod = await import(`./${spec.type}.js?v=9607af86fd`); if (!ph.isConnected) return; const v = await mod.mount(ph, spec.opts || {});
    if (!ph.isConnected) { v?.destroy?.(); return; }
    return track(ph, v, spec.onMount?.(ph));
  }
  catch (error) {
    if (!ph.isConnected) return;
    if (spec.opts?.ramp) {
      // A lost connection can interrupt both the model and its fallback.
      try {
        const { staticRamp } = await import("./ramp.js?v=9607af86fd");
        if (!ph.isConnected) return;
        return track(ph, staticRamp(ph, spec.opts));
      } catch (fallbackError) {
        if (!ph.isConnected) return;
        error = fallbackError;
      }
    }
    if (spec.opts?.embedded) throw error; // Let the preview keep its explanation and return path.
    console.error("viz failed", spec.type, error);
    ph.innerHTML = '<p class="dim">The interactive view couldn’t open.</p><button type="button" class="btn">Reload page</button>';
    ph.querySelector("button").onclick = () => location.reload();
  }
}
// Older open readers may still ask for scoped cleanup on dialog close.
export function destroyAll(scope) {
  for (const [handle, node] of live) {
    if (scope && !scope.contains(node)) continue;
    try { handle.destroy(); } catch {}
  }
}
