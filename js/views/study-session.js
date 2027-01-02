import { h, today } from "../core/util.js?v=026efb1c50";
import { S, save } from "../core/store.js?v=026efb1c50";
import { buildSession, currentSession, sessionRows, moreReviews, extendSession } from "../core/study-session.js?v=026efb1c50";
import { plan, pagesOf } from "../core/flow.js?v=026efb1c50";
import { loadGuide } from "../../data/guide/index.js?v=026efb1c50";
import { page } from "./layout.js?v=026efb1c50";
import { drawing } from "./illustrations.js?v=026efb1c50";

// Pull in model answers only once the learner reaches the end, from the same
// sources as the lessons. This is self-explanation, never a scored response.
async function explain(panel,stops) {
  for (const {lid,key} of stops) {
    const {PROMPTS,ANSWERS} = await loadGuide(lid);
    if (!panel.isConnected) return;
    const step = plan(lid,pagesOf(lid)).find(s=>s.key===key);
    const ref = step.pages.map(s=>lid+"/"+s).find(k=>PROMPTS[k] && ANSWERS[k]);
    if(!ref) continue;
    panel.replaceChildren(h("span",{class:"label"},"Explain it in your own words"),
      h("h2",{},PROMPTS[ref][0]),
      h("details",{},h("summary",{},"Compare your reasoning"),h("p",{},ANSWERS[ref]),
        h("a",{href:"/lesson/"+ref},"Reopen the lesson →")));
    return;
  }
}

export function studySession(host) {
  const root=page(host);
  root.classList.add("study-session");
  const active=currentSession(), route=active || buildSession();
  const rows=sessionRows(route);
  const next=rows.find(r=>!r.done);
  const finished=rows.length && !next;
  const minutes=rows.reduce((n,r)=>n+r.minutes,route.stops.length ? 3 : 0);
  const remaining=rows.filter(r=>!r.done).length;
  const more=finished ? moreReviews(route) : [];
  const hero=h("header",{class:"session-hero"});
  const art=h("div",{class:"session-art","aria-hidden":true});
  art.innerHTML=drawing("route");
  const badge=active && rows.length ? (rows.length-remaining)+" / "+rows.length+(rows.length===1?" stop":" stops") : "Private pilot";
  hero.append(h("span",{class:"label"},badge+(minutes?" · About "+minutes+" min":"")),
    h("h1",{},finished ? "You’ve reached your stop" : "Today’s study session"),
    h("p",{},finished ? (more.length ? `${more.length === 1 ? "One more review is" : "More reviews are"} due. Clearing them now keeps tomorrow lighter.` : "Take a moment to recall what changed and why.") :
      route.catchUp && route.held ? "You have a stack of reviews due, so today is for catching up. New lessons pick up again once the backlog is down." :
      !route.stops.length ? "You’ve read the course. Put your decisions together on a cross-country flight." :
      "Work at your own pace. The times are estimates. Pause at any point and pick up where you left off."),art);
  root.append(hero);
  if(next) {
    const start = h("a",{class:"btn pri arrow",href:next.href},active ? "Continue" : "Start session");
    if(!active) start.addEventListener("click",()=>{
      S().studySession=route;
      save(true);
    });
    hero.append(start);
  }
  if(more.length) {
    const again=h("a",{class:"btn pri arrow",id:"session-more",href:"/session/review"},`Review ${more.length} more`);
    again.addEventListener("click",()=>{ S().studySession=extendSession(route); save(true); });
    hero.append(again);
    if(route.held) hero.append(h("a",{class:"btn ghost",href:"/course"},"Go to a lesson"));
  } else if(finished && route.held) {
    hero.append(h("button",{class:"btn pri arrow",type:"button",id:"session-next",onclick:()=>{
      S().studySession=buildSession(); save(true); host.replaceChildren(); studySession(host);
    }},"Continue with new lessons"));
  }
  const code = S().lastTask;
  const recent = /^PA\.[IVX]+\.[A-Z]$/.test(code) && S().taskSessions?.[code]?.day===today();
  const task = h("a",{class:"session-topic",href:recent?"/session/"+code:"/acs"},
      recent ? "Today’s task · "+code+" →" : "Study by ACS task →");
  hero.append(task);
  if(rows.length) root.append(sessionList(rows));
  if(route.stops.length) {
    const wrap=h("section",{class:"session-explain"},
      h("span",{class:"label"},"Finish · 3 min"),
      h("p",{},"Explain one decision from the lesson. Which clue mattered most, and what would change your mind?"));
    root.append(wrap);
    if(finished) explain(wrap,route.stops).catch(()=>{}); // Keep the open-ended prompt offline.
  } else if(!route.held) {
    root.append(h("a",{class:"btn arrow",href:"/flight/trips/capstone"},"One flight, start to finish"));
  }
  root.append(h("nav",{"aria-label":"More ways to study"},h("a",{href:"/course"},"View course"),recent?h("a",{href:"/acs"},"All ACS tasks"):null));
}

export function sessionList(rows,linked=false) {
    const next=rows.find(r=>!r.done);
    const list=h("ol",{class:"session-stops"});
    rows.forEach((r,i)=>{
      const item=h("li",{class:r.done?"done":r===next?"current":"", "aria-current":r===next?"step":null},
        h("span",{class:"stop-index","aria-label":r.done?"Complete":null},r.done?"✓":String(i+1).padStart(2,"0")),
        h("div",{},linked ? h("a",{href:r.href},r.title) : h("strong",{},r.title),h("p",{},r.label+" · "+r.detail)),
        h("span",{class:"stop-time"},r.minutes+" min"));
      list.append(item);
    });
    return list;
}
