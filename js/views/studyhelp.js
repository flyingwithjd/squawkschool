// One explanation for the progress cards, lesson checks and review feedback.
// Pass the same counts used to draw the adjacent percentage, including its scope.
import { esc, h, pct } from "../core/util.js?v=c2f8d58401";
import { BLIND_CLEAR, MISS_DELAY, HOUR, blindTarget } from "../core/srs.js?v=c2f8d58401";

const readyTitle = "How readiness works";
const blindTitle = "How to clear blind spots";

export function studyInfo(scope = "course", counts) {
  const blind = scope === "blind";
  const label = blind ? blindTitle : readyTitle;
  const data = !counts ? "" : blind
    ? ` data-streak="${Number(counts.k)}" data-target="${blindTarget(counts)}"`
    : ` data-known="${Number(counts.known)}" data-total="${Number(counts.total)}" data-shared="${Number(counts.shared || 0)}"`;
  return `<button type="button" class="study-info" data-study-info="${scope}"${data} aria-haspopup="dialog" aria-label="${label}" title="${label}">
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="8.4"/><path d="M10 9v5" stroke-linecap="round"/><circle cx="10" cy="6.2" r="1.1" fill="currentColor" stroke="none"/></svg></button>`;
}

const scopes = {
  lesson: "This covers the core topics taught in this lesson.",
  stage: "This covers the core topics taught in this stage.",
  studied: "This covers the core topics you’ve checked so far."
};

export const readinessRule = `Readiness tracks a fixed set of <strong>core topics</strong> across the whole course. A correct answer earns partial credit. Full credit, <strong>Mastered</strong>, takes about three correct answers spread over days and weeks. <strong>Certain</strong> answers count most, <strong>Fairly sure</strong> answers count partly, and guesses don’t count. Each miss sets that topic back and leaves a mark that later successes wear away. Your recent accuracy across all topics also counts, and credit slips when reviews are left overdue.`;
export const reviewRule = `Each core topic has one review schedule. A first answer marked <strong>Certain</strong> comes back in 4 to 7 days, <strong>Fairly sure</strong> in about 3 days and <strong>Guessed</strong> in 2. Each later success stretches the gap, to roughly two weeks, then a month, then longer. Reviews usually ask a different question on the same topic and mix subjects together. The daily set grows with your backlog, up to 30 questions.`;
export const blindRule = `Any miss opens a blind spot. Retry after <strong>${MISS_DELAY / HOUR} hours</strong>. If you keep missing the same topic, it waits two to four days and points you back to the lesson. If the question came from an unfinished reading, choose <strong>Finish page</strong> there first. Clear it with <strong>${BLIND_CLEAR.other} correct scheduled reviews in a row</strong>, or <strong>${BLIND_CLEAR.sure} in a row</strong> if the miss was marked Certain. For core topics, a different question on the same topic counts.`;

export const labRule = "Skill checks keep a separate record. Try again in a day after a miss or using help. Solve one on your own, then try a different case a week later to confirm it. Trips also return after a week with new numbers and a different chart.";
function explanation({ studyInfo: scope, known, total, streak, target }) {
  const blind = scope === "blind";
  const score = Number(total) > 0
    ? `<div class="study-score"><strong>${pct(known / total)}</strong> Core topics on track · ${known} of ${total}</div>` : "";
  const progress = target
    ? `<div class="study-score"><strong>${streak} / ${target}</strong> in a row toward clearing this blind spot</div>` : "";
  const readySection = `<section>${blind ? "<h3>How readiness works</h3>" : ""}<p>${readinessRule}</p><p>${reviewRule}</p></section>`;
  const blindSection = `<section>${blind ? "" : "<h3>How to clear a blind spot</h3>"}<p>${blindRule}</p>
    <p>Another miss resets the streak. Guesses and early answers can’t advance it.</p></section>`;
  const lab = '<section><h3>Flight Lab</h3><p>'+labRule+'</p></section>';
  return blind ? progress + blindSection + readySection + (target ? '' : lab)
    : score + (scopes[scope] ? `<p>${scopes[scope]}</p>` : "") + readySection + blindSection + (scope === 'review' ? lab : '');
}

// An open disclosure can grow entirely below the fold. Move only its
// dialog, keeping the summary within reach and the page behind it still.
export function revealStudyPanel(panel) {
  const dialog=panel.closest("dialog.study-help[open]");
  if (!panel.open || !dialog?.isConnected) return;
  const top=dialog.querySelector(".study-head").getBoundingClientRect().bottom;
  const bottom=dialog.getBoundingClientRect().bottom;
  const rect=panel.getBoundingClientRect();
  // A slow diagram may finish loading after the student has scrolled away.
  if (rect.top<top || rect.top>=bottom) return;
  const distance=Math.min(rect.top-top-4, rect.bottom-bottom+12);
  if (distance>0) dialog.scrollTop+=distance;
}

export function openStudyDialog(main, trigger, title, body) {
  const dialog = h("dialog", { class: "study-help", "aria-labelledby": "study-title" });
  dialog.innerHTML = `<div class="study-head"><h2 id="study-title">${esc(title)}</h2>
    <button type="button" aria-label="Close" autofocus><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 3l12 12M3 15 15 3"/></svg></button></div>
    <div class="study-body">${body}</div>`;
  main.append(dialog);
  // Keep Escape and quiz shortcuts local to the modal. Native Escape still closes it.
  dialog.onkeydown = e => e.stopPropagation();
  dialog.querySelector("button").onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  dialog.onclose = () => {
    dialog.remove();
    if (trigger.isConnected) trigger.focus({ preventScroll: true });
  };
  dialog.showModal();
  return dialog;
}

// Every progress button comes from this module. Delegate once for this
// document so a newly added view gets help without a route-specific list.
const host = typeof document !== "undefined" && document.getElementById("main");
if (host && !host.dataset.helpBound) initStudyHelp(host);
function initStudyHelp(main) {
  main.dataset.helpBound = "1";
  main.addEventListener("click", event => {
    const trigger = event.target.closest(".study-info");
    if (!trigger) return;
    const title = trigger.dataset.studyInfo === "blind" ? blindTitle : readyTitle;
    openStudyDialog(main, trigger, title, explanation(trigger.dataset));
  });
}
