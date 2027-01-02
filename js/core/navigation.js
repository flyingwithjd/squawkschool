import { directoryURL, navigate, replacePath, routePath } from "./route.js?v=c2f8d58401";
import { S, save } from "./store.js?v=c2f8d58401";
import { MISSIONS } from "../../data/course.js?v=c2f8d58401";
const lessonOrder = MISSIONS.flatMap(m => m.units);
// One small bookmark per history entry. Never keep a lesson, canvas or renderer
// mounted while the learner follows a link. The browser owns Back and Forward.
let current, pending, leaving, stopRestore, replaced = false, stepTarget, resume;
let view = {};
// Page-specific transient data only. Never store DOM nodes or callbacks.
export const visitState = () => view;
const positions = new Map();
const key = "sqs.positions";
try {
  for (const [id, place] of JSON.parse(sessionStorage.getItem(key) || "[]")) positions.set(id, place);
} catch {}
let back, main;
export function initNavigation(host) {
  main = host;
  back = document.getElementById("page-back");
  if (back) back.onclick = goBack;
  // Capture the outgoing page synchronously, before the new view loads.
  window.addEventListener("sqs:route", traverse);
  window.addEventListener("popstate", () => {
    window.dispatchEvent(new CustomEvent("sqs:route", {detail:{traversal:true}}));
  });
  window.addEventListener("pagehide", storePositions);
  // A phone may suspend a background tab before pagehide.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && current?.page) keepReading(readingPlace());
  });
}
// A passage is more stable than a pixel offset when coming back from
// a diagram or activity after rotating a phone or changing text size.
const readingAnchors = ":is(.study-intro,.study-reading) .prose > *, .study-activity, .study-ask, .lesson-key, .cockpit-trip, .reader .secnav";
function readingPlace() {
  if (!scrollY || !main.querySelector(".study-flow")) return;
  const start = main.querySelector(".prog")?.getBoundingClientRect().bottom || 0;
  const blocks = main.querySelectorAll(readingAnchors);
  for (let index = 0; index < blocks.length; index++) {
    const r = blocks[index].getBoundingClientRect();
    // A last line peeking out from under the sticky bar is a poor
    // bookmark. The next block travels with its heading across reflow.
    if (r.height && (r.top >= start || r.bottom > start + 32) && r.top < innerHeight - 48) {
      return {index, top:r.top, height:r.height, width:innerWidth, start};
    }
  }
}
// Store one location per lesson for a later visit, independent of this tab's
// Back stack. Only write to the exact visit that owns the current position.
function keepReading(anchor) {
  if (!current?.page) return;
  const id = current.url.split("/")[2], ls = S().lessons[id];
  if (!ls || ls.visited !== current.visited || ls.at !== current.step) return;
  if (!anchor && !ls.place) return;
  if (anchor) ls.place = {page:current.page, anchor, y:scrollY};
  else delete ls.place;
  save(true);
}
// Menus and dialog panels can be mounted well after the reading. They
// don't belong to its outline and would shift the positions of later panels.
const pageDetails = () => main.querySelectorAll("details:not(.math-menu, dialog *)");
function remember(startAtTop = false) {
  if (!current) return;
  stopRestore?.();
  // These exams replace their setup page at the same URL. Returning via
  // Done, Back or reload mounts the setup page again. Never apply answer
  // review accordions to unrelated study notes or test settings.
  const returningToSetup = ["ktest", "presolo", "check"].includes(main.dataset.page) && main.querySelector(".quiz");
  if (returningToSetup) startAtTop = true;
  const details = returningToSetup ? [] : [...pageDetails()].map(d => d.open);
  const link = document.activeElement?.closest("main a[href]");
  const anchor = startAtTop ? undefined : readingPlace();
  keepReading(anchor);
  positions.delete(current.id);
  positions.set(current.id, { y: startAtTop ? 0 : scrollY, details, link: startAtTop ? null : link?.getAttribute("href"), linkId: link?.id || undefined,
    lesson:current.url && current.url.split("/")[2] + "/" + current.step,
    created:S().created, anchor, view });
  if (positions.size > 48) positions.delete(positions.keys().next().value);
}
function traverse(event) {
  const next = history.state?.sqsNav;
  // Back can reach an identical URL after a syllabus change. Keep the
  // mounted page and the return address of the correct visit.
  if (event.detail.traversal && current?.url === routePath() + location.search && next) {
    if (next.fromId === current.id || next.duplicate === current.id) {
      current = {...current, id:next.id, duplicate:current.id, hops:(current.hops || 1) + 1};
      history.replaceState({...history.state,sqsNav:current}, "");
    } else current = next;
    nameBack(routePath());
    event.stopImmediatePropagation();
    return;
  }
  remember();
  leaving = current || pending;
  current = null;
  // Set the Back destination while the new modules load. Keep the old
  // view's scroll position and drafts on its own history entry.
  const from = event.detail.from || leaving?.url || (leaving && main?.dataset.page ? "/"+main.dataset.page : "");
  pending = next || (from && !replaced ? {from,fromStep:leaving?.step,fromTitle:leaving?.title} : {});
  if (next && leaving && next.fromId === leaving.id && leaving.url) {
    pending = {...next,from:leaving.url,fromStep:leaving.step,fromTitle:leaving.title};
  }
  nameBack(routePath(), pending);
}
function storePositions() {
  remember();
  try { sessionStorage.setItem(key, JSON.stringify([...positions], (k, v) => k === "view" ? undefined : v)); } catch {}
}

function fallback(path) {
  const [, section, sub, detail] = path.split("/");
  if (section === "flight" && detail && ["checks","trips"].includes(sub)) return "/flight/"+sub;
  if (section === "flight" && sub) return "/flight";
  if (["lesson","teach","module","notebook","coverage"].includes(section)) return "/course";
  if (["acs","procedures","accidents","glossary","guide","figures"].includes(section) && sub) return "/" + section;
  if (["drill","blindspots","map"].includes(section)) return "/review";
  if (section === "session" && sub?.startsWith("PA.")) return detail ? "/session/"+sub : "/acs/"+sub;
  if (section === "session" && sub) return "/session";
  if (section === "practice") return "/review";
  if (section === "check" || section === "ktest" || section === "sim" && sub) return "/sim";
  if (["course","flight","review","tools","today","scenario","session"].includes(section)) return "/";
  return "/tools";
}
export function previousPage() { return current?.from || ""; }
export function goBack() {
  const visit = current || pending;
  if (visit?.from) history.go(-(visit.hops || 1));
  else {
    replaced = true;
    navigate(fallback(routePath()), {replace:true});
  }
}
// A bare lesson URL can mean any saved page. Describe the actual entry
// we're returning to, even after a jump from Contents or a named link.
const destinations = {
  session:"Session", course:"Course", teach:"Teaching view", flight:"Flight Lab", map:"Blind spots", tools:"Tools", review:"Review",
  guide:"Guide", glossary:"Glossary", notebook:"Notes", figures:"Figures", procedures:"Checklists",
  accidents:"Cases", acs:"ACS", practice:"Practice", today:"Today", drill:"Practice",
  blindspots:"Blind spots", ktest:"Test", check:"Practice", sim:"Practice", module:"Module",
  coverage:"Coverage", scenario:"Scenario", settings:"Settings", about:"About", presolo:"Pre-solo", "mental-math":"Mental math"
};
function nameBack(path, visit = current) {
  if (!back) return;
  back.hidden = path === "/";
  const [, section, id, part] = (visit.from || fallback(path)).split("?")[0].split("/");
  let label = destinations[section] || "Now";
  let title = label;
  if (section === "flight" && id === "checks") label = title = "Checks";
  if (section === "flight" && id === "trips") label = title = "Trips";
  if (section === "flight" && id === "cockpit") label = title = "Cockpit";
  if (section === "lesson" && id) {
    const step = visit.fromStep ?? part;
    const target = /^\d+$/.test(step) ? "Page " + (Number(step) + 1) :
      /^check\d+$/.test(step) ? "Check " + step.slice(5) :
      step === "wrap" ? "Wrap-up" : step === "brief" ? "Briefing" : "";
    const n = lessonOrder.indexOf(id) + 1, name = n ? "Lesson " + n : "Lesson";
    label = target && path.split("/")[1] === "lesson" && path.split("/")[2] === id ? target : name;
    title = [name, target, visit.fromTitle].filter(Boolean).join(" · ");
  }
  back.querySelector("span").textContent = label;
  back.title = "Back to " + title;
  back.setAttribute("aria-label", back.title);
}
function entry(from, source) {
  return { id: Date.now().toString(36) + Math.random().toString(36).slice(2,8), from,
    fromId:source?.id, fromStep:source?.step, fromTitle:source?.title };
}
function activate(path, from, source) {
  current = replaced ? null : history.state?.sqsNav;
  if (!current) {
    current = {...entry(from,source), url:routePath() + location.search};
    // A lesson resolves its saved position after loading its text. Write
    // the visit once with the resolved page, avoiding back-to-back writes.
    if (!path.startsWith("/lesson/")) {
      // A browser can deny history writes. The in-memory visit still works.
      try { history.replaceState(replaced ? {sqsNav: current} : {...history.state, sqsNav: current}, ""); } catch {}
    }
  } else if (source && current.fromId === source.id &&
             (current.from !== from || current.fromStep !== source.step || current.fromTitle !== source.title)) {
    // Forward can follow a syllabus change on the preceding entry. Only a
    // matching history ID can update the destination shown on this page.
    Object.assign(current, {from, fromStep:source.step, fromTitle:source.title});
    history.replaceState({...history.state, sqsNav: current}, "");
  }
  view = positions.get(current.id)?.view || {};
  nameBack(path);
}

// Leave the URL of a bare lesson bookmark intact, but pin its original page.
// Otherwise a new saved reading position changes where Back takes you.
export function pinLesson(key, title, page, visited) {
  if (!current) return;
  const pinned = current.step === key && current.title === title && current.page === page && current.url === routePath();
  current.url = routePath();
  current.step = key;
  current.title = title;
  current.page = page;
  current.visited = visited;
  if (!pinned) history.replaceState({...history.state, sqsNav: current}, "");
}
export function lessonStep() { return current?.step; }
// Only a deliberate Continue should pick up in the middle of a passage.
// Search, page links and Contents always open at the heading.
export function readingBookmark(key, sid) {
  const ls = S().lessons[key.split("/")[0]];
  if (!ls) return;
  const saved = ls.place;
  const prior = [...positions.values()].reverse().find(p=>p.lesson === key && p.created === S().created);
  const place = prior || (sid && saved?.page === sid && saved);
  if (!place || (!place.anchor && !place.view?.drafts)) return;
  return link => link.addEventListener("click", e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    resume = {path:routePath(link), place:{anchor:place.anchor, y:place.y, details:[], drafts:place.view?.drafts}};
  });
}
export function moveLesson(path, mode, title, page, visited) {
  const from = routePath();
  const source = current;
  if (!source || from === path) return false;
  // Previous retraces a consecutive Next. Pushing A after A → B would
  // make the next Back take the learner forward to B, often at its footer.
  const prev = source.from?.split("/") || [];
  const [, , id, key] = path.split("/");
  const retrace = prev[1] === "lesson" && prev[2] === id && (source.fromStep ?? prev[3]) === key;
  if (retrace) {
    // A turn of the page always starts at its heading, even if the
    // preceding visit was a jump from further down that page.
    stepTarget = source.from;
    goBack();
    return false;
  }
  if (mode === "previous") {
    // Opened mid-lesson from a search, bookmark or Contents. Step back
    // through the syllabus without burying that original return address.
    stopRestore?.();
    positions.delete(source.id);
    view = {};
    current = {...source,step:key,title,url:path,page,visited};
    replacePath(path, {...history.state, sqsNav:current});
  } else {
    remember(mode !== "jump");
    current = {...entry(from,source),step:key,title,url:path,page,visited};
    history.pushState({sqsNav:current}, "", directoryURL(path));
    view = {};
  }
  nameBack(path);
  return true;
}

export function beginVisit(event) {
  remember();
  const from = replaced ? "" : event?.detail.from || leaving?.url || "";
  pending = null;
  activate(routePath(), from, from ? leaving : null);
  leaving = null;
  replaced = false;
  window.scrollTo(0, 0);
  const place = positions.get(current.id) || (resume?.path === routePath() && resume.place);
  resume = null;
  // Continue opens a new visit. Its answer order and paused controls should
  // start where we left them without modifying an older history entry.
  if (place?.drafts && typeof structuredClone === "function") view.drafts = structuredClone(place.drafts);
  const fromPager = stepTarget === routePath();
  stepTarget = null;
  if (!place || fromPager) return;
  // Lesson text and the illustration above it load independently. Reapply
  // the saved offset on layout changes, yielding immediately to user input.
  const cancel = new AbortController();
  let focused = false;
  const seen = new WeakSet();
  function restore() {
    if (cancel.signal.aborted) return;
    pageDetails().forEach((d,i) => {
      if (!seen.has(d) && place.details[i] !== undefined) d.open = place.details[i];
      seen.add(d);
    });
    if (!focused && place.link) {
      // Several glossary terms can open the same reading. Restore the exact
      // term when it is present, even if a link above it shares its URL.
      const named = place.linkId && document.getElementById(place.linkId);
      const link = named && main.contains(named) && named.getAttribute("href") === place.link ? named :
        [...main.querySelectorAll("a[href]")].find(a => a.getAttribute("href") === place.link);
      if (link) { link.focus({preventScroll:true}); focused = true; }
    }
    const passage = place.anchor && main.querySelectorAll(readingAnchors)[place.anchor.index];
    const rect = passage?.getBoundingClientRect();
    // Keep the same line of a tall list under the heading after reflow.
    // The sticky bar can start lower on screen before the first scroll.
    const anchor = place.anchor;
    let top = anchor?.top;
    if (rect && anchor.width !== innerWidth && anchor.start != null && anchor.height) {
      const bar = main.querySelector(".prog");
      const start = bar ? parseFloat(getComputedStyle(bar).top) + bar.offsetHeight : anchor.start;
      const delta = anchor.top - anchor.start;
      top = (start || anchor.start) + (delta < 0 ? delta * rect.height / anchor.height : delta);
    }
    if (rect) top = Math.max(96 - rect.height + 12, Math.min(innerHeight - 100, top));
    const y = rect ? scrollY + rect.top - top : place.y;
    window.scrollTo({top:y, left:0, behavior:"instant"});
  }
  const size = new ResizeObserver(restore);
  size.observe(main);
  const stop = stopRestore = () => {
    size.disconnect();
    cancel.abort();
    clearTimeout(timer);
    stopRestore = null;
  };
  const timer = setTimeout(stop, 3000);
  for (const type of ["pointerdown","touchstart","wheel","keydown"]) {
    addEventListener(type, stop, {capture:true, passive:true, signal:cancel.signal});
  }
  requestAnimationFrame(restore);
}
