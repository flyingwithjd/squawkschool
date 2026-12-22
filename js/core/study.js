// One stable lesson/page id ties together personal notes, saved pages,
// practice plans and shareable links, independently of syllabus order.
import { S, save } from "./store.js?v=d1044e3f4b";
import { LESSONS } from "../../data/catalog.js?v=d1044e3f4b";
import { pagesOf } from "./flow.js?v=d1044e3f4b";

export function pageInfo(key) {
  const [id, sid, extra] = key.split("/");
  if (extra != null) return;
  const lesson = Object.hasOwn(LESSONS,id) && LESSONS[id];
  if (!lesson) return;
  const pages = pagesOf(id), page = pages.find(p => p.id === sid);
  if (!page) return;
  return {key, number:pages.indexOf(page)+1, code:lesson.code, title:page.title || page.label, href:"#/lesson/" + key};
}
export function savedPages() {
  return Object.entries(S().savedPages || {}).flatMap(([key, record]) => {
    const page = pageInfo(key);
    if (!page || !record || (!record.saved && !record.note)) return [];
    return [{...page, saved:!!record.saved, note:typeof record.note === "string" ? record.note : "", at:record.at || 0}];
  }).sort((a,b)=>b.at-a.at);
}
export function editPage(key, change) {
  const records = S().savedPages ||= {};
  const value = {...records[key], ...change, at:Date.now()};
  if (!value.saved && !value.note) delete records[key];
  else records[key] = value;
  save();
}

// Session notes and work for next time are independent of reading and
// assessment data. A completed task never grants credit or changes a review.
export function today() {
  const d = new Date(), pad = n => String(n).padStart(2,"0");
  return d.getFullYear() + "-" + pad(d.getMonth()+1) + "-" + pad(d.getDate());
}
export function entryTarget(key) {
  if (!key || typeof key !== "string") return;
  if (key.includes("/")) return pageInfo(key);
  if (!Object.hasOwn(LESSONS,key)) return;
  const {code, title} = LESSONS[key];
  return {key, code, title, href:"#/lesson/"+key};
}
export function entries() {
  const plan = S().studyPlan;
  return Array.isArray(plan) ? plan.filter(e => e && typeof e.id === "string" &&
    typeof e.next === "string" && typeof e.covered === "string" && /^\d{4}-\d{2}-\d{2}$/.test(e.date)) : [];
}
export function upcoming() {
  return entries().filter(e => !!e.next && !e.done);
}
export function setEntry(entry) {
  const records = entries();
  const at = records.findIndex(e => e.id === entry.id);
  if (at < 0) records.unshift({...entry, id:entry.id || (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2))});
  else records[at] = {...entry};
  S().studyPlan = records;
  save(true);
}
export function removeEntry(id) {
  S().studyPlan = entries().filter(e => e.id !== id);
  save(true);
}
