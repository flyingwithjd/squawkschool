// Lazy visualization registry: each viz is its own module exporting mount(host, opts) -> { destroy }.
const live = new Set();
export async function mountViz(host, spec) {
  const ph = document.createElement("div"); ph.dataset.viz = spec.type; host.append(ph);
  try { const mod = await import(`./${spec.type}.js?v=48b0a45472`); if (!ph.isConnected) return; const v = await mod.mount(ph, spec.opts || {});
    if (!ph.isConnected) { v?.destroy?.(); return; }
    if (v) live.add(v);
    return v; }
  catch (e) {
    if (!ph.isConnected) return;
    if (spec.opts?.ramp) {
      const { staticRamp } = await import("./ramp.js?v=48b0a45472");
      if (ph.isConnected) {
        const v=staticRamp(ph);
        live.add(v);
        return v;
      }
      return;
    }
    console.error("viz failed", spec.type, e);
    ph.innerHTML = '<p class="dim">The interactive view is unavailable. You can continue with the lesson below.</p>';
  }
}
export function destroyAll() { live.forEach((v) => { try { v && v.destroy && v.destroy(); } catch (e) {} }); live.clear(); }
