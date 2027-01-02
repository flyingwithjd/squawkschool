import { h, shuffle } from "../core/util.js?v=026efb1c50";
import { navigate } from "../core/route.js?v=026efb1c50";
import { S, save } from "../core/store.js?v=026efb1c50";
import { visitState } from "../core/navigation.js?v=026efb1c50";
import { canAsk } from "../core/srs.js?v=026efb1c50";
import { SOLO_TITLE, offerResume } from "../core/kthist.js?v=026efb1c50";
import { reachedSet, isReached } from "../core/progress.js?v=026efb1c50";
import { QUESTIONS } from "../../data/catalog.js?v=026efb1c50";
import { ranges, groups, references } from "../../data/presolo.js?v=026efb1c50";
import { withExam } from "./practice.js?v=026efb1c50";

// Prefer fresh/due items. Sample one from each topic before repeating one,
// so having just read a single section can't turn this into a one-topic test.
export function drawSolo() {
  const reached=reachedSet(), now=Date.now();
  const pool=shuffle(Object.values(QUESTIONS));
  return shuffle(ranges.flatMap(([n,topics])=>{
    const set=pool.filter(q=>topics.includes(q.t)).map(q=>q.id);
    const used=new Set(), picked=[];
    for(const due of [true,false]){
      const available=set.filter(id=>canAsk(id,now)===due);
      const read=available.filter(id=>isReached(id,reached));
      for(const group of [read,available]){
        for(const id of group){
          const t=QUESTIONS[id].t;
          if(used.has(t))continue;
          used.add(t);
          picked.push(id);
        }
        if(picked.length>=n)return picked.slice(0,n);
      }
    }
    return picked.slice(0,n);
  }));
}

const clean=value=>typeof value==="string"?value.trim().replace(/\s+/g," "):"";
const record=value=>value&&typeof value==="object"&&!Array.isArray(value);
const code=(airport,plane)=>JSON.stringify([clean(airport).toUpperCase(),clean(plane).toUpperCase()]);
const name=({airport,plane})=>[clean(airport)||"Earlier notes",clean(plane)].filter(Boolean).join(" · ");
const any=sheet=>record(sheet?.ans)&&Object.values(sheet.ans).some(clean);

// Only upgrade a legacy airport when the worksheet is used. Retain even
// notes saved before the student filled in the airport name.
function workbook(){
  const state=S();
  const old=state.presolo;
  if(record(old?.sheets))return old;
  const airport=clean(old?.airport);
  const prior={airport,plane:"",ans:record(old?.ans)?old.ans:{}};
  return state.presolo={airport,plane:"",sheets:any(prior)?{[code(airport,"")]:prior}:{}};
}

function worksheet(host){
  const visit=visitState().solo??={open:[0]};
  const active=visit.selection||workbook();
  const section=h("section",{class:"solo-sheet card"});
  const airport=h("input",{type:"text",value:clean(active.airport),placeholder:"Name or identifier",maxlength:60,autocomplete:"off","aria-label":"Solo airport"});
  const aircraft=h("input",{type:"text",value:clean(active.plane),placeholder:"Optional",maxlength:48,autocomplete:"off","aria-label":"Make and model"});
  const saved=h("select",{"aria-label":"Saved worksheets"});
  const savedLabel=h("label",{class:"field"},h("span",{},"Saved worksheets"),saved);
  const inputs=h("div",{class:"solo-fields"},
    h("label",{class:"field"},h("span",{},"Solo airport"),airport),
    h("label",{class:"field"},h("span",{},"Make and model"),aircraft),savedLabel);
  const status=h("p",{class:"solo-count","aria-live":"polite"});
  const fields=h("div",{class:"solo-groups"});
  const print=h("button",{class:"btn",type:"button",onclick:()=>window.print()},"Print worksheet");
  const copy=h("section",{class:"solo-paper"});
  function printSheet(){
    copy.replaceChildren();
    for(const [idx,[title,items]] of groups.entries()){
      const part=h("section");
      if(idx%2===0)part.append(h("header",{},h("strong",{},"Squawk School · Pre-solo notes"),
        h("span",{},visit.selection.airport?name(visit.selection):"Airport _____________________")),
        h("p",{},"Study worksheet only. Check current information with your instructor before flight."));
      part.append(h("h2",{},title));
      items.forEach(([i,q,src])=>{
        part.append(h("div",{},h("strong",{},q),h("span",{},src),h("p",{"data-note":i},notes[i].value)));
      });
      copy.append(part);
    }
  }
  section.append(h("div",{class:"solo-header"},h("h2",{},"Local worksheet"),status),
    h("p",{class:"dim"},"Use current sources for the airport where you’ll solo. Changing the airport or airplane opens separate notes in this browser."),inputs,
    h("div",{class:"solo-sources"},...references.map(([title,path])=>
      h("a",{href:"https://www.faa.gov/"+path,target:"_blank",rel:"noopener"},title," ↗"))),fields,print);
  const notes=[],counters=[];
  for(const [idx,[title,items]] of groups.entries()){
    const count=h("span",{class:"solo-count"});
    const block=h("details",{open:visit.open.includes(idx)},h("summary",{},
      h("span",{class:"solo-index"},"0"+(idx+1)),h("span",{},title),count));
    block.ontoggle=()=>{ visit.open=[...fields.children].flatMap((el,i)=>el.open?[i]:[]); };
    counters.push([count,items]);
    for(const [i,q,src,path,topic] of items){
      const text=h("textarea",{id:"solo-"+i,rows:2,placeholder:"Your notes","aria-describedby":"solo-src-"+i});
      const row=h("div",{class:"solo-row"},
        h("div",{},h("label",{for:text.id},q),h("p",{class:"dim",id:"solo-src-"+i},src),
          h("a",{href:"/lesson/"+path},topic," →")),text);
      block.append(row);
      notes[i]=text;
      text.oninput=()=>{
        // Read the current state on every edit. Another tab may have
        // replaced the store or opened a different airport in the meantime.
        const book=workbook(), {airport,plane}=visit.selection, key=code(airport,plane);
        const before=book.sheets[key];
        if(!record(before?.ans))book.sheets[key]={airport,plane,ans:{}};
        book.sheets[key].ans[i]=text.value;
        Object.assign(book,{airport,plane});
        save();
        updateStatus();
        copy.querySelector('[data-note="'+i+'"]').textContent=text.value;
      };
    }
    fields.append(block);
  }
  function updateStatus(){
    let filled=0;
    for(const [count,items] of counters){
      const n=items.filter(([i])=>notes[i].value.trim()).length;
      filled+=n;
      count.textContent=n+" / "+items.length;
      count.classList.toggle("filled",n===items.length);
    }
    const {airport,plane}=visit.selection;
    const msg=notes[0].disabled?"Enter an airport to take notes":name(visit.selection)+" · "+filled+" of "+notes.length+" answered";
    if(status.textContent!==msg)status.textContent=msg;
    const key=code(airport,plane);
    const sheets=Object.entries(workbook().sheets).filter(([,s])=>any(s));
    // No menu of half-typed airport codes. Only worksheets with notes
    // are choices. An old blank-name sheet remains selectable too.
    saved.disabled=!sheets.length;
    const signature=JSON.stringify(sheets.map(([id,s])=>[id,name(s)]));
    if(saved.dataset.list!==signature){
      saved.replaceChildren(h("option",{value:""},sheets.length?"Choose worksheet":"No notes yet"),
        ...sheets.map(([id,s])=>h("option",{value:id},name(s))));
      saved.dataset.list=signature;
    }
    saved.value=sheets.some(([id])=>id===key)?key:"";
  }
  function load(persist){
    const book=workbook();
    const selection=visit.selection={airport:clean(airport.value),plane:clean(aircraft.value)};
    const current=book.sheets[code(selection.airport,selection.plane)];
    for(const [i,field] of notes.entries()){
      const answer=current?.ans?.[i];
      field.value=typeof answer==="string"?answer:"";
      field.disabled=!selection.airport&&!any(current);
    }
    if(persist){ Object.assign(book,selection); save(); }
    updateStatus();
    printSheet();
  }
  airport.oninput=aircraft.oninput=()=>load(true);
  saved.onchange=()=>{
    if(!saved.value){airport.focus();updateStatus();return;}
    const sheet=workbook().sheets[saved.value];
    if(!sheet){updateStatus();return;}
    airport.value=clean(sheet.airport);
    aircraft.value=clean(sheet.plane);
    load(true);
  };
  host.append(section,copy);
  load(false);
}

export function presolo(host) {
  const p=h("div",{class:"page solo-page"});
  host.append(p);
  p.innerHTML=`<section class="hero"><div><span class="label">Pre-solo · 14 CFR 61.87(b)</span>
    <h1>Before your first solo</h1>
    <p>Prepare for your instructor’s test. Bring your local notes and any questions you still have.</p></div>
    <svg class="solo-map" aria-hidden="true" viewBox="0 0 290 154" fill="none">
      <g transform="translate(145 77) rotate(-13) scale(-1 1)">
        <path stroke="#405570" stroke-dasharray="2 6" d="M-119 0H116M0 -64V63"/>
        <circle r="70" stroke="#293a4b" stroke-dasharray="2 4"/>
        <path stroke="#688399" d="M-71 22H73V34H-71Z" fill="#1d3143"/>
        <path stroke="#98b8d4" d="M-66 28H68" stroke-dasharray="8 5"/>
        <path stroke="#98b8d4" d="M-67 24v8m3-8v8m129-8v8m3-8v8" stroke-width="1.75"/>
        <path stroke="#887339" d="M-61 34v10H41V34M9 34V44M-28 44v9H-6v-9"/>
        <path stroke="#ffc15f" d="M-78 28H-89Q-106 28-106 11V-19Q-106-36-89-36H89Q106-36 106-19V11Q106 28 89 28H78" stroke-width="1.5" stroke-dasharray="5 4"/>
        <path d="M-86 28l6-4v8Zm167 0 7-4v8ZM47-36l-7-4v8Z" fill="#ffcf70"/>
        <image href="/assets/skyhawk-overhead.webp" x="-49" y="-77" width="81" height="81" transform="rotate(90 -8 -36)"/>
      </g>
    </svg></section>
    <section class="solo-test card"><div><span class="label">30 questions · Untimed</span>
    <h2>Practice the written test</h2>
    <p>Practice rules, airport operations and handling a 172S. Includes unread material and scheduled reviews. Early correct answers don’t raise readiness.</p></div>
    <button type="button" class="btn pri arrow">Start the practice test</button></section>`;
  // Reading and printing the worksheet need no question text. Keep it
  // mounted until both the quiz and its results view are ready.
  let active;
  const start=p.querySelector(".solo-test button"), loadExtras=()=>import("./checks.js?v=026efb1c50");
  const begin=({session,queue},{savePractice})=>{
    const paper=h("div",{class:"page"});
    active=session(paper,{queue,mode:"exam",draftKey:"presolo",passMark:.8,title:"Pre-solo written (practice)",label:"Pre-solo written · practice",
      onExit:()=>navigate("/presolo"),onFinish:r=>savePractice(r,SOLO_TITLE,"presolo")});
    p.replaceWith(paper);
    window.scrollTo({top:0,behavior:"instant"});
  };
  start.onclick=withExam(()=>({queue:drawSolo()}),begin,loadExtras);
  offerResume(start,"presolo",{withExam,begin,loadExtras,noteIn:start.previousElementSibling,known:id=>Object.hasOwn(QUESTIONS,id)});
  worksheet(p);
  p.append(h("p",{class:"footer"},"These are study notes and practice questions. Your authorized instructor administers the required test and reviews each missed answer before solo. ",
    h("a",{href:"/lesson/gl11/presolo"},"Review the requirements →")));
  return ()=>active?.destroy();
}
