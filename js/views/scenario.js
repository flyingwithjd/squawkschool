import { SCEN } from "../../data/scenarios.js?v=d1044e3f4b";
import { LESSONS } from "../../data/catalog.js?v=d1044e3f4b";
import { reachedSet } from "../core/progress.js?v=d1044e3f4b";
import { pagesOf } from "../core/flow.js?v=d1044e3f4b";
import { h, esc } from "../core/util.js?v=d1044e3f4b";
import { T5 } from "../core/today.js?v=d1044e3f4b";
import { mountViz } from "../viz/index.js?v=d1044e3f4b";
import { page } from "./layout.js?v=d1044e3f4b";

// Offer situations tied to a specific page the student has actually seen.
// Before the first relevant page, they can preview a GL1 case with a reading link.
function scenOfDay() {
  const reached = reachedSet();
  const all = Object.entries(SCEN).flatMap(([l, cases]) => cases.map(s => ({ l, s, key: l + "/" + s.id })));
  const keys = all.filter(({s}) => reached.has(s.reading)).map(d => d.key);
  const key = T5.scenario(keys);
  return key ? all.find(d => d.key === key) : { ...all.find(d => d.l === "gl1"), preview: true };
}
export function scenario(host) {
  const p = page(host), d = scenOfDay();
  const [lid, sec] = d.s.reading.split("/");
  const title = pagesOf(lid).find(a => a.id === sec)?.title || LESSONS[lid].title;
  p.innerHTML = `<section class="hero"><span class="label">Scenario of the day</span><h1>${esc(d.s.t)}</h1>
    <p>${d.preview ? "Try a first example or start with" : "From your reading in"} <a href="#/lesson/${d.s.reading}">${esc(title)}</a>. Two decisions, no score.</p></section>`;
  const vh = h("div", { class: "sod-viz" }); p.append(vh);
  mountViz(vh, { type: "scenario", opts: { set: d.l, only: d.s.id, onDone: () => T5.sodMark() } });
  const b = h("div", { class: "btns mt" }); b.innerHTML = `<a class="btn ghost arrow" href="#/">Back to home</a> <a class="btn ghost arrow" href="#/lesson/${d.l}/scn">More flight decisions</a>`; p.append(b); }
