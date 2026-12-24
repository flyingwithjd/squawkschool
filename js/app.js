import { S, exportJSON } from "./core/store.js?v=0307e35d86";
import { h, download } from "./core/util.js?v=0307e35d86";
import { unlockedAtLoad, whenUnlocked, watchStartup, retryStartup } from "./gate.js?v=0307e35d86";
import { destroyAll } from "./viz/index.js?v=0307e35d86";
import { beginVisit, initNavigation } from "./core/navigation.js?v=0307e35d86";
const main = document.getElementById("main");
const VIZ_HOST = ".viz, .figv, .hero172";
function blockVizSelect(e) { if (e.target && e.target.closest && e.target.closest(VIZ_HOST)) e.preventDefault(); }
document.addEventListener("selectstart", blockVizSelect);
document.addEventListener("contextmenu", blockVizSelect);
// Resolve only the requested view. Keep the current page mounted until
// the next one is ready, including its text on direct lesson links.
const routes = [
  [/^#\/flight\/trips(?:\/([\w-]+)(?:\/(review))?)?$/, "lab-trips", "prepareTrips", "flight"],
  [/^#\/flight\/checks(?:\/([\w-]+))?$/, "lab-checks", "checks", "flight"],
  [/^#\/flight\/cockpit(?:\/(setup|mags))?$/, "cockpit", "mountCockpit", "flight"],
  [/^#\/flight(?:\/([0-5]))?$/, "flight", "flightLab", "flight"],
  [/^#?\/?$/, "overview", "home", "home"],
  [/^#\/notebook$/, "notebook", "notebook", "course"],
  [/^#\/session\/(PA\.[IVX]+\.[A-Z])(?:\/(questions))?$/, "task-session", "prepareTask", "course"],
  [/^#\/session\/review$/, "pages", "sessionReview", "home"],
  [/^#\/session$/, "study-session", "studySession", "home"],
  [/^#\/course$/, "overview", "course", "course"],
  [/^#\/teach\/([\w-]+)\/([\w-]+)(?:\/(\d+)(?:\/([A-G]|[a-z][a-z0-9-]*))?)?$/, "teach", "prepareTeaching", "course"],
  [/^#\/module\/([\w-]+)$/, "overview", "moduleView", "course"],
  [/^#\/lesson\/([\w-]+)(?:\/([\w-]+)(?:\/example\/(\d+)|\/view\/(\d+)(?:\/([A-G]|[a-z][a-z0-9-]*))?|\/task\/(PA\.[IVX]+\.[A-Z]))?)?$/, "lesson", "prepareLesson", "course"],
  [/^#\/coverage$/, "checks", "prepareCoverage", "course"],
  [/^#\/presolo$/, "presolo", "presolo", "tools"],
  [/^#\/check\/(s[1-4])(?:\/(written))?$/, "checks", "check", "tools"],
  [/^#\/review$/, "recall", "prepareReview", "review"],
  [/^#\/review\/questions$/, "pages", "review", "review"],
  [/^#\/today$/, "pages", "today", "home"],
  [/^#\/scenario$/, "scenario", "scenario", "home"],
  [/^#\/blindspots(?:\/(\d+|quiz|[\w-]+\/[\w-]+))?$/, "pages", "blindspots", "map"],
  [/^#\/practice\/([\w-]+)$/, "pages", "practice", "review"],
  [/^#\/drill\/([\w.-]+)$/, "pages", "drill", "map"],
  [/^#\/map$/, "pages", "map", "map"],
  [/^#\/guide(?:\/([\w-]+)(?:\/(practice))?)?$/, "pages", "guide", "tools"],
  [/^#\/tools$/, "resources", "tools", "tools"],
  [/^#\/procedures(?:\/([\w-]+)(?:\/([\w-]+))?)?$/, "procedures", "procedures", "tools"],
  [/^#\/acs(?:\/([a-zA-Z0-9.+]+))?$/, "acs", "acs", "tools"],
  [/^#\/accidents(?:\/([\w-]+))?$/, "accidents", "accidents", "tools"],
  [/^#\/figures(?:\/(\d+))?$/, "figview", "figures", "tools"],
  [/^#\/sim$/, "checks", "sim", "tools"],
  [/^#\/ktest$/, "ktest", "ktest", "tools"],
  [/^#\/sim\/(s[1-4])$/, "checks", "check", "tools"],
  [/^#\/glossary(?:\/([^/]+))?$/, "resources", "prepareGlossary", "tools"],
  [/^#\/settings$/, "resources", "settings", "tools"],
  [/^#\/about$/, "resources", "about", "tools"],
];

let study;
const styles = {};
function studyStyles(section="study") {
  const template = document.getElementById(section+"-styles");
  if (!template) return; // An earlier cached HTML shell may already include Flight Lab.
  // Insert in cascade order, in parallel with the destination's scripts.
  // A cached promise also covers a second navigation during the fetch.
  return styles[section] ??= Promise.all([...template.content.children].map(link => new Promise((resolve, reject) => {
    link.onload = resolve;
    link.onerror = () => reject(new Error("Could not open " + link.href));
    template.before(link);
  })));
}
function studyControls() {
  return study ??= Promise.all([import("./core/rich.js?v=0307e35d86"), import("./views/studyhelp.js?v=0307e35d86")])
    .then(([terms, help]) => { terms.initPopovers(); help.initStudyHelp(main); });
}
async function resolvePage(hash) {
  for (const [pattern, file, name, nav] of routes) {
    const match = hash.match(pattern);
    if (!match) continue;
    if (name === "home" && !Object.keys(S().lessons).length && !Object.keys(S().items).length && !S().studyPlan?.length) {
      return {nav, mount:(await import("./views/welcome.js?v=0307e35d86")).welcome};
    }
    const args = match.slice(1);
    if (name === "prepareGlossary" && args[0]) {
      try { args[0] = decodeURIComponent(args[0]); } catch { args[0] = ""; }
    }
    const [view] = await Promise.all([
      import(`./views/${file}.js?v=0307e35d86`),
      nav === "flight" || file === "procedures" ? null : studyControls()
    ]);
    const mount = name === "prepareTask" || name === "prepareTeaching" || name === "prepareLesson" || name === "prepareReview" || name === "prepareTrips" || name === "prepareCoverage" || name === "prepareGlossary"
      ? await view[name](...args) : host => view[name](host, ...args);
    return {nav, mount};
  }
  return {mount: missingPage};
}
function missingPage(host) {
  host.innerHTML = '<div class="page"><h2>Page not found.</h2><p class="dim mt"><a href="#/">Back to what to work on now</a></p></div>';
}

// Document title per route: "<page heading> · Squawk School" (views may render a tick later, so read the heading after it lands)
const BRAND = "Squawk School", HOME_TITLE = "Squawk School · Private pilot ground";
function setTitle(home, nav) { const put = () => { if (main.dataset.page === "home") { document.title = HOME_TITLE; return; } const part = main.querySelector(".reader")?.dataset.title; if (part) { document.title = part + " · " + BRAND; return; } const hd = main.querySelector("h1") || main.querySelector("h2"); const fb = nav ? (document.querySelector(`[data-nav="${nav}"]`) || {}).textContent : ""; const s = (hd ? hd.textContent.replace(/\s+/g, " ").trim().replace(/\.$/, "") : "") || (fb || "").trim(); document.title = s ? `${s} · ${BRAND}` : BRAND; };
  put(); setTimeout(put, 0); setTimeout(put, 400); }
let visit = 0, dispose;
async function route(event) {
  const id = ++visit;
  const ready = event ? watchStartup() : null;
  // Legacy oral-exam bookmarks now point at the topic map.
  if (/^#\/(?:check\/s[1-4]\/)?oral(?:\/[\w.-]+)?$/.test(location.hash))
    history.replaceState(history.state, "", "#/acs");
  if (/^#\/concepts(?:\/[\w-]+)?$/.test(location.hash))
    history.replaceState(history.state, "", "#/course");
  const hash = location.hash || "#/";
  const superseded = () => id !== visit || hash !== (location.hash || "#/");
  try {
    const [{nav, mount}] = await Promise.all([resolvePage(hash), /^#\/?$/.test(hash) ? null : studyStyles(),
      hash.startsWith("#/flight") ? studyStyles("flight") : null]);
    if (superseded()) return;
    document.getElementById("toast")?.classList.remove("on");
    beginVisit(event);
    try { dispose?.(); } catch (error) { console.warn(error); }
    dispose = null;
    destroyAll();
    main.replaceChildren();
    main.dataset.page = hash.split("/")[1] || "home";
    const view = mount(main);
    dispose = typeof view === "function" ? view : view?.destroy;
    if (!main.firstElementChild) missingPage(main);
    document.querySelectorAll("[data-nav]").forEach(a => {
      const on = a.dataset.nav === nav;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    setTitle(nav === "home", nav);
    ready?.();
  } catch (error) {
    if (superseded()) return;
    if (!event) throw error;
    retryStartup(error);
  }
}
// the app handles scroll itself: without this, Back/Forward restores the old (often bottom) position after the new page renders
try { history.scrollRestoration = "manual"; } catch (e) {}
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
whenUnlocked(() => { addEventListener("hashchange", route); return route(); }); // nothing renders until the entry gate is passed
// Stale-cache guard: GitHub Pages lets a browser keep index.html for up to 10 minutes (longer for a home-screen app), so
// a phone can keep running an old build. On load and whenever the tab comes back, fetch the page uncached and compare its
// build stamp; if it is newer, reload once from a fresh URL (the ?b= query bypasses the cached page), then tidy the URL.
(function freshBuild() {
  if (/[?&]b=/.test(location.search)) history.replaceState(history.state, "", location.pathname + location.hash);
  const cur = (document.querySelector('meta[name="build"]') || {}).content; if (!cur || !window.fetch) return;
  const check = () => fetch(location.pathname + "?nc=" + Date.now(), { cache: "no-store" }).then((r) => (r.ok ? r.text() : "")).then((t) => {
    const m = t.match(/<meta name=.build. content="([0-9a-f]+)"/);  /* name=.build. on purpose: stamp-version strips the literal tag */ if (!m || m[1] === cur) return;
    const k = "sqs.build." + m[1]; try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, "1"); } catch (e) {}
    location.replace(location.pathname + "?b=" + m[1] + location.hash); }).catch(() => {});
  // Don't replace a page while someone is typing the code or just after
  // their first sign-in. Check on their next visit or return to this tab.
  if (unlockedAtLoad) setTimeout(check, 1500);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !document.documentElement.classList.contains("locked")) check();
  });
})();
