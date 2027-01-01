import {towerStations} from "./controller-voices.js?v=ab3aa35168";
import {validPilotVoice} from "./voice-info.js?v=ab3aa35168";
import {buildCallsign} from "./callsign.js?v=ab3aa35168";
import {horizon,rose} from "../../js/views/illustrations.js?v=ab3aa35168";
import {runwayPlan} from "../data/runways.js?v=ab3aa35168";
import { lessons } from "../data/decisions.js?v=ab3aa35168";
import { questions,startDrill,identificationRound,phoneticRound } from "./drills.js?v=ab3aa35168";
import { esc } from "../../js/core/util.js?v=ab3aa35168";
import {AIRPORTS,course,stages,journey} from "../data/directory.js?v=ab3aa35168";
import {practiceLibrary} from "./practice-library.js?v=ab3aa35168";
import {flightSelection} from "../data/selection.js?v=ab3aa35168";

export const {stageOf,nextFlight}=flightSelection(stages,course,journey);

export function welcome(store) {
  const mission=nextFlight(store);
  const resume=mission.id===store.resume?.id && store.mode!=="checkride";
  const complete=course.filter(m=>store.missions[m.id]?.done).length;
  const plan=runwayPlan(mission.airportId,resume?store.resume.runways:undefined);
  const field=AIRPORTS[resume && store.resume.airportId || mission.airportId];
  const label=resume?"Resume · Step "+(store.resume.stepIdx+1):complete===course.length?"Fly again":complete?"Up next":"Start here";
  return `<section class="rd-modes" aria-label="Training mode">
      <div role="group" aria-label="Training mode">
        ${[["learn","Learn"],["practice","Practice"],["checkride","Checkride"]].map(([id,name])=>
          `<button type="button" data-realism="${id}" aria-pressed="${store.mode===id}" aria-describedby="rd-realism-desc">${name}</button>`).join("")}
      </div>
      <p id="rd-realism-desc" aria-live="polite"></p>
    </section>
  <section class="rd-opening" aria-labelledby="next-title">
    <div class="rd-brief">
      <div class="label"><span class="rd-start-label">${label} · </span>${esc(field.name)} · ${esc(resume && store.resume.aircraft?.tail || mission.duration)}</div>
      <h2 id="next-title">${esc(plan.text(mission.title))}</h2>
      <p id="brief-copy">${esc(plan.text(mission.short))}</p>
    </div>
    <div class="rd-airframe" aria-hidden="true">${horizon()}${rose()}</div>
    <div class="btns rd-launch">
      <button class="btn pri arrow" id="launch">${resume?"Resume flight":"Start flight"}</button>
      <button class="btn" id="choose-flight" data-tab="0" aria-controls="school-course" aria-expanded="false">All flights</button>
      <span class="rd-count">${complete} of ${course.length} complete</span>
    </div>
  </section>
  ${audioSetup()}`;
}

export function stageBrowser(store) {
  const selected=stageOf(nextFlight(store));
  const name=s=>AIRPORTS[s.id]?.name || "Twin Star ↔ Regional";
  return `<section id="school-course" class="rd-course" aria-label="Flight course">
    <nav aria-label="Airport progression">
    ${stages.map((s,i)=>{
      const flights=course.filter(m=>s.lessons.includes(m.id));
      const done=flights.filter(m=>store.missions[m.id]?.done).length;
      return `<button type="button" data-stage="${s.id}" aria-controls="stage-${s.id}" aria-pressed="${selected===s}">
        <span class="rd-step-name"><span>${String(i+1).padStart(2,"0")} · ${s.type}</span><span>${done===flights.length?"✓ ":""}${done} / ${flights.length}</span></span>
        <strong>${esc(name(s))}</strong></button>`
    }).join("")}
    </nav>
    <label class="rd-stage-select">Training airport
      <select id="choose-stage">${stages.map((s,i)=>`<option value="${s.id}" ${s===selected?"selected":""}>${i+1} · ${esc(name(s))} · ${s.type}</option>`).join("")}</select>
    </label>
    ${stages.map(s=>{
      const ap=AIRPORTS[s.id];
      const freq=ap?.freqs;
      const runways=s.id==="KSQI"?"22R/C/L · 13L/R":s.id==="KSQR"?"28L/R":ap?.activeRunway;
      return `<section class="rd-group" id="stage-${s.id}" ${selected===s?"":"hidden"}>
        <div class="rd-apt-title"><h2>${s.title}</h2>
          <span class="mono">${ap?esc(ap.id+" · RWY "+runways+" · "+(freq.ctaf?"CTAF "+freq.ctaf.freq:"TWR "+freq.tower.freq)):"KSQT ↔ KSQR"}</span>
        </div>
        <p class="rd-group-desc">${s.desc}</p>
        <div class="rd-missions" data-group="${s.id}"></div>
      </section>`
    }).join("")}
  </section>`
}

export function randomPanel(store){
  return `<section class="rd-random" aria-labelledby="random-title">
    <div class="rd-random-copy">
      <h2 id="random-title">Random situation</h2>
      <p id="rd-level-desc" aria-live="polite"></p>
    </div>
    <label for="random-scope">Airport type
      <select id="random-scope">
        <option value="any">Either</option>
        <option value="nontowered">Non-towered</option>
        <option value="towered">Towered</option>
      </select>
    </label>
    <label for="scenario-level">Difficulty
      <select id="scenario-level" aria-label="Scenario difficulty" aria-describedby="rd-level-desc">
        <option value="easy">Easy</option>
        <option value="medium">Medium</option>
        <option value="hard">Hard</option>
      </select>
    </label>
    <button type="button" class="btn" id="random-situation" aria-label="Start random situation">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q3 0 5-4M14 9q2-3 4-3h3m-3-3 3 3-3 3"/></svg>
      Start random
    </button>
  </section>
  `;
}

function audioSetup(){
  return `<section class="rd-asr" data-phase="checking" aria-labelledby="pilot-title">
    <svg class="rd-wave" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
      <path d="M3 16v4m5-10v16m5-21v26m5-18v10m5-16v22m5-17v12m5-8v4"/>
      <g stroke-linejoin="round"><circle cx="18" cy="18" r="14"/><path d="m11.5 18 4 4 9-9"/></g>
    </svg>
    <div class="rd-asr-copy">
      <div role="status" aria-live="polite">
        <strong id="pilot-title">Voice pack</strong>
        <p id="pilot-status">Checking this device…</p>
      </div>
      <div class="rd-transfer" hidden>
        <progress id="pilot-progress" aria-label="Speech recognition download" max="100"></progress>
        <span aria-hidden="true"></span>
      </div>
      <div id="mic-status" role="status"></div>
    </div>
    <button type="button" id="pilot-asr" title="Download the voice pack for on-device speech recognition" aria-describedby="pilot-status" disabled>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>
      </svg>
      <span>Add voice · 58 MB</span>
    </button>
    <button type="button" id="mic-test" hidden>Test mic</button>
  </section>
`;
}

function finder(id,label){
  return `<div class="rd-finder">
    <input type="search" id="${id}-search" placeholder="Search ${label}" aria-label="Search ${label}" autocomplete="off">
    <select id="${id}-field" aria-label="Filter ${label} by airport">
      <option value="">All airports</option>
      ${stages.filter(s=>AIRPORTS[s.id]).map(s=>`<option value="${s.id}">${esc(AIRPORTS[s.id].name)}</option>`).join("")}
    </select>
    ${id==="single-list"?'<button class="chip" type="button" id="review-only" aria-pressed="false" hidden>Review only</button>':""}
  </div>
  <p class="rd-results" role="status" hidden></p>`;
}

export function audioSettings(store) {
  return `<div class="rd-settings">
    <label>Controller speed <select id="rate">${[.75,.9,1,1.15].map(v=>`<option value="${v}" ${store.rate===v?"selected":""}>${v}×</option>`).join("")}</select></label>
    <label>Mic <select id="press"><option value="hold">Hold to talk</option><option value="tap" ${store.tap?"selected":""}>Tap to talk</option></select></label>
    <label>Blocked calls
      <select id="overlap" aria-describedby="rd-overlap-note">
        ${[["off","Off"],["occasional","Occasional"],["busy","Busy frequency"],["next","Next call only"]].map(([value,label])=>`<option value="${value}" ${store.overlap===value?"selected":""}>${label}</option>`).join("")}
      </select>
    </label>
    <small id="rd-overlap-note">In Practice, another pilot can key up just as you press Talk. You can retry without losing points. Clear audio turns this off.</small>
    <label><input type="checkbox" id="clean" ${store.clean?"checked":""}> Clear audio</label>
    <label><input type="checkbox" id="light" ${store.light?"checked":""}> Map only</label>
    <label><input type="checkbox" id="left" ${store.left?"checked":""}> Left-handed</label>
    <label>ATC volume <input type="range" min="0" max="1" step=".05" id="radioVolume" value="${Number(store.radioVolume)}"></label>
    <label>Traffic volume <input type="range" min="0" max="1" step=".05" id="trafficVolume" value="${Number(store.trafficVolume)}"></label>
    <label><input type="checkbox" id="record" ${store.record?"checked":""}> Record my calls for this session</label>
    <small>Recordings and call transcripts stay in memory for this flight and its debrief. You can resume your progress without saving your calls. <a href="./asr/p1/credits.txt" target="_blank" rel="noopener">Speech model credits</a></small>
    ${store.resume?'<button class="rd-mini-btn" id="discard">Forget unfinished flight</button>':""}
  </div>
  <button type="button" id="settings-done" class="btn">Done</button>`;
}

export function library(store) {
  const review=questions.filter(q=>store.drills[q.id]===false).length+
    Object.keys(store.drills).filter(k=>k.startsWith("reply:")&&store.drills[k]===false).length;
  const option=(attrs,title,hint,icon)=>{
    const tag=attrs.startsWith("href")?"a":"button";
    return `<${tag} ${attrs}>
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg>
      <span><strong>${title}</strong><small>${hint}</small></span>
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>
    </${tag}>`;
  };
  return `<nav class="rd-paths" aria-label="Radio training">
    ${option('href="?training=study" id="sc-open"',"Study guide","See and hear example calls",
      '<path d="M12 6c-3-2-6-2-10-2v14c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2Zm0 0v14"/>')}
    ${option('id="find-situation" data-tab="7" aria-controls="situations"',"Practice a call","Find a situation or phrase",
      '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/>')}
    ${option('href="?training=frequency" id="frequency-open"',"Busy frequency","Fly with moving traffic",
      '<path d="M2 11v2m4-6v10m4-14v18m4-13v8m4-11v14m4-9v4"/>')}
    ${option('data-tab="3" aria-controls="drill-list"',"Listening drills","Pick out details on frequency",
      '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="3" y="12" width="5" height="8" rx="2"/><rect x="16" y="12" width="5" height="8" rx="2"/>')}
  </nav>
  <div class="rd-section-bar" hidden>
    <h2 id="rd-section-title" tabindex="-1"></h2>
    <button type="button" id="rd-collapse" class="rd-mini-btn">Close</button>
  </div>
  <nav class="rd-tabs" aria-label="Call practice" hidden>
    ${[[7,"Situations","situations"],[4,"Single calls","single-list"],[6,"Phrasebook","phrasebook"]].map(([i,t,target])=>`<button class="chip" data-library="${i}" aria-controls="${target}">${t}</button>`).join("")}
  </nav>
  ${practiceLibrary(store)}
  <section id="drill-list" hidden>
  <section class="rd-overlap-demo" aria-labelledby="rd-overlap-title">
    <div>
      <h3 id="rd-overlap-title">Stepped-on calls</h3>
      <p>Two pilots key up together. A listener may hear a squeal or garbled voices, even if neither pilot notices.</p>
      <p role="status" id="overlap-status">If your call was blocked, release the mic, listen for a gap and try again.</p>
    </div>
    <button class="btn" id="overlap-preview" type="button">Hear overlap</button>
  </section>
  <p id="drill-status" role="status" hidden></p>
  <div class="rd-drill-start">
    ${review?`<button class="btn pri" data-drill="review">Review ${review} missed</button>`:""}
    <button class="btn ${review?"":"pri"}" data-drill="mix">Start 5 mixed calls</button>
  </div>
  <div class="rd-missions">
  <button class="rd-mcard" data-drill="reply"><strong>What would you say?</strong><span>5 decisions · ATC and CTAF</span></button>
  <button class="rd-mcard" data-drill="identity"><strong>Was that for you?</strong><span>5 calls · Your aircraft</span></button>
  <button class="rd-mcard" data-drill="phonetic"><strong>Phonetics and numbers</strong><span>5 random groups</span></button>
  ${lessons.map(([name,,items],i)=>`<button class="rd-mcard" data-drill="${i}"><strong>${esc(name)}</strong><span>${items.filter((_,j)=>store.drills[i+"-"+j]).length} / ${items.length} correct</span></button>`).join("")}</div></section>
  <section id="single-list" hidden>
    <p class="rd-group-desc">Practice one call without changing your saved flight.</p>
    ${finder("single-list","calls")}
  </section>`;
}

// Filtering expands matches in place so a pilot can launch a specific call
// immediately, without losing the open flight groups when the search clears.
function bindFinder(host) {
  const search=host.querySelector("input[type=search]");
  const field=host.querySelector("select");
  const review=host.querySelector("#review-only");
  const results=host.querySelector(".rd-results");
  function filter(){
    const terms=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const onlyReview=review?.getAttribute("aria-pressed")==="true";
    const active=terms.length>0 || field.value || onlyReview;
    let count=0;
    for(const group of host.querySelectorAll("details")){
      const id=group.dataset.airport;
      const summary=group.querySelector("summary");
      const title=[id,AIRPORTS[id]?.name,summary?.textContent].join(" ").toLowerCase();
      const rows=summary?group.querySelectorAll(".rd-answer"):[group];
      let found=false;
      for(const row of rows){
        const text=title+" "+row.textContent.toLowerCase();
        row.hidden=!!(field.value && field.value!==id) || (onlyReview && row.dataset.review!=="true") ||
          !terms.every(t=>text.includes(t));
        if(!row.hidden){count++;found=true}
      }
      if(!summary)continue;
      group.hidden=!found;
      if(active){
        group.dataset.wasOpen??=String(group.open);
        group.open=found;
      }else if(group.dataset.wasOpen){
        group.open=group.dataset.wasOpen==="true";
        delete group.dataset.wasOpen;
      }
    }
    results.hidden=!active;
    results.textContent=count?count+(count===1?" match":" matches"):"No matches. Try another airport or search term.";
  }
  search.oninput=field.onchange=filter;
  if(review){
    review.onclick=()=>{
      review.setAttribute("aria-pressed",String(review.getAttribute("aria-pressed")!=="true"));
      filter();
    };
    host.addEventListener("callsupdated",()=>{
      review.hidden=!host.querySelector('[data-review="true"]');
      if(review.hidden)review.setAttribute("aria-pressed","false");
      filter();
    });
  }
}

export function bindTraining({main,store,audio,save,launch,home,recognizer,singles,guide}) {
  const el=id=>main.querySelector("#"+id);
  const mission=nextFlight(store);
  const saved=mission.id===store.resume?.id && store.mode!=="checkride";
  el("launch").onclick=()=>{audio.unlock();launch(mission,saved?store.resume:null)};
  const stages=main.querySelectorAll("[data-stage]");
  function chooseStage(id){
    for(const b of stages)b.setAttribute("aria-pressed",String(b.dataset.stage===id));
    main.querySelectorAll(".rd-group").forEach(g=>g.hidden=g.id!=="stage-"+id);
    el("choose-stage").value=id;
  }
  stages.forEach(b=>b.onclick=()=>chooseStage(b.dataset.stage));
  el("choose-stage").onchange=e=>chooseStage(e.target.value);
  bindFinder(el("single-list"));
  const tabs=main.querySelectorAll("[data-tab],[data-library]");
  const sample=el("overlap-preview");
  const statusLine=el("overlap-status");
  const guidance=statusLine.textContent;
  sample.onclick=async()=>{
    if(sample.dataset.playing){audio.stop();return}
    audio.unlock();
    const volume=Math.min(store.trafficVolume,store.radioVolume);
    if(!volume){statusLine.textContent="Turn up ATC and traffic volume in Settings to hear the example.";return}
    sample.dataset.playing="true";
    sample.textContent="Stop";
    statusLine.textContent="Listen for the second voice cutting in.";
    try{
      const result=await audio.playOverlap(volume,true);
      statusLine.textContent=result?.spoken || result?.cancelled ? guidance : "Audio unavailable. Check your connection and try again.";
    }finally{
      delete sample.dataset.playing;
      sample.textContent="Hear overlap";
    }
  };
  const heading=el("rd-section-title");
  const bar=heading.parentElement;
  const calls=main.querySelector(".rd-tabs");
  const random=main.querySelector(".rd-random");
  let current=null,attempt=0,replies;
  const group=n=>[4,6].includes(n)?7:n;
  function select(n) {
    attempt++;
    const category=group(n);
    for(const b of tabs){
      if(b.hasAttribute("data-library")){
        b.classList.toggle("on",+b.dataset.library===n);
        b.setAttribute("aria-pressed",String(+b.dataset.library===n));
      }else b.setAttribute("aria-expanded",String(+b.dataset.tab===category));
    }
    if(n!==3 && sample.dataset.playing)audio.stop();
    current=n;
    bar.hidden=n===null;
    random.hidden=n!==null;
    calls.hidden=category!==7;
    heading.textContent=({0:"All flights",7:"Practice a call",3:"Listening drills"})[category] || "";
    el("school-course").hidden=n!==0;
    el("situations").hidden=n!==7;
    el("drill-list").hidden=n!==3;
    el("single-list").hidden=n!==4;
    el("phrasebook").hidden=n!==6;
    if(n===6)guide.show();
    else guide.stop();
    if(n===4)singles(el("single-list"));
    main.querySelector(".rd-fict").hidden=![null,0,7].includes(n);
  }
  function closePanel(){
    const opener=main.querySelector(`[data-tab="${group(current)}"]`);
    select(null);
    opener?.focus({preventScroll:true});
    opener?.scrollIntoView({block:"nearest"});
  }
  el("rd-collapse").onclick=closePanel;
  tabs.forEach(b=>b.onclick=()=>{
    const nested=b.hasAttribute("data-library");
    const n=Number(b.dataset.library ?? b.dataset.tab);
    if(!nested && current===n)return closePanel();
    select(n);
    // A keyboard user can start searching immediately. On a phone keep
    // the on-screen keyboard out of the way until a field is tapped.
    if(n===7 && !matchMedia("(pointer:coarse)").matches)el("situations-search").focus({preventScroll:true});
    else if(!nested)heading.focus({preventScroll:true});
    bar.scrollIntoView({block:"start"});
  });
  select(null);
  const settings=el("rd-settings"),toggle=el("audio-open");
  function showSettings(open){
    settings.hidden=!open;
    toggle.setAttribute("aria-expanded",String(open));
    if(!open)toggle.focus();
  }
  toggle.onclick=()=>showSettings(settings.hidden);
  el("settings-done").onclick=()=>showSettings(false);
  settings.onkeydown=e=>{if(e.key==="Escape")showSettings(false)};
  function openDrills(){
    home();
    const tab=main.querySelector('[data-tab="3"]');
    tab.click();

  }
  async function practice(key,previous=[]){
    const token=++attempt;
    recognizer.cancel();
    audio.setMicActive(false);
    audio.unlock();
    const review=key==="review";
    const needsReplies=key==="reply" || (review&&Object.keys(store.drills).some(k=>k.startsWith("reply:")&&store.drills[k]===false));
    if(needsReplies&&!replies){
      const status=el("drill-status");
      status.textContent="Loading calls…";
      status.hidden=false;
      try{
        replies=await import("./reply-round.js?v=ab3aa35168");
        if(!status.isConnected || token!==attempt)return;
      }catch{
        if(status.isConnected&&token===attempt)status.textContent="Couldn’t load these calls. Try again when you’re connected.";
        return;
      }finally{
        if(status.textContent==="Loading calls…")status.hidden=true;
      }
    }
    let queue;
    if(key==="reply")queue=replies.replyRound(store,previous);
    else if(key==="identity")queue=identificationRound(store);
    else if(key==="phonetic")queue=phoneticRound();
    else{
      queue=questions.filter(q=>review?store.drills[q.id]===false:key==="mix"||q.group===+key);
      if(review&&needsReplies)queue.push(...replies.missedReplies(store));
    }
    if (key==="mix" || key==="identity") {
      for(let i=queue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]]}
      queue=queue.slice(0,5);
    }
    const next=key==="reply"?"reply":lessons[+key+1] ? String(+key+1) : "mix";
    startDrill({queue,main,store,save,audio,home:openDrills,
      nextLabel:next==="reply"?"5 more decisions":next==="mix"?"5 more mixed calls":"Next drill · "+lessons[+next][0],
      nextRound:()=>practice(next,queue)});
  }
  main.querySelectorAll("[data-drill]").forEach(b=>b.onclick=()=>practice(b.dataset.drill));
  el("rd-voice-sel").onchange=e=>{
    audio.stop();
    store.pilotVoice=validPilotVoice(e.target.value);
    save(store);
  };
  const towerStatus=el("tower-preview-status");
  const towerHint=towerStatus.textContent;
  function bindVoicePreview(button,role,example) {
    const label=button.getAttribute("aria-label");
    button.onclick=async()=>{
      if(button.dataset.playing){audio.stop();return}
      audio.unlock();
      if(audio.isMuted() || !store.radioVolume) {
        button.textContent="Audio muted";
        setTimeout(()=>{if(!button.dataset.playing)button.textContent="Preview"},1600);
        return;
      }
      button.dataset.playing="yes";
      button.textContent="Stop";
      button.setAttribute("aria-label","Stop preview");
      try {
        const station=role==="tower"?towerStations[el("controller-name").value]:undefined;
        const controllerVoice=station?.name;
        const address=station ? buildCallsign(store.tail,"November") : buildCallsign(store.tail,store.type,"KSQT");
        const text=example(address.fullTts);
        const transmitter=role==="pilot" ? {model:store.model,call:store.tail} : null;
        if(controllerVoice) towerStatus.textContent=towerHint;
        await audio.speak({text,role,controllerVoice,transmitter,pilotVoice:store.pilotVoice,clean:store.clean,volume:store.radioVolume,speed:store.rate,
          recordingOnly:role==="tower",
          onNoVoice:controllerVoice ? ()=>{
            towerStatus.textContent="Couldn’t play "+(station.displayName ?? controllerVoice)+". Try Preview again or refresh the page.";
          } : null});
      } finally {
        delete button.dataset.playing;
        button.textContent="Preview";
        button.setAttribute("aria-label",label);
      }
    };
  }
  bindVoicePreview(el("rd-voice-test"),"pilot",call=>"Twin Star traffic, "+call+", right downwind runway three zero, Twin Star.");
  el("controller-name").onchange=()=>{audio.stop();towerStatus.textContent=towerHint};
  bindVoicePreview(el("natural-test"),"tower",call=>call+", "+towerStations[el("controller-name").value].preview);
  el("overlap").onchange=e=>{
    store.overlap=e.target.value;
    if(store.overlap==="next"&&!store.clean){audio.unlock();audio.prepareOverlap()}
    save(store);
  };
  el("rate").onchange=e=>{store.rate=+e.target.value;save(store)};
  el("press").onchange=e=>{store.tap=e.target.value==="tap";updateVoicePanel()};
  for(const k of ["radioVolume","trafficVolume"]) el(k).oninput=e=>{store[k]=Number(e.target.value);save(store)};
  el("record").onchange=e=>store.record=e.target.checked;
  for(const k of ["clean","light","left"]) el(k).onchange=e=>{store[k]=e.target.checked;save(store)};
  if(el("discard")) el("discard").onclick=()=>{
    if(window.confirm("Clear this unfinished flight? Your completed flights and scores stay saved.")){store.resume=null;save(store);home()}
  };
  const mic=el("mic-test"),status=el("mic-status");
  const download=el("pilot-asr"),progress=el("pilot-progress"),panel=main.querySelector(".rd-asr");
  download.onclick=()=>recognizer.download();
  function updateVoicePanel(){
    if(!panel.isConnected)return;
    const {phase,ready,supported}=recognizer;
    panel.dataset.phase=phase;
    const [title,note]={
      checking:["Voice pack","Checking this device…"],
      needed:["Voice input","Type now or use your mic. Speech stays on this device."],
      restoring:["Voice pack downloaded","Preparing speech recognition…"],
      loading:["Downloading voice pack",recognizer.progress===100?"Preparing speech recognition…":"You can type your calls while you wait."],
      ready:[store.tap?"Tap to talk":"Hold to talk","Calls are transcribed on this device. Recording starts when you press Talk."],
      unavailable:["Voice unavailable","This browser can’t run voice practice. You can still type your calls."],
      error:["Voice pack unavailable","Try again or type your calls for now."]
    }[phase];
    if(el("pilot-title").textContent!==title)el("pilot-title").textContent=title;
    if(el("pilot-status").textContent!==note)el("pilot-status").textContent=note;
    progress.parentElement.hidden=phase!=="loading";
    progress.nextElementSibling.textContent=recognizer.progress+"%";
    progress.value=recognizer.progress;
    download.hidden=ready || !supported || phase==="restoring" || phase==="loading";
    download.disabled=phase!=="needed" && phase!=="error";
    if(!download.hidden)download.querySelector("span").textContent=phase==="error"?"Retry download · 58 MB":"Add voice · 58 MB";
    mic.hidden=!ready;
    el("record").disabled=!ready;
  }
  recognizer.watch(updateVoicePanel);
  mic.onclick=()=>{
    if(recognizer.isListening()){recognizer.stop();return}
    audio.stop();
    audio.setMicActive(true);
    status.textContent="Starting mic…";
    mic.textContent="Stop";
    const reset=t=>{
      audio.setMicActive(false);
      mic.textContent="Test mic";
      status.textContent=t;
    };
    recognizer.start({onReady:()=>status.textContent="Speak a practice call, then tap Stop.",onEnd:t=>reset(t?"Heard “"+t+"”":"No speech detected. Check microphone access."),onError:()=>reset("Microphone unavailable. You can still type your calls.")});
  };
}
