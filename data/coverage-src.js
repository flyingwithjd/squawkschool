// Build-time source. Stable unit/section keys survive changes to page order and wording.
import { LESSONS, ORDER, QUESTIONS, secKey } from "./index.js?v=125d15fa20";
import { PAGE_ORDER } from "./order.js?v=125d15fa20";
import { mergeSections } from "../js/views/merge-sections.js?v=125d15fa20";
const clean = s => s.replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, "$1").replace(/<[^>]*>/g, "").trim();

export async function buildCoverage() {
  const counts = new Map();
  for (const q of Object.values(QUESTIONS)) {
    const key = secKey(q);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const lessons = [];
  for (const lesson of ORDER) {
    const L = LESSONS[lesson];
    const base = (await import('./text/' + lesson + '.js')).default;
    const extra = L.textx ? (await import('./text/x/' + lesson + '.js')).default : null;
    const pages = mergeSections(base.sections, extra?.sections || [], PAGE_ORDER[lesson]);
    const items = pages.map(p => {
      const key = lesson + "/" + p.id;
      if (!p.kdr?.d) throw new Error("Missing action on " + key);
      const label = clean(p.title || p.label);
      return {
        key, item: clean(p.kdr.d), where: [{ lesson, sec: p.id, label }],
        nq: counts.get(key) || 0, viz: [p.viz].flat().filter(Boolean).map(v => v.type)
      };
    });
    lessons.push({ lesson, stage: L.stage, title: L.title, code: L.code, items });
  }
  const all = lessons.flatMap(l => l.items);
  const keys = new Set(all.map(i => i.key));
  if (keys.size !== all.length || [...counts.keys()].some(key => !keys.has(key))) throw new Error("Invalid goal links");
  if (new Set(ORDER).size !== ORDER.length || ORDER.length !== Object.keys(LESSONS).length) throw new Error("Incomplete learning path");
  return { lessons, totals: { pages: all.length, questions: all.reduce((n,i) => n + i.nq, 0) } };
}
