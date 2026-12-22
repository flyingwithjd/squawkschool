// Lazy visualization registry: each viz is its own module exporting mount(host, opts) -> { destroy }.
const live = new Set();
export async function mountViz(host, spec) {
  const ph = document.createElement("div"); ph.dataset.viz = spec.type; host.append(ph);
  try { const mod = await import(`./${spec.type}.js?v=d1044e3f4b`); if (!ph.isConnected) return; const v = await mod.mount(ph, spec.opts || {});
    if (!ph.isConnected) { v?.destroy?.(); return; }
    const leave = spec.onMount?.(ph);
    if (leave) live.add({destroy:leave});
    if (v) live.add(v);
    return v; }
  catch (error) {
    if (!ph.isConnected) return;
    if (spec.opts?.ramp) {
      // A lost connection can interrupt both the model and its fallback.
      try {
        const { staticRamp } = await import("./ramp.js?v=d1044e3f4b");
        if (!ph.isConnected) return;
        const v = staticRamp(ph, spec.opts);
        live.add(v);
        return v;
      } catch (fallbackError) {
        if (!ph.isConnected) return;
        error = fallbackError;
      }
    }
    console.error("viz failed", spec.type, error);
    ph.innerHTML = '<p class="dim">The interactive view couldn’t open.</p><button type="button" class="btn">Reload page</button>';
    ph.querySelector("button").onclick = () => location.reload();
  }
}
export function destroyAll() { live.forEach((v) => { try { v && v.destroy && v.destroy(); } catch (e) {} }); live.clear(); }
