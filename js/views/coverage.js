// Readiness needs the lesson's question IDs, never the exam or its answer text.
import { LESSONS } from "../../data/catalog.js?v=9f2f476199";
import { STAGES } from "../../data/course.js?v=9f2f476199";
import { pagesOf, wrapPool } from "../core/flow.js?v=9f2f476199";
import { stats } from "../core/progress.js?v=9f2f476199";
import { S, save } from "../core/store.js?v=9f2f476199";
import { esc, h, pct } from "../core/util.js?v=9f2f476199";
import { page } from "./layout.js?v=9f2f476199";

let checklist;
export async function prepareCoverage() {
  if (!checklist) {
    const response = await fetch("/data/coverage.json", {cache:"no-cache"});
    if (!response.ok) throw new Error("Checklist unavailable");
    checklist = await response.json();
  }
  return host => coverage(page(host), checklist.lessons);
}

const count = items => items.filter(item => S().cov?.[item.key]).length;

function coverage(root, lessons) {
  const all = lessons.flatMap(lesson => lesson.items);
  const previous = Object.entries(S().cov || {}).filter(([key, marked]) => marked && !key.includes("/")).length;
  root.innerHTML = `<section class="hero"><span class="label">Skills checklist</span><h1>What can you do?</h1>
    <p>Open a lesson below and try each task without help. Follow the page link if you need a refresher. These checkmarks are your notes. Only graded answers affect readiness.</p>
    <p class="pct" id="skill-count" aria-live="polite"></p>
    ${previous ? '<p class="dim">Your earlier checklist has '+previous+' saved '+(previous === 1 ? 'mark' : 'marks')+'. These page goals start fresh. Your answers and review dates are unchanged.</p>' : ""}
    </section><div class="cov"></div>`;
  const total = root.querySelector("#skill-count");
  const update = () => { total.textContent = `${count(all)} of ${all.length} skills checked`; };
  update();
  const box = root.querySelector(".cov");
  for (const stage of STAGES) {
    const group = lessons.filter(lesson => lesson.stage === stage.n);
    if (!group.length) continue;
    box.append(h("h2", {class:"section-gap"}, stage.title), h("p", {class:"dim", style:"font-size:15.5px"}, stage.sub));
    for (const lesson of group) box.append(lessonRow(lesson, update));
  }
}

function lessonRow({lesson:id, code, title, items}, updateTotal) {
  const row = h("details", {class:"covl"});
  const counter = h("span", {class:"pct"});
  const update = () => { counter.textContent = count(items) + "/" + items.length; };
  update();
  row.append(h("summary", {}, h("span", {class:"code"}, code), h("span", {class:"t"}, title), counter));
  const lesson = LESSONS[id];
  if (lesson) {
    // Include questions shared with other lessons, just like the Contents menu.
    const {readiness} = stats(wrapPool(id, pagesOf(id), !lesson.includes));
    row.append(h("p", {class:"dim", style:"font-size:15px;margin:8px 0 4px"},
      h("a", {href:"/lesson/"+id}, "Open lesson"), " · ",
      h("a", {href:"/practice/"+id}, "Quiz"), " · readiness " + pct(readiness)));
  }
  const list = h("ul", {class:"covlist"});
  for (const item of items) {
    const checked = !!S().cov?.[item.key];
    const line = h("li", {class:"covi" + (checked ? " on" : "")});
    const tick = h("button", {type:"button", class:"tick", role:"checkbox",
      "aria-checked":String(checked), "aria-label":"Tick " + item.item});
    tick.onclick = () => {
      const marks = S().cov ||= {};
      if (marks[item.key]) delete marks[item.key];
      else marks[item.key] = true;
      save();
      line.classList.toggle("on", !!marks[item.key]);
      tick.setAttribute("aria-checked", String(!!marks[item.key]));
      update();
      updateTotal();
    };
    const links = (item.where || []).map(w => `<a href="/lesson/${esc(w.lesson)}/${esc(w.sec)}">${esc(w.label)}</a>`).join(" · ");
    const detail = h("div", {class:"cw"});
    detail.innerHTML = links + (item.nq ? ` <span class="pct">${item.nq} q</span>` : "") +
      (item.viz?.length ? ' <span class="pct">· visual</span>' : "");
    if (item.note) detail.append(h("div", {class:"dim", style:"font-size:14px"}, item.note));
    line.append(tick, h("div", {}, h("div", {class:"ci"}, item.item), detail));
    list.append(line);
  }
  row.append(list);
  return row;
}
