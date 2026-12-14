// Timed checks always sample all missions. Page access belongs to the
// self-paced practice queues. Keep new and due items first within a mission.
import { MISSIONS } from "../../data/course.js?v=68a4e99917";
import { LESSONS } from "../../data/index.js?v=68a4e99917";
import { shuffle } from "./util.js?v=68a4e99917";
import { examOrder } from "./srs.js?v=68a4e99917";

export function drawCheck(check) {
  const allowed = new Set(check.pool);
  const buckets = MISSIONS.map(m => ({
    stage: m.stage,
    ids: m.units.filter(id => allowed.has(id)).flatMap(id => LESSONS[id].questions.map(q => q.id))
  })).filter(m => m.ids.length);
  const capstone = buckets.find(m => m.stage === 4);
  // The final assigns six synthesis items and three per teaching mission.
  // For stage checks the four extra slots rotate among six missions.
  const synthesis = capstone ? examOrder(shuffle(capstone.ids)).slice(0, 6) : [];
  const groups = shuffle(buckets.filter(m => m !== capstone)).map(m => examOrder(shuffle(m.ids)));
  const selected = [...synthesis];
  for (let i = 0; selected.length < check.n; i++) {
    const before = selected.length;
    for (const group of groups) {
      if (group[i]) selected.push(group[i]);
      if (selected.length === check.n) break;
    }
    if (selected.length === before) break;
  }
  return shuffle(selected);
}
