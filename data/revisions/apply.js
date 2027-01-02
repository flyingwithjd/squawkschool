// Per-unit question revisions. One record keeps a question, the feedback for
// each wrong choice and its follow-ups together.
//   id: { q, a: "correct", x: { "wrong choice": "why it is wrong", ... }, why, src,
//         t, sec, sit: [prompt, answer], cmp: [prompt, correct, alternative, why] }
// An existing id is patched in place (omitted fields keep their value).
// A new id needs every field except cmp.
export function applyQuestions(list, rev = {}) {
  const shape = (id, r, old = {}) => {
    const q = { ...old, id };
    for (const k of ["t", "sec", "q", "why", "src"]) if (r[k] !== undefined) q[k] = r[k];
    if (r.a !== undefined || r.x) {
      q.c = [r.a ?? old.c[old.a], ...(r.x ? Object.keys(r.x) : old.c.filter((_, i) => i !== old.a))];
      q.a = 0;
    }
    return q;
  };
  const seen = new Set(list.map(q => q.id));
  return [...list.map(q => rev[q.id] ? shape(q.id, rev[q.id], q) : q),
    ...Object.entries(rev).filter(([id]) => !seen.has(id)).map(([id, r]) => shape(id, r))];
}
export function applyFeedback(map, rev = {}) {
  for (const [id, r] of Object.entries(rev)) if (r.x) map[id] = { ...r.x };
  return map;
}
export function applyPractice({ comparisons, entries, situations }, rev = {}) {
  for (const [id, r] of Object.entries(rev)) {
    if (r.sit) situations[id] = r.sit;
    if (r.cmp) { comparisons[id] = r.cmp; delete entries[id]; }
  }
}
