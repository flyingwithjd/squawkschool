// Local study history for real browser flows. Reuse stable IDs and review fields.
import { QUESTIONS, secKey } from "../data/index.js";
import PI from "../data/pageindex.js";

export function historyFor({lessons = ["gl1"], answers = 8, miss = 2, kt = false} = {}) {
  const now = Date.now();
  const start = now - 13 * 3600000;
  const state = {
    v: 1, created: start, notes: {}, sims: [], settings: {}, items: {}, blind: {},
    lessons: {}, blindInit: 1, reachInit: 1
  };
  for (const lid of lessons) {
    const read = PI.lessons[lid].map(([sid]) => sid);
    state.lessons[lid] = { read, visited: start, sec: 0, total: read.length };
  }
  const open = Object.values(QUESTIONS).filter(q => q.c && lessons.includes(secKey(q)?.split("/")[0]));
  if (open.length < answers) throw new Error("Not enough open questions for this fixture");
  for (const [i, q] of open.slice(0, answers).entries()) {
    const ok = i >= miss, t = start + i;
    state.items[q.id] = {
      n: 1, last:t, ok: +ok, ef:2.5, reps:+ok, lapses: +!ok, ivl:ok ? 1 : .5, rw:+ok,
      due:t + (ok ? 24 : 12) * 3600000, h:[{ t, ok, c:"sure", s:"learn", q:ok ? 5 : 1 }]
    };
    if (!ok) state.blind[q.id] = { t, last:t, conf:"sure", n:1, k:0, kd:0, done:null };
  }
  if (kt) state.sims.push(
    {t:start - 86400000, title:"FAA-style knowledge test", n:60, ok:38, score:38/60, missed:[]},
    {t:start, title:"FAA-style knowledge test", n:60, ok:47, score:47/60, missed:[]}
  );
  return state;
}
export async function seedProgress(pg, base, options) {
  await pg.addInitScript(state => {
    if (!localStorage.getItem("ppg.v1")) localStorage.setItem("ppg.v1", JSON.stringify(state));
    localStorage.setItem("sqs.access", "1");
  }, historyFor(options));
  await pg.goto(base, {waitUntil:"domcontentloaded"});
}

// The guided questions a fresh student meets at each stop of one lesson.
export async function guidedFor(lid) {
  const { readFileSync } = await import("node:fs");
  const v = readFileSync(new URL("../index.html", import.meta.url), "utf8").match(/name="build" content="([^"]+)"/)[1];
  globalThis.window ??= { addEventListener() {} };
  globalThis.localStorage ??= { getItem() { return null; }, setItem() {} };
  const load = p => import("../js/core/" + p + ".js?v=" + v);
  const { S, reset } = await load("store"), F = await load("flow"), { review } = await load("srs");
  reset();
  const pages = F.pagesOf(lid), read = [], out = {};
  S().lessons[lid] = { read };
  for (const step of F.plan(lid, pages, false)) {
    if (step.kind === "sec") { read.push(pages[step.si].id); continue; }
    const pool = step.kind === "cp" ? step.pages.flatMap(s => F.pageIds(lid, s)) : F.wrapPool(lid, pages);
    out[step.key] = F.guidedSet(lid, step, pool);
    for (const id of out[step.key]) review(id, { ok: true, conf: "sure" });
  }
  reset();
  return out;
}
