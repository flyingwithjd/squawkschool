import { abilities, subjects, investigations, lookup } from "../../data/investigations.js?v=ca0d48736e";
import { visitState } from "../core/navigation.js?v=ca0d48736e";
import { fmtDue } from "../core/util.js?v=ca0d48736e";
import { navigate } from "../core/route.js?v=ca0d48736e";
import { history, ready } from "../core/transfer.js?v=ca0d48736e";
import { mountViz } from "../viz/index.js?v=ca0d48736e";
import { labNav, countBadge } from "./lab-nav.js?v=ca0d48736e";
import { tailView, compass, halo } from "../viz/drafting.js?v=ca0d48736e";
import { mapBackground, runwayIcon } from "../viz/map-ink.js?v=ca0d48736e";
import { nightTaxi } from "../viz/airport-art.js?v=ca0d48736e";
import { cumulus, strip } from "../viz/weather-art.js?v=ca0d48736e";
import { plane, gold, blue, line, many, group } from "../viz/plot.js?v=ca0d48736e";

const url = "/flight/checks";
const all = Object.values(investigations);
const groups = Object.keys(subjects).map(g=>all.filter(item=>item.group===g));
// Interleave subjects for independent practice. Earlier examples of the
// same subject remain available in the list below the recommendation.
const order = groups[0].flatMap((_,i)=>groups.map(g=>g[i]?.id)).filter(Boolean);
function choose(id) {
  const due = ready().filter(k=>k!==id);
  if (due.length) return due[0];
  const start=order.indexOf(id)+1;
  const following = [...order.slice(start),...order.slice(0,start)];
  return following.find(k=>!history(k));
}
function banner(key) {
  const preview = {
    air:()=>compass(180,56,76)+line(18,56,342,56,"#7593b8",1,"5 4")+
      tailView(180,55,-9,.96,-.43,.43),
    weather:()=>strip(96)+halo(310,27,41)+cumulus(84,43,.73)+cumulus(188,56,1.32,true)+
      many(22,i=>line(143+i*4,61+2*(i%4),137+i*4,75+(i*7)%9,blue,.85))+
      cumulus(246,50,.77),
    ops:()=>group(nightTaxi(9,false),0,-40),
    nav:()=>group(mapBackground(2),0,-47)+line(48,84,284,22,gold,2,"7 4")+
      runwayIcon(48,84,52)+runwayIcon(284,22,97)+plane(161,54,75,1.1)
  };
  return `<svg viewBox="0 0 360 108" aria-hidden="true" focusable="false">${preview[key]()}</svg>`;
}
function status(id) {
  const h=history(id);
  if (!h) return "New";
  if (h.due<=Date.now()) return "Due";
  return (h.stage===0 ? "Retry " : "Next ")+fmtDue(h.due).replace(/(\d+ days?) \d+ hours?/,"$1");
}
function progress() {
  // Identification, reference selection, calculation and judgement are
  // deliberately separate. A high total shouldn't hide one weak area.
  return Object.entries(abilities).map(([key,name])=>{
    const rows=all.filter(i=>i.ability===key);
    const count=rows.filter(i=>history(i.id)?.stage>=2).length;
    return `<div><dt>${name}</dt><dd>${count} <span>/ ${rows.length}</span></dd>
      <dd aria-hidden="true">${rows.map((_,n)=>`<i class="${n<count?"passed":""}"></i>`).join("")}</dd></div>`;
  }).join("");
}
function hub(root) {
  const due=ready(), next=choose(), started=all.filter(i=>history(i.id)).length;
  const first = next || order.reduce((a,b)=>history(a).due<history(b).due?a:b);
  const list = groups.map(rows=>{
    const key=rows[0].group;
    return `<section class="skills-group" data-collection="${key}">
      <div>${banner(key)}</div>
      <h3>${subjects[key]}</h3>
      ${rows.map(({id,name})=>{
        const state=status(id);
        return `<a href="${url}/${id}"><span>${name}</span>
          <small${state==="Due"?' class="urgent"':""}>${state}</small><b aria-hidden="true">→</b></a>`;
      }).join("")}</section>`;
  }).join("");
  root.insertAdjacentHTML("beforeend",`<section class="skills-next">
      <div><span class="label">${due.length ? due.length+" due now" : started+" of "+all.length+" tried"}</span>
      <h2>${due.length?"Ready for a fresh case?":!next?"You’re caught up":started?"Try a new skill":"Test your skills"}</h2>
      <p>${due.length?"Use what you remember before you explore the diagram.":!next?"Your next check is due "+fmtDue(history(first).due)+". You can still practice early.":"Make a call from the picture. If you miss one, try a different example tomorrow. Get it right and come back in a week."}</p></div>
      <a class="btn pri arrow" href="${url}/${first}">${!next?"Practice early":lookup(first).name}</a>
    </section>
    ${started?`<section class="skills-week"><h3>Solved again on schedule</h3>
      <p>Solve a case on your own, then solve another when it comes back a week later. Using help or missing a check schedules a shorter retry.</p>
      <dl>${progress()}</dl></section>`:""}
    <div class="skills-head"><h2>All checks</h2>
      <select aria-label="Filter by subject"><option value="">All subjects</option>${Object.entries(subjects).map(([k,name])=>
        `<option value="${k}">${name}</option>`).join("")}</select></div>
    <div class="skills-shelf">${list}</div>`);
  root.querySelector("select").onchange=({target})=>{
    for (const g of root.querySelectorAll("[data-collection]"))
      g.hidden=!!target.value&&g.dataset.collection!==target.value;
  };
}

export function checks(main,id) {
  const root=document.createElement("div");
  root.className="page flight-lab skill-lab";
  main.append(root);
  root.innerHTML=labNav("checks");
  const info=lookup(id);
  if (!info) return hub(root);
  const prev=history(id);
  const visit=visitState();
  const {draft,due}=visit.check ??= {draft:{},due:ready().includes(id)};
  root.insertAdjacentHTML("beforeend",`<div class="skills-back">
    <a href="${url}">← All checks</a><span>${subjects[info.group]}</span></div>
    <div class="skills-stage"></div>
    <div class="skills-links"><a href="/lesson/${info.lesson}">Open the lesson ↗</a>
    <span role="status">${!prev?"New case":due ? prev.stage?"Due now · Use what you remember":"Try a different example":"Early practice · Due "+fmtDue(prev.due)}</span></div>`);
  let previousDelayed=prev?.delayed;
  root.querySelector(".skills-links a").addEventListener("click",()=>{
    if (draft.attempt && draft.attempt.pick==null) draft.attempt.guided=true;
  });
  mountViz(root.querySelector(".skills-stage"),{type:"experiment",opts:{
    id, draft, test:true,
    nextLabel:()=>due&&ready().length===0 || !choose(id) ? "All checks →" : "Next check →",
    onAnswer(result) {
      root.querySelector(".lab-due:not(.lab-trips-due)").outerHTML=countBadge();
      root.querySelector(".skills-links span").textContent=
        result.delayed>(previousDelayed||0)?"Solved again on schedule":
        result.stage===0?"More practice scheduled":!due&&prev?"Early practice saved":"Check saved on this device";
      previousDelayed=result.delayed;
    },
    onNext() {
      const n=due ? ready()[0] : choose(id);
      navigate(n ? url+"/"+n : url);
    }
  }});
}
