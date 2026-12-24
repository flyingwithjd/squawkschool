// One open-book rehearsal in the tool, the GL1 preflight and Flight Lab.
// There is no score. Opening a location is navigation, never evidence of inspection.
import { h, esc } from "../core/util.js?v=1b8537ec57";
import { rememberPanel } from "../core/skyhawk.js?v=1b8537ec57";
import { checklistStyle, checklistState, aircraft, readPhase, writePhase, selectedScenario, walkExample, nextWalk } from "../core/checklists.js?v=1b8537ec57";
import { book, emergencies, edition, scenarios, nextPhase, afh, gumpsRef } from "../../data/checklists/catalog.js?v=1b8537ec57";
import { plan, illustration, samples } from "./checklist-art.js?v=1b8537ec57";

const chevron = `<svg viewBox="0 0 16 16" aria-hidden="true" class="cl-v"><path d="m3 6 5 5 5-5"/></svg>`;
const check = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m2.5 8 4 4 7-8"/></svg>`;
const flag = `<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 16V2m0 1c4-3 7 3 12 0v8c-5 3-8-3-12 0"/></svg>`;
const reset = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3v5h5M3 8a7 7 0 1 1 2 7"/></svg>`;
const locator = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14"/></svg>`;
const trials = task => Array.isArray(task?.action) ? task.action.length : 1;
const two = n => String(n).padStart(2,"0");
const link = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
const action = (key,label,css="",attrs="") => `<button type="button" data-act="${key}" class="${css}" ${attrs}>${label}</button>`;
let serial=0;

export async function mount(host,opts={}){
  const id=opts.flow||"walk", walk=id==="walk", urgent=emergencies.includes(id);
  const standalone=!!opts.standalone;
  checklistStyle();
  const root=h("div",{class:"viz cl-book"+(walk?" cl-walk":"")+(urgent?" cl-urgent":"")});
  root.dataset.checklist=id;
  const uid="cl-"+(++serial);
  const loader=h("div",{class:"cl-loading",role:"status"},"Opening checklist…");
  host.append(loader);
  const make = walk ? (await import("../../data/checklists/preflight.js?v=1b8537ec57")).preflight :
    urgent ? (await import("../../data/checklists/emergency.js?v=1b8537ec57")).emergency :
    (await import("../../data/checklists/normal.js?v=1b8537ec57")).normal;
  if(!host.isConnected)return;
  const q=s=>root.querySelector(s);
  const phone=matchMedia("(max-width: 460px)");
  let walkIndex=0;
  const finding=opts.teaching && walk && opts.teachingFinding;
  const example=()=>opts.teaching ? (walkIndex || finding || 0) : walkExample(panel);
  let panel=aircraft(), variant, groups, state, sheet, opened, summary, mapOnly=false;
  let seen=0, answer="", error="", showList=false, expandWhy=false;
  let gumps=-1, zoom=-1;
  const gump = [
    ["Gas","Check fuel for landing and another circuit. Trace the selector to BOTH.","both"],
    ["Undercarriage","This Skyhawk has fixed landing gear. There is no gear handle or gear-down light to operate."],
    ["Mixture","Identify the red knob. Compare its position with the landing procedure for this airplane.","mixture"],
    ["Propeller","The propeller has fixed pitch. There is no separate propeller lever to move."],
    ["Seat belts & switches","Check every restraint, landing and taxi lights, autopilot and any other switches on the written list.","belts"]
  ];
  const initialCase=()=>opts.teaching?(scenarios[id]?.[0]?.[0]||""):selectedScenario(id,panel);
  function init(resume,choice=initialCase()){
    variant=choice;
    const glass=panel==="g";
    root.dataset.panel=panel;
    root.dataset.variant=variant;
    sheet=walk ? { groups:make(glass,example()),page:glass?124:82,
      intro:"Check the airplane’s stance, skin, surfaces and ground for leaks before you start. Keep everyone clear of the propeller. Stop and resolve discrepancies with your instructor." } : make(id,glass,urgent?variant:variant==="warm");
    groups=sheet.groups;
    const saved=opts.teaching ? null : readPhase(id,panel,variant);
    state=checklistState(groups,saved);
    summary=!!saved?.summary && (state.done.size===state.list.length || state.held.size>0);
    // A reset from the library also invalidates the old visit's cursor.
    if(finding && !walkIndex && state.list.some(l=>l.id===finding)){
      state.jump(finding);
    }else if(saved && resume?.id===id && resume.panel===panel && resume.variant===variant){
      state.jump(resume.active);
      summary=!!resume.summary && (state.done.size===state.list.length || state.held.size>0);
    }else if(opts.open && !resume){
      if(opts.open==="review" && state.held.size){summary=true}
      else if(state.list.some(l=>l.id===opts.open)){state.jump(opts.open);summary=false}
    }else if(walk && !saved && resume?.flow==="walk" && Number.isInteger(resume.step)){
      // Old visits saved the station alone. Never infer any completed checks.
      state.area(resume.step);
    }
    clearStep();
    gumps=-1;
    opened=new Set([state.item().station]);
    if(saved?.active===state.item().id && !state.done.has(saved.active) && !state.issues.has(saved.active)){
      const t=state.item().task;
      if(Number.isInteger(saved.seen) && saved.seen>0 && saved.seen <= (t?.kind==="do"?t.actions.length-1:t?.kind==="inspect"?trials(t):0))seen=saved.seen;
    }
    root.innerHTML=`<div class="cl-bar">
      ${action("list",locator+"<span><span>Check</span>list</span>"+chevron,"cl-list-btn",`aria-label="Checklist" aria-controls="${uid}-lines" aria-expanded="false"`)}
      <div class="cl-count"></div>
      <div class="cl-tools">
        ${scenarios[id]?`<label class="cl-select"><select class="cl-temp" aria-label="${id==="start"?"Engine condition":"Study scenario"}">
          ${scenarios[id].map(([v,label])=>`<option value="${v}">${esc(label)}</option>`).join("")}</select></label>`:""}
        <label class="cl-select"><select class="cl-panel" aria-label="Aircraft panel"><option value="r">Round gauges</option><option value="g">G1000</option></select></label>
        ${action("reset",reset+"<span>Reset</span>","cl-restart",'aria-label="Reset this checklist" title="Reset this checklist"')}
      </div></div>
      <div class="cl-meter" aria-hidden="true"><i></i></div>
      <div class="cl-reset" hidden>
        <span>Clear all checks and flags for this checklist?</span>
        ${action("cancel","Keep progress") + action("clear","Start over","cl-danger")}</div>
      ${urgent?`<div class="cl-alert"><strong>Emergency study only</strong> ${esc(sheet.intro)}</div>`:""}
      ${id==="preland"?`<div class="cl-gumps"></div>`:""}
      <div class="cl-work">
        <div class="cl-index" id="${uid}-lines">
          <div class="cl-list-top"><span>Checklist</span>${action("fold","All sections","cl-small")}</div>
          <div class="cl-scroll" role="region" aria-label="Checklist sections" tabindex="0"></div>
        </div>
        <div class="cl-focus" tabindex="-1"></div>
      </div>
      <div class="cl-bottom">
        <details class="cl-source"><summary>Using this checklist & sources ${chevron}</summary>
        <p>Choose any line to see how to do it. Say the expected result, perform the illustrated check and verify what you find. Flag interruptions or discrepancies. ${opts.teaching ? "These practice marks clear when you leave this view." : "Marks save your study progress on this device and never mean the aircraft is cleared to fly."}</p>
        <p>${urgent?"Fly the airplane first. The immediate action groups follow the bold items in this example. Learn your airplane’s immediate actions with an instructor.":esc(sheet.intro)}</p>
        <p>Original study examples based on the Cessna 172S ${link(edition[panel].url+"#page="+sheet.page,edition[panel].manual+" §"+(urgent?"3":"4"))}
        and the FAA ${link(afh,"Airplane Flying Handbook")}.${id==="preland"?" "+link(gumpsRef,"GUMPS memory aid"):""}${walk?" See also the handbook’s fuel system in §7, servicing in §8 and "+(opts.embedded?"aircraft records":"<a href='#/lesson/gl1/papers'>aircraft records</a>")+".":""}</p>
        <p>Ground study only. These examples are simplified and include additional instructor prompts. Use your airplane’s current handbook, supplements and checklist in flight.</p></details>
        ${!standalone && !opts.embedded?`<a href="#/procedures/${id}">Open in Checklists ↗</a>`:`<span class="cl-scope">Training only · ${esc(edition[panel].manual)}</span>`}
      </div>
      <span class="cl-live" role="status" aria-atomic="true"></span>`;
    q(".cl-panel").value=panel;
    panelLabel();
    if(scenarios[id])q(".cl-temp").value=variant;
    buildList();
    paintGumps();
    update();
  }
  function save(){
    if(opts.teaching)return;
    const packet={...state.pack(summary),seen};
    writePhase(id,panel,variant,packet);
    opts.onProgress?.({id,panel,variant,active:packet.active,summary});
  }
  function clearStep(){
    seen=0;zoom=-1;answer=error="";showList=mapOnly=expandWhy=false;
  }
  function buildList(){
    q(".cl-scroll").innerHTML=groups.map(({title,items},i)=>`<div class="cl-section">
      <button type="button" data-group="${i}" aria-controls="${uid}-g${i}" class="cl-group-toggle">
        <span class="cl-num">${two(i+1)}</span><span>${esc(title)}</span><span class="cl-section-progress"></span>${chevron}</button>
      <div class="cl-lines" id="${uid}-g${i}">${items.map(line=>`<button type="button" data-line="${line.id}" class="cl-line">
        <span class="cl-status" aria-hidden="true"></span><span class="cl-name">${esc(line.name)}</span>
        <i></i><span class="cl-response">${esc(line.response)}</span></button>`).join("")}</div>
      </div>`).join("");
    q(".cl-list-top [data-act=fold]").hidden=groups.length===1;
  }
  function visibleLine(){
    const sc=q(".cl-scroll"), row=q(".cl-line[aria-current]");
    if(!row || !row.offsetHeight || !sc.clientHeight)return;
    const box=sc.getBoundingClientRect(), line=row.getBoundingClientRect();
    const head=row.closest(".cl-section").firstElementChild.getBoundingClientRect();
    const margin=head.height+4;
    if(line.top<box.top+margin || line.bottom>box.bottom-4)
      sc.scrollTop+=line.top-box.top-Math.max(margin,sc.clientHeight*.32);
  }
  function updateList(follow){
    root.classList.toggle("cl-open",showList);
    q(".cl-list-btn").setAttribute("aria-expanded",String(showList));
    const fold=q("[data-act=fold]");
    fold.textContent=opened.size?"Collapse all":"Expand all";
    for(const [i,el] of root.querySelectorAll(".cl-section").entries()){
      const {items}=groups[i];
      const n=items.filter(l=>state.done.has(l.id)).length;
      const flagged=items.some(l=>state.held.has(l.id));
      el.classList.toggle("is-complete",n===items.length);
      el.classList.toggle("is-current",!summary && state.item().station===i);
      el.firstElementChild.setAttribute("aria-expanded",String(opened.has(i)));
      el.querySelector(".cl-section-progress").innerHTML=(flagged?flag:"")+n+" / "+items.length;
      el.lastElementChild.hidden=!opened.has(i);
      for(const [j,line] of el.querySelectorAll(".cl-line").entries()){
        const {id:key,name,response}=items[j];
        const now=key===state.item().id && !summary;
        const done=state.done.has(key), held=state.held.has(key);
        if(now)line.setAttribute("aria-current","step");else line.removeAttribute("aria-current");
        line.classList.toggle("is-held",held);
        line.classList.toggle("is-done",done);
        line.firstElementChild.innerHTML=held?flag:done?check:"";
        line.setAttribute("aria-label",name+", "+response+(held?", flagged":done?", checked":""));
      }
    }
    if(follow)visibleLine();
  }
  function paintGumps(){
    if(id!=="preland")return;
    const selected=gump[gumps];
    q(".cl-gumps").innerHTML=`<div><span class="label">GUMPS</span>
      ${gump.map(([name],i)=>`<button type="button" data-letter="${i}" aria-pressed="${i===gumps}" aria-label="${"GUMPS"[i]+" · "+name}">${"GUMPS"[i]}</button>`).join("")}
      <span>Memory aid</span></div>
      ${selected ? `<p><b>${selected[0]}</b> · ${selected[1]} ${selected[2]?action("match","Show on checklist →","cl-small"):""}</p>` :
      "<p>Open a letter to compare it with this 172S. Always finish the written list.</p>"}`;
  }
  function totals(){
    const done=state.done.size,total=state.list.length,n=state.held.size;
    q(".cl-count").innerHTML=`<span><b>${done}</b> / ${total}<span> checked</span></span>
      ${n?action("review",flag+" "+n+"<span> flagged</span>","cl-held",'aria-label="Review '+n+' flagged items"'):""}`;
    q(".cl-meter i").style.width=(100*done/total)+"%";
  }
  function overview(){
    const complete=state.done.size===state.list.length, held=state.list.filter(l=>state.held.has(l.id));
    const target=sheet.follow || nextPhase(id);
    const findings=complete?state.list.filter(l=>state.findings.has(l.id)):[];
    const first=state.list.find(l=>!state.done.has(l.id) && !state.held.has(l.id));
    return `<div class="cl-end"><span class="label">${esc(book[id].title)}</span>
      <h2>${complete?"Rehearsal complete":held.length?"Flagged for review":"Continue your checks"}</h2>
      <p>${complete && sheet.debrief?esc(sheet.debrief):complete?"You’ve worked through each line in this training example. This is a study record only.":held.length?"Open each flagged item. Resolve discrepancies with your instructor before any real flight.":"Pick up at the first open item or choose a different section."}</p>
      ${held.map(l=>`<button type="button" class="cl-flag-row" data-jump="${l.id}">${flag} ${esc(l.area)} · ${esc(l.name)} <span>→</span></button>`).join("")}
      ${findings.length?`<details class="cl-discuss">
        <summary>Findings to discuss (${findings.length}) ${chevron}</summary>
        <p>Explain each finding to your instructor. A clear example in this exercise never clears an actual discrepancy.</p>
        ${findings.map(l=>`<div><strong>${esc(l.area)} · ${esc(l.name)}</strong>
          <p>${esc(l.task.bad)}</p><p>${esc(l.task.reason)}</p></div>`).join("")}
      </details>`:""}
      <div class="cl-finish">
        ${first?action("continue","Continue checks →","cl-primary"):""}
        ${complete && target && standalone?`<a class="cl-primary" href="#/procedures/${target}">Next · ${esc(book[target].title)} →</a>`:""}
        ${complete?action("clear",walk?"Run again · new examples":"Run again",!target||!standalone?"cl-primary":""):""}
        ${!complete?action("return","Back to item"):""}
        ${complete && standalone?`<a href="#/procedures${urgent?"/emergencies":""}">All checklists</a>`:""}
      </div></div>`;
  }
  function controls(line){
    const {task,id:key}=line, checked=state.done.has(key), issue=state.issues.has(key);
    const another=task?.kind==="inspect"&&checked;
    if(issue){
      const again=id==="afterland"&&key==="clear"?"Taxi clear & recheck":
        id==="taxi"&&key==="hold"?"Ask tower & recheck":"Try a new example";
      return action("fresh",again+" →","cl-primary")+action("skip","Review later");
    }
    if(checked)return action("next",state.done.size===state.list.length?"Finish →":"Next check →","cl-primary")+
      (another?action("fault","Compare example"):action("undo","Undo"));
    if(!task)return action("confirm",urgent?"Reviewed · next →":"Checked & next →","cl-primary");
    if(task.kind==="inspect")return seen<trials(task)?action("do",esc(Array.isArray(task.action)?task.action[seen]:task.action),"cl-primary"):
      task.labels.map((name,i)=>action("answer",esc(name),"cl-choice",`data-answer="${i}"`)).join("");
    if(task.kind==="set")return task.positions.map((name,i)=>action("set",esc(name),"cl-choice",`data-index="${i}"`)).join("");
    return action("do",esc(task.actions[seen]),"cl-primary");
  }
  // The two comparisons share the same indicated quantity. If the
  // left indication is still low, "agrees" is wrong even with ample fuel.
  const lowLeft=key=>key==="llevel"&&!!state.samples.gauges;
  function focusCard(){
    if(summary)return overview();
    const line=state.item(), {id:key,task,area,station,name,response,how,why}=line;
    const checked=state.done.has(key), held=state.held.has(key), issue=state.issues.has(key);
    const sampled=issue||checked||seen>=(task?.kind==="inspect"?trials(task):1);
    const defect=!!state.samples[key];
    const observed=task?.kind==="inspect" && sampled;
    const status=checked?"Checked":issue?"Needs attention":held?"Flagged":"";
    const step=state.list.indexOf(line);
    const last=task?.kind==="do" && seen && !checked ? task.actions[seen-1] : "";
    const desc=observed&&lowLeft(key)?
      "Visual check "+(defect?12:18)+" usable gal. The left gauge reads nearly empty. Plan calls for 16 gal on this side.":
      observed?(defect?task.bad:task.good):how;
    const count=walk?`Station ${station+1} of ${groups.length}`:`Item ${step+1} of ${state.list.length}`;
    const stage=observed?trials(task):checked && task?.kind==="do"?task.actions.length:seen;
    const tray=line.part==="sample" && observed;
    const diagram=tray?samples(line,defect,zoom):illustration(line,{
      seen:stage,checked,sampled,fault:(sampled||seen>0||line.part==="gauges")&&defect,
      lowLeft:lowLeft(key),answer,panel,flow:id,variant
    });
    return `<div class="cl-detail">
      <div class="cl-kicker"><span class="label">${count} · ${esc(area)}</span>
       ${walk?action("map",mapOnly?"Close-up":"Walk route","cl-map-button",`aria-pressed="${mapOnly}"`):""}</div>
      <div class="cl-brief"><h2>${esc(name)}</h2><span>${esc(response)}</span></div>
      <div class="cl-art ${walk?"has-map":""} ${mapOnly?"map-only":""}">
        ${walk?plan(groups,state):""}${diagram}
      </div>
      <div class="cl-instruction">
        ${status?`<span class="cl-verdict ${checked?"is-done":""}">${checked?check:flag} ${status}</span>`:""}
        ${last?`<span class="cl-verdict is-done">${check} ${esc(last)}</span>`:""}
        <p>${esc(desc)}${tray && zoom<0 && !checked && !issue?'<span class="cl-magnify"> Select a cup for a closer look.</span>':""}</p>
        ${error||issue?`<p class="cl-warning">${esc(issue?task.reason:error)}</p>`:""}
      </div>
      <div class="cl-work-buttons">${controls(line)}</div>
      <div class="cl-actions">
        ${action("previous","← Back","",step===0?"disabled":"")}
        ${action("why","Why this matters "+chevron,"cl-why-toggle",`aria-expanded="${expandWhy}"`)}
        ${!issue?action("flag",flag+(held?"Unflag":"Flag & skip"),held?"is-held":"",`aria-pressed="${held}"`):""}
      </div>
      <div class="cl-why" ${expandWhy?"":"hidden"}>${esc(why)}</div>
    </div>`;
  }
  function update(follow=true){
    if(walk){
      // The lesson's Read button should return to the passage for this check.
      const {id,station}=state.item();
      root.dataset.reading=["rtire","ltire","nosewheel"].includes(id)?"gear":
        ["drains","oil"].includes(id)?"fuel":
        ["cabin","tail","surface","fuel","nose","fuel","fuel","surface"][station];
    }
    totals();
    updateList(follow);
    q(".cl-focus").innerHTML=focusCard();
  }
  function move(fn){
    fn();
    clearStep();
    // Follow the next station in compact mode. Preserve an expanded list
    // while the student moves between lines or opens a flagged check.
    if(opened.size>1)opened.add(state.item().station);
    else opened=new Set([state.item().station]);
    if(!summary && state.item().task?.kind==="inspect" && state.issues.has(state.item().id))seen=trials(state.item().task);
  }
  function advance(){
    summary=!state.next();
  }
  // A choice can fail without losing a pending inspection or clearing a flag.
  function perform(act,b){
    const line=state.item(), key=line.id, task=line.task;
    error="";
    switch(act){
      case "previous": move(()=>state.jump(state.list[state.list.indexOf(line)-1]?.id));break;
      case "next":
      case "skip": move(advance);break;
      case "continue": move(()=>{summary=false;state.jump(state.list.find(l=>!state.done.has(l.id)&&!state.held.has(l.id))?.id)});break;
      case "return": move(()=>{summary=false});break;
      case "confirm": state.mark("done"); move(advance);break;
      case "do":
        mapOnly=false;
        seen++;
        if(task.kind==="do" && seen===task.actions.length)state.mark("done");
        break;
      case "answer":{
        if(seen<trials(task))break;
        if(lowLeft(key)){
          if(b.dataset.answer==="1"){
            state.mark("held");
            choose("gauges");
            seen=trials(state.item().task);
          }else error="The left gauge still reads nearly empty. Resolve the disagreement before accepting this tank.";
          break;
        }
        const bad=!!state.samples[key];
        if((b.dataset.answer==="1")!==bad){
          error=bad ? task.reason+" Identify the finding to flag it." : "Look again. "+task.good+" Compare it with the expected result above.";
        }else state.mark(bad?"issue":"done");
        break;
      }
      case "set":
        mapOnly=false;
        answer=task.positions[+b.dataset.index];
        if(answer!==task.target)error="You selected "+answer+". "+line.how;
        else state.mark("done");
        break;
      case "fresh":
      case "fault":
        // Comparing a low indication invalidates an earlier agreement.
        if(act==="fault"&&key==="gauges"&&state.done.delete("llevel"))state.held.add("llevel");
        state.sample(act==="fault");
        seen=0;zoom=-1;break;
      case "undo": state.mark("open");seen=0;answer="";break;
      case "flag":
        if(state.held.has(key))state.mark("open");
        else {state.mark("held");move(advance)}
        break;
      case "review": summary=true;showList=false;break;
      case "match": choose(gump[gumps][2]);break;
      case "clear":
        if(walk){
          if(opts.teaching) walkIndex++;
          else nextWalk(panel);
          groups=make(panel==="g",example());
        }
        opened=new Set();
        state=checklistState(groups);
        summary=false;
        move(()=>{});
        q(".cl-reset").hidden=true;
        break;
      default:return;
    }
    save();
    update();
  }
  function choose(key){
    move(()=>{state.jump(key);summary=false});
  }
  function focusResult(target,keyboard){
    if(keyboard)target?.focus({preventScroll:true});
  }
  function exposeCard(){
    const top = Math.max(document.querySelector(".top")?.getBoundingClientRect().bottom||0,
      document.querySelector(".prog")?.getBoundingClientRect().bottom||0)+6;
    const bar=document.querySelector("nav.nav");
    const bottom=(bar && getComputedStyle(bar).position==="fixed"?bar.getBoundingClientRect().top:innerHeight)-6;
    const card=q(".cl-focus").getBoundingClientRect();
    if(!card.height)return;
    const target=q(mapOnly?".cl-art":".cl-work-buttons");
    const end=target?.getBoundingClientRect().bottom||card.bottom;
    if(card.top<top-2 || end>bottom+2){
      const start=root.getBoundingClientRect().top;
      // Scroll only as far as necessary on the first interaction. If the
      // header is already out of sight, bring it back with the active item.
      const first=end-start<=bottom-top ? start : card.top;
      const dy=card.top<top-2?first-top:Math.min(end-bottom+8,Math.max(0,first-top));
      if(Math.abs(dy)>2)window.scrollBy({top:dy,behavior:"instant"});
    }
  }
  function clicked(e){
    const b=e.target.closest("button,[data-station]");
    if(!b||b.disabled||!root.contains(b))return;
    const keyboard=e.detail===0;
    const {act,station,line,jump,group,letter}=b.dataset;
    if(act==="reset"||act==="cancel"){
      const ask=q(".cl-reset");
      ask.hidden=act==="cancel"||!ask.hidden;
      focusResult(q(ask.hidden?".cl-restart":"[data-act=cancel]"),keyboard);
      return;
    }
    q(".cl-reset").hidden=true;
    if(act==="list" || act==="fold" || group!=null){
      if(act==="list"){
        showList=!showList;
        if(showList)opened.add(state.item().station);
      }else if(act==="fold"){
        opened=opened.size?new Set():new Set(groups.map((_,i)=>i));
      }else{
        const n=+group;
        if(opened.has(n))opened.delete(n); else opened.add(n);
      }
      updateList(act==="list");
      if(group!=null){
        const sc=q(".cl-scroll"),top=sc.getBoundingClientRect().top;
        const y=b.parentElement.getBoundingClientRect().top;
        if(opened.has(+group) || y<top)sc.scrollTop+=y-top;
      }
      if(act==="list")focusResult(showList?q(".cl-line[aria-current]")||q(".cl-group-toggle"):q(".cl-focus"),keyboard);
      return;
    }
    if(letter!=null){
      gumps=gumps===+letter?-1:+letter;
      paintGumps();focusResult(q(`[data-letter="${letter}"]`),keyboard);
      return;
    }
    if(b.hasAttribute("data-cup")){
      const previous=zoom;
      zoom=b.dataset.cup==="all"?-1:Number(b.dataset.cup);
      q(".cl-focus").innerHTML=focusCard();
      focusResult(q(`[data-cup="${zoom<0?previous:"all"}"]`),keyboard);
      return;
    }
    if(act==="why"){
      expandWhy=!expandWhy;
      b.setAttribute("aria-expanded",String(expandWhy));
      q(".cl-why").hidden=!expandWhy;
      if(expandWhy)q(".cl-why").scrollIntoView({block:"nearest",behavior:"instant"});
      return;
    }
    if(act==="map"){
      mapOnly=!mapOnly;
      q(".cl-focus").innerHTML=focusCard();
      focusResult(q(".cl-map-button"),keyboard);
      if(mapOnly)exposeCard();
      return;
    }
    if(line || jump || station!=null){
      if(station!=null)move(()=>{summary=false;state.area(+station)});
      else choose(line||jump);
      save();update();
    }else perform(act,b);
    const now=state.item();
    q(".cl-live").textContent=summary ? q(".cl-focus h2").textContent :
      now.area+", "+now.name+". "+now.response+". "+q(".cl-instruction").innerText;
    if(station!=null && q(".cl-plan")?.offsetWidth)focusResult(q(`[data-station="${station}"]`),keyboard);
    else if(line && getComputedStyle(q(".cl-list-btn")).display==="none")focusResult(b,keyboard);
    else focusResult(q(".cl-work-buttons button,.cl-finish a,.cl-finish button,.cl-flag-row")||q(".cl-focus"),keyboard);
    exposeCard();
  }
  root.addEventListener("click",clicked);
  root.addEventListener("change",e=>{
    const isPanel=e.target.matches(".cl-panel");
    if(!isPanel && !e.target.matches(".cl-temp"))return;
    const keyboard=e.target.matches(":focus-visible");
    if(isPanel){
      panel=e.target.value;
      if(!opts.teaching) rememberPanel(panel);
    }
    init({},isPanel?initialCase():e.target.value);save();
    focusResult(q(isPanel?".cl-panel":".cl-temp"),keyboard);
  });
  root.addEventListener("keydown",e=>{
    if(e.key==="Escape"){
      if(!q(".cl-reset").hidden){q(".cl-reset").hidden=true;q(".cl-restart").focus()}
      else if(showList){showList=false;updateList(true);q(".cl-list-btn").focus()}
      else if(mapOnly){q(".cl-map-button")?.click();q(".cl-map-button")?.focus()}
      return;
    }
    const g=e.target.closest("[data-station]");
    if(g && (e.key==="Enter"||e.key===" ")){
      e.preventDefault();if(!e.repeat)g.dispatchEvent(new MouseEvent("click",{bubbles:true}));
    }
  });
  loader.replaceWith(root);
  init(opts.resume);
  // Leave room for the flag count on small phones. Update the native option
  // outside ResizeObserver so resizing the toolbar never causes a resize loop.
  function panelLabel(){
    const opt=q('.cl-panel option[value="r"]');
    opt.textContent=phone.matches?"Analog":"Round gauges";
  }
  phone.addEventListener("change",panelLabel);
  const ro=new ResizeObserver(()=>{if(root.isConnected)visibleLine()});
  ro.observe(root);
  return {destroy(){ro.disconnect();phone.removeEventListener("change",panelLabel)}};
}
