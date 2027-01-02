// Shared views of concept mastery: the level bar, area breakdown, topic
// lists, the backup reminder and the course finale.
import { h, esc, pct, fmtDue } from "../core/util.js?v=026efb1c50";
import { S } from "../core/store.js?v=026efb1c50";
import { CONCEPTS, LEVEL_NAMES, standing, summarize, byArea, recentForm, needsReread } from "../core/mastery.js?v=026efb1c50";
import { uncheckedConcepts, stageConcepts, stageProgress, dueIds } from "../core/progress.js?v=026efb1c50";
import { needsBackup, exportProgress, snoozeBackup, lastExport } from "../core/backup.js?v=026efb1c50";
import { ktHistory, ktDay } from "../core/kthist.js?v=026efb1c50";
import { STAGE_CHECK } from "../../data/course.js?v=026efb1c50";
import { studyInfo } from "./studyhelp.js?v=026efb1c50";

export const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const SHOWN = ["mastered", "retained", "learning", "fading", "weak"];
const counted = (k, n) => `${n} ${k === "weak" ? (n === 1 ? "needs work" : "need work") : LEVEL_NAMES[k].toLowerCase()}`;

export function levelBar(sum) {
  const parts = SHOWN.filter(k => sum[k]);
  const label = parts.map(k => counted(k, sum[k])).join(", ") || "No topics checked yet";
  return `<div class="eng-bar" role="img" aria-label="${esc(label)}">${parts.map(k =>
    `<i class="eng-${k}" style="width:${(sum[k] / sum.total * 100).toFixed(2)}%"></i>`).join("")}</div>`;
}
export function levelLegend(sum) {
  const parts = SHOWN.filter(k => sum[k]);
  return parts.length ? `<ul class="eng-legend">${parts.map(k => `<li><i class="eng-${k}"></i>${counted(k, sum[k])}</li>`).join("")}</ul>` : "";
}

export function topicRow(c, now = Date.now()) {
  const s = standing(c, now);
  const when = s.n && needsReread(s) ? "Reread the lesson" : s.n ? (s.isDue ? "Due now" : "Review " + fmtDue(s.due, now).replace(/ \d+ hours?$/, "")) : "";
  return `<li><a href="/lesson/${esc(c.page)}"><span class="eng-topic">${esc(c.name)}</span>
    <span class="eng-state"><i class="eng-${s.level}"></i>${LEVEL_NAMES[s.level]}${when ? `<small>${esc(when)}</small>` : ""}</span></a></li>`;
}

// Weakest first: open misses, then fading and newly learned topics.
export function focusTopics(limit = 5, now = Date.now()) {
  const order = { weak: 0, fading: 1 };
  return CONCEPTS.map(c => ({ c, s: standing(c, now) })).filter(x => x.s.level in order)
    .sort((a, b) => order[a.s.level] - order[b.s.level] || needsReread(b.s) - needsReread(a.s) || (b.s.confident ? 1 : 0) - (a.s.confident ? 1 : 0) || a.s.credit - b.s.credit)
    .slice(0, limit).map(x => x.c);
}

export function areaBreakdown({ all = false, open = false } = {}) {
  const now = Date.now();
  const areas = byArea(now).filter(a => all || a.seen);
  if (!areas.length) return "";
  return `<div class="eng-areas">${areas.map(a => {
    const list = all ? a.concepts : a.concepts.filter(c => standing(c, now).n);
    return `<details class="eng-area"${open ? " open" : ""}><summary><span class="eng-area-name">${esc(a.name)}</span>
      <span class="eng-area-score">${pct(a.readiness)}</span>${levelBar(a)}
      <small>${a.mastered} of ${a.total} mastered · ${a.seen} checked</small></summary>
      <ul class="eng-topics">${list.map(c => topicRow(c, now)).join("")}</ul></details>`;
  }).join("")}</div>`;
}

export function stageLines() {
  return [1, 2, 3].map(n => ({ n, ...summarize(stageConcepts(n)) })).filter(s => s.total)
    .map(s => `<li><span>Stage ${s.n}</span>${levelBar(s)}<b>${pct(s.readiness)}</b></li>`).join("");
}

export function formNote() {
  const f = recentForm();
  return f.count >= 10 ? ` Recent accuracy ${pct(f.accuracy)}.` : "";
}

export function catchUp(limit = 10) {
  const list = uncheckedConcepts();
  return { total: list.length, ids: list.slice(0, limit).map(c => c.qs[0]) };
}

export function backupReminder() {
  if (!needsBackup()) return null;
  const last = lastExport();
  const box = h("aside", { class: "eng-backup", "aria-label": "Back up your progress" },
    h("p", {}, h("strong", {}, "Keep a copy of your progress. "),
      last ? "Your last backup is more than two weeks old." : "It’s saved only in this browser, which can clear it."),
    h("div", { class: "btns" },
      h("button", { type: "button", class: "btn", onclick: () => { exportProgress(); box.remove(); } }, "Export progress"),
      h("button", { type: "button", class: "btn ghost", onclick: () => { snoozeBackup(); box.remove(); } }, "Later")));
  return box;
}

// The visible end of the course: where you stand and the exam to take next.
export function finale() {
  const sum = summarize(), sp = stageProgress();
  const runs = (S().sims || []).filter(r => r && Number.isFinite(r.score));
  const final = STAGE_CHECK.s4;
  const mixed = runs.filter(r => r.stage === "s4");
  const tests = ktHistory();
  const best = list => list.reduce((b, r) => Math.max(b, r.score), 0);
  const result = (name, list) => {
    const last = list.at(-1);
    return `<li><span>${esc(name)}</span>${last ? `<b>${pct(last.score)}</b><small>${esc(ktDay(last.t))} · best ${pct(best(list))} · ${plural(list.length, "attempt")}</small>` : "<small>Not taken yet</small>"}</li>`;
  };
  const stages = ["s1", "s2", "s3"].filter(k => STAGE_CHECK[k]).map(k => result(STAGE_CHECK[k].title, runs.filter(r => r.stage === k))).join("");
  const focus = focusTopics(5), due = dueIds().length, gap = catchUp();
  const verdict = !sum.seen ? "Take the final exam to see where you stand, or work through the lessons first."
    : sum.readiness >= 0.85 ? "Your core topics are holding up well. Confirm it with a full-length exam."
    : sum.readiness >= 0.6 ? "You’re getting close. A few more spaced reviews will firm up the rest."
    : "Keep reviewing over the coming days. Topics count fully once you recall them on later days.";
  const el = h("section", { class: "eng-finale", "aria-label": "Course results" });
  el.innerHTML = `<div class="eng-score"><div><span class="label">Course readiness${studyInfo("course")}</span>
      <div class="eng-big">${pct(sum.readiness)}</div></div>
      <div><p><b>${sum.mastered} of ${sum.total}</b> core topics mastered · <b>${sp.lessonsDone} of ${sp.lessonsTotal}</b> lessons read.${formNote()}</p>
      ${levelBar(sum)}${levelLegend(sum)}</div></div>
    <p>${verdict}</p>
    <div class="btns">${final ? `<a class="btn pri arrow" id="final-exam" href="/check/s4/written">${mixed.length ? "Retake" : "Take"} the final exam · ${final.n} questions</a>` : ""}
      <a class="btn" href="/ktest">FAA-style practice test</a>
      ${due ? `<a class="btn ghost" href="/review/questions">Review ${plural(due, "question")}</a>` : gap.total ? `<a class="btn ghost" href="/practice/core-gaps">Check ${plural(gap.ids.length, "topic")}</a>` : ""}</div>
    <h3>Your results</h3>
    <ul class="eng-results">${final ? result("Final exam", mixed) : ""}${result("FAA-style practice test", tests)}${stages}</ul>
    ${focus.length ? `<h3>Work on these next</h3><ul class="eng-topics">${focus.map(c => topicRow(c)).join("")}</ul>` : ""}
    <h3>Readiness by area</h3>${areaBreakdown({ all: true })}`;
  return el;
}
