// The lesson progress header (one thin bar, "12 / 28 | page title", a chevron that opens a list of every page).
// Used by the lesson view and the Review blind spots lesson. The caller hands update() the whole state each time, so this file
// knows nothing about lessons: rows = [{ i, ic, t, st, tag, cls, on }], i is the caller's own step index passed back to onGo.
import { h, esc } from "../core/util.js?v=c2f8d58401";
let UID = 0;
export function progressMenu({ label = "Lesson", listLabel = "All pages", onGo }) {
  const id = "prog-menu-" + ++UID;
  const el = h("div", { class: "prog" });
  el.innerHTML = `<div class="prog-bar" role="progressbar" aria-label="${esc(label)} progress" aria-valuemin="0" aria-valuemax="100"><i></i></div>
    <button class="prog-trig" type="button" aria-expanded="false" aria-controls="${id}"><span class="prog-lab"></span> <span class="prog-sep" aria-hidden="true"></span><span class="prog-ttl"></span><span class="prog-toggle" aria-hidden="true"><span>Contents</span><span class="prog-chev"><svg viewBox="0 0 16 16" width="16" height="16" focusable="false"><path d="M3.5 6 8 10.5 12.5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span></button>
    <div class="prog-menu" id="${id}" role="group" aria-label="${esc(listLabel)}" hidden>
      <div class="prog-head"></div><ul class="prog-list"></ul><div class="prog-reading" hidden></div>
      <div class="prog-foot"><span class="prog-sum"></span><div class="prog-metric"></div></div>
    </div>`;
  const $ = s => el.querySelector(s);
  const bar = $(".prog-bar"), trig = $(".prog-trig"), menu = $(".prog-menu");
  const head = $(".prog-head"), list = $(".prog-list"), reading = $(".prog-reading");
  let isOpen = false;

  function update(s) {
    bar.setAttribute("aria-valuenow", String(Math.round(s.pct * 100))); bar.firstElementChild.style.width = Math.round(s.pct * 1000) / 10 + "%";
    const lab = $(".prog-lab"); lab.textContent = s.lab; lab.style.setProperty("--n", s.width || s.lab.length);
    const title = $(".prog-ttl");
    title.textContent = s.title;
    const topic = $(".prog-topic");
    if (s.topic) {
      const t = topic || h("span", { class:"prog-topic" });
      t.textContent = s.topic;
      if (!topic) title.after(t);
    } else topic?.remove();
    trig.setAttribute("aria-label", `${el.dataset.kind === "wrap" ? "Read " : el.dataset.kind ? "Page " : ""}${s.lab}, ${s.title}. Contents${s.spoken && s.spoken !== s.lab ? ", " + s.spoken : ""}`);
    $(".prog-sum").textContent = s.sum || "";
    const filters = [["all", s.outline ? "Pages" : "All"], ["unread", "Unread"], ["checks", "Checks"], ["reading", s.outline ? "This page" : "Sources"]]
      .filter(([key]) => key === "all" || (key === "reading" ? s.reading || s.outline : s.rows.some(r => key === "unread" ? r.unread : r.check)));
    head.innerHTML = filters.length > 1
      ? filters.map(([key, name]) => `<button type="button" data-view="${key}" aria-pressed="${key === "all"}">${name}</button>`).join("")
      : `<span class="label">${esc(listLabel)}</span>`;
    list.innerHTML = s.rows.map(r => `<li data-kind="${r.unread ? "unread" : r.check ? "checks" : "page"}">${r.group ? `<span class="prog-group">${esc(r.group)}</span>` : ""}<button type="button" class="prog-row ${r.cls || ""}${r.on ? " on" : ""}" data-i="${r.i}"${r.on ? ' aria-current="step"' : ""}><span class="ic" aria-hidden="true">${esc(r.ic)}</span><span class="t">${esc(r.t)}</span><span class="st">${r.tag ? `<span class="prog-tag">${esc(r.tag)}</span>` : ""}${r.st ? esc(r.st) : ""}</span></button></li>`).join("");
    reading.innerHTML = s.reading || "";
    if (s.outline) reading.prepend(s.outline);
    $(".prog-metric").innerHTML = s.foot || "";
    $(".prog-foot").hidden = !s.foot && !s.sum;
    if (isOpen) showView("all");
  }

  function currentRow() {
    return list.querySelector("li:not([hidden]) [aria-current]") || list.querySelector("li:not([hidden]) button");
  }
  function showView(view) {
    for (const b of head.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.view === view));
    reading.hidden = view !== "reading";
    list.hidden = !reading.hidden;
    list.classList.toggle("filtered", view !== "all");
    if (!reading.hidden) { reading.scrollTop = 0; return; }
    for (const li of list.children) li.hidden = view !== "all" && li.dataset.kind !== view;
    reveal(currentRow());
  }
  function reveal(row) {
    // Keep the current step in context without scrolling the lesson underneath.
    let first = row?.parentElement;
    // Show a few preceding rows, starting on a whole row even with wrapped titles.
    while (first?.previousElementSibling && row.offsetTop - first.previousElementSibling.offsetTop <= list.clientHeight * .4) {
      first = first.previousElementSibling;
    }
    // A group heading alone can displace the current row in landscape.
    if (row) list.scrollTop = Math.max(first.offsetTop, row.offsetTop + row.offsetHeight - list.clientHeight);
  }
  head.onclick = e => {
    const b = e.target.closest("button[data-view]");
    if (b) showView(b.dataset.view);
  };

  function fit() {
    const nav = document.getElementById("nav");
    const bottom = nav && getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight;
    // Leave the 8px gap above the menu and 10px clear of bottom navigation.
    const room = () => Math.floor(bottom - el.getBoundingClientRect().bottom) - 18;
    if (room() < 230) {
      const offset = el.getBoundingClientRect().top - (document.querySelector(".top")?.getBoundingClientRect().bottom || 0);
      if (offset > 0) window.scrollBy({ top: offset, behavior: "instant" });
    }
    menu.style.setProperty("--menu-room", Math.max(0, room()) + "px");
    menu.scrollTop = 0;
  }
  function resize() {
    fit();
    if (!list.hidden) reveal(list.querySelector(":focus") || currentRow());
  }
  function open() {
    if (isOpen) return;
    isOpen = true;
    menu.hidden = false;
    el.classList.add("open");
    trig.setAttribute("aria-expanded", "true");
    fit();
    showView("all");
    window.addEventListener("resize", resize);
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", onKey);
  }
  function close(refocus) {
    if (!isOpen) return;
    isOpen = false;
    menu.hidden = true;
    el.classList.remove("open");
    trig.setAttribute("aria-expanded", "false");
    window.removeEventListener("resize", resize);
    document.removeEventListener("pointerdown", outside, true);
    document.removeEventListener("focusin", outside);
    document.removeEventListener("keydown", onKey);
    if (refocus) trig.focus({ preventScroll: true });
  }
  function outside(e) {
    // WebKit can focus the page's main element on tap and during dialog dismissal.
    if (e.type === "focusin" && (e.target === el.closest("main") || document.querySelector("dialog.study-help"))) return;
    if (!menu.contains(e.target) && !trig.contains(e.target) && !e.target.closest("dialog")) close(false);
  }
  function onKey(e) {
    if (e.key === "Escape") { e.preventDefault(); close(true); }
  }
  trig.onclick = () => isOpen ? close(false) : open();
  trig.onkeydown = e => {
    if (e.key !== "ArrowDown") return;
    e.preventDefault();
    open();
    (reading.hidden ? currentRow() : reading.querySelector("button,a"))?.focus({ preventScroll: true });
  };
  list.onclick = e => {
    const b = e.target.closest(".prog-row");
    if (!b) return;
    close(true);
    if (!b.hasAttribute("aria-current")) onGo(+b.dataset.i);
  };
  menu.onkeydown = e => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const rows = [...menu.querySelectorAll("ul:not([hidden]) li:not([hidden]) button, .prog-reading:not([hidden]) :is(a,button)")];
    const k = rows.indexOf(document.activeElement);
    let n;
    if (e.key === "ArrowDown") n = Math.min(rows.length - 1, k + 1);
    else if (e.key === "ArrowUp") n = k <= 0 ? 0 : k - 1;
    else if (e.key === "Home") n = 0;
    else n = rows.length - 1;
    e.preventDefault();
    rows[n]?.focus();
  };
  return { el, update, close, destroy() { close(false); } };
}

// "Recommended reading" block for the reading view of the lesson menu: r = lessonReading(id) from core/reading.js.
export function readingHtml(r) {
  if (!r || (!r.main.length && !r.poh)) return "";
  return `<span class="label">Recommended reading</span>${r.main.map((x) => `<a href="${esc(x.url)}" target="_blank" rel="noopener"><b>${esc(x.chapter)}</b> · ${esc(x.title)} ↗</a>`).join("")}${r.poh ? `<span class="pr-poh">Your airplane's POH${r.poh.secs.length ? " · section" + (r.poh.secs.length > 1 ? "s " : " ") + r.poh.secs.join(", ") : ""}</span>` : ""}<a class="pr-all" href="/guide">Full study guide →</a>`;
}
