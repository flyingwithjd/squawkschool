// A direct link already has its first imports in the document head. On
// subsequent views the browser would discover nested imports one file at
// a time. Start only dependencies of the module we're about to use.
import { imports } from "../../data/start.js?v=f818a7bc6f";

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
    // The Three entry uses the import map stamp. Its own relative vendor
    // imports, including three.core.js, are deliberately unversioned.
    const stamped = !name.startsWith("vendor/") || name === "vendor/three/build/three.module";
    link.href = "/" + name + ".js" + (version && stamped ? "?v=" + version : "");
    link.onload = link.onerror = () => link.remove();
    document.head.append(link);
  }
}
