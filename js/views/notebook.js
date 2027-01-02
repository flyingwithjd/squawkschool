import { lessonTag } from "../core/names.js?v=026efb1c50";
import { finale } from "./mastery-view.js?v=026efb1c50";
import { summarize } from "../core/mastery.js?v=026efb1c50";
import { PAR_TITLE, SOLO_TITLE } from "../core/kthist.js?v=026efb1c50";
// Learner-owned debrief. The notes and observations live in the existing
// progress export. They never change a score, a review date or an endorsement.
import { entries, entryTarget, savedPages, editPage } from "../core/study.js?v=026efb1c50";
import { studyPlan } from "./study-plan.js?v=026efb1c50";
import { icon, copyPageLink } from "./study-tools.js?v=026efb1c50";
import { h, pct, download } from "../core/util.js?v=026efb1c50";
import { S, save } from "../core/store.js?v=026efb1c50";
import { pagesOf } from "../core/flow.js?v=026efb1c50";
import { isKnown, blindList } from "../core/progress.js?v=026efb1c50";
import { STAGE_CHECK } from "../../data/course.js?v=026efb1c50";
import { LESSONS, QUESTIONS, ORDER, secKey } from "../../data/catalog.js?v=026efb1c50";

export function noteField(unit, prompt = "Question for my instructor", showLink = true) {
  const field = h("textarea", { rows: 2, maxlength: 1600, placeholder: "Add a note…" });
  field.value = S().questionsForCFI?.[unit] || "";
  field.addEventListener("input", () => {
    const notes = (S().questionsForCFI ||= {});
    if (field.value.trim()) notes[unit] = field.value;
    else delete notes[unit];
    save();
  });
  return h("div", { class: "study-note" },
    h("label", {}, prompt, field),
    h("div", {}, h("small", {}, "Private to this browser"), showLink ? h("a", { href: "/notebook" }, "My study notes →") : null)
  );
}

const stageData = () => Object.entries({
  ...STAGE_CHECK,
  private: { title: PAR_TITLE, href: "/ktest" },
  presolo: { title: SOLO_TITLE, href: "/presolo" }
}).map(([id, c]) => {
  const attempt = (S().sims || []).slice().reverse().find(x => x.stage === id || x.title === c.title);
  return { ...c, id, attempt, score: attempt ? `${attempt.ok} / ${attempt.n} · ${pct(attempt.score)}` : "No attempt yet" };
});
function reviewPages(stages) {
  // Older results stored skipped IDs alongside errors. An answered
  // item has study history. Skipped questions do not belong in this list.
  const ids = new Set([...blindList(), ...stages.flatMap(({attempt}) =>
    (attempt?.missed || []).filter(id => attempt.answered != null || S().items[id]?.n))]);
  const pages = new Map();
  for (const id of ids) {
    if (!QUESTIONS[id] || isKnown(id)) continue;
    const key = secKey(QUESTIONS[id]);
    if (!key) continue;
    const [unit, page] = key.split("/");
    const entry = pagesOf(unit).find(p => p.id === page);
    if (!entry) continue;
    if (!pages.has(key)) pages.set(key, { key, name: lessonTag(unit) + " · " + (entry.title || entry.label), count: 0 });
    pages.get(key).count++;
  }
  return [...pages.values()].sort((a,b) => b.count - a.count);
}

function savedWork(id) {
  return Object.entries(S().fieldwork || {}).filter(([,x]) => x?.unit === id && typeof x.summary === "string")
    .map(([key, x]) => ({ ...x, key }));
}
function exportBrief() {
  const stages = stageData(), pages = reviewPages(stages);
  const url = path => new URL(path, location.href).href;
  const lines = ["Squawk School · Instructor discussion", "Personal study notes · " + new Date().toLocaleDateString()];
  if (entries().length) lines.push("", "My plan");
  for (const entry of entries()) {
    const target = entryTarget(entry.key);
    lines.push("",entry.date);
    if (entry.covered) lines.push("Covered — " + entry.covered);
    if (entry.next) lines.push((entry.done ? "Completed" : "To practice") + " — " + entry.next);
    if (target) lines.push(target.code + " · " + target.title, url(target.href));
  }
  const saved = savedPages();
  if (saved.length) lines.push("", "Saved pages");
  for (const p of saved) {
    lines.push("",p.code + " · " + p.title, url(p.href));
    if (p.note) lines.push(p.note);
  }
  const core = summarize();
  lines.push("", `Core topics · ${core.mastered} of ${core.total} mastered · ${core.seen} checked · ${pct(core.readiness)} ready`);
  lines.push("", "Last practice results", ...stages.map(s => s.title + " — " + s.score),
    "", "Pages to revisit", ...pages.map(p => p.name + " (" + p.count + ") · " + url("/lesson/" + p.key)));
  for (const unit of ORDER) {
    const notes = [S().questionsForCFI?.[unit], S().notes?.[unit]].filter(Boolean);
    const work = savedWork(unit);
    if (notes.length || work.length) lines.push("", lessonTag(unit) + " · " + LESSONS[unit].title, ...work.map(w => w.summary), ...notes);
  }
  download("squawk-school-brief.txt", lines.join("\n"), "text/plain;charset=utf-8");
}

function pageShelf() {
  const box = h("section",{class:"page-shelf"});
  const items = savedPages();
  const list = h("div",{class:"saved-list"});
  const title = h("h2",{class:"note-heading"},"Saved pages");
  box.append(title);
  if (!items.length) {
    const hint = h("p",{class:"dim"},"Use the bookmark ",h("span")," or Notes on a lesson page to save it here.");
    hint.querySelector("span").innerHTML = icon("bookmark");
    box.append(hint);
    return box;
  }
  if (items.length > 4) {
    const filter = h("input",{type:"search",placeholder:"Find a saved page or note","aria-label":"Find a saved page or note"});
    const empty = h("p",{class:"dim",hidden:true,role:"status"},"No saved pages match.");
    filter.oninput = () => {
      const q = filter.value.trim().toLowerCase();
      let visible = 0;
      for (const row of list.children) {
        const text = row.querySelector("a").textContent + " " + row.querySelector("textarea").value;
        row.hidden = !text.toLowerCase().includes(q);
        if (!row.hidden) visible++;
      }
      empty.hidden = visible > 0;
    };
    box.append(filter,empty);
  }
  for (const page of items) {
    const row = h("article",{class:"saved-page"});
    const link = h("a",{href:page.href},h("span",{class:"label"},page.code),page.title + " →");
    const pin = h("button",{type:"button","aria-pressed":String(page.saved)});
    pin.innerHTML = icon("bookmark");
    const text = h("p",{},page.note);
    const field = h("textarea",{rows:3,maxlength:1600,"aria-label":"Note on " + page.title,placeholder:"Write a note…"});
    field.value = page.note;
    const edit = h("button",{type:"button"});
    const copy = h("button",{type:"button",onclick:()=>copyPageLink(page.key,row)},"Copy link");
    const actions = h("div",{class:"plan-bar"},edit,copy);
    function sync(editing) {
      field.hidden = !editing;
      text.hidden = !!editing || !page.note;
      edit.textContent = editing ? "Done" : page.note ? "Edit note" : "Add note";
      pin.title = page.saved ? "Remove bookmark" : "Bookmark this page";
      pin.setAttribute("aria-pressed",String(page.saved));
      pin.setAttribute("aria-label",pin.title + " · " + page.title);
      const removed = !page.saved && !page.note && !editing;
      row.classList.toggle("removed",removed);
      if (removed) { text.textContent = "Removed. Bookmark again to keep this page."; text.hidden = false; }
      else text.textContent = page.note;
    }
    pin.onclick = () => {
      page.saved = !page.saved;
      editPage(page.key,{saved:page.saved});
      sync(!field.hidden);
    };
    edit.onclick = () => {
      const editing = field.hidden;
      sync(editing);
      if (editing) field.focus();
    };
    field.oninput = () => {
      page.note = field.value.trim() ? field.value : "";
      editPage(page.key,{note:page.note});
    };
    row.append(h("div",{class:"book-heading"},link,pin), text,field,actions);
    sync(false);
    list.append(row);
  }
  box.append(list);
  return box;
}

export function debrief(final = false) {
  const wrap = h("section", { class: "debrief" });
  const title = final ? "Course debrief" : "My study notes";
  const actions = h("div", { class: "btns" });
  actions.append(h("button", { class: "btn", type: "button", onclick: exportBrief }, "Download notes"));
  wrap.append(h("span", { class: "label" }, final ? "Final review" : "Private pilot"),
    h("div",{class:"book-heading"},h(final ? "h2" : "h1", {}, title),actions),
    h("p", { class: "dim" }, final ? "Here’s where you stand. Your notes are saved in this browser." : "Saved in this browser. Download a copy to discuss with your instructor."));
  if (final) wrap.append(finale(), h("a",{class:"notebook-link",href:"/notebook"},"Open my plan and saved pages →"));
  else wrap.append(studyPlan(), pageShelf());
  const stages = stageData(), pages = reviewPages(stages);
  if (pages.length) {
    const details = h("details", { class: "check-pages", open: pages.length <= 5 }, h("summary", {}, `Revisit ${pages.length} lesson page${pages.length === 1 ? "" : "s"}`));
    details.append(h("p", { class: "dim" }, "Blind spots and topics from recent practice tests that still need a review."));
    pages.forEach(p => details.append(h("a", { href: "/lesson/" + p.key }, p.name + " →")));
    wrap.append(details);
  }
  wrap.append(h(final ? "h3" : "h2", {class:"note-heading"}, "For the next flight"), noteField("gl19", "What would you like to try with your instructor?", false));
  const units = ORDER.filter(id => S().notes?.[id] || (id !== "gl19" && S().questionsForCFI?.[id]) || savedWork(id).length);
  if (units.length) wrap.append(h(final ? "h3" : "h2", {class:"note-heading"}, "Lesson notes"));
  for (const id of units) {
    const L = LESSONS[id], work = savedWork(id);
    const box = h("details", { class: "check-pages", open: units.length <= 3 }, h("summary", {}, lessonTag(id) + " · " + L.title));
    for (const w of work) {
      const page = pagesOf(id).find(p => id+"/"+p.id === w.page);
      const action = h("div", { class:"note-actions" });
      const summary = h("p", {}, w.summary);
      const entry = h("div", { class:"saved-example" }, summary, action);
      if (page) {
        const index = Number(w.key.split("/").pop());
        const suffix = Number.isInteger(index) && index >= 0 ? "/example/" + (index + 1) : "";
        action.append(h("a", { href:"/lesson/"+w.page+suffix }, "Revisit " + page.title + " →"));
      }
      const remove = h("button", { type:"button", class:"worked-save" }, "Remove");
      let active = true;
      remove.onclick = () => {
        const notes = S().fieldwork ||= {};
        if (active) delete notes[w.key];
        else notes[w.key] = { page:w.page, unit:id, summary:w.summary };
        active = !active;
        summary.textContent = active ? w.summary : "Removed from your notes.";
        entry.classList.toggle("removed", !active);
        remove.textContent = active ? "Remove" : "Undo";
        save();
      };
      action.append(remove);
      box.append(entry);
    }
    if (S().notes?.[id]) box.append(h("p", { class: "dim" }, S().notes[id]));
    if (id !== "gl19") box.append(noteField(id, "Question for my instructor", false));
    if (!work.length || work.some(w=>!w.page)) box.append(h("a", { href: "/lesson/" + id }, "Return to lesson →"));
    wrap.append(box);
  }

  const recent = stages.filter(s => s.attempt);
  if (recent.length && !final) {
    const summary = h("details", { class:"check-pages" }, h("summary", {}, recent.length ? "Practice test results" : "Optional practice tests"));
    if (recent.length) summary.append(h("div", { class: "stage-records" }, recent.map(s =>
      h("a", { href: s.href || "/check/" + s.id + "/written" }, h("span", {}, s.title), h("b", {}, s.score),
        h("small", {}, new Date(s.attempt.t).toLocaleDateString())))));
    summary.append(h("a", { href:"/sim" }, "Stage practice →"), h("a", { href:"/ktest" }, "FAA-style practice test →"));
    wrap.append(summary);
  }
  if (!final) wrap.append(h("a", { class: "btn ghost arrow mt", href: "/course" }, "Browse course"));
  return wrap;
}
export function notebook(host) {
  host.append(h("div", { class: "page" }, debrief()));
}
