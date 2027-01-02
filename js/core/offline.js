// Register the offline worker and tell it which files this visit used.
// app.js skips local hosts unless sqs.offline=1. sqs.offline=0 turns it off.
export async function startOffline(build) {
  if (!("serviceWorker" in navigator) || !build) return;
  let choice = null;
  try { choice = localStorage.getItem("sqs.offline"); } catch {}
  if (choice === "0") return;
  try {
    await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
    const { active } = await navigator.serviceWorker.ready;
    const sent = new Set();
    const report = () => {
      const urls = performance.getEntriesByType("resource").map(e => e.name).filter(u => u.startsWith(location.origin) && !sent.has(u));
      if (!urls.length && sent.size) return;
      urls.forEach(u => sent.add(u));
      active?.postMessage({ type: "remember", build, urls });
    };
    report();
    // Files fetched before the worker took control, or still arriving.
    setTimeout(report, 8000);
    if (!active) return;
    let timer;
    const soon = () => { clearTimeout(timer); timer = setTimeout(() => fillUnit(active, build), 2500); };
    addEventListener("sqs:route", soon);
    soon();
  } catch { /* Private browsing or blocked storage: the course works online. */ }
}

const idle = () => new Promise(r => window.requestIdleCallback ? requestIdleCallback(r, { timeout: 5000 }) : setTimeout(r, 1500));
const filled = new Set();

// Files the rest of a unit needs, starting after the current page.
export async function unitFiles(unit, page, build) {
  const q = "?v=" + build;
  const [{ loadLesson }, viz] = await Promise.all([import("../views/lesson-content.js?v=c2f8d58401" + q), import("../viz/index.js?v=c2f8d58401" + q)]);
  const { sections } = await loadLesson(unit);
  const at = Math.max(0, sections.findIndex(s => s.id === page));
  const light = viz.askFirst(), roots = new Set(), later = new Set();
  for (const s of [...sections.slice(at), ...sections.slice(0, at)]) {
    for (const spec of [].concat(s.viz || [])) {
      const name = viz.diagramName(spec), file = `/js/viz/${name}.js`;
      if (viz.needs3d(name, spec.opts)) {
        const still = viz.stillFor(spec);
        if (still) roots.add(`/assets/stills/${still}.webp`);
        if (spec.opts?.ramp) roots.add("/js/viz/ramp.js");
        if (!light) later.add(file);
        continue;
      }
      roots.add(file);
      if (name === "experiment") {
        const { lookup } = await import("../../data/investigations.js?v=c2f8d58401" + q);
        const group = lookup(spec.opts?.id)?.group;
        if (group) roots.add(`/js/viz/models-${group}.js`);
      }
    }
  }
  // 2D diagrams first, then the unit's questions, then heavier 3D scenes.
  return [...roots, `/data/questions/${unit}.js`, `/data/feedback/${unit}.js`, "/js/views/quiz-engine.js", ...later];
}

async function fillUnit(worker, build) {
  const [, kind, unit, page] = location.pathname.split("/");
  if (kind !== "lesson" || !unit || filled.has(unit) || navigator.onLine === false) return;
  const net = navigator.connection || {};
  if (net.saveData || /(^|-)2g$/.test(net.effectiveType || "")) return;
  filled.add(unit);
  try {
    await idle();
    const roots = await unitFiles(unit, page, build);
    worker.postMessage({ type: "prefetch", build, roots, skip: ["/js/viz/line-plot.js"] });
  } catch { filled.delete(unit); }
}
