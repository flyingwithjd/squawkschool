import { lessonTag, lessonNumber } from "../core/names.js?v=026efb1c50";
import { studyInfo } from "./studyhelp.js?v=026efb1c50";
// "Review blind spots": one flow that rereads the exact pages behind your open blind spots, then asks only those blind
// spots. The 12-hour rule holds: a blind spot is asked only once its wait is over; the pages can be reread any time.
import { h, reviewTime, fmtDue, loadPart } from "../core/util.js?v=026efb1c50";
import { navigate, replacePath } from "../core/route.js?v=026efb1c50";
import { conceptOf } from "../core/mastery.js?v=026efb1c50";
import { reviewAt, reviewSize, reviewPool } from "../core/progress.js?v=026efb1c50";
import { QUESTIONS, ORDER, secKey } from "../../data/catalog.js?v=026efb1c50";
import { blindList, blindSummary, reviewSet } from "../core/progress.js?v=026efb1c50";
import { pagesOf } from "../core/flow.js?v=026efb1c50";
import { destroyAll } from "../viz/index.js?v=026efb1c50";
import { loadLesson } from "./lesson-content.js?v=026efb1c50";
import { withQuestions } from "./practice.js?v=026efb1c50";
import { pageInfo } from "../core/study.js?v=026efb1c50";
import { progressMenu } from "./progmenu.js?v=026efb1c50";
const MAXP = 6;
// Prioritize missed questions as in Review, then work through their
// teaching pages in course order. Keep the remaining pages one tap away.
export function blindPages(all = false) {
  const by = new Map();
  for (const id of new Set([...blindList({ready:true}), ...blindList()])) {
    const k = secKey(QUESTIONS[id]);
    if (!k) continue;
    if (!by.has(k)) {
      const [lid,sid] = k.split("/");
      const pg = pagesOf(lid);
      const i = pg.findIndex(x => x.id === sid);
      by.set(k,{ k,lid,sid,i,page:pg[i] || {id:sid,title:sid},ids:[] });
    }
    by.get(k).ids.push(id);
  }
  const order = (a,b) => ORDER.indexOf(a.lid) - ORDER.indexOf(b.lid) || a.i - b.i;
  const topics = [...by.values()];
  const first = topics.slice(0,MAXP).sort(order);
  return all ? first.concat(topics.slice(MAXP).sort(order)) : first;
}
const questions = n => `${n} question${n === 1 ? "" : "s"}`;
const reviewLabel = n => "Review " + questions(reviewSize(n));
const nextReviewAt = ids => Math.min(Infinity, ...ids.map(id => reviewAt(id)));
const isReady = (id, due) => due.includes(id) || (!!conceptOf(id) && due.some(d => conceptOf(d) === conceptOf(id)));

// Review mode renders a copy of a reading. For a first visit send the
// student to the real page, where Finish page records completion.
function pendingReadings(container) {
  const {unread} = blindSummary();
  if (!unread.length) return false;
  const links = [...new Set(unread.map(id=>secKey(QUESTIONS[id])))]
    .map(pageInfo).filter(Boolean);
  if (!links.length) return false;
  const list = pages => h("div",{class:"plist"},pages.map(({key,code,title,href}) =>
    h("a",{class:"prow",href},
      h("span",{class:"n",title:code},String(lessonNumber(key.split("/")[0]))), h("span",{class:"t"},title),
      h("span",{"aria-hidden":"true",class:"dim"},"→"))));
  const block = h("section",{class:"bl-pending", "aria-label":"Read before review"},
    h("h2",{class:"label bl-topics"},"Read before review"),
    h("p",{class:"dim bl-summary"},
      unread.length === 1 ? "You missed one question on an unfinished page. " :
        `You missed ${unread.length} questions on unfinished pages. `,
      "Choose ",h("strong",{},"Finish page")," at the end of each reading. You can retry once 12 hours have passed since the miss."),
    list(links.slice(0,MAXP)));
  const rest=links.length-MAXP;
  if (rest>0) block.append(h("details",{class:"check-pages bl-more"},
    h("summary",{},`${rest} more page${rest===1?"":"s"}`),list(links.slice(MAXP))));
  container.append(block);
  return true;
}

export function blindLesson(host, at) {
  const p = h("div",{class:"page blind-lesson"});
  const top = h("section",{class:"hero",style:"margin-bottom:0"});
  top.innerHTML = `<span class="label">Personal review${studyInfo("blind")}</span><h1>Review blind spots</h1>`;
  host.append(p);
  p.append(top);
  const pages = blindPages(true);
  if (!pages.length) {
    const sec = h("section",{class:"sec"});
    if (pendingReadings(sec)) { p.append(sec); return; }
    top.append(h("p",{}, "No blind spots right now. If you miss a question, the lesson page will appear here right away. You can try the question again after 12 hours."),
      h("div",{class:"btns mt"},h("a",{class:"btn pri arrow",href:"/"},"Back to home")));
    return;
  }

  const steps = [{kind:"intro",label:"Overview"},
    ...pages.map(x => ({kind:"page",x,label:x.page.title || x.page.label})),
    {kind:"quiz",label:"Review questions"}];
  const last = steps.length-1;
  const read = new Set();
  const ready = () => blindList({ready:true});
  const start = at === "quiz" ? last : steps.findIndex(s => s.x?.k === at);
  let cur = Math.max(0, Math.min(last,start)), sess = null, dead = false, timer;
  const prog = progressMenu({label:"Blind spot steps",listLabel:"All steps",onGo:i => go(i)});
  const body = h("div");
  p.append(prog.el,body);

  function startReview(event) {
    // Reading a missed page doesn't need the answers. Include waiting blind
    // spots so a question can come due before the next batch.
    const ids = [...new Set([...blindList(), ...reviewPool(), ...ready()])];
    return withQuestions(ids, ({session}) => go(last, {session, pool:new Set(ids)}))(event);
  }

  function go(i, prepared = null) {
    if (!i && cur) {
      // Rebuild from the latest attempt, dropping any newly cleared topics.
      navigate("/blindspots");
      return;
    }
    cur = i;
    // A page link still opens the right topic when another review comes due.
    const suffix = cur === 0 ? "" : "/" + (steps[cur].x?.k || "quiz");
    replacePath("/blindspots" + suffix);
    render(prepared);
    window.scrollTo({top:0,left:0,behavior:"instant"});
  }

  function mark() {
    const n = pages.length;
    const position = Math.min(cur, n);
    prog.update({
      lab: `${position} / ${n}`, width:String(n).length*2+3, pct:position/n, title:steps[cur].x ? "Pages to revisit" : steps[cur].label,
      spoken:cur === last ? "Review" : `Page ${cur} of ${n}`, sum:pages.length === 1 ? "1 page" : `${pages.length} pages`,
      rows:steps.map((s,i) => ({
        i, on:i === cur, cls:s.x ? read.has(s.x.k) ? "done" : "" : "chk",
        ic:s.x ? String(i).padStart(2,"0") : "•", t:s.label, check:i === last,
        st:i === cur ? "Now" : s.x && read.has(s.x.k) ? "Read" : ""
      }))
    });
  }

  function overview(sec, due) {
    const ids = blindList(), first = pages.slice(0,MAXP);
    const note = due.length ? `${questions(due.length)} ready. Try answering from memory first. The lesson pages are here if you need them.` :
      `Reread these pages now. Your next question comes back ${reviewTime(nextReviewAt(ids))}.`;
    sec.append(h("p",{class:"dim bl-summary"},note));
    const buttons = h("div",{class:"btns mt cp-btns"});
    if (due.length) buttons.append(h("button",{class:"btn pri arrow",type:"button",id:"bl-skip",
      onclick:startReview},reviewLabel(due.length)));
    buttons.append(h("button",{class:due.length?"btn":"btn pri arrow",type:"button",id:"bl-read",onclick:()=>go(1)},"Start reading"));
    sec.append(buttons);
    const list = (slice,offset) => h("div",{class:"plist"},slice.map((x,i) => {
      const open = x.ids.filter(id=>ids.includes(id)), n = open.filter(id=>isReady(id,due)).length;
      const state = n ? n + " ready" : open.length ? "Next review " + fmtDue(nextReviewAt(open)) : "Cleared";
      return h("button",{type:"button", class:"prow", onclick:()=>go(offset+i+1)},
        h("span",{class:"n",title:lessonTag(x.lid)},String(lessonNumber(x.lid))),
        h("span",{class:"t"},x.page.title || x.page.label,
          h("span",{class:"bl-state"+(n?" due":"")}, state)),
        h("span",{"aria-hidden":"true",class:"dim"},"→"));
    }));
    sec.append(h("h2",{class:"label bl-topics"},"Pages to revisit"),list(first,0));
    const extra = pages.length-first.length;
    if (extra) sec.append(h("details",{class:"check-pages bl-more"},
      h("summary",{},`${extra} more page${extra===1?"":"s"}`),list(pages.slice(MAXP),MAXP)));
    pendingReadings(sec);
  }

  function lesson(sec,step) {
    const x = step.x;
    sec.append(h("p",{class:"label bl-where"}, x.page.title || x.page.label));
    // Keep the overview independent of the full lesson reader. Fetch the
    // selected text alongside the reader so neither waits on the other.
    Promise.all([loadLesson(x.lid), loadPart(import.meta.url,"./lesson.js")]).then(([T, {renderPage}]) => {
      if (dead || !sec.isConnected) return;
      const page = T.sections.find(row => row.id === x.sid);
      if (!page) { sec.textContent = "This page has moved."; return; }
      sec.replaceChildren(h("p",{class:"label bl-where"},
        h("a",{href:`/lesson/${x.k}`},lessonTag(x.lid) + " · Open in lesson →")));
      renderPage(sec,page,undefined,x.lid);
      read.add(x.k);
    }).catch(() => {
      if (dead || !sec.isConnected) return;
      sec.append(h("button", {class:"btn", onclick:() => location.reload()}, "Retry lesson"));
    });
  }

  function quiz(sec, due, prepared) {
    if (!due.length) {
      if (pendingReadings(sec)) return;
      sec.append(h("h2",{},"You’re caught up"));
      const next = nextReviewAt(blindList());
      if (Number.isFinite(next)) sec.append(h("p",{class:"dim mt"},"Next review " + reviewTime(next) + ". You can keep reading in the meantime."));
      return;
    }
    if (!prepared) {
      sec.append(h("h2",{}, "Try the questions again"),
        h("p",{class:"dim mt"}, `${questions(due.length)} ready. ${due.length > reviewSize(due.length) ? `Work through ${reviewSize(due.length)} at a time. ` : ""}After each answer, choose how sure you are.`),
        h("div",{class:"btns mt cp-btns"},h("button",{type:"button",class:"btn pri arrow",id:"bl-start",onclick:startReview},reviewLabel(due.length))));
      return;
    }
    const {session, pool} = prepared;
    const batch = seen => reviewSet({blindOnly:true,seen}).filter(id => pool.has(id));
    sess = session(sec,{queue:batch(),more:batch,mode:"review",title:"Blind spots",
      doneLabel:"Blind spot review",onExit:()=>navigate("/review")});
  }

  function nav(due) {
    const bar = h("nav",{class:"secnav","aria-label":"Blind spot steps"});
    function cell(cls,label,title,onclick) {
      return h("button",{class:"pg "+cls,type:"button",onclick},
        h("span",{class:"pg-l"},label),h("span",{class:"pg-t"},title));
    }
    bar.append(cell("prev","← Previous",steps[cur-1].label,()=>go(cur-1)));
    if (cur === last || (cur === last-1 && !due.length)) {
      bar.append(cell("next","Done →","Back to home",()=>navigate("/")));
    } else if (cur === last-1) {
      bar.append(cell("next","Next →",reviewLabel(due.length),startReview));
    } else {
      bar.append(cell("next","Next →",steps[cur+1].label,()=>go(cur+1)));
    }
    body.append(bar);
  }
  function render(prepared = null) {
    clearTimeout(timer);
    sess?.destroy();
    sess = null;
    destroyAll();
    body.replaceChildren();
    const step = steps[cur], due = ready();
    const sec = h("section",{class:"sec"});
    top.classList.toggle("compact",cur > 0);
    // The overview already lists every page. Keep one set of actions there.
    prog.el.hidden = !cur;
    mark();
    body.append(sec);
    if (step.kind === "intro") overview(sec,due);
    else if (step.kind === "page") lesson(sec,step);
    else quiz(sec,due,prepared);
    if (cur && !sess) nav(due);
    // A review can become due while the student waits on the overview.
    // Do not interrupt active reading, question input or feedback.
    if (!sess && !due.length && !step.x) {
      const next = nextReviewAt(blindList());
      if (Number.isFinite(next) && next > Date.now()) timer = setTimeout(() => {
        if (dead || !body.isConnected) return;
        const expanded = sec.querySelector(".bl-more")?.open;
        render();
        if (expanded) body.querySelector(".bl-more").open = true;
      },Math.min(2147483647,next-Date.now()+20));
    }
  }
  render();
  return {destroy() { dead=true; clearTimeout(timer); prog.destroy(); sess?.destroy(); }};
}
