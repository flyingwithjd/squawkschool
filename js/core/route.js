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
