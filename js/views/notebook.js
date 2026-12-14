import { PAR_TITLE, SOLO_TITLE } from "../core/kthist.js?v=840ed1d49f";
// Learner-owned debrief. The notes and observations live in the existing
// progress export. They never change a score, a review date or an endorsement.
import { h, pct, download } from "../core/util.js?v=840ed1d49f";
import { S, save } from "../core/store.js?v=840ed1d49f";
import { pagesOf } from "../core/flow.js?v=840ed1d49f";
import { isKnown, blindList } from "../core/progress.js?v=840ed1d49f";
import { STAGE_CHECK } from "../../data/course.js?v=840ed1d49f";
import { LESSONS, QUESTIONS, ORDER, secKey } from "../../data/index.js?v=840ed1d49f";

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
    h("div", {}, h("small", {}, "Private to this browser"), showLink ? h("a", { href: "#/notebook" }, "My study notes →") : null)
  );
}

const stageData = () => Object.entries({
  ...STAGE_CHECK,
  private: { title: PAR_TITLE, href: "#/ktest" },
  presolo: { title: SOLO_TITLE, href: "#/presolo" }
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
    if (!pages.has(key)) pages.set(key, { key, name: LESSONS[unit].code + " · " + (entry.title || entry.label), count: 0 });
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
  const lines = ["Squawk School · Instructor discussion", "Personal study notes · " + new Date().toLocaleDateString(),
    "", "Last practice results", ...stages.map(s => s.title + " — " + s.score),
    "", "Pages to revisit", ...pages.map(p => `${p.name} (${p.count}) · #/lesson/${p.key}`)];
  for (const unit of ORDER) {
    const notes = [S().questionsForCFI?.[unit], S().notes?.[unit]].filter(Boolean);
    const work = savedWork(unit);
    if (notes.length || work.length) lines.push("", LESSONS[unit].code + " · " + LESSONS[unit].title, ...work.map(w => w.summary), ...notes);
  }
  download("squawk-school-brief.txt", lines.join("\n"), "text/plain;charset=utf-8");
}

export function debrief(final = false) {
  const wrap = h("section", { class: "debrief" });
  const title = final ? "Course debrief" : "My study notes";
  wrap.append(h("span", { class: "label" }, final ? "GL19 · Final review" : "Instructor discussion"),
    h(final ? "h2" : "h1", {}, title),
    h("p", { class: "dim" }, "Keep a question for your instructor or revisit a decision you made in a lesson."));
  const actions = h("div", { class: "btns mt" });
  actions.append(h("button", { class: "btn", type: "button", onclick: exportBrief }, "Download notes"),
    h("a", { class: "btn ghost arrow", href: "#/course" }, "Course"));
  const stages = stageData(), pages = reviewPages(stages);
  if (pages.length) {
    const details = h("details", { class: "check-pages", open: pages.length <= 5 }, h("summary", {}, `Revisit ${pages.length} lesson page${pages.length === 1 ? "" : "s"}`));
    details.append(h("p", { class: "dim" }, "Open blind spots and topics from your latest timed checks that you haven’t confirmed yet."));
    pages.forEach(p => details.append(h("a", { href: "#/lesson/" + p.key }, p.name + " →")));
    wrap.append(details);
  }
  wrap.append(h("h3", {}, "For the next flight"), noteField("gl19", "What would you like to try with your instructor?", false));
  const units = ORDER.filter(id => S().notes?.[id] || (id !== "gl19" && S().questionsForCFI?.[id]) || savedWork(id).length);
  if (units.length) wrap.append(h("h3", {}, "Lesson notes"));
  for (const id of units) {
    const L = LESSONS[id], work = savedWork(id);
    const box = h("details", { class: "check-pages", open: units.length <= 3 }, h("summary", {}, L.code + " · " + L.title));
    for (const w of work) {
      const page = pagesOf(id).find(p => id+"/"+p.id === w.page);
      const action = h("div", { class:"note-actions" });
      const summary = h("p", {}, w.summary);
      const entry = h("div", { class:"saved-example" }, summary, action);
      if (page) {
        const index = Number(w.key.split("/").pop());
        const suffix = Number.isInteger(index) && index >= 0 ? "/example/" + (index + 1) : "";
        action.append(h("a", { href:"#/lesson/"+w.page+suffix }, "Revisit " + page.title + " →"));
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
    if (!work.length || work.some(w=>!w.page)) box.append(h("a", { href: "#/lesson/" + id }, "Return to lesson →"));
    wrap.append(box);
  }
  if (!units.length) wrap.append(h("p", { class: "dim" }, "Decisions and notes from your lessons will appear here. You can start by writing one question above."));
  const recent = stages.filter(s => s.attempt);
  if (recent.length || final) {
    const summary = h("details", { class:"check-pages" }, h("summary", {}, recent.length ? "Timed practice results" : "Optional timed practice"));
    if (recent.length) summary.append(h("div", { class: "stage-records" }, recent.map(s =>
      h("a", { href: s.href || "#/check/" + s.id + "/written" }, h("span", {}, s.title), h("b", {}, s.score),
        h("small", {}, new Date(s.attempt.t).toLocaleDateString())))));
    summary.append(h("a", { href:"#/sim" }, "Stage practice →"), h("a", { href:"#/ktest" }, "FAA-style practice test →"));
    wrap.append(summary);
  }
  wrap.append(actions);
  return wrap;
}
export function notebook(host) {
  host.append(h("div", { class: "page" }, debrief()));
}
