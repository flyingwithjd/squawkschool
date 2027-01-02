// Recompute lesson time estimates and guided checks in data/path.js from the
// current page order and content. Run after editing lessons:
//   node tools/build-path.mjs
// Estimates: reading at 180 words/min, 2 min per visual, 1 min per question.
import { readFileSync, writeFileSync } from "node:fs";
import { LESSONS, QUESTIONS, ORDER, secKey } from "../data/index.js";
import { PATH, FIRST_LOOK, REVISIT, PREVIOUS_PAGES } from "../data/path.js";
import { transfers } from "../data/transfer.js";
import { PAGE_ORDER } from "../data/order.js";
import { mergeSections } from "../js/views/merge-sections.js";
import { PACE, PREFER, MOVED, REHOME, PRIOR } from "./path-plan.mjs";

const file = new URL("../data/path.js", import.meta.url);
const old = readFileSync(file, "utf8");
const pos = id => ORDER.indexOf(id);
const words = s => [s.first?.text, s.body, s.body2].filter(Boolean).join(" ").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
const pages = {};
for (const id of ORDER) {
  const base = (await import(`../data/text/${id}.js`)).default.sections;
  const extra = LESSONS[id].textx ? (await import(`../data/text/x/${id}.js`)).default.sections : [];
  pages[id] = mergeSections(base, extra, PAGE_ORDER[id]).map(s => ({ id: s.id, key: id + "/" + s.id, w: words(s), v: [].concat(s.viz || []).length }));
}
const byPage = {};
for (const q of Object.values(QUESTIONS)) (byPage[secKey(q)] ||= []).push(q.id);

const revisit = {};
const rehomed = new Set(Object.values(REHOME).flat());
for (const home of new Set([...Object.keys(REVISIT), ...Object.keys(REHOME)])) {
  const keep = [...(REVISIT[home] || []).filter(id => !rehomed.has(id)), ...(REHOME[home] || [])]
    .filter(id => QUESTIONS[id] && QUESTIONS[id].lesson !== home && pos(secKey(QUESTIONS[id]).split("/")[0]) <= pos(home));
  if (keep.length) revisit[home] = keep;
}
const home = new Map(Object.entries(revisit).flatMap(([h, ids]) => ids.map(id => [id, h])));
const before = new Map(PRIOR.map((id, i) => [id, i]));
const prefer = new Map(PREFER.map((id, i) => [id, i]));
const usable = id => transfers[id] && QUESTIONS[id] && !QUESTIONS[id].type;
const rank = id => prefer.has(id) ? prefer.get(id) : QUESTIONS[id].fig && before.has(id) ? 5000 : before.has(id) ? 10000 + before.get(id) : 20000;
const used = new Set();
function choose(keys, n, ok) {
  const pools = keys.map(k => (byPage[k] || []).filter(id => usable(id) && !used.has(id) && ok(id)).sort((a, b) => rank(a) - rank(b))).filter(p => p.length);
  pools.sort((a, b) => rank(a[0]) - rank(b[0]));
  const out = [];
  // Earlier guided questions keep their old sequence.
  if (!pools.some(p => prefer.has(p[0]))) {
    const kept = pools.flat().filter(id => before.has(id)).sort((a, b) => rank(a) - rank(b));
    if (kept.length >= n) { const ids = kept.slice(0, n); ids.forEach(id => used.add(id)); return ids; }
  }
  // Preferred and figure questions first, then one per page in turn.
  for (const p of pools) while (p.length && rank(p[0]) <= 5000 && out.length < n) out.push(p.shift());
  for (let r = 0; out.length < n && pools.some(p => p.length); r++)
    for (const p of pools) if (p.length && out.length < n && (r > 0 || !out.some(id => secKey(QUESTIONS[id]) === secKey(QUESTIONS[p[0]])))) out.push(p.shift());
  out.forEach(id => used.add(id));
  return out;
}
const path = {}, first = {};
for (const id of ORDER) {
  const P = pages[id], plan = PACE[id] || {};
  const local = q => (home.get(q) || QUESTIONS[q].lesson) === id;
  const owned = Object.values(QUESTIONS).filter(q => local(q.id)).map(q => secKey(q));
  const cost = list => list.reduce((a, p) => a + p.w / 180 + p.v * 2, 0);
  const size = list => { const n = list.filter(p => byPage[p.key]).length; return n ? Math.min(6, Math.max(3, Math.round(n * 1.5))) : 0; };
  const blocks = plan.blocks || [["*", ""]];
  let from = 0, count = 0; const rows = [], look = {};
  blocks.forEach(([end, title, fixed], i) => {
    const last = i === blocks.length - 1;
    const to = last ? P.length - 1 : P.findIndex(p => p.id === end);
    if (to < from) throw Error(`${id}: bad block end ${end}`);
    const part = P.slice(from, to + 1); from = to + 1;
    let ids;
    if (id === "gl19") ids = [];
    else if (last) {
      const own = part.map(p => p.key);
      const want = fixed ?? plan.count ?? (own.some(k => byPage[k]) ? size(part) : Math.max(3, Math.min(PATH[id]?.count || 4, 8)));
      const earlier = [...new Set(owned)].filter(k => !own.includes(k));
      ids = choose(own, want, local);
      if (ids.length < want) ids.push(...choose(earlier, want - ids.length, local));
      look.wrap = ids;
    } else {
      ids = choose(part.map(p => p.key), fixed ?? size(part), q => QUESTIONS[q].lesson === id);
      look["check" + (i + 1)] = ids;
    }
    count += ids.length;
    rows.push([end, ids.length, title, Math.max(1, Math.round(cost(part)))]);
  });
  const minutes = Math.max(plan.minutes || 5, Math.round((cost(P) + count) / 5) * 5);
  path[id] = { minutes, count, ...(plan.blocks ? { blocks: rows } : {}) };
  if (count) first[id] = look;
}
const J = v => JSON.stringify(v).replace(/","/g, '", "').replace(/",(\d)/g, '", $1').replace(/(\d),"/g, '$1, "').replace(/],\[/g, "], [");
const moved = { ...PREVIOUS_PAGES, ...MOVED };
for (const [q, k] of Object.entries(moved)) if (!QUESTIONS[q] || secKey(QUESTIONS[q]) === k) delete moved[q];
const out = `// Generated by tools/build-path.mjs from tools/path-plan.mjs and the lesson text.
// Minutes are estimates, never a clock or a log of instruction.
// Each block is [last page, questions, title, reading minutes].
export const PATH = {
${Object.entries(path).map(([id, p]) => `  ${id}: { minutes: ${p.minutes}, count: ${p.count}${p.blocks ? ", blocks: " + J(p.blocks) : ""} },`).join("\n")}
};

// Checkpoints from earlier editions no longer match these page groups.
export const PRIOR_BLOCKS = {};

// A first trip through the guided checks. These IDs never override eligibility.
export const FIRST_LOOK = {
${Object.entries(first).map(([id, o]) => `  ${id}: { ${Object.entries(o).map(([k, v]) => `${k}: ${J(v)}`).join(", ")} },`).join("\n")}
};

${old.slice(old.lastIndexOf("\n\n", old.indexOf("export const REVISIT")) + 2, old.indexOf("export const REVISIT"))}export const REVISIT = {
${Object.entries(revisit).map(([id, v]) => `  ${id}: ${J(v)},`).join("\n")}
};

${old.slice(old.lastIndexOf("\n\n", old.indexOf("export const PREVIOUS_PAGES")) + 2, old.indexOf("export const PREVIOUS_PAGES"))}export const PREVIOUS_PAGES = {
${Object.entries(moved).map(([id, v]) => `  "${id}": "${v}",`).join("\n")}
};
`;
writeFileSync(file, out);
console.log("path:", Object.values(path).reduce((a, p) => a + p.minutes, 0), "min,", used.size, "guided questions");
