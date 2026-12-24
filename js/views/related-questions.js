import { questionsFor } from "../../data/related/index.js?v=1b8537ec57";
import { h } from "../core/util.js?v=1b8537ec57";
import { openStudyDialog } from "./studyhelp.js?v=1b8537ec57";
import { icon } from "./study-tools.js?v=1b8537ec57";

// Keep the student's own drawing mounted. The second drawing uses teaching
// mode so moving a control cannot overwrite a draft or earn credit.
async function explore(button, [key, question, answer, pane=1, initial]) {
  const [unit, page] = key.split("/");
  const dialog = openStudyDialog(button.closest("main"), button, question, "");
  dialog.classList.add("related-answer");
  const back = h("button", {type:"button", class:"btn", onclick:()=>dialog.close()}, "Back to lesson");
  dialog.querySelector(".study-body").append(h("p", {}, answer));
  const visual = h("div", {class:"page-visual", "aria-busy":"true"});
  dialog.append(visual, h("div", {class:"related-actions"}, back));
  try {
    const { loadLesson, lessonVisual } = await import("./lesson.js?v=1b8537ec57");
    const lesson = await loadLesson(unit);
    if (!dialog.open || !dialog.isConnected) return;
    const section = lesson.sections.find(s=>s.id===page);
    const specs = [].concat(section.viz);
    const item = specs[pane-1];
    const spec = {...item, opts:{...item.opts, embedded:true, ...(initial?{initial}:{})}};
    if (spec.opts?.ramp) visual.classList.add("ramp-host");
    const drawing = await lessonVisual(visual, [spec], key, {}, true);
    // The student may have closed the dialog while its module was loading.
    if (!dialog.open || !dialog.isConnected) drawing?.destroy?.();
    else dialog.addEventListener("close", ()=>drawing?.destroy?.(), {once:true});
  } catch {
    visual.replaceChildren(h("p", {class:"dim"}, "The illustration couldn’t load. You can still read the explanation above."));
  } finally {
    visual.removeAttribute("aria-busy");
  }
}

export async function relatedQuestions(key, end, point) {
  // Optional material must never block reading or finishing a page.
  const items = await questionsFor(key).catch(()=>null);
  if (!end.isConnected || !items?.length) return;
  const title = "Related questions";
  const list = h("aside", {class:"related-questions", "aria-label":title},
    h("h3", {class:"label"}, title));
  for (const item of items) {
    const plus = h("span", {"aria-hidden":"true"});
    plus.innerHTML = icon("plus");
    const button = h("button", {type:"button", "aria-haspopup":"dialog"}, item[1], plus);
    button.onclick = ()=>explore(button, item);
    list.append(button);
  }
  end.after(list);
  point(title, list);
}
