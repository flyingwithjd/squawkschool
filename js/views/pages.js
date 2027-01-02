import { studyInfo } from "./studyhelp.js?v=026efb1c50";
import { drawing } from "./illustrations.js?v=026efb1c50";
import { labReviews } from "../core/lab-reviews.js?v=026efb1c50";
import { SKILLS, APPLICATIONS } from "../../data/skills.js?v=026efb1c50";
import { esc, pct, reviewTime } from "../core/util.js?v=026efb1c50";
import { replacePath } from "../core/route.js?v=026efb1c50";
import { get, nextReviewAt } from "../core/srs.js?v=026efb1c50";
import { STAGES } from "../../data/course.js?v=026efb1c50";
import { LESSONS, QUESTIONS, secKey } from "../../data/catalog.js?v=026efb1c50";
import { stats, classify, topicList, blindSummary } from "../core/progress.js?v=026efb1c50";
import { nextStep, pagesOf, skillPractice } from "../core/flow.js?v=026efb1c50";
import { recommendedReading, stageReading, BOOKS } from "../core/reading.js?v=026efb1c50";
import { conceptOf, standing, summarize } from "../core/mastery.js?v=026efb1c50";
import { lessonTag } from "../core/names.js?v=026efb1c50";
import { areaBreakdown } from "./mastery-view.js?v=026efb1c50";
import { page, meter, foot } from "./layout.js?v=026efb1c50";

// Blind spots (/map): only what you have studied. Topics you haven't started are never listed (a long list of "never seen"
// is stressful, not useful); instead one gentle "Up next" pointer. Topics that need another look come first, the rest is folded.
// Practical checks have their own evidence and clock. Keep them visible
// alongside weak lesson topics without adding them to the exam score.
function practicalReview(gaps){
  if(!gaps.length)return "";
  const row=r=>{
    const ready=r.due<=Date.now();
    const why=r.reason==="help"?"Used help":r.reason==="miss"?"Missed check":"Try again";
    return `<div>
      <div><span class="label">${why}</span><h3>${esc(r.name)}</h3>
      <a href="/lesson/${r.lesson}">Review the lesson →</a></div>
      ${ready?`<a class="btn arrow" href="${r.href}">New example</a>`:
        `<span class="dim">Next check ${esc(reviewTime(r.due))}</span>`}
    </div>`;
  };
  return `<section class="recall-row practical-gaps">
    <div class="list-head"><h2>Flight Lab skills</h2><a href="/flight/checks">All checks →</a></div>
    <p class="dim">Try these again on your own when they’re due. Your lesson scores stay separate.</p>
    ${gaps.slice(0,3).map(row).join("")}
    ${gaps.length>3?`<details><summary>${gaps.length-3} more</summary>
      <div class="recall-row">${gaps.slice(3).map(row).join("")}</div></details>`:""}
  </section>`;
}
// Score a topic from its core concepts when it has any; otherwise from the questions tried.
function topicStanding(t) {
  const st = stats(t.ids);
  let c = classify(t, st);
  if (!st.seen) return { st, c };
  const cores = [...new Set(t.ids.map(conceptOf).filter(Boolean))];
  const seen = cores.filter(k => standing(k).n);
  if (seen.length) {
    const sum = summarize(seen);
    st.readiness = sum.readiness;
    if (c === "building" || c === "strong" || c === "fading") c = sum.fading ? "fading" : sum.weak ? "weak" : sum.mastered === sum.total ? "strong" : "building";
  } else {
    st.readiness = st.known / st.seen;
    if (c === "fading") c = "building";
  }
  return { st, c };
}
export function map(host) {
  const {gaps}=labReviews();
  const p = page(host); const tl = topicList().filter((t) => LESSONS[t.lesson]); const rows = tl.map((t) => ({ t, ...topicStanding(t) })).filter((r) => r.st.seen);
  const by = (...cs) => rows.filter((r) => cs.includes(r.c));
  const tag = { over: "check first", weak: "revisit", fading: "refresh", strong: "strong", building: "building" };
  // A topic can span several pages, even in another lesson. Keep every
  // missed page reachable during the retry wait, with Certain misses first.
  const misses = new Map();
  const {review, unread, total} = blindSummary();
  const unfinished = new Set(unread.map(id=>secKey(QUESTIONS[id])));
  for (const id of [...review, ...unread]) {
    const topic = QUESTIONS[id]?.t;
    if (!topic) continue;
    if (!misses.has(topic)) misses.set(topic, []);
    misses.get(topic).push(id);
  }
  function readings(t, category) {
    let ids = misses.get(t.id);
    // Overdue topics can need a refresher without having an open miss.
    if (!ids) {
      const seen = t.ids.filter(id => get(id)?.n);
      if (category === "fading") {
        ids = seen.filter(id => get(id).reps >= 2).sort((a,b) => get(a).due - get(b).due).slice(0,1);
      }
      if (!ids?.length) ids = seen.slice(0,1);
    }
    const pages = [];
    for (const key of new Set(ids.map(id => secKey(QUESTIONS[id])))) {
      if (!key) continue;
      const [lid, sid] = key.split("/");
      const page = pagesOf(lid).find(p => p.id === sid);
      if (page) pages.push({ key, code: lessonTag(lid), title: page.title || page.label });
    }
    return pages;
  }
  function tile({ t, c, st }) {
    const reread = c === "over" || c === "weak" || c === "fading";
    const [primary, ...more] = reread ? readings(t, c) : [];
    const href = reread ? "/lesson/" + (primary?.key || t.lesson + "/0") : "/drill/" + t.id;
    const code = esc(primary?.code || lessonTag(t.lesson));
    const cls = "tile " + (c === "weak" || c === "over" ? c : "");
    const content = `<span class="label">${code}${reread ? ` <span class="tile-read">${unfinished.has(primary?.key) ? "Read" : "Reread"} →</span>` : ""}</span>
      <span class="t">${esc(t.title)}</span>
      ${primary?.title && primary.title !== t.title ? `<span class="tile-section">${esc(primary.title)}</span>` : ""}
      ${st.over ? '<span class="tile-section">A miss you marked Certain.</span>' : ""}
      <span class="f"><span class="pct">${pct(st.readiness)}</span><span class="tag ${c === "over" ? "acc" : ""}">${tag[c]}</span></span>${meter(st.readiness)}`;
    if (!more.length) return `<a class="${cls}" href="${esc(href)}">${content}</a>`;
    return `<div class="${cls} tile-pages"><a class="tile-main" href="${esc(href)}">${content}</a>
      ${more.map(p => `<a class="tile-more" href="/lesson/${esc(p.key)}">${esc(p.code)} · ${esc(p.title)} →</a>`).join("")}</div>`;
  }
  const need = by("over", "weak", "fading").sort((a, b) => ["over", "weak", "fading"].indexOf(a.c) - ["over", "weak", "fading"].indexOf(b.c)), good = by("building", "strong");
  const ns = nextStep(); const NL = ns.lid && LESSONS[ns.lid];
  const up = NL ? `<section class="card up-next" id="up-next"><span class="label">Up next</span><h3>${esc(NL.title)}</h3><div class="btns mt"><a class="btn ${rows.length ? "" : "pri "}arrow" href="${ns.href}">${ns.nRead ? "Continue" : "Begin"}</a></div></section>` : "";
  p.innerHTML = `<section class="hero review-new">${drawing("radar")}<span class="label">Blind spots${studyInfo("blind")}</span><h1>${need.length || total || gaps.length ? "A few things to revisit" : "How it's going"}</h1><p>${rows.length ? "This page shows the topics you've studied. Anything you missed shows up here, so you can go back to it before it fades." : gaps.length ? "Review the ideas behind these Flight Lab decisions before your next check." : "As you answer questions, this page shows what’s solid and what’s worth another look."}</p></section>
  ${total ? `<div class="card" id="blind-open"><div class="list-head" style="margin:0"><span class="label">Missed questions</span><span class="pct">${total}</span></div><p class="dim mt" style="font-size:16px">${unread.length ? `For ${unread.length === 1 ? "one question" : unread.length + " questions"}, finish the linked reading before review. ` : "Reread the page anytime. "}The first retry opens 12 hours after a miss.</p><div class="btns mt"><a class="btn pri arrow" href="/blindspots">Review blind spots</a><a class="btn ghost arrow" id="bs-guide" href="/guide">Study guide</a></div></div>` : ""}
  ${practicalReview(gaps)}
  ${need.length ? `<section class="section-gap"><div class="list-head"><span class="label">Worth another look</span><span class="pct">${need.length}</span></div><div class="heat mt">${need.slice(0, 6).map(tile).join("")}</div>${need.length > 6 ? `<details class="more mt"><summary>${need.length - 6} more</summary><div class="heat mt">${need.slice(6).map(tile).join("")}</div></details>` : ""}</section>` : (rows.length && !gaps.length && !total ? `<div class="card"><h3>No open blind spots.</h3><p class="dim mt">Keep studying. Review will bring back questions as they come due.</p></div>` : "")}
  ${summarize().seen ? `<section class="section-gap eng-section"><div class="list-head"><span class="label">Readiness by area${studyInfo("course")}</span></div>${areaBreakdown()}</section>` : ""}
  ${good.length ? `<section class="section-gap"><details class="more"><summary>Other topics studied · ${good.length} topic${good.length === 1 ? "" : "s"}</summary><div class="heat mt">${good.map(tile).join("")}</div></details></section>` : ""}
  ${up}${foot()}`;
}
// ---- Study guide (/guide): what to read, from the FAA chapters behind the questions you missed, then a reading list for every stage ----
const lidOf = (name) => (Object.values(LESSONS).find((L) => L.title === name || L.code === name) || {}).id;
const ext = (r, txt) => (r.url ? `<a class="sg-open" href="${esc(r.url)}" target="_blank" rel="noopener">${txt || "Open"} ↗</a>` : "");
export function guide(host, key) {
  const skill = SKILLS.find(s => s.id === key);
  const p = page(host);
  const rec = recommendedReading().slice(0, 8);
  const missed = blindSummary().total;
  const recRow = r => {
    const n = r.weakCount, lc = r.lessons.slice(0, 3);
    const [lid] = r.page?.split("/") || [];
    const l1 = lid || lidOf(lc[0]);
    return `<li class="sg-row"><div class="sg-main"><span class="sg-ch">${esc(r.chapter)}</span><span class="sg-t">${esc(r.title)}</span>
      <span class="sg-why">${n} question${n === 1 ? "" : "s"} to review${lc.length ? " · " + lc.slice(0, 2).map(esc).join(", ") : ""}</span></div>
      <div class="sg-act">${ext(r, "Read")}${l1 ? `<a class="sg-open" href="/lesson/${esc(r.page || l1)}">Open lesson</a>` : ""}</div></li>`;
  };
  const listRow = r => `<li class="sg-row"><div class="sg-main"><span class="sg-ch">${esc(r.chapter)}</span><span class="sg-t">${esc(r.title)}</span><span class="sg-why">${r.lessons.slice(0, 3).map(esc).join(", ")}</span></div><div class="sg-act">${ext(r)}</div></li>`;
  p.innerHTML = `<section class="hero"><span class="label">Study guide</span><h1>What to study</h1>
    <p>Choose a skill for a short lesson path, or return to a page you found tricky. You can read at any time.</p></section>
    <section class="skill-find">
      <label for="study-skill" class="label">Find a skill</label>
      <select id="study-skill"><option value="">Choose a topic</option>${SKILLS.map(s=>`<option value="${s.id}">${esc(s.title)}</option>`).join("")}</select>
      <div id="skill-steps" aria-live="polite"></div>
    </section>
    <section class="section-gap" id="sg-rec"><div class="list-head"><span class="label">Recommended for you</span></div>
    ${rec.length ? `<ul class="sg-list mt">${rec.map(recRow).join("")}</ul>` : `<p class="dim mt" id="sg-none">Chapters for missed or uncertain answers will appear here.</p>`}
    ${missed ? `<div class="btns mt"><a class="btn arrow" href="/blindspots">Review blind spots</a></div>` : ""}</section>
    <section class="section-gap"><div class="list-head"><span class="label">Reading by stage</span></div>
    ${STAGES.map(s => {
      const rs = stageReading(s);
      return rs.length ? `<details class="check-pages sg-stage" id="sg-${s.id}"><summary>${esc(s.title)}</summary><ul class="sg-list">${rs.map(listRow).join("")}</ul></details>` : "";
    }).join("")}
    <details class="check-pages sg-sources"><summary>About these references</summary>
      <p>The skills follow the knowledge areas in <a href="https://www.ecfr.gov/current/title-14/section-61.105" target="_blank" rel="noopener">14 CFR 61.105 ↗</a>. Exercises are original study examples. For aircraft limits and procedures, use the approved handbook and supplements for the airplane you fly.</p>
      ${["PHAK","AFH","AWH","IFH","RMH","AIM","CFR"].map(b => `<p><b>${b}</b> ${esc(BOOKS[b])}</p>`).join("")}</details></section>${foot()}`;
  const select = p.querySelector("#study-skill");
  const target = p.querySelector("#skill-steps");
  function renderSteps(s) {
    if (!s) { target.replaceChildren(); return; }
    const {pool,queue} = skillPractice(s);
    const [activity, name] = APPLICATIONS[s.id];
    target.innerHTML = `<h3>${esc(s.task)}</h3>
      <ol>${s.steps.map(([link, label], i) => `<li><a href="/lesson/${link}"><span>0${i+1}</span>${esc(label)}<span aria-hidden="true">→</span></a></li>`).join("")}</ol>
      <a class="skill-application" href="/${activity}"><span>Try it</span> ${esc(name)} <span aria-hidden="true">→</span></a>
      ${queue.length ? `<a class="btn arrow" href="/guide/${s.id}/practice">Try ${queue.length} question${queue.length === 1 ? "" : "s"}</a>` :
        `<p class="dim">${pool.length ? `Next review ${reviewTime(nextReviewAt(pool))}.` : "Choose Finish page at the end of a reading above to unlock practice."}</p>`}`;
  }
  select.value = skill?.id || "";
  select.onchange = () => {
    const s = SKILLS.find(s => s.id === select.value);
    replacePath("/guide"+(s ? "/"+s.id : ""));
    renderSteps(s);
  };
  renderSteps(skill);
}
