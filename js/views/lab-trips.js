import { tripLink } from "../core/lab-reviews.js?v=1b8537ec57";
import { retryHint } from "../core/trips/coaching.js?v=1b8537ec57";
import { labNav } from "./lab-nav.js?v=1b8537ec57";
import { esc, fmtDue, reviewTime, shuffle } from "../core/util.js?v=1b8537ec57";
import { abilities, lookup } from "../../data/investigations.js?v=1b8537ec57";
import { loadTrip, trips, tripInfo } from "../core/trips/catalog.js?v=1b8537ec57";
import { newTrip, resumeTrip, tripStatus, tripQueue, writeTrip, results, independent, markFor, isRight, itinerary, advance, submit } from "../core/trips/progress.js?v=1b8537ec57";
import { fmt, gal, pad, reference, zulu } from "../core/trips/brief.js?v=1b8537ec57";
import { cover, exhibit, picture } from "../viz/trip-art.js?v=1b8537ec57";
import { routeImage, routeCaption } from "../viz/trip-chart.js?v=1b8537ec57";

const url="#/flight/trips";
const numberLabel=(q,x)=>fmt(x)+(q.unit?" "+q.unit:"");
const description=(q,x)=>q.options ? q.options[x].text : numberLabel(q,x);
const explain=(q,x)=>q.options ? q.options[x].why : q.why;
const primary=(label,id)=>`<button type="button" class="btn pri arrow" id="${id}">${label}</button>`;
const back=`<a class="trip-back" href="${url}">← All trips</a>`;
function shelf(root) {
  const {due,active}=tripQueue();
  const rec=due[0]||active[0];
  const first=tripInfo(rec?.id);
  root.innerHTML=labNav("trips")+`<div class="trips-intro">
      <div><h2>Cross-country trips</h2>
      <p>Use the chart and flight records to make each decision. A change in load, route or timing can change what happens next.</p></div>
      ${first?`<a class="btn pri arrow" href="${tripLink(rec)}">${rec.ready?"Review":"Resume"} · ${first.title}</a>`:""}
    </div>
    <div class="trip-cards">${trips.map(t=>{
      const state=tripStatus(t.id);
      const status=!state?"Start trip":state.done ? state.ready?"Fresh chart due":"See debrief":state.review?"Resume review":"Resume trip";
      return `<a class="trip-card" href="${url}/${t.id}">
        <div class="trip-figure">${cover(t.id)}</div>
        <div class="trip-brief"><span class="label">${pad(t.n)} · ${t.topic}</span>
          <h3>${t.title}</h3><p>${t.summary}</p></div>
        <div class="trip-go">${status} <span aria-hidden="true">→</span></div></a>`;
    }).join("")}</div>
    <p class="trip-small">Fictional flights for ground practice. Each trip saves separately on this device. Use current sources and the approved manual for real flights.</p>`;
}
function panel(r,where,doc) {
  if(!doc)return `<div class="trip-figure">${exhibit(routeImage(r,where),228)}</div>
    <div class="trip-paper"><h3>${r.home} → ${r.dest}</h3><p>${routeCaption(r,where)}</p>
    <p>Position · ${r[where.position]}${where.headingTo?" toward "+r[where.headingTo]:""}. Practice chart only. North is up.</p></div>`;
  const {title,rows,text,picture:fig,columns}=doc;
  return (fig?`<div class="trip-figure">${picture(fig)}</div>`:"")+
    `<div class="trip-paper"><h3>${esc(title)}</h3>${rows.length?`<table aria-label="${esc(title)}">
      ${columns?`<thead><tr>${columns.map(c=>`<th scope="col">${esc(c)}</th>`).join("")}</tr></thead>`:""}
      <tbody>${rows.map(([key,...data])=>`<tr><th scope="row">${esc(key)}</th>${data.map(t=>`<td>${esc(t)}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>`:""}${text?`<p>${esc(text)}</p>`:""}</div>`;
}
function source(q) {
  const [name,link]=reference(q.ref);
  return `<div class="trip-refs"><a href="#/lesson/${q.lesson}">Review lesson →</a>
    <a href="${esc(link)}" rel="noopener noreferrer" target="_blank">${esc(name)} ↗</a></div>`;
}
const prompts={
  notice:"What did you notice first? What could you miss?",
  verify:"Which source would you trust here, and why?",
  compute:"How did you set up the calculation? Include the units.",
  decide:"What would change your decision? What would you say?"
};
function rationale(mark) {
  if(!mark?.note)return "";
  return `<blockquote><span>Your reasoning</span>${esc(mark.note)}</blockquote>`;
}
function choices(q,m,locked,seed,i) {
  if(!q.options) {
    if(locked)return `<p class="trip-number">Your answer · <strong>${numberLabel(q,m.pick)}</strong></p>`;
    const last=m?.pick!=null?`<p class="trip-prev">Your last answer · ${numberLabel(q,m.pick)}</p>`:"";
    return `<form class="trip-math" novalidate>
      <label><input type="text" id="trip-input" autocomplete="off" inputmode="decimal" maxlength="14" aria-label="Answer in ${esc(q.unit)}" aria-describedby="trip-ask trip-error"><span>${q.unit}</span></label>
      <button type="submit" class="btn pri">Check</button>
      <div id="trip-error" role="alert"></div>
      </form>${last}`;
  }
  // Keep option order stable on a retry, on Back and across a reload.
  let code=(seed+1)*53+i*7919;
  const list=shuffle(q.options.map((_,j)=>j),()=>{code=(Math.imul(code,1664525)+1013904223)>>>0;return code/4294967296;});
  return `<div class="trip-options" role="group" aria-labelledby="trip-ask">${list.map((j,n)=>{
    const o=q.options[j], selected=j===m?.pick;
    const state=selected?(o.ok?"right":"wrong"):"";
    return `<button type="button" class="${state}" data-pick="${j}" ${locked?"disabled":""}>
      <span>${state==="right"?"✓":state==="wrong"?"×":"ABCD"[n]}</span>${esc(o.text)}</button>`;
  }).join("")}</div>`;
}
function feedback(q,m,locked,last,id) {
  if(locked)return `<div class="trip-reply" role="status" tabindex="-1">
    <strong>${independent(q,m)?"That works.":m.help?"Worked through together.":"Good correction."}</strong>
    <p>${esc(explain(q,m.pick))}</p>${rationale(m)}${source(q)}</div>
    ${primary(last?"See debrief":"Continue","trip-next")}`;
  const missed=m?.pick!=null;
  const hint=q.options?q.options.find(o=>o.ok):null;
  const help=`<p>${hint?`<b>${esc(hint.text)}</b> ${esc(hint.why)}`:esc(q.why)}</p>`;
  if(m?.help)return `<div class="trip-reply worked" role="status" tabindex="-1"><strong>Worked example</strong>
    ${missed&&q.options?`<p>${esc(explain(q,m.pick))}</p>`:""}${help}${source(q)}</div>`;
  return (missed?`<div class="trip-reply retry" role="status" tabindex="-1"><strong>Check again.</strong>
    <p>${esc(retryHint(id,q,m.pick))}</p>
    </div>`:"")+
    `<button type="button" class="trip-hint" id="trip-help">Show worked example</button>`;
}
function review(s,plan) {
  const score=results(s,plan);
  const due=s.due<=Date.now();
  const revisit=plan.steps.find((q,i)=>!independent(q,s.marks[i])&&lookup(q.practice));
  const practice=lookup(revisit?.practice);
  return `<section class="trip-finish">
    <div class="trip-figure">${plan.end.picture?picture(plan.end.picture):exhibit(routeImage(plan.route,plan.end),228)}</div>
    <div><span class="label">${s.previous?"Follow-up debrief":"Trip debrief"} · ${zulu(plan.end.time)}</span>
    <h2 tabindex="-1">${esc(plan.outcome)}</h2><p>${esc(plan.lesson)}</p>
    ${primary(due?"Fly the new chart":"Try a different version","trip-restart")}
    <p class="trip-small">${due?"Your follow-up flight is ready. You’ll get a different chart and new numbers.":"Next follow-up "+reviewTime(s.due)+". Practicing early keeps that date."}</p></div></section>
    <section class="trip-results"><h3>On your own</h3>
    <p>First answers without a worked example. Each decision is counted separately.</p>
    <dl>${Object.entries(abilities).map(([key,name])=>{
      const [n,total]=score[key], then=s.previous?.[key];
      return `<div><dt>${name}</dt><dd>${n} <span>/ ${total}</span>${then?`<small>Previously ${then.join(" of ")}</small>`:""}</dd></div>`;
    }).join("")}</dl>
    ${practice?`<a class="trip-focus" href="#/flight/checks/${practice.id}">Next skill check · ${practice.name} →</a>`:""}
    </section>
    <div class="trip-log">${plan.steps.map((q,i)=>{
      const m=s.marks[i];
      return `<details><summary><span>${pad(i+1)} · ${esc(q.title)}</span><b>${independent(q,m)?"First try":m.help?"With help":"Corrected"}</b></summary>
        <div><p>${esc(q.ask)}</p>
        ${m.first!==m.pick?`<p>First answer · ${esc(description(q,m.first))}</p>`:""}
        <strong>${esc(description(q,m.pick))}</strong>
        ${rationale(m)}<p>${esc(explain(q,m.pick))}</p>${source(q)}
        <button type="button" class="btn" data-review="${i}">See the evidence</button></div></details>`;
    }).join("")}</div>`;
}

export async function prepareTrips(id,action) {
  const make=await loadTrip(id);
  return main=>{
    const root=document.createElement("div");
    root.className="page flight-lab trip-lab";
    main.append(root);
    if(!make)return shelf(root);
    const meta=tripInfo(id);
    let s=resumeTrip(id,make);
    if(action==="review" && s.finished && s.due<=Date.now()) s=newTrip(s);
    const keep=()=>writeTrip(id,s);
    const find=sel=>root.querySelector(sel);
    keep();
    function restart() {
      if(!s.finished && s.marks.length && !confirm("Restart this trip with new conditions? This replaces the current attempt. Other trips and your course stay saved."))return;
      s=newTrip(s);
      keep();
      draw("turn");
    }
    function draw(focus="",peek=null,tab=0) {
      const plan=itinerary(make,s), r=plan.route;
      const recap=!!s.finished&&peek==null;
      const i=peek??s.i;
      const q=plan.steps[i];
      root.innerHTML=`<div class="trip-tools">${back}
        <h1>${meta.title}</h1>${recap?"":peek!=null?' <button id="trip-return">Debrief →</button>':
          '<button type="button" id="trip-restart">↻ Restart</button>'}</div>`;
      const focusTitle=()=>{
        find("h2").focus({preventScroll:true});
        if(focus) (recap?root:find(".trip-rule")).scrollIntoView({block:"start"});
      };
      if(recap) {
        root.insertAdjacentHTML("beforeend",review(s,plan));
        root.querySelectorAll("[data-review]").forEach(b=>b.onclick=()=>draw("turn",+b.dataset.review));
        find("#trip-restart").onclick=restart;
        if(focus)focusTitle();
        return;
      }
      const m=s.marks[i], locked=isRight(q,m?.pick);
      const {time,position,phase,fuel}=q.where;
      const names=q.evidence.map(e=>e.tab).concat("Map");
      root.insertAdjacentHTML("beforeend",`<div class="trip-rule" aria-hidden="true">${plan.steps.map((_,n)=>
        `<i class="${n===i?"active":n<s.i?"past":""}"></i>`).join("")}</div>
        <div class="trip-position"><span>${esc(r[position])} · ${esc(phase)}</span>
          <span>${q.where.tail??plan.tail} · ${zulu(time)}${fuel!=null?" · "+gal(fuel):""}</span></div>
        <div class="trip-stage">
          <div class="trip-story">
            <span class="label">${i+1} / ${plan.steps.length} · ${abilities[q.ability]}</span>
            <h2 tabindex="-1">${esc(q.title)}</h2>
            <p>${esc(q.story)}</p>
          </div>
          <section class="trip-evidence" aria-label="Flight records">
            <div class="trip-tabs" role="group" aria-label="Evidence">${names.map((name,j)=>
              `<button type="button" data-doc="${j}" aria-pressed="${tab===j}">${esc(name)}</button>`).join("")}</div>
            <div class="trip-page" aria-live="polite">${panel(r,q.where,q.evidence[tab])}</div>
          </section>
          <section class="trip-question" aria-labelledby="trip-ask">
            <h3 id="trip-ask">${esc(q.ask)}</h3>
            ${choices(q,m,locked,s.seed,i)}
            ${!locked?`<details class="trip-thought" ${m?.note?"open":""}><summary>Jot down your reasoning</summary><label>
              ${prompts[q.ability]} <span>Optional · Saved locally, ungraded</span>
              <textarea rows="3" maxlength="480">${esc(m?.note||"")}</textarea></label></details>`:""}
            ${feedback(q,m,locked,i===plan.steps.length-1,id)}
            ${peek!=null?'<button class="btn" id="trip-log">Back to debrief</button>':""}
          </section>
        </div>
        <p class="trip-small">Training scenario · Fictional aircraft data, reports and locations. Use current information for real flights.</p>`);
      root.querySelectorAll("[data-doc]").forEach(b=>b.onclick=()=>{
        tab=+b.dataset.doc;
        root.querySelectorAll("[data-doc]").forEach(c=>c.setAttribute("aria-pressed",String(c===b)));
        find(".trip-page").innerHTML=panel(r,q.where,q.evidence[tab]);
      });
      if(peek!=null) {
        find("#trip-next").remove();
        find("#trip-return").onclick=find("#trip-log").onclick=()=>draw("turn");
      } else {
        find("#trip-restart").onclick=restart;
        if(locked) find("#trip-next").onclick=()=>{
          if(advance(s,plan)) { keep(); draw("turn"); }
        };
        else {
          function respond(pick) {
            if(!submit(s,q,pick))return;
            keep();
            draw("reply",null,tab);
          }
          root.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>respond(+b.dataset.pick));
          const form=find("form");
          if(form)form.onsubmit=e=>{
            e.preventDefault();
            const input=find("#trip-input");
            const value=input.value.trim().replace(/^(\d{1,3}),(\d{3})(?=\.|$)/,"$1$2");
            if(!/^(?:\d{1,7}(?:\.\d*)?|\.\d+)$/.test(value)){
              find("#trip-error").textContent="Enter a number without the units.";
              input.setAttribute("aria-invalid","true");
              input.focus();
              return;
            }
            respond(Number(value));
          };
          const hint=find("#trip-help");
          if(hint)hint.onclick=()=>{
            markFor(s,q).help=true;
            keep();
            draw("reply",null,tab);
          };
          find("textarea").oninput=e=>{
            markFor(s,q).note=e.target.value.slice(0,480);
            writeTrip(id,s,false);
          };
        }
      }
      if(focus==="turn")focusTitle();
      if(focus==="reply"){
        const reply=find(".trip-reply");
        reply.focus({preventScroll:true});
        if(reply.getBoundingClientRect().bottom>innerHeight-100||reply.getBoundingClientRect().top<85)
          reply.scrollIntoView({block:"nearest"});
      }
    }
    draw();
  };
}
