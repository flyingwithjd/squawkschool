// Offline support for the course. Every request goes to the network first;
// the cache answers only when the network is unreachable. One cache holds
// one release, and learning of a newer release deletes the older cache.
const PREFIX = "sqs-course-";
const STATE = "sqs-state";
const SHELL = "/__shell";
const BUILD = /^[0-9a-f]{10}$/;
const OUTSIDE = /^\/(?:landing|radio|radio-live|tools|tests|screenshots)(?:\/|$)/;
const ASSET = /^\/(?:js|data|css|fonts|assets|vendor\/three)\//;
const LIMIT = 1500;

let current = null;
async function activeBuild() {
  if (current) return current;
  const saved = await (await caches.open(STATE)).match("/__build");
  current = saved ? await saved.text() : null;
  return current;
}
async function adopt(build) {
  if (!BUILD.test(build || "") || build === await activeBuild()) return;
  current = build;
  await (await caches.open(STATE)).put("/__build", new Response(build));
  for (const name of await caches.keys())
    if (name.startsWith(PREFIX) && name !== PREFIX + build) await caches.delete(name);
}
const store = async () => { const b = await activeBuild(); return b ? caches.open(PREFIX + b) : null; };

function keyFor(url) {
  const v = url.searchParams.get("v");
  return url.origin + url.pathname + (v ? "?v=" + v : "");
}
const usable = r => r && r.status === 200 && r.type === "basic" && !r.redirected;
const isAsset = url => url.origin === location.origin && (ASSET.test(url.pathname) || /^\/(?:favicon\.svg|manifest\.webmanifest|apple-touch-icon\.png)$/.test(url.pathname));

let writes = 0;
async function keep(url, response) {
  const build = await activeBuild();
  if (!build || !usable(response)) return;
  const v = url.searchParams.get("v");
  if (v && v !== build) return; // An old tab asking for its own release.
  const cache = await caches.open(PREFIX + build);
  const key = keyFor(url);
  if (v && await cache.match(key)) return;
  await cache.put(key, response);
  if (++writes % 50 === 0) {
    const keys = (await cache.keys()).filter(k => !k.url.endsWith(SHELL));
    for (const k of keys.slice(0, Math.max(0, keys.length - LIMIT))) await cache.delete(k);
  }
}

async function keepShell(response) {
  if (!usable(response)) return;
  const html = await response.text();
  const build = /<meta name="build" content="([0-9a-f]{10})">/.exec(html)?.[1];
  if (!build) return;
  await adopt(build);
  // Any course route can start from one shell. The app reads the address.
  const cache = await caches.open(PREFIX + build);
  await cache.put(SHELL, new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } }));
}

async function page(event) {
  let response;
  try {
    response = await fetch(event.request.url, { cache: "no-cache", credentials: "same-origin", redirect: "manual" });
  } catch (error) {
    const shell = await (await store())?.match(SHELL);
    if (shell) return shell;
    throw error;
  }
  if (usable(response) && /text\/html/.test(response.headers.get("content-type") || ""))
    event.waitUntil(keepShell(response.clone()).catch(() => {}));
  return response;
}

async function asset(event, url) {
  let response;
  try {
    const stamped = url.searchParams.has("v");
    response = await fetch(event.request, stamped ? {} : { cache: "no-cache" });
  } catch (error) {
    const hit = await (await store())?.match(keyFor(url));
    if (hit) return hit;
    throw error;
  }
  if (usable(response)) event.waitUntil(keep(url, response.clone()).catch(() => {}));
  return response;
}

async function release(event) {
  const response = await fetch(event.request);
  if (response.ok) event.waitUntil(response.clone().text().then(t => adopt(t.trim())).catch(() => {}));
  return response;
}

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || OUTSIDE.test(url.pathname)) return;
  if (url.pathname === "/build.txt") return event.respondWith(release(event));
  if (req.mode === "navigate") {
    if (!/\.[a-z0-9]+$/i.test(url.pathname) || url.pathname.endsWith("/index.html")) event.respondWith(page(event));
    return;
  }
  if (isAsset(url)) event.respondWith(asset(event, url));
});

// The page reports what it loaded before this worker was in control.
async function remember({ build, urls }) {
  const live = (await (await fetch("/build.txt?nc=" + Date.now(), { cache: "no-store" })).text()).trim();
  await adopt(live);
  if (live !== build) return;
  const cache = await caches.open(PREFIX + build);
  if (!await cache.match(SHELL)) await keepShell(await fetch("/", { cache: "no-cache" }));
  const queue = [...new Set(urls)].map(u => new URL(u, location.origin)).filter(isAsset);
  const work = async () => {
    for (let url; (url = queue.shift());) {
      if (await cache.match(keyFor(url))) continue;
      try { await keep(url, await fetch(url.href)); } catch {}
    }
  };
  await Promise.all([work(), work(), work(), work()]);
}
self.addEventListener("message", event => {
  const data = event.data;
  const job = data?.type === "remember" && Array.isArray(data.urls) ? remember(data) : data?.type === "prefetch" ? prefetch(data) : null;
  if (job) event.waitUntil(job.catch(() => {}).then(() => event.ports[0]?.postMessage("done")));
});

// Fill in the rest of a visited unit: each diagram with everything it
// imports, in page order, until the byte budget for that unit is spent.
const UNIT_BUDGET = 3 * 1024 * 1024;
const IMPORTS = /(?:\bfrom|\bimport)\s*\(?\s*["'](\.{1,2}\/[^"'?]+\.js)(?:\?[^"']*)?["']|loadPart\(\s*import\.meta\.url\s*,\s*["'](\.{1,2}\/[^"']+\.js)["']/g;
const PICTURES = /assets\/(?:brand\/)?[\w-]+\.(?:webp|png|svg)/g;
const links = new Map();

async function prefetch({ build, roots, skip = [] }) {
  if (build !== await activeBuild() || !Array.isArray(roots)) return;
  const cache = await caches.open(PREFIX + build);
  const stamped = path => new URL(path + (path.endsWith(".js") ? "?v=" + build : ""), location.origin);
  let spent = 0;
  const done = new Set(skip);
  async function take(path) {
    if (done.has(path) || spent > UNIT_BUDGET) return;
    done.add(path);
    const url = stamped(path);
    if (!isAsset(url) || OUTSIDE.test(url.pathname)) return;
    let response = await cache.match(keyFor(url));
    const fresh = !response;
    if (fresh) {
      try { response = await fetch(url.href); } catch { return; }
      if (!usable(response)) return;
    }
    const body = await response.clone().arrayBuffer();
    if (fresh) {
      spent += body.byteLength;
      await cache.put(keyFor(url), response);
    }
    if (!path.endsWith(".js") || path.startsWith("/vendor/")) return;
    if (!links.has(path)) {
      const text = new TextDecoder().decode(body), found = new Set();
      for (const m of text.matchAll(IMPORTS)) {
        const dep = new URL(m[1] || m[2], url).pathname;
        // Follow optional imports only inside diagrams.
        if ((m[1] && !/import\s*\(/.test(m[0])) || path.startsWith("/js/viz/")) found.add(dep);
      }
      if (path.startsWith("/js/viz/")) for (const [pic] of text.matchAll(PICTURES)) found.add("/" + pic);
      links.set(path, [...found]);
    }
    for (const dep of links.get(path)) await take(dep);
  }
  for (const root of roots) {
    if (spent > UNIT_BUDGET || build !== current) break;
    await take(root);
  }
}
