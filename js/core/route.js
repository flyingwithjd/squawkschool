// Keep internal route keys independent of the static host's directory slash.
// Writing that slash to history prevents a redirect on reload or Back, which
// would otherwise discard the entry's lesson page, focus and scroll position.
export function routePath(url = location) {
  return url.pathname.replace(/\/(?:index\.html)?$/, "") || "/";
}
export function directoryURL(path) {
  const url = new URL(path, location.href);
  if (!url.pathname.endsWith("/")) url.pathname += "/";
  return url;
}

export function normalizePath() {
  const url = new URL(location.href);
  const path = routePath();
  url.pathname = path === "/" ? path : path + "/";
  if (url.hash.startsWith("#/")) url.hash = "";
  if (url.href !== location.href) history.replaceState(history.state, "", url);
}

// Some views switch tabs or lesson steps in place without remounting.
export function replacePath(path, state = history.state) {
  history.replaceState(state, "", directoryURL(path));
}

export function navigate(path, {replace = false, refresh = true} = {}) {
  const from = routePath() + location.search;
  const url = directoryURL(path);
  if (url.href === location.href && !refresh) return;
  if (url.href !== location.href) {
    if (replace) history.replaceState(null, "", url);
    else history.pushState(null, "", url);
  }
  window.dispatchEvent(new CustomEvent("sqs:route", {detail:{from}}));
}

// Leave downloads, new tabs, page anchors and the standalone simulators
// to the browser. Only intercept links served by the school router.
export function interceptLinks(isRoute) {
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.("a[href]");
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    if (link.origin !== location.origin || link.hash || !isRoute(routePath(link))) return;
    event.preventDefault();
    navigate(link.href, {refresh:false});
  });
}

// Resolve only the requested view. Keep the current page mounted until
// the next one is ready, including its text on direct lesson links.
export const routes = [
  [/^\/flight\/trips(?:\/([\w-]+)(?:\/(review))?)?$/, "lab-trips", "prepareTrips", "flight"],
  [/^\/flight\/checks(?:\/([\w-]+))?$/, "lab-checks", "checks", "flight"],
  [/^\/flight\/cockpit(?:\/(setup|mags))?$/, "cockpit", "mountCockpit", "flight"],
  [/^\/flight(?:\/([0-5]))?$/, "flight", "flightLab", "flight"],
  [/^\/$/, "overview", "home", "home"],
  [/^\/notebook$/, "notebook", "notebook", "course"],
  [/^\/session\/(PA\.[IVX]+\.[A-Z])(?:\/(questions))?$/, "task-session", "prepareTask", "course"],
  [/^\/session\/review$/, "queues", "prepareSessionReview", "home"],
  [/^\/session$/, "study-session", "studySession", "home"],
  [/^\/course$/, "overview", "course", "course"],
  [/^\/teach\/([\w-]+)\/([\w-]+)(?:\/(\d+)(?:\/([A-G]|[a-z][a-z0-9-]*))?)?$/, "teach", "prepareTeaching", "course"],
  [/^\/module\/([\w-]+)$/, "overview", "moduleView", "course"],
  [/^\/lesson\/([\w-]+)(?:\/([\w-]+)(?:\/example\/(\d+)|\/view\/(\d+)(?:\/([A-G]|[a-z][a-z0-9-]*))?|\/task\/(PA\.[IVX]+\.[A-Z]))?)?$/, "lesson", "prepareLesson", "course"],
  [/^\/coverage$/, "coverage", "prepareCoverage", "course"],
  [/^\/presolo$/, "presolo", "presolo", "tools"],
  [/^\/check\/(s[1-4])(?:\/(written))?$/, "checks", "check", "tools"],
  [/^\/review$/, "recall", "prepareReview", "review"],
  [/^\/review\/questions$/, "queues", "prepareReviewQuestions", "review"],
  [/^\/today$/, "queues", "prepareToday", "home"],
  [/^\/scenario$/, "scenario", "scenario", "home"],
  [/^\/blindspots(?:\/(quiz|[\w-]+\/[\w-]+))?$/, "blindlesson", "blindLesson", "review"],
  [/^\/practice\/([\w-]+)$/, "queues", "preparePractice", "review"],
  [/^\/drill\/([\w.-]+)$/, "queues", "prepareDrill", "review"],
  [/^\/map$/, "pages", "map", "review"],
  [/^\/guide\/([\w-]+)\/practice$/, "queues", "prepareSkillQuiz", "tools"],
  [/^\/guide(?:\/([\w-]+))?$/, "pages", "guide", "tools"],
  [/^\/tools$/, "resources", "tools", "tools"],
  [/^\/mental-math$/, "mental-math", "mentalMath", "tools"],
  [/^\/procedures(?:\/([\w-]+)(?:\/([\w-]+))?)?$/, "procedures", "procedures", "tools"],
  [/^\/acs(?:\/([a-zA-Z0-9.]+))?$/, "acs", "acs", "tools"],
  [/^\/accidents(?:\/([\w-]+))?$/, "accidents", "accidents", "tools"],
  [/^\/figures(?:\/(\d+))?$/, "figview", "figures", "tools"],
  [/^\/sim$/, "checks", "sim", "tools"],
  [/^\/ktest$/, "ktest", "ktest", "tools"],
  [/^\/sim\/(s[1-4])$/, "checks", "check", "tools"],
  [/^\/glossary$/, "glossary-view", "prepareGlossary", "tools"],
  [/^\/settings$/, "resources", "settings", "tools"],
  [/^\/about$/, "resources", "about", "tools"],
];
