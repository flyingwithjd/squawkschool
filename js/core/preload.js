// A direct link already has its first imports in the document head. On
// subsequent views the browser would discover nested imports one file at
// a time. Start only dependencies of the module we're about to use.
import { imports } from "../../data/start.js?v=026efb1c50";

export const version = new URL(import.meta.url).searchParams.get("v");
const started = new Set();
export function preloadImports(entry) {
  if (typeof document === "undefined" || started.has(entry)) return;
  if (!started.size) {
    for (const link of document.querySelectorAll('link[rel="modulepreload"]')) {
      started.add(new URL(link.href).pathname.slice(1,-3));
    }
  }
  started.add(entry);
  const queue = new Set(imports[entry]);
  for (const name of queue) {
    if (started.has(name)) continue;
    started.add(name);
    for (const dep of imports[name] || []) queue.add(dep);
    const link = document.createElement("link");
    link.rel = "modulepreload";
    // Lessons import their own stamped Three.js subset. An index from an
    // earlier release can still name the full build, which no lesson uses.
    if (name.startsWith("vendor/") && !name.endsWith("/three.course.min")) continue;
    const stamped = true;
    link.href = "/" + name + ".js" + (version && stamped ? "?v=" + version : "");
    link.onload = link.onerror = () => link.remove();
    document.head.append(link);
  }
}
