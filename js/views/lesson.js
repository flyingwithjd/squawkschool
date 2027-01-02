import { lessonPlan, practiceGoals } from "./study-plan.js?v=026efb1c50";
import { practiceLink } from "../core/practice-links.js?v=026efb1c50";
import { savedPages } from "../core/study.js?v=026efb1c50";
import { relatedQuestions } from "./related-questions.js?v=026efb1c50";
import { studyPage } from "./study-page.js?v=026efb1c50";
import { lessonOutline, icon } from "./study-tools.js?v=026efb1c50";
import { lessonStep, pinLesson, moveLesson, previousPage } from "../core/navigation.js?v=026efb1c50";
import { taskKeys } from "../core/acs-index.js?v=026efb1c50";
import { book as checklists } from "../../data/checklists/catalog.js?v=026efb1c50";
import { ACS_TASKS } from "../../data/acs.js?v=026efb1c50";
import { debrief, noteField } from "./notebook.js?v=026efb1c50";
import { studyInfo } from "./studyhelp.js?v=026efb1c50";
import { lessons as labLessons, phases } from "../core/circuit.js?v=026efb1c50";
import { h, esc, pct, reviewTime, today } from "../core/util.js?v=026efb1c50";
import { navigate } from "../core/route.js?v=026efb1c50";
import { S, save, lessonState } from "../core/store.js?v=026efb1c50";
import { LESSONS, QUESTIONS } from "../../data/catalog.js?v=026efb1c50";
import { loadGuide } from "../../data/guide/index.js?v=026efb1c50";
import { loadLesson } from "./lesson-content.js?v=026efb1c50";
import { stats, onlyReached, followingLesson, lessonDone, unitMastery, unitChecked } from "../core/progress.js?v=026efb1c50";
import { lessonTag, lessonNumber } from "../core/names.js?v=026efb1c50";
import { STAGE_CHECK } from "../../data/course.js?v=026efb1c50";
import { featuredExtra } from "./lesson-extra.js?v=026efb1c50";
import { pagesOf, readingLink, plan, guidedSet, pendingCheck, trackCheck, pickDrill, KC_SET, wrapPool, pageIds, pageBlind, cpState, cpMark, finish, owedConcepts } from "../core/flow.js?v=026efb1c50";
import { get, canAsk, nextReviewAt } from "../core/srs.js?v=026efb1c50";
import { rich, autoTerms } from "../core/rich.js?v=026efb1c50";
import { lessonVisual, pageCases, caseIllustration } from "./lesson-visual.js?v=026efb1c50";
import { destroyAll } from "../viz/index.js?v=026efb1c50";
import { allLabel, withQuestions, practiceButton } from "./practice.js?v=026efb1c50";
import { mergeSections } from "./merge-sections.js?v=026efb1c50";
import { progressMenu, readingHtml } from "./progmenu.js?v=026efb1c50";
import { lessonReading, pohLocator } from "../core/reading.js?v=026efb1c50";
import { inlineCitations, pagePublications } from "../core/publications.js?v=026efb1c50";
import { CASE_SOURCES } from "../../data/references.js?v=026efb1c50";
import { figLinks } from "./figview.js?v=026efb1c50";
import { accLinks } from "./accidents.js?v=026efb1c50";
export { mergeSections, loadLesson, pageCases, lessonVisual, caseIllustration };
export { previewVisual } from "./lesson-visual.js?v=026efb1c50";
const KIND = { ground: "Ground lesson", flight: "Flight lesson briefing", module: "Short lesson" };
function prose(body) {
  const el = h("div", { class: "prose" });
  el.innerHTML = inlineCitations(rich(body));
  for(const toggle of el.querySelectorAll("button.book-link")){
    toggle.addEventListener("click",()=>{
      const panel=toggle.nextElementSibling;
      panel.hidden=!panel.hidden;
      toggle.setAttribute("aria-expanded",String(!panel.hidden));
    });
  }
  return el;
}
// A single optional side trip below the page. The walk-around already
// embeds its written list, and two emergency pages each cover multiple procedures.
const written = new Map(["bstart","start","taxi","runup","preland","secure","efrestart","efforced","elfire"]
  .map(id=>[checklists[id].lesson,["/"+id,checklists[id].title+" checklist"]]));
for(const key of ["em1/to","em2/eng"])written.set(key,["/emergencies","Emergency checklists"]);
written.set("mn1/chk",["","172S checklists"]);
export function renderPage(sec, S0, terms = autoTerms, lesson = null, target, reasons = [], activity) {
  const key = lesson + "/" + S0.id;
  const intro = S0.first;
  const full = prose(S0.body);
  const pr = intro ? prose(`<p>${intro.text}</p>`) : full;
  pr.classList.add("mt");
  const label = S0.label.split(" · ")[0];
  const title = h("h2", {}, S0.title);
  const onRamp = S0.viz?.opts?.ramp;
  if (!onRamp && label.toLowerCase() !== S0.title.toLowerCase()) sec.append(h("span", { class:"label" }, label));
  sec.append(title, pr);
  if (S0.viz) {
    const opts = [].concat(S0.viz).map((spec,i)=>
      target?.fromTeaching || reasons[i]?.lessonStart ? caseIllustration(spec,reasons[i]) : spec);
    if (target?.memory) opts[0]={...opts[0],opts:{...opts[0].opts,memory:target.memory}};
    const v = opts[0];
    const vh = h("div", { class:onRamp ? "page-visual ramp-host" : "page-visual", "data-lesson-page":key });
    // Keep the first heading with its body. Ramp shortcuts use each heading
    // to connect the selected component to the right part of the reading.
    if (v.before) pr.before(vh);
    else {
      const at = intro || v.after === "end" ? null : v.after ? pr.querySelector(v.after) : pr.firstElementChild;
      if (at && at.parentNode === pr && at.nextElementSibling) {
        const rest = h("div", { class:"prose" });
        while (at.nextSibling) rest.append(at.nextSibling);
        pr.after(vh,rest);
      } else pr.after(vh);
    }
    lessonVisual(vh, opts, key, target);
  }
  // The lead is a prompt for the illustration. The actual reading belongs in
  // the page, including examples and follow-up text on a first visit.
  if (intro) sec.append(h("section",{class:"lesson-reading"},h("h3",{},intro.more),full));
  if (S0.body2) sec.append(prose(S0.body2));
  if (S0.kdr) {
    const k = h("details", { class:"lesson-key" }, h("summary", {}, "Recap and sources"));
    const content = h("div", { class:"kdr" });
    for (const [label, item] of [["Remember", S0.kdr.k], ["Try it", S0.kdr.d], ["Watch for", S0.kdr.r]]) {
      if (!item) continue;
      const block = h("div", {}, h("span", { class:"label" }, label));
      block.insertAdjacentHTML("beforeend", `<p>${rich(item)}</p>`);
      content.append(block);
    }
    k.append(content);
    const {tag,refs,manual,pohSections}=pagePublications(S0,reasons,CASE_SOURCES);
    if (tag) k.append(h("p", {class:"src"},tag));
    if (manual) k.append(h("p",{class:"src"},pohLocator(pohSections)+" · Use the approved handbook and supplements for your airplane."));
    if (refs.length) {
      const links = h("div",{class:"lesson-refs"});
      const anchors = refs.map(ref=>h("a",{href:ref.url,target:"_blank",rel:"noopener",
        title:ref.title,"aria-label":ref.chapter+" · "+ref.title+" (opens in a new tab)"},ref.chapter+" ↗"));
      links.append(...anchors.slice(0,4));
      k.append(links);
      if (anchors.length > 4) k.append(h("details",{class:"answer-refs"},
        h("summary",{},"More sources ("+(anchors.length-4)+")"),
        h("div",{class:"lesson-refs"},anchors.slice(4))));
    }
    const tasks = taskKeys(S0.kdr.codes);
    if (tasks.length) k.append(h("div", {class:"lesson-topics"},
      h("span",{class:"dim"},"Related ACS tasks"),
      tasks.map(code=>h("a", {href:"/acs/"+code, title:ACS_TASKS[code],
        "aria-label":code+" · "+ACS_TASKS[code]}, code.slice(3)))));
    if (lesson) k.append(h("a", {href:"/guide"}, "Study guide →"));
    sec.append(k);
  }
  terms(sec);
  // Keep side trips together and out of the path to the next page.
  const extras = h("details", {class:"lesson-extras"}, h("summary", {}, "Explore beyond this lesson"));
  if (activity) extras.append(h("a", {class:"course-practice",href:activity.href},
    h("span", {class:"label"},activity.type), h("strong", {}, activity.title+"\u00a0→")));
  if (onRamp) extras.append(h("div", {class:"cockpit-trip"},
    h("a", {class:"flight-link", href:"/flight/cockpit"}, "Explore the cockpit →"),
    h("small", {}, "Optional · Your place is saved")));
  if(written.has(key)){
    const [path,title]=written.get(key);
    extras.append(h("div",{class:"cockpit-trip"},
      h("a",{class:"flight-link",href:"/procedures"+path},title+"\u00a0→"),
      h("small",{},"Optional · Your place is saved")));
  }
  const phase = labLessons.indexOf(key);
  if (phase >= 0) extras.append(h("a", { class:"flight-link", href:"/flight/" + phase }, "Flight Lab · " + phases[phase] + " decision →"));
  const fl = lesson && figLinks(lesson, S0.id);
  if (fl) extras.append(fl);
  const al = lesson && accLinks(lesson, S0.id);
  if (al) extras.append(al);
  if (extras.childElementCount > 1) {
    const featured = featuredExtra(key, extras);
    if (featured) sec.append(featured);
    sec.append(extras);
  }
}
// Fetch the reading before unmounting the previous view. A failed import
// goes through the same recovery path as a failed route module.
export async function prepareLesson(id, step, example, view, focus, task) {
  if (!Object.hasOwn(LESSONS,id)) return host => host.append(h("h2", {}, "Lesson not found."));
  const [text, guide, tasks] = await Promise.all([
    loadLesson(id,focus),
    loadGuide(id),
    task ? import("../core/task-study.js?v=026efb1c50") : null
  ]);
  return host => {
    const p = h("div", {class:"page reader"});
    host.append(p);
    const index = step != null && /^\d+$/.test(step) ? +step : step;
    const fromTeaching=(previousPage().split("?")[0]+"/").startsWith("/teach/"+id+"/"+step+"/");
    const target={exampleIndex:example ? Number(example)-1 : null, pane:view ? Number(view)-1 : null, focus, fromTeaching};
    return build(p, text, id, index, target, guide, tasks?.taskPage(task,id+"/"+step));
  };
}
// Old links and saved places: a number is a page index (one past the pages = briefing card if any, else the end of the
// lesson); a string is a page id or a step key (check1, check2, brief, wrap).
function resolve(steps, sections, hasPrep, v) { const at = (key) => steps.findIndex((s) => s.key === key);
  if (typeof v === "number") return v < sections.length ? at(String(v)) : hasPrep && v === sections.length ? at("brief") : at("wrap");
  if (typeof v === "string") { const k = sections.findIndex((s) => s.id === v); if (k >= 0) return at(String(k)); if (v === "check" || v === "checkyourself") return at("wrap"); const i = at(v); return i >= 0 ? i : /^check\d+$/.test(v) ? at("wrap") : null; }
  return null; }
function build(p, L, id, secIdx, target, {PROMPTS:prompts, ANSWERS:answers, ACTIVITIES, OPENERS}, focused) {
  function sessionLink(step, finished=false) {
    const saved = S().studySession;
    if (saved?.day!==today() || !Array.isArray(saved.stops)) return null;
    const end = step.pages?.at(-1);
    const stop = saved.stops.find(s=>s?.lid===id && s.end===end);
    if (!stop) return null;
    const last = stop===saved.stops.at(-1);
    return h("a", {class:finished ? "btn"+(last?" pri arrow":" ghost") : "session-return", href:"/session"},
      finished && last ? "Finish with a recap" : "Today’s study session");
  }
  const ls = lessonState(id); ls.visited = Date.now(); ls.total = L.sections.length;
  const sections = L.sections.slice(); const hasPrep = !!L.prep; const steps = plan(id, sections, hasPrep);
  let cur = resolve(steps, sections, hasPrep, secIdx ?? lessonStep());
  if (cur == null || cur < 0) { const a = ls.at != null ? resolve(steps, sections, hasPrep, ls.at) : null; cur = a != null && a >= 0 ? a : resolve(steps, sections, hasPrep, ls.sec || 0);
    if (cur == null || cur < 0) cur = 0; }
  const bank = wrapPool(id, sections, !L.includes);
  const lessonInfo = ({ seen, weak, total }) => studyInfo("lesson", { known: seen - weak, total });
  const tag = lessonTag(id);
  const top = h("section", { class: "hero", style: "margin-bottom:0" });
  const tagLine = tag;
  top.innerHTML = `<span class="label">${esc(tagLine)}</span><h1>${esc(L.title)}</h1>`;
  top.title = `${L.stage === 4 ? "Review" : "Stage " + (L.stage || 1)} · ${KIND[L.kind] || ""}`;
  const terms = id === "vs1" ? () => {} : autoTerms;
  p.append(top);
  // Included units: a collapsed list on the first page and the wrap-up only, so it never pushes every page's content down.
  let inc = null; if (L.includes) { inc = h("details", { class: "mt units-inc" }); inc.innerHTML = `<summary class="list-head mt2"><span class="label"><span class="intro">This lesson includes </span>${L.includes.length} units ▾</span><span class="label">Readiness</span></summary>${L.includes.map((u) => { const U = LESSONS[u]; const s = unitMastery(u); return `<a class="row" href="/lesson/${u}"><span class="code">${lessonNumber(u)}</span><span><div class="t">${esc(U.title)}</div><div class="s">${esc(U.short || "")}</div></span><span><div class="meter"><i style="width:${s.readiness * 100}%"></i></div></span></a>`; }).join("")}`; }
  // One progress header: thin bar, "12 / 28 | page title", and a list of every page, quick check and the wrap-up (with the readiness and references).
  const prog = progressMenu({ label: "Lesson", listLabel: "All pages", onGo: (i) => go(i) });
  const outline = lessonOutline(top, L, i => go(i));
  const trigger = prog.el.querySelector(".prog-trig");
  trigger.insertAdjacentHTML("afterbegin",icon("list"));
  trigger.title = "Lesson contents";
  p.append(prog.el);
  const body = h("div",{class:"lesson-body"}); p.append(body);
  if (inc) p.append(inc);
  const checkPool = step => step.pages.flatMap(sid => pageIds(id, sid));
  // Students can open Contents before pressing Next or Finish. Update it
  // after the answer and the current check have both been saved.
  function checkProgress(step, ids, resume) {
    const tracking = trackCheck(id, step, ids, resume);
    return {
      previous: tracking.previous,
      onRecord(results) {
        tracking.onRecord(results);
        mark();
      }
    };
  }
  function mark() { const nPages = sections.length; const s0 = steps[cur]; const nRead = sections.filter((x) => ls.read.includes(x.id)).length;
    const pos = s0.kind === "sec" ? s0.si + 1 : s0.kind === "cp" ? s0.to + 1 : s0.kind === "wrap" ? nRead : nPages;
    const title = s0.kind === "sec" ? sections[s0.si].title : s0.label;
    const topic = s0.kind === "sec" && (s0.title || KIND[L.kind]);
    const rows = steps.map((s, i) => { const on = i === cur;
      if (s.kind === "sec") { const S0 = sections[s.si]; const read = ls.read.includes(S0.id); const bl = pageBlind(id, S0.id);
        const group = steps[i-1]?.block !== s.block && s.title && `${s.title} · ~${s.minutes} min`;
        return { i, on, group, unread: !read, cls: read && !on ? "done" : "", ic: read && !on ? "✓" : String(s.si + 1).padStart(2, "0"), t: S0.title || S0.label, tag: bl ? "Blind spot" : "", st: on ? "Now" : read ? "Read" : "" }; }
      const draft = ls.checksInProgress?.[s.key] && (s.kind === "cp" || s.kind === "wrap")
        ? pendingCheck(id, s, s.kind === "cp" ? checkPool(s) : bank) : null;
      const c = s.kind === "cp" ? cpState(id, s.key) : null;
      const done = !draft && (!!c || (s.kind === "wrap" && !!ls.fin && nRead === nPages));
      let st = "";
      if (draft) st = `${draft.left.length} left`;
      else if (c) st = c.skip ? "Skipped" : `${c.ok} of ${c.n} right`;
      else if (s.kind === "cp") st = `${s.size} question${s.size === 1 ? "" : "s"}`;
      else if (s.kind === "wrap") st = kcLine();
      return { i, on, check: s.kind === "cp" || s.kind === "wrap", cls: "chk" + (done && !on ? " done" : ""), ic: done && !on ? "✓" : "•", t: s.label, st: on ? "Now" : st }; });
    const lessonStats = unitMastery(id);
    prog.el.dataset.kind = s0.kind;
    outline.update(rows,nRead,nPages);
    prog.update({ outline:study?.outline, lab: `${pos} / ${nPages}`, width: String(nPages).length * 2 + 3, pct: nRead / nPages, title, topic, spoken: s0.kind === "wrap" ? `${nRead} of ${nPages} pages read` : `Page ${pos} of ${nPages}`, rows, sum: `${nRead} of ${nPages} read`,
      foot: `<span class="pct" id="lready">${lessonStats.total ? `readiness ${pct(lessonStats.readiness)}` : "review lesson"}${lessonInfo(lessonStats)}</span>`, reading: readingHtml(lessonReading(id)) }); }
  const legacy = (s) => s.kind === "sec" ? s.si : s.kind === "cp" ? s.to : sections.length;
  const stepTitle = step => step.kind === "sec" ? sections[step.si].title : step.label;
  const stepPage = step => step.kind === "sec" ? sections[step.si].id : null;
  function savePosition(visited = Date.now()) {
    const step = steps[cur];
    const page = stepPage(step);
    ls.visited = visited;
    pinLesson(step.key, stepTitle(step), page, ls.visited);
    ls.sec = legacy(step);
    ls.at = step.key;
    ls.page = page;
    save(true);
  }
  function go(i, mode = "jump") {
    if (!steps[i]) return;
    const step = steps[i], visited = Date.now();
    if (cur !== i && !moveLesson("/lesson/" + id + "/" + step.key, mode, stepTitle(step), stepPage(step), visited)) return;
    target = undefined;
    cur = i;
    savePosition(visited);
    render();
    body.querySelector(".sec")?.focus({ preventScroll:true });
    toTop();
  }
  // Jump once after replacing the previous section. A delayed second jump
  // can move Next out from under a tap or interrupt a new scroll gesture.
  function toTop() { window.scrollTo({top:0, left:0, behavior:"instant"}); }
  let sess = null, study;
  const backTo = () => navigate(L.module ? "/module/" + L.module : "/course");
  function render() { study?.destroy(); study = null; body.innerHTML = ""; sess && sess.destroy && sess.destroy(); sess = null; destroyAll();
    const s = steps[cur]; const sec = h("section", { class: "sec", tabindex:"-1" }); body.append(sec);
    p.dataset.title = stepTitle(s) + " · " + L.title;
    document.title = p.dataset.title + " · Squawk School";
    sec.setAttribute("aria-label",stepTitle(s));
    p.classList.toggle("is-reading",s.kind==="sec");
    if (s.kind === "sec") {
      const spec = sections[s.si];
      const reasons=pageCases(L,spec,target);
      const selected=reasons[target?.pane];
      const focus=selected?.letter ? selected.cue[0] : selected?.focus || (/^[A-G]$/.test(target?.focus)?target.focus:null);
      const key = id + "/" + spec.id;
      const memory=id==="mn1" ? L.reasoning[spec.id] : null;
      renderPage(sec, spec, terms, id, {...target,focus,letter:selected?.letter,memory}, reasons, practiceLink(key));
      sec.classList.toggle("lead", !!(spec.viz && [].concat(spec.viz)[0].before));
      sec.dataset.readingPage = key;
      study = studyPage(sec, {key, spec, reasons, memory, cue:prompts[key], answer:answers[key], actions:ACTIVITIES[key], opener:OPENERS[key], progress:prog});
    }
    else if (s.kind === "prep") { briefing(sec); terms(sec); }
    else if (s.kind === "cp") checkpoint(sec, s);
    else if (id === "gl19") sec.append(debrief(true));
    else wrapUp(sec);
    top.classList.add("compact"); mark(); if (inc) inc.hidden = !(cur === 0 || s.kind === "wrap");
    // A check has its own continue and skip actions. A second pager used
    // to let learners bypass the skip marker and reopen the same check.
    if (s.kind === "cp" || s.kind === "wrap" && id !== "gl19") return;
    // Allow long titles to wrap between words.
    const nav = h("nav", { class: "secnav", "aria-label": "Lesson sections" });
    const cell = (cls, label, title) => { const b = h("button", { class: "pg " + cls, type: "button" }); b.append(h("span", { class: "pg-l" }, label), h("span", { class: "pg-t" }, title)); if (title) b.title = title; return b; };
    const prev = cur > 0 ? cell("prev", "← Previous", stepTitle(steps[cur - 1])) : h("span", { class: "pg-gap", "aria-hidden": "true" }); if (cur > 0) prev.onclick = () => go(cur - 1,"previous");
    const last = cur >= steps.length - 1;
    // Only a deliberate finish at the end of the reading unlocks its questions.
    // Following a reference, peeking at Contents or backing up is not completion.
    const pageId = s.kind === "sec" ? sections[s.si].id : null;
    const finishPage = pageId && !ls.read.includes(pageId);
    const task = focused && pageId===secIdx && location.pathname.includes("/task/") ? focused : null;
    const nx = task ? cell("next",finishPage ? "Finish page →" : "Continue →", task.next) : cell("next", finishPage ? "Finish page →" : last ? "Done →" : "Next →",
      last ? "Back to course" : stepTitle(steps[cur+1]));
    nx.onclick = () => {
      if (!nx.isConnected || steps[cur] !== s) return;
      if (finishPage && !ls.read.includes(pageId)) {
        ls.read.push(pageId);
        if (last) save(true);
      }
      if (task) return task.advance();
      if (last) backTo();
      else go(cur + 1,"next");
    };
    if (!body.querySelector(".quiz")) {
      if (task) {
        const session = cell("prev","← Session · "+task.position,task.title);
        session.onclick=()=>navigate(task.home);
        nav.append(session,nx);
      } else nav.append(prev,nx);
      // Keep the onward step next to the reading. References and optional
      // side trips are still available after it.
      const end = sec.querySelector(":scope > .study-ask") || sec.querySelector(":scope > .study-flow");
      if (end) end.after(nav); else body.append(nav);
      if (pageId) relatedQuestions(id+"/"+pageId, nav, study.point);
      const sessionBack = !task && pageId && sessionLink(s);
      if (sessionBack) nav.after(sessionBack);
      if (!task && s.kind === "sec" && s.title && s.questions) {
        const count = s.to - s.si;
        const label = count === 0 ? "Next" : count === 1 ? "1 more page" : count+" more pages";
        nav.before(h("p", {class:"section-pace"}, label+" · "+s.questions+(s.questions===1?" question":" questions")+" at this stop"));
      }
    }
  }
  // Hide the pager while questions are on screen; the session's own buttons lead on.
  // Once a quiz session starts, the step's own eyebrow and big heading ("Knowledge Check · GL2" / "Knowledge Check", "Quick check N · pages" /
  // "Quick check") go too: the progress header above already says it, so the question moves up and nothing is repeated.
  const startSession = (sec) => { sec.querySelectorAll(".cp-intro").forEach((n) => n.remove()); [...sec.children].forEach((n) => { if (n.matches("h2, span.label")) n.remove(); }); body.querySelectorAll(".secnav").forEach((n) => n.remove()); const box = h("div", { class: "quiz-in-lesson" }); sec.append(box); return box; };
  const skipBtn = (onclick) => h("button", { class: "btn ghost skip-now", type: "button", onclick }, "Keep reading");
  // Give a direct visit to a check a concrete way to start. The page
  // number in the progress menu is the end of a block, not its first gap.
  function nextUnread(i) {
    const step = steps[i];
    return h("p", {class:"read-next"},
      h("span", {class:"label"}, "Next unread · Page " + (step.si+1)),
      h("strong",{},stepTitle(step)));
  }
  function readingTip(holder, due) {
    const text = holder.querySelector(".cp-msg");
    text.replaceChildren("Use ", h("strong",{},"Finish page"), " at the end of the reading to open its questions.");
    if (Number.isFinite(due)) text.append(" Your next review is " + reviewTime(due) + ".");
  }
  // Another tab can answer questions while this introduction is open or
  // the bank is loading. Resume the latest draft with all its earlier grades.
  function withCheck(step, pool, offered, resume, begin) {
    const ids = step.kind === "cp" ? offered : pool;
    return withQuestions(ids, ({session}) => {
      const current = pendingCheck(id, step, pool);
      if (current) {
        const loaded = new Set([...ids, ...(resume?.previous || []).map(r => r.id)]);
        if (current.left.every(q => loaded.has(q)) && current.previous.every(r => loaded.has(r.id))) {
          if (current.previous !== resume?.previous) mark();
          return begin(session, current.left, current);
        }
      } else if (!resume && offered.every(q => canAsk(q)) && onlyReached(offered).length === offered.length) {
        return begin(session, offered, null);
      }
      // The previous set ended or changed owners. Show its new choices
      // before starting a different set or fetching any more questions.
      render();
      body.querySelector(".sec")?.focus({preventScroll:true});
    }, resume);
  }
  // Leaving before the first answer keeps this stop open, including any
  // draft written in another tab. A recap or Next would imply credit.
  function emptyCheck(step) {
    const again = h("button", { class:"btn pri", type:"button", "data-primary":"", onclick:()=>go(cur) },
      step.kind === "cp" ? "Back to Quick Check" : "Back to Knowledge Check");
    return h("div", { class:"btns mt2 next-btns" }, again, sessionLink(step));
  }
  // A quick check uses only the pages in this stop.
  function checkpoint(sec, s) { const pool = checkPool(s); const resume = pendingCheck(id, s, pool);
    const ids = resume?.left || guidedSet(id, s, pool); const unread = s.pages.filter((sid) => !ls.read.includes(sid));
    const titles = s.pages.map((sid) => sections.find((x) => x.id === sid)).map((x) => x.title || x.label);
    const due = nextReviewAt(onlyReached(pool));
    const st = cpState(id, s.key); const range = s.from === s.to ? `page ${s.from + 1}` : `pages ${s.from + 1}–${s.to + 1}`;
    sec.innerHTML = `<span class="label">Quick Check ${s.n} · ${range}</span><h2>${esc(s.title || "Try it")}</h2>`;
    const intro = h("div", { class: "cp-intro" }); sec.append(intro);
    const missing = steps.findIndex(step=>step.kind === "sec" && sections[step.si].id === unread[0]);
    let msg;
    if (resume) msg = `${ids.length} question${ids.length === 1 ? "" : "s"} left. Your earlier answers are saved.`;
    else if (ids.length) {
      msg = `${ids.length} question${ids.length > 1 ? "s" : ""} from the pages you’ve finished. You can keep reading at any time.`;
      if (st?.done) msg += ` Last time you got ${st.ok} of ${st.n} right.`;
    } else if (missing >= 0) msg = "";
    else msg = Number.isFinite(due) ? "You’re caught up. Your next review of these pages is " + reviewTime(due) + "." : "You’re caught up on these pages.";
    intro.append(h("p", {class:"dim mt cp-msg"}, msg));
    if (!ids.length && missing >= 0) {
      readingTip(intro,due);
      intro.append(nextUnread(missing));
    }
    const pageList = h("details",{class:"check-pages"},h("summary",{}, "Review these pages"));
    s.pages.forEach((sid,i)=>pageList.append(h("a",{href:`/lesson/${id}/${sid}`},
      h("span",{class:"page-index"},String(s.from+i+1).padStart(2,"0")), titles[i],
      ls.read.includes(sid) ? h("span",{class:"read-tick","aria-label":"Read"},"✓") : null)));
    const startB = h("button", { class: "btn pri arrow", type: "button", "data-primary": "" }, resume ? "Resume" : "Start");
    startB.onclick = withCheck(s, pool, ids, resume, (session, queue, draft) => { const box = startSession(sec);
      sess = session(box, { ...checkProgress(s, queue, draft), queue, mode: "learn", title: `${L.title} · Quick Check ${s.n}`, label: `${L.title} · Quick Check ${s.n}`, inLesson: true, doneLabel: "Quick Check done", onExit: () => go(cur + 1,"next"),
        endButtons: ({ correct, total, results }) => {
          if (!total) return emptyCheck(s);
          // The last grade already closed this check. Only an early End
          // needs to close a draft, and another tab may have moved on.
          const saved = ls.checksInProgress?.[s.key]?.previous;
          if (total && saved?.length === total && saved.every((r,i) => r.id === results[i].id && r.ok === results[i].ok)) {
            cpMark(id, s.key, { done: 1, ok: correct, n: total });
          }
          mark();
          const nx = steps[cur + 1]; const b = h("div", { class: "btns mt2 next-btns" });
          const link = sessionLink(s,true);
          // Put one fresh example within reach. It doesn't repeat the
          // scored attempt, and the student can always go on reading.
          const missed=results.find(r=>!r.ok && r.conf==="sure") || (!correct && results.find(r=>!r.ok));
          const practice=missed && practiceButton(QUESTIONS[missed.id]);
          if (practice) {
            practice.classList.add("pri");
            practice.dataset.primary="";
            b.append(practice);
            link?.classList.remove("pri");
          }
          const last = link?.classList.contains("pri");
          const c = h("button", { class: "btn arrow" + (last || practice ? " ghost" : " pri"), type: "button", "data-primary": !last && !practice }, "Continue · "+stepTitle(nx));
          c.onclick = () => go(cur + 1,"next");
          if (last) { link.dataset.primary=""; b.append(link,c); }
          else { b.append(c); if(link) b.append(link); }
          return b;
        } });
    });
    const bt = h("div", {class:"btns mt cp-btns"});
    if (ids.length) {
      bt.append(startB,skipBtn(() => { cpMark(id, s.key, {skip:1}); go(cur + 1,"next"); }));
    } else if (missing >= 0) {
      bt.append(h("button",{class:"btn pri arrow",type:"button","data-primary":"",onclick:()=>go(missing)}, "Read page " + (steps[missing].si+1)));
      bt.append(h("button",{class:"btn ghost",type:"button",onclick:()=>go(cur+1,"next")}, "Skip to page " + (s.to+2)));
    } else {
      bt.append(h("button",{class:"btn pri arrow",type:"button","data-primary":"",onclick:()=>go(cur+1,"next")}, "Continue"));
    }
    if (ids.length || missing < 0)
      bt.append(h("button",{type:"button",class:"btn ghost",onclick:()=>go(cur-1,"previous")}, "Previous page"));
    intro.append(bt,pageList);
    const link = sessionLink(s);
    if (link) intro.append(link);
  }
  function kcLine() {
    if (id === "gl19") return "Results";
    const m = unitMastery(id);
    if (m.total) return m.seen === m.total ? "Checked" : `${m.total - m.seen} to check`;
    return unitChecked(id) ? "Checked" : ls.fin && lessonDone(id) ? "Visited" : "Optional";
  }
  // A lesson can end with a short, voluntary check. Only actual misses
  // suggest pages to revisit. The long bank is always a separate choice.
  function wrapUp(sec) {
    const stop = steps[steps.length - 1];
    const reached = onlyReached(bank);
    const owed = owedConcepts(id, stop).length;
    const guided = !ls.fin || !lessonDone(id) || owed > 0;
    const resume = guided && pendingCheck(id, stop, bank);
    const ids = guided ? (resume?.left || guidedSet(id, stop, bank)) : pickDrill(bank, KC_SET);
    const unread = steps.findIndex(step => step.kind === "sec" && !ls.read.includes(sections[step.si].id));
    const complete = unread === -1;
    const nextId = followingLesson(id);
    const nextUnit = nextId && nextId !== id ? LESSONS[nextId] : null;
    const seen = new Set(resume?.previous?.map(r => r.id));
    const done = () => { if (complete) finish(id); mark(); };
    const forward = (primary) => {
      const attrs = { class: "btn arrow" + (primary ? " pri" : " ghost"), "data-primary": primary };
      if (!complete) return h("button", { ...attrs, type: "button", onclick: () => go(unread) }, "Continue reading");
      if (nextUnit) return h("a", { ...attrs, href: readingLink(nextUnit.id), onclick: done }, "Next · " + nextUnit.title);
      return h("a", { ...attrs, href: "/notebook", onclick: done }, "My study notes");
    };
    const followUp = (afterCheck = false) => {
      const el = h("div", { class: "lesson-recap" });
      const revisit = sections.filter(s => ls.read.includes(s.id) && pageBlind(id, s.id));
      if (revisit.length) {
        const topics = h("details", { class: "check-pages" }, h("summary", {}, `Blind spots across this lesson · ${revisit.length} page${revisit.length === 1 ? "" : "s"}`));
        for (const s of revisit) topics.append(h("a", { href: `/lesson/${id}/${s.id}` }, s.title || s.label));
        el.append(topics);
      }
      if (L.goals) {
        const picks = practiceGoals(L.goals, afterCheck);
        if (picks) el.append(picks);
      }
      const stageKey = Object.keys(STAGE_CHECK).find(k => STAGE_CHECK[k].id === id) || (id === "fl7" && STAGE_CHECK.s1 ? "s1" : null);
      if (stageKey) {
        const c = STAGE_CHECK[stageKey];
        el.append(h("a", { class:"eng-extra", href:`/check/${stageKey}/written` }, h("span", {class:"label"}, "Timed stage check"),
          h("strong", {}, `${c.title} · ${c.n} questions →`)));
      }
      const extra = h("details", { class: "check-pages kc-detail" }, h("summary", {}, reached.length ? `More practice · ${reached.length} questions in this lesson` : "More practice and progress"));
      const st = stats(bank), m = unitMastery(id);
      extra.insertAdjacentHTML("beforeend", `<p class="kc-stat"><span>Full practice bank · <b>${st.seen} of ${st.total}</b> tried</span> ${m.total ? `<span>Readiness · <b>${pct(m.readiness)}</b> · ${m.seen} of ${m.total} core topics checked${lessonInfo(m)}</span>` : `<span>Review lesson${lessonInfo(m)}</span>`}</p>`);
      const ordered = allLabel(reached, seen.size ? 0 : ids.length);
      if (ordered) extra.append(h("button", { class: "btn", type: "button", onclick: withQuestions(bank, ({practiceSet}) => {
        sess?.destroy?.();
        sec.querySelector(".quiz-in-lesson")?.remove();
        const box = startSession(sec);
        sess = practiceSet(box, { ids: bank, key: id, all: true, title: L.title, label: L.title, onExit: backTo, onRecord: mark, inLesson: true });
      })}, ordered));
      const activity = practiceLink(({rc1:"rc1/call",gl10:"gl10/classes",gl4:"gl4/entry",ap3:"ap3/hold",ap7:"ap7/ctaf"})[id]);
      if (activity) extra.append(h("a", { href:activity.href }, "Practice on the radio →"));
      el.append(extra);
      const saved = savedPages().filter(p=>p.key.startsWith(id+"/"));
      const notes = h("details",{class:"check-pages", open:!!S().questionsForCFI?.[id]},
        h("summary",{}, "Notes and next practice"));
      for (const page of saved) notes.append(h("a",{href:page.href},page.number + " · " + page.title));
      notes.append(noteField(id,id === "gl1" ? "What would you like to inspect with your instructor?" : "What would you like to ask your instructor?",false),lessonPlan(id));
      el.append(notes);
      return el;
    };
    const pending = complete && owed > 0;
    sec.innerHTML = `<span class="label">${esc(tag)} · ${pending ? "Reading done · check remaining" : complete ? (unitChecked(id) ? "Lesson checked" : "Lesson complete") : "Optional practice"}</span><h2>${complete ? "What stuck with you?" : "Knowledge Check"}</h2>`;
    const intro = h("div", { class: "cp-intro" });
    const due = nextReviewAt(reached);
    const message = resume ? "Your earlier answers are saved. Pick up where you left off."
      : !complete ? ids.length ? "Practice the topics you’ve finished or pick up at the first unread page."
        : ""
      : pending && ids.length ? `Answer ${ids.length === 1 ? "one question to check what stuck. This topic" : ids.length + " questions to check what stuck. These topics"} will come back for review over the next few weeks.`
      : ids.length ? "Try a short set or move on. You can come back here anytime."
      : Number.isFinite(due) ? "Your next review of these pages is " + reviewTime(due) + "." : "You’re all set for now.";
    const buttons = h("div", { class: "btns mt cp-btns" });
    const start = withCheck(stop, bank, ids, resume, (session, queue, draft) => {
      draft?.previous.forEach(r => seen.add(r.id));
      runKC(session, startSession(sec), queue, guided ? checkProgress(stop, queue, draft) : undefined);
    });
    if (ids.length) buttons.append(h("button", { class: "btn arrow" + (complete && (!ls.fin || pending) ? " pri" : ""), type: "button", "data-primary": complete && (!ls.fin || pending), onclick: start },
      `${resume ? "Resume ·" : ids.every(q => get(q)?.n) ? "Review" : "Practice"} ${ids.length} question${ids.length > 1 ? "s" : ""}`));
    const main = forward(!ids.length || !complete || (!!ls.fin && !pending));
    if (main.classList.contains("pri")) buttons.prepend(main); else buttons.append(main);
    intro.append(h("p", {class:"dim mt cp-msg"}, message));
    if (!message) readingTip(intro,due);
    if (!complete) intro.append(nextUnread(unread));
    intro.append(buttons, followUp(),
      h("button", { type: "button", class: "btn ghost", onclick: () => go(cur - 1,"previous") }, "← Previous page"));
    sec.append(intro);
    function runKC(session, box, q, tracking = {onRecord:mark}) {
      q.forEach(x => seen.add(x));
      box.innerHTML = "";
      sess = session(box, { ...tracking, queue: q, mode: "learn", optionalConfidence: !tracking.previous, title: `${L.title} · Knowledge Check`, label: `${L.title} · Knowledge Check`, inLesson: true, doneLabel: "Practice complete", onExit: () => go(cur),
        endButtons: ({ total }) => {
          if (!total) return emptyCheck(stop);
          done();
          const nx = pickDrill(bank, KC_SET, seen);
          const buttons = h("div", { class: "btns mt2 next-btns" }, forward(true));
          const link = sessionLink(stop,true);
          if(link) buttons.append(link);
          if (nx.length) buttons.append(h("button", { class: "btn", type: "button", id: "kc-more", onclick: () => {
            sess?.destroy?.(); runKC(session, box, nx); box.scrollIntoView({block:"start"});
          }}, `Practice ${nx.length} more`));
          buttons.append(h("button", { class: "btn ghost", type: "button", onclick: backTo }, "Course"));
          return h("div", { class: "kc-end" }, buttons, followUp(true));
        }
      });
    }
  }
  function briefing(sec) { const P = L.prep;
    sec.innerHTML = `<span class="label">Briefing card</span><h2>Before and after the flight</h2>
    <div class="cards2 mt">${[["What to expect", P.expect], ["Chair-fly this", P.chairfly], ["Common mistakes", P.mistakes], ["Debrief questions", P.debrief]].filter((x) => x[1]).map(([t, list]) => `<div class="card"><span class="label">${t}</span><ul class="prose mt" style="font-size:16.5px">${list.map((x) => `<li>${rich(x)}</li>`).join("")}</ul></div>`).join("")}</div>
    ${P.note ? `<div class="note cfi">${rich(P.note)}</div>` : ""}<h3 class="mt2">Your debrief notes</h3><p class="dim" style="font-size:16px">Saved only on this device. Write what went well, what to fix, and what your instructor said.</p>`;
    const ta = h("textarea", { "aria-label": "Debrief notes" }); ta.value = S().notes[id] || ""; ta.oninput = () => { S().notes[id] = ta.value; save(); }; sec.append(ta, lessonPlan(id)); }
  savePosition(); // Preserve a visit separately from completing a page.
  render();
  return { destroy() { study?.destroy(); outline.destroy(); prog.destroy(); sess && sess.destroy && sess.destroy(); } };
}
