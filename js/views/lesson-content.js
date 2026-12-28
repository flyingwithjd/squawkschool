// Content is also used inside quiz review. A student opening a paragraph
// there doesn't need a lesson toolbar, a diagram renderer or a new route.
import { LESSONS } from "../../data/catalog.js?v=ca0d48736e";
import { LESSON_INFO } from "../../data/references.js?v=ca0d48736e";
import { PAGE_ORDER } from "../../data/order.js?v=ca0d48736e";
import { mergeSections } from "./merge-sections.js?v=ca0d48736e";

import { loadPart } from "../core/util.js?v=ca0d48736e";

const content = path => loadPart(import.meta.url,`../../data/${path}.js?v=ca0d48736e`);

export async function loadLesson(id, focus) {
  if (!Object.hasOwn(LESSONS,id)) throw new Error("Lesson not found.");
  const [base, extra, memory] = await Promise.all([
    content("text/"+id),
    LESSON_INFO[id].textx ? content("text/x/"+id) : null,
    id==="mn1" && focus?.includes("-") ? import("../viz/mnemo.js?v=ca0d48736e") : null
  ]);
  return {
    ...LESSONS[id], memory, ...LESSON_INFO[id], ...base.default, reasoning:base.reasoning,
    sections: mergeSections(base.default.sections || [], extra?.default.sections || [], PAGE_ORDER[id])
  };
}

export function loadPractice(id) {
  if (!Object.hasOwn(LESSONS,id)) throw new Error("Unknown lesson.");
  return content("application/"+id);
}
