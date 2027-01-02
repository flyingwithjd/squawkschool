// The checklist is the primary activity. Existing panel and recall exercises
// have their own URLs, so returning from one restores the actual checklist.
import { visitState } from "../core/navigation.js?v=c2f8d58401";
import { h, esc } from "../core/util.js?v=c2f8d58401";
import { mountViz } from "../viz/index.js?v=c2f8d58401";
import { aircraft, checklistStyle, clearPhase, clearRehearsal, hasFlightProgress, lastPhase, readPhase, selectedScenario } from "../core/checklists.js?v=c2f8d58401";
import { rememberPanel } from "../core/skyhawk.js?v=c2f8d58401";
import { phases, alternatives, abnormal, emergencies, book, drills, normalPath, nextPhase, scenarios } from "../../data/checklists/catalog.js?v=c2f8d58401";

const home = "/procedures";
const footer = `<div class="footer">Ground study only. For flight, use the current checklist, approved handbook and supplements for your airplane with your instructor. <a href="/about">Sources and licenses</a></div>`;
const arrow = `<span aria-hidden="true">→</span>`;
const resetIcon = `<svg aria-hidden="true" viewBox="0 0 20 20"><path d="M3 3v5h5M3 8a7 7 0 1 1 2 7"/></svg>`;
const isEmergency = id => emergencies.includes(id);
function hub(p) {
  const visit=visitState();
  let panel=aircraft(), selected=visit.emergency===true;
  p.classList.add("cl-home");
  p.innerHTML = `<header class="cl-home-head">
    <div><span class="label acc">Cessna 172S · Ground study</span>
    <h1>Checklists</h1></div>
    <label class="cl-select"><span>Aircraft panel</span><select aria-label="Aircraft panel">
    <option value="r">Round gauges</option><option value="g">G1000</option></select></label>
  </header>
  <div class="cl-find find-groups"><div class="cl-tabs" role="group" aria-label="Checklist groups">
    <button type="button" data-group="normal">Normal flight</button>
    <button type="button" data-group="emergency">Emergencies</button></div>
    <label><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg>
    <input type="search" aria-label="Search checklists" placeholder="Search all checklists"></label>
  </div>
  <div class="cl-banner"></div>
  <dialog class="study-help cl-clear" aria-labelledby="cl-reset-heading" aria-describedby="cl-reset-scope cl-reset-note">
    <div class="study-body">
      <span class="label acc" id="cl-reset-scope"></span>
      <h2 id="cl-reset-heading"></h2>
      <p id="cl-reset-note"></p>
      <div class="cl-confirm-buttons">
        <button class="btn" type="button" data-no autofocus>Cancel</button>
        <button class="btn pri" type="button" data-yes>Reset</button>
      </div>
    </div>
  </dialog>
  <span class="cl-live" role="status"></span>
  <div class="cl-results"></div>
  <div class="cl-home-foot">
    <nav class="cl-related" aria-label="172S study references">
      <a href="/flight/cockpit">172S cockpit ${arrow}</a>
      <a href="/lesson/vs1">V-speeds ${arrow}</a>
      <a href="/lesson/gl5">Weight & balance ${arrow}</a>
    </nav>
    <button type="button" data-clear>Reset flight progress</button>
  </div>
  ${footer}`;
  const q=s=>p.querySelector(s);
  const search=q("input"),picker=q("select"),dialog=q(".cl-clear");
  picker.value=panel;
  search.value=visit.filter||"";
  const clean=s=>s.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  function banner(){
    const last=lastPhase(panel);
    const checked=key=>{
      const r=readPhase(key,panel);
      return !!r && r.done.length===r.total;
    };
    const first=normalPath.find(key=>!checked(key));
    const open=[...normalPath,"shortto","shortland","goaround"].find(key=>readPhase(key,panel)?.held.length);
    // Finish out-of-order work by going to the first unchecked phase.
    let id=last||"walk";
    if(checked(id))id=nextPhase(id);
    if(!id||checked(id))id=first;
    if(open)id=open;
    const record=id && readPhase(id,panel);
    const returning=record && record.done.length<record.total;
    const action=open?"Review flagged items":returning?"Resume checklist":last?"Open checklist":"Start preflight";
    const status=open?"Flagged for review":returning?"Continue":last?"Next phase":"Start here";
    q(".cl-banner").innerHTML=`<div class="cl-banner-copy">
      ${id?`<span class="label">${status}${record?" · "+record.done.length+" of "+record.total+" checked":""}</span>
      <h2>${esc(book[id].title)}</h2>
      <p>${open?"Revisit open checks before continuing this rehearsal.":id==="walk"?"Follow the checklist around the airplane. Inspect each part and flag anything that needs attention.":esc(book[id].hint)+"."}</p>
      <a class="btn pri" href="${home}/${id}${open?"/review":""}">${action} ${arrow}</a>`:
      `<span class="label">All ${normalPath.length} phases checked</span><h2>Normal flight complete</h2>
      <p>Revisit any step below or clear this panel’s progress for another rehearsal.</p>
      <button type="button" class="btn pri" data-new>New rehearsal ${arrow}</button>`}
    </div>
    <img src="/assets/skyhawk-side.webp" alt="" width="1260" height="420">`;
    if(!id)q("[data-new]").onclick=askReset;
  }
  function show(){
    const query=clean(search.value), words=query.split(" ");
    visit.filter=search.value;
    visit.emergency=selected;
    for(const tab of p.querySelectorAll("[data-group]")){
      tab.setAttribute("aria-pressed",String(!query && (tab.dataset.group==="emergency")===selected));
    }
    q(".cl-banner").hidden=!!query || selected;
    q("[data-clear]").hidden=selected||!!query||!hasFlightProgress(panel);
    let count=0;
    const sections=(groups,emergency)=>groups.map(([title,ids])=>{
      const rows=ids.map(id=>{
        const {title:name,hint,tags}=book[id];
        const text=clean([title,name,hint,tags,emergency?"emergency emergencies":""].join(" "));
        if(!words.every(word=>text.includes(word)))return "";
        count++;
        const variant=selectedScenario(id,panel);
        const rec=readPhase(id,panel,variant);
        const finished=rec?.done.length===rec?.total && !!rec;
        const code=normalPath.indexOf(id)+1;
        const label=finished?"Checked":rec?.held.length?rec.held.length+" flagged":
          rec?.done.length||rec?.seen?rec.done.length+" / "+rec.total:"";
        return `<div class="cl-entry">
          <a class="cl-link" href="${home}/${id}"${label?` aria-describedby="cl-progress-${id}"`:""}>
            ${code?`<span class="cl-no" aria-hidden="true">${String(code).padStart(2,"0")}</span>`:""}
            <span class="cl-link-name">${esc(name)}<span>${esc(hint)}</span></span>
            ${label?"":arrow}
          </a>
          ${label?`<div class="cl-progress">
            <span id="cl-progress-${id}" class="cl-stat ${finished?"is-done":rec.held.length?"is-held":""}">${label}</span>
            <button type="button" data-reset="${id}" data-variant="${variant}" aria-label="Reset ${esc(name)}" aria-haspopup="dialog">${resetIcon}Reset</button>
          </div>`:""}
        </div>`;
      }).join("");
      return rows?`<section class="cl-group"><h2 class="label">${esc(title)}</h2><div>${rows}</div></section>`:"";
    }).join("");
    const main=query||!selected ? sections(phases,false) : "";
    const extra=query||!selected ? sections(alternatives,false) : "";
    const urgent=query||selected ? sections(abnormal,true) : "";
    q(".cl-results").innerHTML=`<span class="cl-match" role="status">${!query?"":count?count+" matching checklist"+(count===1?"":"s"):"No matches. Try a phase, an aircraft part or GUMPS."}</span>
      ${main?`<div class="cl-directory">${main}</div>`:""}
      ${extra?`<div class="cl-other">${extra}</div>`:""}
      ${urgent?`<div class="cl-alert"><strong>Emergency study</strong> Rehearse on the ground with an instructor. In flight, use your aircraft’s emergency procedures.</div>
        <div class="cl-directory cl-emergency">${urgent}</div>`:""}`;
  }
  search.oninput=show;
  picker.onchange=()=>{panel=picker.value;rememberPanel(panel);banner();show()};
  for(const tab of p.querySelectorAll("[data-group]")){
    tab.onclick=()=>{selected=tab.dataset.group==="emergency";search.value="";show()};
  }
  function askReset(e){
    const trigger=e.target.closest("button");
    const {reset:id,variant:choice}=trigger.dataset;
    const variant=scenarios[id]?.find(([v])=>v===choice);
    const name=id?book[id].title:"Normal flight";
    q("#cl-reset-scope").textContent=[picker.selectedOptions[0].textContent,variant?.[1]].filter(Boolean).join(" · ");
    q("#cl-reset-heading").textContent=`Reset ${name}?`;
    q("#cl-reset-note").textContent=id
      ?"Clear the checks and flags for this checklist only. All other progress stays saved."
      :"Clear all normal flight checks and flags for this panel. Course and emergency progress stay saved.";
    q("[data-yes]").textContent=id?"Reset":"Reset flight";
    q("[data-yes]").onclick=()=>{
      dialog.close();
      if(id)clearPhase(id,panel,choice);
      else clearRehearsal(panel);
      banner();
      show();
      const target=q(id?`.cl-link[href="${home}/${id}"]`:".cl-banner a");
      target.focus({preventScroll:!!id});
      q(".cl-live").textContent=`${name} progress reset.`;
    };
    trigger.focus({preventScroll:true});
    dialog.showModal();
  }
  q(".cl-results").onclick=e=>{if(e.target.closest("[data-reset]"))askReset(e)};
  q("[data-clear]").onclick=askReset;
  q("[data-no]").onclick=()=>dialog.close();
  dialog.onkeydown=e=>e.stopPropagation();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  banner();
  show();
}
function activity(p,id,sub){
  const page=book[id], emergency=isEmergency(id), hand=id==="handprop";
  const drill=sub==="drill" && Object.hasOwn(drills,id);
  const back=drill?`<a class="proc-back" href="${home}/${id}">Return to checklist</a>`:`<a class="proc-back" href="${home}${emergency?"/emergencies":""}">${emergency?"All emergencies":"All checklists"}</a>`;
  const lesson=page.lesson?`<a class="proc-back" href="/lesson/${page.lesson}">In the lesson</a>`:"";
  const lab={runup:2,takeoff:3,landing:5,goaround:5}[id];
  const drillText=emergency?"Recall drill":"Cockpit drill";
  p.innerHTML=`<header class="cl-head">
    <div class="proc-bar">${back}<span class="label">172S · ${emergency?"Emergency study":"Ground study"}</span></div>
    <h1>${esc(page.title)}${drill?" · "+drillText:""}</h1>
  </header>
  <div class="proc-viz"></div>
  <nav class="proc-bar cl-related" aria-label="Related activities">
    ${!drill && drills[id]?`<a href="${home}/${id}/drill">${drillText} ${arrow}</a>`:""}
    ${lesson}
    ${lab!=null?`<a href="/flight/${lab}">Flight Lab</a>`:""}
    ${id==="runup"?'<a href="/flight/cockpit/mags">Try the magnetos</a>':""}
    ${id==="takeoff"?'<a href="/procedures/shortto">Short-field takeoff</a>':""}
    ${id==="landing"?'<a href="/procedures/shortland">Short-field landing</a>':""}
    ${["preland","landing","shortland"].includes(id)?'<a href="/procedures/goaround">Go-around</a>':""}
    ${emergency?'<a href="/procedures/emergencies">Emergency checklists</a>':""}
  </nav>${footer}`;
  const visit=visitState();
  const spec=hand ? {type:"mnemo",opts:{set:"handprop"}} :
    !drill ? {type:"checklist",opts:{flow:id,open:sub,standalone:true}} :
    emergency ? {type:"chairfly",opts:{drills:[drills[id]]}} :
    {type:"startflow",opts:{flow:id}};
  mountViz(p.querySelector(".proc-viz"),{type:spec.type,opts:{...spec.opts,resume:visit.flow,onProgress:value=>{visit.flow=value}}});
}
export function procedures(host,id,sub){
  checklistStyle();
  const p=h("div",{class:"page cl-page"});
  host.append(p);
  if(!id||id==="emergencies"){
    if(id==="emergencies" && visitState().emergency==null)visitState().emergency=true;
    return hub(p);
  }
  if(!Object.hasOwn(book,id)){
    p.innerHTML=`<h1>Checklist not found</h1><a class="btn" href="${home}">All checklists</a>`;
    return;
  }
  activity(p,id,sub);
}
