import { exportJSON } from "./core/store.js?v=e1feb68ba6";
import { h, download } from "./core/util.js?v=e1feb68ba6";
import { notebook } from "./views/notebook.js?v=e1feb68ba6";
import { initStudyHelp } from "./views/studyhelp.js?v=e1feb68ba6";
import { unlockedAtLoad, whenUnlocked } from "./gate.js?v=e1feb68ba6";
import { initPopovers } from "./core/rich.js?v=e1feb68ba6";
import { destroyAll } from "./viz/index.js?v=e1feb68ba6";
import * as pages from "./views/pages.js?v=e1feb68ba6";
import { lessonView } from "./views/lesson.js?v=e1feb68ba6";
import { figures } from "./views/figview.js?v=e1feb68ba6";
import { acs } from "./views/acs.js?v=e1feb68ba6";
import { accidents } from "./views/accidents.js?v=e1feb68ba6";
import { ktest } from "./views/ktest.js?v=e1feb68ba6";
import { procedures } from "./views/procedures.js?v=e1feb68ba6";
import { beginVisit, initNavigation } from "./core/navigation.js?v=e1feb68ba6";
const main = document.getElementById("main");
const VIZ_HOST = ".viz, .figv, .hero172";
function blockVizSelect(e) { if (e.target && e.target.closest && e.target.closest(VIZ_HOST)) e.preventDefault(); }
document.addEventListener("selectstart", blockVizSelect);
document.addEventListener("contextmenu", blockVizSelect);
let cleanup = [];
function activity(load, param) {
  let closed = false, dispose;
  load.then(mount => {
    if (closed) return;
    const view = mount(main, param);
    dispose = typeof view === "function" ? view : view?.destroy;
  }).catch(error => {
    console.error(error);
    if (!closed) main.innerHTML = '<section class="page"><h1>Activity unavailable</h1><p>Reload the page to retry.</p></section>';
  });
  return () => { closed = true; dispose?.(); };
}
const routes = [
  [/^#\/flight\/cockpit(?:\/(setup|mags))?$/,m => activity(import("./views/cockpit.js?v=e1feb68ba6").then(m => m.mountCockpit), m[1]),"flight"],
  [/^#\/flight(?:\/([0-5]))?$/, m => activity(import("./views/flight.js?v=e1feb68ba6").then(m => m.flightLab), m[1]), "flight"],
  [/^#?\/?$/, () => pages.home(main), "home"],
  [/^#\/notebook$/, () => notebook(main), "course"],
  [/^#\/course$/, () => pages.course(main), "course"],
  [/^#\/module\/([\w-]+)$/, (m) => pages.moduleView(main, m[1]), "course"],
  [/^#\/lesson\/([\w-]+)(?:\/([\w-]+)(?:\/example\/(\d+))?)?$/, (m) =>
    lessonView(main, m[1], m[2] == null ? null : /^\d+$/.test(m[2]) ? +m[2] : m[2], m[3] ? Number(m[3]) - 1 : null), "course"],
  [/^#\/coverage$/, () => pages.coverage(main), "course"],
  [/^#\/presolo$/, () => pages.presolo(main), "tools"],
  [/^#\/check\/(s[1-4])(?:\/(written))?$/, (m) => pages.check(main, m[1], m[2]), "tools"],
  [/^#\/review$/, () => pages.review(main), "review"],
  [/^#\/today$/, () => pages.today(main), "home"],
  [/^#\/scenario$/, () => pages.scenario(main), "home"],
  [/^#\/blindspots(?:\/(\d+|quiz|[\w-]+\/[\w-]+))?$/, (m) => pages.blindspots(main, m[1]), "map"],
  [/^#\/practice\/([\w-]+)$/, (m) => pages.practice(main, m[1]), "review"],
  [/^#\/drill\/([\w.-]+)$/, (m) => pages.drill(main, m[1]), "map"],
  [/^#\/map$/, () => pages.map(main), "map"],
  [/^#\/guide(?:\/([\w-]+)(?:\/(practice))?)?$/, m => pages.guide(main, m[1], m[2]), "tools"],
  [/^#\/tools$/, () => pages.tools(main), "tools"],
  [/^#\/procedures(?:\/([\w-]+)(?:\/([\w-]+))?)?$/, (m) => procedures(main, m[1], m[2]), "tools"],
  [/^#\/(?:check\/s[1-4]\/)?oral(?:\/[\w.-]+)?$/, () => {
    history.replaceState(history.state, "", "#/acs");
    main.dataset.page = "acs";
    return acs(main);
  }, "tools"], // A legacy bookmark has the same parent as the topic map.
  [/^#\/acs(?:\/([a-zA-Z0-9.+]+))?$/, m => acs(main, m[1]), "tools"],
  [/^#\/accidents(?:\/([\w-]+))?$/, (m) => accidents(main, m[1]), "tools"],   // accident-lesson library (real NTSB reports)
  [/^#\/figures(?:\/(\d+))?$/, (m) => figures(main, m[1] == null ? null : +m[1]), "tools"],
  [/^#\/sim$/, () => pages.sim(main), "tools"],
  [/^#\/ktest$/, () => ktest(main), "tools"],   // FAA-style 60-question knowledge test, always open, mix by ACS area
  [/^#\/sim\/(s[1-4])$/, (m) => pages.check(main, m[1]), "tools"],
  [/^#\/glossary(?:\/([^/]+))?$/, (m) => pages.glossary(main, m[1] ? decodeURIComponent(m[1]) : null), "tools"],
  [/^#\/settings$/, () => pages.settings(main), "tools"],
  [/^#\/about$/, () => pages.about(main), "tools"],
];
// Document title per route: "<page heading> · Squawk School" (views may render a tick later, so read the heading after it lands)
const BRAND = "Squawk School", HOME_TITLE = "Squawk School · Private pilot ground";
function setTitle(home, nav) { const put = () => { if (main.dataset.page === "home") { document.title = HOME_TITLE; return; } const part = main.querySelector(".reader")?.dataset.title; if (part) { document.title = part + " · " + BRAND; return; } const hd = main.querySelector("h1") || main.querySelector("h2"); const fb = nav ? (document.querySelector(`[data-nav="${nav}"]`) || {}).textContent : ""; const s = (hd ? hd.textContent.replace(/\s+/g, " ").trim().replace(/\.$/, "") : "") || (fb || "").trim(); document.title = s ? `${s} · ${BRAND}` : BRAND; };
  put(); setTimeout(put, 0); setTimeout(put, 400); }
function route(event) {
  document.getElementById("toast")?.classList.remove("on");
  beginVisit(event);
  cleanup.forEach((f) => { try { f(); } catch (e) {} }); cleanup = []; destroyAll();
  const hash = location.hash || "#/"; main.innerHTML = "";
  main.dataset.page = hash.split("/")[1] || "home";
  for (const [re, fn, nav] of routes) { const m = hash.match(re); if (m) { const r = fn(m); if (r && r.destroy) cleanup.push(r.destroy); else if (typeof r === "function") cleanup.push(r);
      document.querySelectorAll("[data-nav]").forEach((a) => { const on = a.dataset.nav === nav; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
      setTitle(nav === "home", nav); return; } }
  main.innerHTML = `<div class="page"><h2>Page not found.</h2><p class="dim mt"><a href="#/">Back to what to work on now</a></p></div>`; setTitle();
}
// the app handles scroll itself: without this, Back/Forward restores the old (often bottom) position after the new page renders
try { history.scrollRestoration = "manual"; } catch (e) {}
initNavigation(main);
initPopovers();
initStudyHelp(main);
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
whenUnlocked(() => { addEventListener("hashchange", route); route(); }); // nothing renders until the entry gate is passed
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
