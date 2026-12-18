// Lazy visualization registry: each viz is its own module exporting mount(host, opts) -> { destroy }.
const live = new Set();
export async function mountViz(host, spec) {
  const ph = document.createElement("div"); ph.dataset.viz = spec.type; host.append(ph);
  try { const mod = await import(`./${spec.type}.js?v=b94f0f3eeb`); if (!ph.isConnected) return; const v = await mod.mount(ph, spec.opts || {});
    if (!ph.isConnected) { v?.destroy?.(); return; }
    const leave = spec.onMount?.(ph);
    if (leave) live.add({destroy:leave});
    if (v) live.add(v);
    return v; }
  catch (e) {
    if (!ph.isConnected) return;
    if (spec.opts?.ramp) {
      const { staticRamp } = await import("./ramp.js?v=b94f0f3eeb");
      if (ph.isConnected) {
        const v=staticRamp(ph,spec.opts);
        live.add(v);
        return v;
      }
      return;
    }
    console.error("viz failed", spec.type, e);
    ph.innerHTML = '<p class="dim">The interactive view is unavailable. You can keep reading the lesson.</p>';
  }
}
export function destroyAll() { live.forEach((v) => { try { v && v.destroy && v.destroy(); } catch (e) {} }); live.clear(); }
