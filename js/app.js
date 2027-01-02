import { preloadImports, version as moduleBuild } from "./core/preload.js?v=026efb1c50";
import { S, exportJSON } from "./core/store.js?v=026efb1c50";
import { h, download } from "./core/util.js?v=026efb1c50";
import { unlockedAtLoad, whenUnlocked, watchStartup, retryStartup } from "./gate.js?v=026efb1c50";
import { destroyAll } from "./viz/index.js?v=026efb1c50";
import { beginVisit, initNavigation } from "./core/navigation.js?v=026efb1c50";
import { normalizePath, interceptLinks, routePath, routes } from "./core/route.js?v=026efb1c50";
const main = document.getElementById("main");
const VIZ_HOST = ".viz, .figv, .hero172";
function blockVizSelect(e) { if (e.target && e.target.closest && e.target.closest(VIZ_HOST)) e.preventDefault(); }
document.addEventListener("selectstart", blockVizSelect);
document.addEventListener("contextmenu", blockVizSelect);
const styles = {};
function studyStyles(section="study") {
  const template = document.getElementById(section+"-styles");
  if (!template) return;
  // A direct visit can already be loading these links. Navigation and
  // older cached documents start them here, in the same cascade order.
  const links = template.earlyLinks || [...template.content.children];
  return styles[section] ??= Promise.all(links.map(link => new Promise((resolve,reject) => {
    const fail = () => reject(new Error("Could not open " + link.href));
    if (link.dataset.state === "ready") return resolve();
    if (link.dataset.state === "failed") return fail();
    link.onload = resolve;
    link.onerror = fail;
    if (!link.isConnected) template.before(link);
  })));
}
async function resolvePage(path) {
  for (const [pattern, file, name, nav] of routes) {
    const match = path.match(pattern);
    if (!match) continue;
    if (name === "home" && !Object.keys(S().lessons).length && !Object.keys(S().items).length && !S().studyPlan?.length) {
      return {nav, mount:(await import("./views/welcome.js?v=026efb1c50")).welcome};
    }
    preloadImports("js/views/"+file);
    if (file==="lesson" || file==="teach") preloadImports(file+"/"+match[1]);
    const args = match.slice(1);
    if (name === "prepareGlossary") args[0] = new URLSearchParams(location.search).get("term") || "";
    if (name === "acs" && !args[0]) args[0] = new URLSearchParams(location.search).get("q") || "";
    // A view imports its own controls. Racing those imports here doubles
    // some requests in WebKit and loads definitions on pages without terms.
    const view = await import(`./views/${file}.js?v=026efb1c50`);
    const mount = name.startsWith("prepare")
      ? await view[name](...args) : host => view[name](host, ...args);
    return {nav, mount};
  }
  return {mount: missingPage};
}
function missingPage(host) {
  host.innerHTML = '<div class="page"><h2>Page not found.</h2><p class="dim mt"><a href="/">Back to what to work on now</a></p></div>';
}

// Document title per route: "<page heading> · Squawk School" (views may render a tick later, so read the heading after it lands)
const BRAND = "Squawk School", HOME_TITLE = "Squawk School · Private pilot ground";
function setTitle(id, nav) {
  const put = () => {
    // A delayed heading check belongs only to the visit that scheduled it.
    if (id !== visit) return;
    if (main.dataset.page === "home") { document.title = HOME_TITLE; return; }
    const heading = main.querySelector("h1") || main.querySelector("h2");
    const label = main.querySelector(".reader")?.dataset.title ||
      heading?.textContent.replace(/\s+/g, " ").trim().replace(/\.$/, "") ||
      (nav && document.querySelector(`[data-nav="${nav}"]`)?.textContent.trim());
    document.title = label ? `${label} · ${BRAND}` : BRAND;
  };
  put(); setTimeout(put, 0); setTimeout(put, 400);
}
let visit = 0, dispose;
async function route(event) {
  const id = ++visit;
  const ready = event ? watchStartup() : null;
  const path = routePath();
  const superseded = () => id !== visit || path !== routePath();
  try {
    const [{nav, mount}] = await Promise.all([resolvePage(path), path === "/" ? null : studyStyles(),
      path.startsWith("/flight") ? studyStyles("flight") : null]);
    if (superseded()) return;
    document.getElementById("toast")?.classList.remove("on");
    beginVisit(event);
    try { dispose?.(); } catch (error) { console.warn(error); }
    dispose = null;
    destroyAll();
    main.replaceChildren();
    main.dataset.page = path.split("/")[1] || "home";
    const view = mount(main);
    dispose = typeof view === "function" ? view : view?.destroy;
    if (!main.firstElementChild) missingPage(main);
    document.querySelectorAll("[data-nav]").forEach(a => {
      const on = a.dataset.nav === nav;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    setTitle(id, nav);
    ready?.();
  } catch (error) {
    if (superseded()) return;
    if (!event) throw error;
    retryStartup(error);
  }
}
// the app handles scroll itself: without this, Back/Forward restores the old (often bottom) position after the new page renders
try { history.scrollRestoration = "manual"; } catch (e) {}
normalizePath();
initNavigation(main);
// A full or restricted browser should never silently discard work.
let saveWarning;
window.addEventListener("sqs:save-error", () => {
  const copy = h("button",{type:"button",onclick:()=>download("squawk-school-progress.json", exportJSON())},"Export progress");
  const close = h("button",{type:"button","aria-label":"Dismiss warning",onclick:()=>saveWarning.remove()},"×");
  saveWarning = h("aside",{class:"save-warning",role:"alert"},
    h("span",{},"This browser couldn’t save your work. Export a copy before leaving."),copy,close);
  document.body.append(saveWarning);
});
window.addEventListener("sqs:saved",()=>saveWarning?.remove());
// Keyboard skip links move focus inside the document. "#main" is not a route.
document.querySelector(".skip")?.addEventListener("click", event => {
  event.preventDefault();
  main.focus({preventScroll:true});
  window.scrollTo(0, 0);
});
whenUnlocked(() => {
  interceptLinks(path => routes.some(([pattern]) => pattern.test(path)));
  addEventListener("sqs:route", route);
  // Keep visited lessons available offline. See /sw.js.
  let offline = !/^(?:localhost|127\.)/.test(location.hostname);
  try { offline ||= localStorage.getItem("sqs.offline") === "1"; } catch {}
  if (offline) setTimeout(() => import("./core/offline.js?v=026efb1c50").then(m => m.startOffline(moduleBuild)).catch(() => {}), 4000);
  return route();
});
// A phone can keep an old page across releases. Check the ten-character
// release marker instead of downloading the full home page on every return.
(function freshBuild() {
  const url = new URL(location.href);
  if (url.searchParams.has("b")) {
    url.searchParams.delete("b");
    history.replaceState(history.state, "", url);
  }
  const current = document.querySelector('meta[name="build"]')?.content;
  if (!current || !window.fetch) return;
  let checking = false, lastCheck = -Infinity;
  async function check() {
    if (document.hidden || checking || performance.now() - lastCheck < 30000) return;
    checking = true;
    try {
      const response = await fetch("/build.txt?nc=" + Date.now(), {cache:"no-store"});
      if (!response.ok) return;
      const version = (await response.text()).trim();
      if (!/^[0-9a-f]{10}$/.test(version)) return;
      lastCheck = performance.now();
      if (version === current || document.hidden) return;
      const key = "sqs.build." + version;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
      const fresh = new URL(location.href);
      fresh.searchParams.set("b", version);
      location.replace(fresh);
    } catch {
      // Offline or storage unavailable. Keep the current lesson in place.
    } finally {
      checking = false;
    }
  }
  // Don't replace a page while someone is typing the code or just after
  // their first sign-in. Check on their next visit or return to this tab.
  // A stale document can request an old entry URL but receive a new app.
  // Check that combination immediately, before the old gate retries startup.
  if (unlockedAtLoad) setTimeout(check, moduleBuild && moduleBuild !== current ? 0 : 1500);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !document.documentElement.classList.contains("locked")) check();
  });
})();