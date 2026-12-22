// One explanation for the progress cards, lesson checks and review feedback.
// Pass the same counts used to draw the adjacent percentage, including its scope.
import { esc, h, pct } from "../core/util.js?v=d1044e3f4b";
import { BLIND_CLEAR, MISS_DELAY, HOUR, blindTarget } from "../core/srs.js?v=d1044e3f4b";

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
  lesson: "The total includes questions on unread pages too.",
  stage: "This measures the entire stage, including optional questions. Your lesson count only shows what you’ve read. Each question earns credit in just one stage.",
  studied: "Once you answer a question or read a whole unit, its practice set counts here. Some topics return in a later stage. Each question counts in one stage only. Early attempts still count."
};

export const readinessRule = `Readiness is the percentage of questions you know for sure. Each needs a correct answer marked <strong>Certain</strong> and no open blind spot. Other correct answers still earn quiz points. Use <strong>Certain</strong> when you could explain why, even with the answer choices covered.`;
export const blindRule = `Any miss opens a blind spot. Retry after <strong>${MISS_DELAY / HOUR} hours</strong>. Answer correctly and choose <strong>Certain</strong> on <strong>${BLIND_CLEAR.other} scheduled reviews in a row</strong> to clear it. A miss marked Certain takes <strong>${BLIND_CLEAR.sure} in a row</strong>.`;

export const labRule = "Skill checks keep a separate record. Try again in a day after a miss or using help. Solve one on your own, then try a different case a week later to confirm it. Trips also return after a week with new numbers and a different chart.";
function explanation({ studyInfo: scope, known, total, shared, streak, target }) {
  const blind = scope === "blind";
  const sharedNote = Number(shared) > 0
    ? ` For stage progress, ${shared === "1" ? "1 shared question counts under another unit" : `${shared} shared questions count under other units`}.` : "";
  const score = Number(total) > 0
    ? `<div class="study-score"><strong>${pct(known / total)}</strong> ${known} of ${total} known for sure</div>` : "";
  const progress = target
    ? `<div class="study-score"><strong>${streak} / ${target}</strong> in a row toward clearing this blind spot</div>` : "";
  const readySection = `<section>${blind ? "<h3>How readiness works</h3>" : ""}<p>${readinessRule}</p></section>`;
  const blindSection = `<section>${blind ? "" : "<h3>How to clear a blind spot</h3>"}<p>${blindRule}</p>
    <p>A miss or lower rating resets the streak. Early answers can’t advance it.</p></section>`;
  const lab = '<section><h3>Flight Lab</h3><p>'+labRule+'</p></section>';
  return blind ? progress + blindSection + readySection + (target ? '' : lab)
    : score + (scopes[scope] ? `<p>${scopes[scope]}${sharedNote}</p>` : "") + readySection + blindSection + (scope === 'review' ? lab : '');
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

export function initStudyHelp(main) {
  main.addEventListener("click", event => {
    const trigger = event.target.closest(".study-info");
    if (!trigger) return;
    const title = trigger.dataset.studyInfo === "blind" ? blindTitle : readyTitle;
    openStudyDialog(main, trigger, title, explanation(trigger.dataset));
  });
}
