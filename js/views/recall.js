// One home for review: what's due, missed topics, unchecked topics and progress.
import { reviewSize, reviewAt } from "../core/progress.js?v=c2f8d58401";
import { summarize } from "../core/mastery.js?v=c2f8d58401";
import { levelBar, levelLegend, topicRow, focusTopics, areaBreakdown, catchUp, backupReminder, formNote } from "./mastery-view.js?v=c2f8d58401";
import { S } from "../core/store.js?v=c2f8d58401";
import { pct } from "../core/util.js?v=c2f8d58401";
import { page } from "./layout.js?v=c2f8d58401";
import { practiceButton } from "./work-button.js?v=c2f8d58401";
import { get } from "../core/srs.js?v=c2f8d58401";
import { QUESTIONS } from "../../data/catalog.js?v=c2f8d58401";
import { studyInfo } from "./studyhelp.js?v=c2f8d58401";
import { esc, reviewTime } from "../core/util.js?v=c2f8d58401";
import { blindSummary, dueIds, nextDue } from "../core/progress.js?v=c2f8d58401";
import { nextStep } from "../core/flow.js?v=c2f8d58401";
import { labReviews } from "../core/lab-reviews.js?v=c2f8d58401";
import { mapBackground, runwayIcon } from "../viz/map-ink.js?v=c2f8d58401";
import { compass, overhead } from "../viz/drafting.js?v=c2f8d58401";
import { blue, gold, dot, line, path } from "../viz/plot.js?v=c2f8d58401";

function routeArt(){
  return `<svg aria-hidden="true" focusable="false" class="recall-chart" viewBox="0 0 360 208" fill="none">
    <g opacity=".63">${mapBackground(0)}</g>
    ${compass(205,108,91,5,false)}
    ${line(205,10,205,206,"#49637b",.85,"2 4")+line(108,108,302,108,"#49637b",.85,"2 4")}
    ${path("M-8 190L98 145L144 158L205 108",gold,2)}
    ${line(205,108,284,44,gold,2,"6 4")}
    ${dot(98,145,5,"#101c2a",gold,2)+dot(144,158,4,"#101c2a",gold,2)}
    ${runwayIcon(284,44,50,blue,12)}
    ${dot(205,108,46,"#ffcd690a")+dot(205,108,26,"#ffcd6915")+overhead(205,108,137,51)}
  </svg>`;
}
const number=(n,noun)=>n+" "+noun+(n===1?"":"s");
const link=(href,label,primary=false)=>`<a class="btn${primary?" pri arrow":""}" href="${esc(href)}">${esc(label)}</a>`;
function options(lab,due){
  const rows=[];
  if(due.length){
    const n=reviewSize(due.length);
    rows.push({kind:"lesson",tag:"Lesson questions",name:number(due.length,"question")+" due",
      copy:"Missed topics come first. Expect a fresh question on each topic, mixed across subjects."+(due.length>n?" The rest can wait for another set.":""),
      action:"Review "+number(n,"question"),href:"/review/questions"});
  }
  const check=lab.checks[0], flight=lab.trips[0];
  if(check)rows.push({kind:"skill",tag:"Flight Lab · "+number(lab.checks.length,"skill check"),name:check.name,
    copy:!check.stage?"Try a different example on your own. You can explore the diagram after your answer.":
      "Apply what you learned to a new example. Make your call before you look at the explanation.",
    action:"Try the case",href:check.href});
  if(flight)rows.push({kind:"trip",tag:"Flight Lab · "+number(lab.trips.length,"trip"),name:flight.name,
    copy:flight.done?"Fly the route with a new chart and changed conditions. Compare your decisions with last time.":
      "Your flight is saved. Pick up at the decision you were working on.",
    action:flight.done?"Fly the new chart":"Resume trip",href:flight.href});
  if(flight?.review)rows.unshift(rows.pop());
  return rows;
}
function saved(lab, upcoming, lesson) {
  const t=lab.active[0];
  if(t)return {kind:"trip",tag:"Flight Lab · In progress",name:t.name,
    copy:"Your chart, notes and decisions are saved on this device.",action:"Resume trip",href:t.href};
  const {unread,review}=blindSummary();
  // A blind spot can stay open after a correct answer. Call it a miss
  // only while the last answer is wrong and the next try isn't due.
  const waiting=review.filter(id=>get(id)?.h?.at(-1)?.ok===false);
  if(waiting.length)return {kind:"revisit",tag:"Review",name:"You missed "+number(waiting.length,"question"),
    copy:"Want to work through "+(waiting.length===1?"it":"one")+" now? It's just practice. Your score and review time stay the same.",
    practice:waiting[0],action:"Continue course",href:lesson};
  if(unread.length)return {kind:"reading",tag:"Blind spots",name:"Read before review",
    copy:"Some missed questions come from unfinished pages. Choose Finish page at the end of each reading to bring those questions into review.",
    action:"See the readings",href:"/blindspots"};
  if(upcoming)return {kind:"later",tag:"Review",name:"You’re caught up",
    copy:`${upcoming.name} · ${reviewTime(upcoming.due)}. You can keep going with your course.`,
    action:"Continue course",href:lesson};
  return {kind:"new",tag:"Review",name:"Build your review list",
    copy:"Answer questions in a lesson or fly a case in Flight Lab. Come back here when it’s time to try again.",
    action:"Go to your lesson",href:lesson};
}
function board(host,lab,due){
  const p=page(host);
  p.classList.add("recall-page");
  const rows=options(lab,due);
  const upcoming=[...lab.next];
  const lesson=nextDue();
  if(!due.length&&Number.isFinite(lesson))upcoming.push({name:"Lesson questions",due:lesson});
  upcoming.sort((a,b)=>a.due-b.due);
  const main=rows.shift()||saved(lab,upcoming[0],nextStep().href||"/course");
  const later=main.kind==="later";
  if(later)upcoming.shift();
  const extra={new:["/flight","Try Flight Lab"],later:["/today","Quick practice"],skill:["/flight/checks","All checks"],trip:["/flight/trips","All trips"]}[main.kind];
  p.innerHTML=`<section class="hero review-new recall-lead" data-kind="${main.kind}">
      ${routeArt()}<div>
      <span class="label">${esc(main.tag)}${studyInfo("review")}</span>
      <h1>${esc(main.name)}</h1><p>${esc(main.copy)}</p>
      <div class="btns mt">${link(main.href,main.action,!main.practice)}${extra?link(...extra):""}</div></div>
    </section>
    ${rows.length?`<section class="recall-row"><h2>Also ready</h2>${rows.map(r=>`<div data-kind="${r.kind}">
      <div><span class="label">${esc(r.tag)}</span><h3>${esc(r.name)}</h3></div>
      ${link(r.href,r.action)}</div>`).join("")}</section>`:""}
    ${upcoming.length?`<section class="recall-row recall-later"><h2>Coming up</h2>
      ${upcoming.slice(0,3).map(t=>`<div><b>${esc(t.name)}</b>
        <span>${esc(reviewTime(t.due))}</span></div>`).join("")}</section>`:""}
    ${lab.confirmed||lab.gaps.length?`<div class="recall-foot">
      <a href="/flight/checks">Flight Lab skills →</a>
      <span>${[lab.confirmed?number(lab.confirmed,"skill")+" confirmed on a later check":"",
        lab.gaps.length?number(lab.gaps.length,"skill")+" to try again":""].filter(Boolean).join(" · ")}</span>
    </div>`:""}`+hub(main,lab);
  if(main.practice){
    const practice=practiceButton(QUESTIONS[main.practice]);
    if(practice){
      practice.classList.add("pri");
      p.querySelector(".recall-lead .btns").prepend(practice);
    }
  }
  const backup=backupReminder();
  if(backup)p.append(backup);
}

function hub(main,lab){
  const {review,unread,total}=blindSummary();
  const sum=summarize(), focus=focusTopics(6), gap=catchUp();
  let out="";
  if(total){
    const next=Math.min(Infinity,...review.map(id=>reviewAt(id)));
    out+=`<section class="eng-section" id="review-misses"><div class="list-head"><h2>Blind spots${studyInfo("blind")}</h2><span class="pct">${total}</span></div>
      <p class="dim">${review.length?(next<=Date.now()?"Some missed topics are ready to retry.":`Reread anytime. Your next retry is ${esc(fmtWhen(next))}.`):""}${unread.length?` ${number(unread.length,"missed question")} ${unread.length===1?"comes":"come"} from unread pages.`:""}</p>
      ${focus.length?`<ul class="eng-topics">${focus.map(c=>topicRow(c)).join("")}</ul>`:""}
      ${main.kind==="reading"?"":`<div class="btns mt"><a class="btn arrow" href="/blindspots">Review blind spots</a></div>`}</section>`;
  } else if(focus.length){
    out+=`<section class="eng-section"><div class="list-head"><h2>Worth another look</h2></div><ul class="eng-topics">${focus.map(c=>topicRow(c)).join("")}</ul></section>`;
  }
  if(gap.total) out+=`<section class="eng-section eng-gap"><div><h2>Topics you haven’t checked</h2><p class="dim">${number(gap.total,"core topic")} from pages you’ve read ${gap.total===1?"hasn’t":"haven’t"} been checked yet.</p></div>
    <a class="btn arrow" href="/practice/core-gaps">Check ${number(gap.ids.length,"topic")}</a></section>`;
  if(sum.seen) out+=`<section class="eng-section" id="review-progress"><div class="list-head"><h2>Your progress${studyInfo("course")}</h2><span class="pct">${pct(sum.readiness)} ready</span></div>
    <p class="dim">${sum.mastered} of ${sum.total} core topics mastered.${formNote()}</p>${levelBar(sum)}${levelLegend(sum)}${areaBreakdown()}</section>`;
  if(total||sum.seen||lab.gaps.length||Object.values(S().items).some(it=>it?.n))
    out+=`<p class="eng-more"><a id="review-all" href="/map">All topics and blind spots →</a></p>`;
  return out;
}
const fmtWhen=t=>Number.isFinite(t)?reviewTime(t):"coming up";

export async function prepareReview(){
  const due=dueIds(), lab=labReviews();
  return host=>board(host,lab,due);
}
