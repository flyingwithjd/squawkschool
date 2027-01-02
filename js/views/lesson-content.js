// Content is also used inside quiz review. A student opening a paragraph
// there doesn't need a lesson toolbar, a diagram renderer or a new route.
import { LESSONS } from "../../data/catalog.js?v=c2f8d58401";
import { LESSON_INFO } from "../../data/references.js?v=c2f8d58401";
import { PAGE_ORDER } from "../../data/order.js?v=c2f8d58401";
import { mergeSections } from "./merge-sections.js?v=c2f8d58401";

import { loadPart } from "../core/util.js?v=c2f8d58401";

const content = path => loadPart(import.meta.url,`../../data/${path}.js`);

export async function loadLesson(id, focus) {
  if (!Object.hasOwn(LESSONS,id)) throw new Error("Lesson not found.");
  const [base, extra, memory] = await Promise.all([
    content("text/"+id),
    LESSON_INFO[id].textx ? content("text/x/"+id) : null,
    id==="mn1" && focus?.includes("-") ? import("../viz/mnemo.js?v=c2f8d58401") : null
  ]);
  return {
    ...LESSONS[id], memory, ...LESSON_INFO[id], ...base.default, reasoning:base.reasoning,
    sections: mergeSections(base.default.sections || [], extra?.default.sections || [], PAGE_ORDER[id])
  };
}

const figureLessons = new Set("ap5 ap6 fl1 fl6 gl10 gl13 gl14 gl3 gl4 gl5 gl8 vs1 wx1".split(" "));
export function loadPractice(id, question) {
  if (!Object.hasOwn(LESSONS,id)) throw new Error("Unknown lesson.");
  if (!figureLessons.has(id) || (question && !/^fx\d/.test(question))) return content("application/"+id);
  return Promise.all([content("application/"+id), content("figure-practice")]).then(([base, more]) =>
    ({ ...base, situations: { ...base.situations, ...more.situations[id] } }));
}
