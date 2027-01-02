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
  } catch { /* Private browsing or blocked storage: the course works online. */ }
}
