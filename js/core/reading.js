// Study guide groups citations by lesson and by the learner’s review history.
import { STAGES, MODULES } from "../../data/course.js?v=026efb1c50";
import { LESSONS, QUESTIONS, TOPICS, lessonItems, secKey } from "../../data/catalog.js?v=026efb1c50";
import { LESSON_INFO, SOURCES } from "../../data/references.js?v=026efb1c50";
import { blindList } from "./progress.js?v=026efb1c50";
import { get } from "./srs.js?v=026efb1c50";
import { BOOKS, parseSrc } from "./publications.js?v=026efb1c50";
export { BOOKS, parseSrc, pohLocator } from "./publications.js?v=026efb1c50";

const ORDER = ["PHAK", "AFH", "IFH", "AWH", "RMH", "AIM", "CFR","FAA", "ACS", "POH", "Health", "Weather", "NASA", "Garmin"];
const POH_T = { 1: "General", 2: "Limitations", 3: "Emergency Procedures", 4: "Normal Procedures", 5: "Performance", 6: "Weight and Balance", 7: "Systems Description", 8: "Handling and Service", 9: "Supplements" };
const lessonLabel = (lid) => (LESSONS[lid] && LESSONS[lid].title) || lid;
// Merge entries into a map: id -> { ...entry, weakCount, count, lessons:Set, sampleTopics:Set, secs:Set }
function add(map, e, lid, weak, topic) {
  let r = map.get(e.id); if (!r) { r = { ...e, weakCount: 0, count: 0, lessons: new Set(), sampleTopics: new Set(), secs: new Set() }; map.set(e.id, r); }
  r.count++; if (weak) r.weakCount++; if (lid) r.lessons.add(lessonLabel(lid)); if (topic) r.sampleTopics.add(topic); (e.secs || []).forEach((n) => r.secs.add(n)); }
const fin = (r) => ({ id: r.id, page:r.page, book: r.book, ord: r.ord, chapter: r.chapter, title: r.title, url: r.url, count: r.count, weakCount: r.weakCount, lessons: [...r.lessons], sampleTopics: [...r.sampleTopics].slice(0, 3), secs: [...r.secs].sort((a, b) => a - b) });
const cmp = (a, b) => ORDER.indexOf(a.book) - ORDER.indexOf(b.book) || a.ord - b.ord;
const pohTitle = (r) => (r.secs.length ? "Sections " + r.secs.map((n) => (POH_T[n] ? `${n} (${POH_T[n]})` : n)).join(", ") : "Look up the matching section");

// The student's weak questions (the Blind Spots pool plus answers last given as a guess or "fairly sure"), grouped by the
// FAA chapter that teaches them, most weak questions first.
export function recommendedReading() {
  const map = new Map(); const ids = new Set(blindList());
  for (const id of Object.keys(QUESTIONS)) { if (ids.has(id)) continue; const it = get(id); const l = it && it.h && it.h[it.h.length - 1]; if (l && l.ok && (l.c === "guess" || l.c === "unsure")) ids.add(id); }
  for (const id of ids) { const q = QUESTIONS[id]; if (!q) continue; for (const e of parseSrc(SOURCES[id])) {
    const page = secKey(q);
    add(map, e, page?.split("/")[0] || q.lesson, true, TOPICS[q.t]?.title);
    const r = map.get(e.id);
    if (!r.page && page) r.page = page;
  } }
  return [...map.values()].map((r) => { const o = fin(r); if (o.book === "POH") o.title = pohTitle(r); return o; }).sort((a, b) => b.weakCount - a.weakCount || cmp(a, b));
}
function tally(lids, { weak = false } = {}) { const map = new Map();
  for (const lid of lids) { const L = LESSON_INFO[lid]; if (!L) continue;
    for (const id of lessonItems(lid, { deep: false })) for (const e of parseSrc(SOURCES[id])) add(map, e, lid, false);
    for (const r of L.refs || []) for (const e of parseSrc(r)) add(map, e, lid, false); }
  return map; }
const named = (r) => { const o = fin(r); if (o.book === "POH") o.title = pohTitle(r); return o; };
// The 2-4 main FAA sources behind one lesson (handbook chapters first), plus the POH when it applies.
const LR = {};
export function lessonReading(lid) { if (LR[lid]) return LR[lid];
  const all = [...tally([lid]).values()].map(named); const poh = all.find((r) => r.book === "POH");
  const main = all.filter((r) => r.book !== "ACS" && r.book !== "POH").sort((a, b) => b.count - a.count || cmp(a, b)).slice(0, 4).sort(cmp);
  return (LR[lid] = { main, poh: poh || null });
}
// Reading list for a whole stage: every unit taught in it (including module units), most-used sources first, in book order.
export function stageReading(stage) { const lids = [...stage.ground, ...stage.flight].flatMap((id) => [id, ...((LESSONS[id] && LESSONS[id].includes) || [])]);
  MODULES.forEach((m) => { if (stage.ground.includes(m.partOf)) lids.push(...m.units); });
  const all = [...tally([...new Set(lids)]).values()].map(named);
  return all.filter((r) => r.book !== "ACS" && r.book !== "POH").sort((a, b) => b.count - a.count).slice(0, 12).sort(cmp); }
export { STAGES };
