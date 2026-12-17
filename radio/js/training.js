import {controllers} from "./controller-voices.js?v=b36ee9f789";
import {validPilotVoice} from "./voice-pack.js?v=b36ee9f789";
import {buildCallsign} from "./callsign.js?v=b36ee9f789";
import {horizon,rose} from "../../js/views/illustrations.js?v=b36ee9f789";
import {runwayPlan} from "../data/runways.js?v=b36ee9f789";
import { lessons } from "../data/decisions.js?v=b36ee9f789";
import { questions,startDrill,identificationRound,phoneticRound } from "./drills.js?v=b36ee9f789";
import { esc } from "../../js/core/util.js?v=b36ee9f789";
import {AIRPORTS} from "../data/airports.js?v=b36ee9f789";
import {course,stages,stageOf,nextFlight,practiceCases as situations} from "../data/school.js?v=b36ee9f789";

export function welcome(store) {
  const mission=nextFlight(store);
  const resume=mission.id===store.resume?.id && store.mode!=="checkride";
  const complete=course.filter(m=>store.missions[m.id]?.done).length;
  const plan=runwayPlan(mission.airportId,resume?store.resume.runways:undefined);
  const field=AIRPORTS[mission.airportId];
  const label=resume?"Resume · Step "+(store.resume.stepIdx+1):complete===course.length?"Fly again":complete?"Up next":"Start here";
  return `<div class="rd-heading">
    <div>
      <div class="label acc">Radio school · <span>${complete} / ${course.length} flights complete</span></div>
      <h1>Radio practice</h1>
    </div>
    <section class="rd-modes" aria-label="Training mode">
      <div role="group" aria-label="Training mode">
        ${[["learn","Learn"],["practice","Practice"],["checkride","Checkride"]].map(([id,name])=>
          `<button type="button" data-realism="${id}" aria-pressed="${store.mode===id}" aria-describedby="rd-realism-desc">${name}</button>`).join("")}
      </div>
      <p id="rd-realism-desc" aria-live="polite"></p>
    </section>
  </div>
  ${audioSetup()}
  <section class="rd-opening" aria-labelledby="next-title">
    <div class="rd-brief">
      <div class="label">${label} · ${esc(field.name)} · ${esc(resume && store.resume.aircraft?.tail || mission.duration)}</div>
      <h2 id="next-title">${esc(plan.text(mission.title))}</h2>
      <p id="brief-copy">${esc(plan.text(mission.short))}</p>
    </div>
    <div class="rd-airframe" aria-hidden="true">${horizon()}${rose()}</div>
    <div class="btns rd-launch">
      <button class="btn pri arrow" id="launch">${resume?"Resume flight":"Start flight"}</button>
      <button class="btn ghost" id="choose-flight">Choose flight</button>
    </div>
  </section>`;
}

export function stageBrowser(store) {
  const selected=stageOf(nextFlight(store));
  const name=s=>AIRPORTS[s.id]?.name || "Twin Star to Regional";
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
          <span class="mono">${ap?esc(ap.id+" · RWY "+runways+" · "+(freq.ctaf?"CTAF "+freq.ctaf.freq:"TWR "+freq.tower.freq)):"KSQT → KSQR"}</span>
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
    <label for="random-scope">Airport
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
      Fly random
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
      <div role="status">
        <strong id="pilot-title">Voice pack</strong>
        <p id="pilot-status">Checking this device…</p>
      </div>
      <div class="rd-transfer" hidden>
        <progress id="pilot-progress" aria-label="Speech recognition download" max="100"></progress>
        <span aria-hidden="true"></span>
      </div>
      <div id="mic-status" role="status"></div>
    </div>
    <button type="button" id="pilot-asr" aria-describedby="pilot-status" disabled>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>
      </svg>
      <span>Download voice pack · 57 MB</span>
    </button>
    <button type="button" id="mic-test" hidden>Test mic</button>
  </section>
`;
}

export function library(store) {
  const review=questions.filter(q=>store.drills[q.id]===false).length;
  return `<div class="rd-settings">
    <label>Controller speed <select id="rate">${[.75,.9,1,1.15].map(v=>`<option value="${v}" ${store.rate===v?"selected":""}>${v}×</option>`).join("")}</select></label>
    <label>Mic <select id="press"><option value="hold">Hold to talk</option><option value="tap" ${store.tap?"selected":""}>Tap to talk</option></select></label>
    <label><input type="checkbox" id="clean" ${store.clean?"checked":""}> Clear audio</label>
    <label><input type="checkbox" id="light" ${store.light?"checked":""}> Map only</label>
    <label><input type="checkbox" id="left" ${store.left?"checked":""}> Left-handed</label>
    <label>ATC volume <input type="range" min="0" max="1" step=".05" id="radioVolume" value="${Number(store.radioVolume)}"></label>
    <label>Traffic volume <input type="range" min="0" max="1" step=".05" id="trafficVolume" value="${Number(store.trafficVolume)}"></label>
    <label><input type="checkbox" id="record" ${store.record?"checked":""}> Record my calls for this session</label>
    <small>Recordings and call transcripts stay in memory for this flight and its debrief. You can resume your progress without saving your calls. <a href="./asr/p1/credits.txt" target="_blank" rel="noopener">Speech model credits</a></small>
    ${store.resume?'<button class="rd-mini-btn" id="discard">Forget unfinished flight</button>':""}
  </div></section>
  ${randomPanel(store)}
  <nav class="rd-tabs" aria-label="Practice library">
    ${[[0,"Flight course","Course"],[7,"Situations","Scenarios"],[3,"Listening","Listen"],[4,"Single calls","Calls"],[6,"Reference","Guide"]].map(([i,t,short])=>`<button class="chip" data-tab="${i}"><span>${t}</span><span>${short}</span></button>`).join("")}
  </nav>
  <section id="situations" hidden>
    <p class="rd-group-desc">${situations.filter(m=>store.missions[m.id]?.done).length} of ${situations.length} complete · Short exchanges, ordered by training airport.</p>
    ${situations.map((m,i)=>`<button type="button" class="rd-case" data-situation="${m.id}"><span class="mono">${String(i+1).padStart(2,"0")}</span><strong>${esc(m.title)}</strong><small>${store.missions[m.id]?.done?"✓ ":""}${esc(AIRPORTS[m.airportId].name)} · ${esc(m.badge)}</small></button>`).join("")}
  </section>
  <section id="drill-list" hidden><h2>Listen and decide</h2><p class="dim">Use headphones or follow the transcript. Each round includes an explanation and an FAA reference.</p>
  <div class="rd-missions">
  <button class="rd-mcard" data-drill="${review?"review":"mix"}"><span class="label">Listening</span><h3>${review?"Review "+review+" missed":"Quick drill"}</h3></button>
  <button class="rd-mcard" data-drill="identity"><span class="label">5 calls · Your aircraft</span><h3>Was that for you? →</h3><p>Pick out your full callsign among similar ones.</p></button>
  <button class="rd-mcard" data-drill="phonetic"><span class="label">5 groups · Random</span><h3>Phonetics and numbers →</h3><p>Decode three characters at a time.</p></button>
  ${lessons.map(([name,,items],i)=>`<button class="rd-mcard" data-drill="${i}"><span class="label">${items.filter((_,j)=>store.drills[i+"-"+j]).length} / ${items.length} correct</span><h3>${name} →</h3><p>${esc(items[0][1])}</p></button>`).join("")}</div></section>
  <section id="single-list" hidden><h2>Practice one call</h2><p class="dim">Jump directly to a transmission or readback. Your saved flight stays in place.</p></section>`;
}

export function bindTraining({main,store,audio,save,launch,home,recognizer,singles}) {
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
  const tabs=main.querySelectorAll("[data-tab]");
  function select(n) {
    tabs.forEach(b=>{b.classList.toggle("on",+b.dataset.tab===n);b.setAttribute("aria-pressed",String(+b.dataset.tab===n))});
    el("school-course").hidden=n!==0;
    el("situations").hidden=n!==7;
    el("drill-list").hidden=n!==3;
    el("single-list").hidden=n!==4;
    main.querySelector(".rd-slang-sec").hidden=n!==6;
    if(n===4)singles(el("single-list"));
    main.querySelector(".rd-fict").hidden=![0,7].includes(n);
  }
  tabs.forEach(b=>b.onclick=()=>select(+b.dataset.tab));
  select(0);
  el("choose-flight").onclick=()=>{
    select(0);
    tabs[0].focus({preventScroll:true});
    main.querySelector(".rd-tabs").scrollIntoView({block:"start"});
  };
  el("audio-open").onclick=()=>{
    const settings=el("rd-settings");
    settings.hidden=!settings.hidden;
    el("audio-open").setAttribute("aria-expanded",String(!settings.hidden));
  };
  main.querySelectorAll("[data-drill]").forEach(b=>b.onclick=()=>{
    const key=b.dataset.drill;
    let queue=key==="identity"?identificationRound(store):key==="phonetic"?phoneticRound():questions.filter(q=>key==="review"?store.drills[q.id]===false:key==="mix" || q.group===+key);
    if (key==="mix" || key==="identity") {
      for(let i=queue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]]}
      queue=queue.slice(0,5);
    }
    recognizer.cancel();
    audio.setMicActive(false);
    audio.unlock();
    startDrill({queue,main,store,save,audio,home});
  });
  el("rd-voice-sel").onchange=e=>{
    audio.stop();
    store.pilotVoice=validPilotVoice(e.target.value);
    save(store);
  };
  const controllerName=el("controller-name");
  const idleLabel=controllerName.textContent;
  let previews=[];
  let lastController;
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
        let controllerVoice;
        if(role==="tower"){
          // Let the student hear every preset before repeating a preview.
          if(!previews.length)previews=Object.keys(controllers);
          const choices=previews.filter(id=>id!==lastController);
          controllerVoice=choices[Math.floor(Math.random()*choices.length)];
          previews.splice(previews.indexOf(controllerVoice),1);
          lastController=controllerVoice;
          controllerName.textContent="ATC · "+controllers[controllerVoice];
        }
        const text=example(buildCallsign(store.tail,store.type).fullTts);
        const transmitter=role==="pilot" ? {model:store.model,call:store.tail} : null;
        await audio.speak({text,role,controllerVoice,transmitter,pilotVoice:store.pilotVoice,clean:store.clean,volume:store.radioVolume,speed:store.rate});
      } finally {
        if(role==="tower")controllerName.textContent=idleLabel;
        delete button.dataset.playing;
        button.textContent="Preview";
        button.setAttribute("aria-label",label);
      }
    };
  }
  bindVoicePreview(el("rd-voice-test"),"pilot",call=>"Twin Star traffic, "+call+", right downwind runway three zero, Twin Star.");
  bindVoicePreview(el("natural-test"),"tower",call=>call+", traffic on a two mile final. Report in sight.");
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
      needed:[store.tap?"Practice with Tap to Talk":"Practice with Hold to Talk","Your voice stays on this device."],
      restoring:["Voice pack downloaded","Preparing speech recognition…"],
      loading:["Downloading voice pack",recognizer.progress===100?"Preparing speech recognition…":"You can type your calls while you wait."],
      ready:["Voice pack ready","Your calls are transcribed on this device."],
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
    if(!download.hidden)download.querySelector("span").textContent=phase==="error"?"Retry download · 57 MB":"Download voice pack · 57 MB";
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
