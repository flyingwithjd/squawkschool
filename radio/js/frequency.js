import {esc} from "../../js/core/util.js?v=3f6b64518b";
import {frequencyFields,airportById} from "../data/frequency-calls.js?v=3f6b64518b";
import {frequencyTakes} from "../data/frequency-audio.js?v=3f6b64518b";
import {createFrequency} from "./frequency-world.js?v=3f6b64518b";
import {movingMap,trafficButtons} from "./frequency-map.js?v=3f6b64518b";
import {flightPosition} from "./frequency-arrivals.js?v=3f6b64518b";
import {phaseLabels,objective} from "./frequency-guide.js?v=3f6b64518b";
import {overlapGate} from "./overlap.js?v=3f6b64518b";

const icons={
  back:"M14 6l-6 6 6 6",next:"M10 6l6 6-6 6",
  speaker:"M11 4 5 9H2v6h3l6 5V4Zm5 4q4 4 0 8m3-11q7 7 0 14",
  mute:"M11 4 5 9H2v6h3l6 5V4Zm5 5 6 6m0-6-6 6",
  pause:"M7 4h3v16H7zm7 0h3v16h-3z",play:"M6 4v16l13-8z",
  log:"M6 5h14M6 12h14M6 19h14M2 5h.1M2 12h.1M2 19h.1",
  radio:"M2 10v4m4-7v10m4-14v18m4-13v8m4-11v14m4-9v4",
  mic:"M9 6a3 3 0 0 1 6 0v6a3 3 0 1 1-6 0V6Zm-4 5v1a7 7 0 0 0 14 0v-1m-7 8v3",
  swap:"M3 7h18l-4-4m4 14H3l4 4",
  send:"M3 4l18 8-18 8 3-8-3-8zm3 8h15",close:"M6 6l12 12M6 18 18 6",
  captions:"M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm6 5H7v4h3m7-4h-3v4h3",
  check:"M4 12l5 5L20 6",wind:"M3 8h10a3 3 0 1 0-3-3M3 12h16a2 2 0 1 0-2-2M3 16h9a2 2 0 1 1-2 2",
  tower:"M3 3h18l-3 6H6L3 3Zm4 6 1 12m9-12-1 12M5 21h14M8 13h8",
  plane:"m12 2 2 7 7 4v2l-8-2v5l2 2v1l-3-1-3 1v-1l2-2v-5l-8 2v-2l7-4z",
  flag:"M5 22V4c5-4 9 4 15 0v10c-6 4-10-4-15 0",
  help:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3v.1",
  view:"M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10",
  map:"m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15M15 6v15"
};
const icon=(id,size=18)=>`<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[id]}"/></svg>`;
const time=t=>String(Math.floor(t/60)).padStart(2,"0")+":"+String(Math.floor(t%60)).padStart(2,"0");
const starts=[["inbound","Inbound"],["arrival","Downwind"],["hold","Hold short"],["ramp","Ramp"]];
const randomSeed=()=>Math.floor(Math.random()*0xffffffff);
const choices=(name,values,active)=>`<div class="fq-choices">${values.map(([value,label])=>`<button type="button" data-${name}="${value}" aria-pressed="${active===value}">${label}</button>`).join("")}</div>`;
const setText=(el,s)=>{if(el.textContent!==s)el.textContent=s;};
const info=w=>`<span>RWY <b>${w.field.rw}</b></span> <span>${icon("wind",16)} ${w.weather.windDir}° / ${w.weather.windSpeed} kt</span>${w.field.tower?`<span>ATIS <b>${w.weather.atisWord}</b></span>`:`<span>${w.field.side} traffic</span>`}`;
function ledger(entries,replay=false){
  return entries.map(e=>{
    const pilot=e.key==="pilot",tx=pilot?"tx":e.own?"direct":"rx";
    const play=!pilot&&replay?`<button class="fq-btn fq-plain fq-listen" type="button" data-replay="${e.serial}" aria-pressed="false" aria-label="Replay ${esc(e.speaker)}, ${time(e.time)}">${icon("speaker",16)}</button>`:"";
    const feedback=e.hint?`<small>${esc(e.hint)}</small>`:e.changed?"<small>The situation changed during this call.</small>":"";
    return `<li class="${tx}"><span><b>${esc(e.speaker)}</b>${e.own?'<i>To you</i>':""}<time>${time(e.time)}</time>${play}</span>
      <p>${esc(e.text)}</p>${feedback}</li>`;
  }).join("");
}
const spokenBy=q=>q.own?q.speaker+" · To you":q.speaker;
const btn=(id,name,label,cls="")=>`<button type="button" class="fq-btn ${cls}" id="fq-${id}">${name?icon(name):""}<span>${label}</span></button>`;
const back=()=>btn("back","back","Radio Trainer","fq-plain");
const map=()=>`<div class="fq-scene"><canvas id="fq-map" role="img"></canvas><div id="fq-three" hidden></div></div>`;
function briefText(w){
  const f=w.field;
  if(w.entry){
    const task=f.tower?"Call Tower with "+w.weather.atisWord+" and your landing request.":
      w.entry.overhead?"Overfly midfield, then teardrop to the 45°.":"Join "+f.side+" downwind on the 45°.";
    return `10 NM ${w.entry.sector} · 2,500 ft MSL. ${task}`;
  }
  if(w.start==="arrival")return f.tower?`Report midfield ${f.side} downwind for Runway ${f.rw}. Choose a full stop or pattern work.`:`Announce ${f.side} downwind for Runway ${f.rw}. Choose a full stop or pattern work.`;
  if(w.start==="hold")return `Holding short of Runway ${f.rw} at ${f.hold}. ${f.tower?"Tell Tower you’re ready and give your plan.":"Watch for traffic and announce when it’s safe."}`;
  return f.tower?"Start at the FBO with the ATIS. Call Ground for taxi and Tower for departure.":"Start at the FBO. Announce your taxi and departure plans on CTAF.";
}

export function mountFrequency(session){
  const {main,store,audio,recognizer,renderHub}=session;
  const query=new URLSearchParams(location.search);
  const config={tail:store.tail,type:store.type,field:airportById(query.get("field")).id,
    start:starts.find(([id])=>id===query.get("start"))?.[0]||"arrival",
    density:query.get("density")==="steady"?"steady":"busy",
    seed:query.has("seed")&&/^\d{1,10}$/.test(query.get("seed"))?Number(query.get("seed"))>>>0:randomSeed()};
  let destroy=()=>{},captions=true,guided=true,automatic=true;
  const $=id=>main.querySelector("#fq-"+id);
  const on=(id,fn)=>{$(id).onclick=fn;};
  const airframe=()=>createFrequency(config);
  function reset(){
    destroy();destroy=()=>{};
    recognizer.cancel();
    recognizer.watch(()=>{});
    audio.stop();
    audio.setMicActive(false);
    document.body.classList.remove("in-sim","fq-running");
    delete window.__rd;
    window.scrollTo(0,0);
  }
  function setup(){
    reset();
    let preview;
    const fieldOption=f=>`<option value="${f.id}" ${f.id===config.field?"selected":""}>${f.name} · ${f.tower?"Towered":"Non-towered"}</option>`;
    main.innerHTML=`<div class="fq-room fq-setup">
      <div class="fq-header">${back()}</div>
      <header class="fq-heading"><h1>Busy frequency</h1><p>Listen for your callsign. The traffic keeps moving, and what you say changes the flight.</p></header>
      <section class="fq-brief">
        <div class="fq-controls">
          <label class="fq-input"><span>Airport</span><select id="fq-field">${frequencyFields.map(fieldOption).join("")}</select></label>
          <fieldset><legend>Start from</legend>${choices("start",starts,config.start)}</fieldset>
          <fieldset><legend>Traffic</legend>${choices("density",[["steady","Steady"],["busy","Busy"]],config.density)}</fieldset>
          <div class="fq-setting">${btn("guide","check","Coaching","fq-switch")}<span>${btn("captions","captions","Captions","fq-switch")}</span></div>
          ${btn("launch","play","Start flight","fq-primary")}
          <p id="fq-input-note"></p>
        </div>
        <div class="fq-side">
          <div class="fq-map-top"><b id="fq-station"></b><div class="fq-info" id="fq-wind"></div></div>
          ${map()}
          <div class="fq-brief-text"><strong id="fq-ident"></strong><p id="fq-description"></p></div>
        </div>
      </section>
      <footer class="fq-foot"><span>Fictional airports · U.S. radio practice</span><span>The airplane flies the route. You work the radio.</span></footer>
    </div>`;
    function display(){
      preview?.destroy();
      const w=airframe();
      preview=movingMap($("map"),w,{setup:true});
      $("station").textContent=w.label+"  "+w.freq;
      $("wind").innerHTML=info(w);
      $("ident").textContent=w.cs.displayFull;
      $("description").textContent=briefText(w);
      for(const b of main.querySelectorAll("[data-start]"))b.setAttribute("aria-pressed",b.dataset.start===config.start);
      for(const b of main.querySelectorAll("[data-density]"))b.setAttribute("aria-pressed",b.dataset.density===config.density);
      $("guide").setAttribute("aria-pressed",guided);
      $("captions").setAttribute("aria-pressed",captions);
      const url=new URL(location.href);
      for(const key of ["field","start","density"])url.searchParams.set(key,config[key]);
      if(query.has("seed"))url.searchParams.set("seed",config.seed);
      history.replaceState(null,"",url);
    }
    display();
    $("field").onchange=e=>{config.field=e.target.value;display();};
    for(const kind of ["start","density"]){
      for(const b of main.querySelectorAll("[data-"+kind+"]"))b.onclick=()=>{config[kind]=b.dataset[kind];display();};
    }
    on("back",()=>renderHub());
    on("guide",()=>{guided=!guided;display();});
    on("captions",()=>{captions=!captions;display();});
    on("launch",()=>{audio.unlock();flight();});
    recognizer.watch(()=>{
      const el=$("input-note");
      if(!el)return;
      if(recognizer.ready&&!recognizer.denied)el.textContent="Use push to talk or type your calls.";
      else if(!recognizer.supported||recognizer.denied)el.textContent="Type your calls on this device.";
      else if(["needed","error"].includes(recognizer.phase)){
        el.innerHTML='Type or <button type="button" class="fq-link">enable voice · 58 MB</button>';
        el.querySelector("button").onclick=()=>recognizer.download();
      }else el.textContent=recognizer.phase==="checking"?"Checking voice input…":"Loading on-device voice…";
    });
    destroy=()=>preview?.destroy();
  }
  function playReceived(w,q,volume,onStart){
    const id=frequencyTakes[w.field.id+"/"+q.key];
    const source=w.air.book.get(q.key);
    if(!id||!source)return Promise.resolve({spoken:false});
    return audio.speak({role:source.role,text:q.text,volume,recordingOnly:true,realism:"real",
      clean:store.clean,controllerVoice:"James",speed:q.slow?.76:store.rate,
      frequencyTake:{id,address:q.address},onStart});
  }
  function review(w){
    reset();
    const log=w.air.received;
    const notes=w.notes.map(n=>`<li><time>${time(n.time)}</time><div><b>${esc(n.title)}</b><p>${esc(n.text)}</p></div></li>`).join("");
    const pilots=new Set(log.map(e=>e.actor).filter(Boolean)).size;
    const other=log.some(e=>!e.own&&e.key!=="pilot");
    const canFilter=w.field.tower&&other&&log.some(e=>e.own);
    const summary=[w.calls+" call"+(w.calls===1?"":"s"),pilots+" other pilot"+(pilots===1?"":"s")+" heard",
      w.retries+" "+(w.retries===1?"retry":"retries"),...(w.passes?[w.passes+" missed"]:[])].join(" · ");
    const filter=canFilter?btn("filter","radio","All traffic","fq-plain"):"";
    main.innerHTML=`<div class="fq-room fq-review">
      <div class="fq-header">${back()}</div>
      <header class="fq-heading"><span class="fq-kicker">Flight review · ${w.field.name}</span><h1>${esc(w.done?.title||"Flight ended")}</h1>
      <p>${time(w.now)} on frequency · ${summary}</p></header>
      <div class="fq-next">${btn("new","play","New traffic","fq-primary")}${btn("same","radio","Same traffic")}${btn("change","","Change setup")}</div>
      <section class="fq-results"><div><h2>What changed</h2>
        ${notes?`<ol class="fq-reasons">${notes}</ol>`:"<p>Make a call to see how it affects your flight.</p>"}
        <p class="fq-muted">Same traffic restarts the original traffic mix. Your timing and choices can change how the flight unfolds.</p>
      </div><div><div class="fq-log-head"><h2>Radio log</h2>${filter}</div>
        <p class="fq-muted" role="status" id="fq-play-status" hidden></p>
        <ol class="fq-log" id="fq-transcript">${ledger(log,true)||"<li>No transmissions yet</li>"}</ol>
      </div></section>
    </div>`;
    const transcript=$("transcript"),message=$("play-status");
    let playing=null,version=0;
    function stopReview(){
      version++;
      if(!playing)return;
      playing.setAttribute("aria-pressed","false");
      playing.innerHTML=icon("speaker",16);
      playing=null;
      audio.stop();
    }
    destroy=stopReview;
    // Only received calls are replayable. Student utterances stay text
    // in this in-memory log. No microphone recording is retained.
    transcript.onclick=async e=>{
      const button=e.target.closest("[data-replay]");
      if(!button)return;
      const prior=playing;
      stopReview();
      if(button===prior)return;
      const line=log.find(q=>q.serial===Number(button.dataset.replay));
      if(!line)return;
      message.hidden=true;
      playing=button;
      const started=version;
      audio.unlock();
      button.innerHTML=icon("pause",16);
      button.setAttribute("aria-pressed","true");
      let res;
      try{res=await playReceived(w,line,store.radioVolume||.62);}
      catch{}
      if(version!==started||playing!==button)return;
      if(!res?.spoken&&!res?.cancelled){
        message.textContent="Audio unavailable for this transmission.";
        message.hidden=false;
      }
      stopReview();
    };
    if(canFilter){
      const toggle=$("filter");
      const showAll=all=>{
        stopReview();
        toggle.setAttribute("aria-pressed",String(all));
        transcript.querySelectorAll(".rx").forEach(entry=>{entry.hidden=!all;});
      };
      showAll(false);
      on("filter",()=>showAll(toggle.getAttribute("aria-pressed")!=="true"));
    }
    on("new",()=>{config.seed=randomSeed();audio.unlock();flight();});
    on("same",()=>{audio.unlock();flight();});
    on("change",setup);
    on("back",()=>renderHub());
  }
  function flight(){
    reset();
    const w=airframe(),air=w.air;
    document.body.classList.add("in-sim","fq-running");
    main.innerHTML=`<div class="fq-room fq-live">
      <header class="fq-top">
        <div class="fq-left">${icon("radio",24)}<strong>Busy frequency</strong><time id="fq-time">00:00</time></div>
        <div class="fq-actions">${btn("sound","speaker","Sound")}${btn("pause","pause","Pause")}${btn("end","close","End flight","fq-plain")}</div>
      </header>
      <div class="fq-grid">
        <section class="fq-monitor" aria-label="Traffic view">
          <div class="fq-map-top"><b>${w.field.short}</b><div class="fq-info">${info(w)}</div></div>
          ${map()}
          <div class="fq-overlay">${btn("view","view","3D")}</div>
          <div class="fq-readings">
            <span class="fq-id">${icon("plane",20)}${esc(w.cs.displayFull)}</span>
            <span id="fq-phase"></span><b id="fq-alt"></b>
          </div>
          <div id="fq-runway" class="fq-traffic-status"></div>
        </section>
        <section class="fq-console" aria-label="Aircraft radio">
          <header class="fq-tuner"><div><strong id="fq-freq"></strong><span id="fq-frequency-name"></span></div>
            ${btn("log","log","Log","fq-plain")}</header>
          <div class="fq-receiver">
            <div><i id="fq-rx"></i><b id="fq-speaker"></b>${btn("cc","captions","Captions","fq-plain")}</div>
            <p id="fq-line" aria-live="polite"></p>
          </div>
          <div class="fq-coach">
            <div><h2 id="fq-cue"></h2>${btn("hint","help","Help","fq-plain")}</div>
            <p id="fq-tip"></p>
            <label id="fq-option" hidden>Maneuver
              <select id="fq-maneuver">
                <option value="full">Full stop</option>
                <option value="tng">Touch and go</option>
                <option value="low">Low approach</option>
                <option value="stopgo">Stop and go</option>
              </select>
            </label>
            ${btn("switch","swap","Switch","fq-primary")}
          </div>
          <div class="fq-dock">
            <p id="fq-status" role="status"></p>
            <div class="fq-inputs">
              <button type="button" id="fq-ptt">${icon("mic",22)}<span>Hold to talk</span></button>
              <form id="fq-form"><input id="fq-text" maxlength="490" aria-label="Your radio transmission" autocorrect="off" autocomplete="off" placeholder="Type your call…" enterkeyhint="send"><button type="submit" id="fq-send" aria-label="Transmit typed call">${icon("send",21)}</button></form>
            </div>
            <div class="fq-dock-footer">
              <button type="button" id="fq-add" class="fq-link">Enable voice</button>
              <span id="fq-key"></span>
              <button type="button" id="fq-speed" title="Speed up quiet gaps only"></button>
            </div>
          </div>
        </section>
      </div>
      <dialog id="fq-dialog" class="fq-dialog" aria-labelledby="fq-dialog-h"><div></div></dialog>
    </div>`;
    const ctrl=new AbortController(),listen=(el,type,fn)=>el.addEventListener(type,fn,{signal:ctrl.signal});
    const stage=movingMap($("map"),w,{coaching:()=>guided});
    const gate=overlapGate(w.random);
    let destroyed=false,paused=false,mode="",raf,last=0,drawn=-1,lastSec=-1;
    let onAir=0,fallbackAt=0,clicks=0,reading=false,capturing=false,releaseRequested=false;
    let alert="",alertEnd=0,collision=false,heardLine=null,audioLost=false;
    let scene=null,showScene=false,loading=false,sceneFleet=new Set();
    let autoVoice=true;
    const dialog=$("dialog"),prompt=dialog.firstElementChild,ptt=$("ptt"),typed=$("text");
    const status=(text,seconds=5)=>{
      alert=text;
      alertEnd=w.now+seconds;
      refresh(true);
    };
    const keyOff=()=>{
      capturing=reading=releaseRequested=false;
      audio.setMicActive(false);
      recognizer.cancel();
      air.unkey(.18);
      ptt.classList.remove("fq-keying");
    };
    function stopAudio(){
      onAir++;audio.stop();fallbackAt=0;
      if(collision){collision=false;air.unkey();}
    }
    function freeze(){
      paused=true;
      keyOff();stopAudio();
      scene?.setPaused(true);
      refresh(true);
    }
    function resume(){
      if(destroyed)return;
      if(dialog.open)dialog.close();
      paused=false;mode="";last=performance.now();
      audio.unlock();
      scene?.setPaused(!showScene);
      if(air.active)receive(air.active);
      refresh(true);
    }
    function panel(which){
      if(destroyed)return;
      freeze();
      mode=which;
      const goal=objective(w);
      const title={pause:"Flight paused",help:"Radio help",log:"Radio log",end:"End this flight?"}[mode];
      let body="";
      if(mode==="end")body=`<p>Review your calls so far, or resume this flight.</p>${btn("finish","flag","End and review")}`;
      if(mode==="pause")body=`<p>${w.field.name} · ${esc(w.cs.displayFull)} · ${time(w.now)}</p>
        <div class="fq-setting">${btn("assist","check","Coaching","fq-switch")}${btn("subtitles","captions","Captions","fq-switch")}</div>
        <p class="fq-muted">You can ask for help or review the radio log at any time. Traffic and radio playback pause together.</p>`;
      if(mode==="log")body=`<ol class="fq-log">${ledger([...air.received].reverse())||"<li>No transmissions yet</li>"}</ol>`;
      if(mode==="help"){
        const example=goal.example?`<h4>One way to say it</h4><blockquote>${esc(goal.example)}</blockquote>`:"";
        const alt=goal.alternative?`<h4>Another option</h4><blockquote>${esc(goal.alternative)}</blockquote>`:"";
        body=`<h3>${esc(goal.title)}</h3><p>${esc(goal.detail)}</p>${example}${alt}
          <p class="fq-muted">${w.field.tower?"Missed a call for you? Use your ID and ask “say again.” You can also ask for a wind check.":"Listen before transmitting. You can ask an individual pilot where they are. Silence does not mean the runway is clear."}</p>`;
      }
      prompt.innerHTML=`<div class="fq-modal-head"><h2 id="fq-dialog-h">${title}</h2>${btn("x","close","Close","fq-plain")}</div>
        <div class="fq-dialog-body">${body}</div>
        <div class="fq-dialog-actions">${btn("go","play","Resume flight","fq-primary")}</div>`;
      on("go",resume);on("x",resume);
      if(mode==="end")on("finish",()=>{dialog.close();review(w);});
      if(mode==="pause"){
        for(const [id,val] of [["assist",guided],["subtitles",captions]])$(id).setAttribute("aria-pressed",val);
        on("assist",()=>{$("assist").setAttribute("aria-pressed",guided=!guided);});
        on("subtitles",()=>{$("subtitles").setAttribute("aria-pressed",captions=!captions);});
      }
      if(!dialog.open)dialog.showModal();
      $("go").focus({preventScroll:true});
    }
    function model(){
      const {ready,phase,supported,denied}=recognizer;
      const mic=ready&&!denied&&supported;
      ptt.hidden=!mic;
      $("add").hidden=!supported||denied||mic;
      $("add").disabled=!["needed","error"].includes(phase);
      setText($("add"),phase==="needed"?"Enable voice · 58 MB":phase==="error"?"Retry voice · 58 MB":"Loading voice…");
      setText($("key"),mic?(matchMedia("(pointer:fine)").matches?"Space to talk":"Hold to talk"):supported&&!denied?"":"Type to transmit");
      if(mic&&autoVoice){autoVoice=false;recognizer.warm?.();}
      refresh(true);
    }
    function updateScene(){
      if(!showScene||!scene)return;
      scene.setLivePose(null,w.own.pose);
      for(const id of sceneFleet)if(!w.planes.has(id)){scene.removeTraffic(id);sceneFleet.delete(id);}
      for(const a of w.planes.values()){
        if(!sceneFleet.has(a.id)){
          scene.addTraffic({id:a.id,model:a.actor.model,role:a.actor.role,label:a.actor.call,...a.pose});
          sceneFleet.add(a.id);
        }
        scene.setLivePose(a.id,a.pose);
      }
    }
    async function view(){
      if(loading)return;
      if(!scene){
        loading=true;
        $("view").disabled=true;
        $("view").querySelector("span").textContent="Opening…";
        try{
          const mod=await import("./scene3d.js?v=3f6b64518b");
          if(destroyed)return;
          $("three").hidden=false;
          scene=mod.createAirportScene($("three"),w.airport,{...w.weather,aircraft:store.model},{
            layoutTraffic:(tags,width,height)=>trafficButtons(w,tags,width,height)
          });
          scene.placeAtNode(w.own.phase==="downwind"?(w.field.tower?"dw_mid":"dw_30"):"ramp");
          scene.setTraffic([]);
        }catch{
          if(!destroyed){
            $("three").hidden=true;
            $("view").hidden=true;
            status("3D isn’t available here. The moving map stays active.");
          }
          return;
        }finally{loading=false;if(!destroyed)$("view").disabled=false;}
      }
      showScene=!showScene;
      main.querySelector(".fq-monitor").classList.toggle("fq-3d",showScene);
      $("three").hidden=!showScene;$("map").hidden=showScene;
      $("view").innerHTML=icon(showScene?"map":"view")+`<span>${showScene?"Map":"3D"}</span>`;
      scene.setPaused(!showScene||paused);
      updateScene();
      if(!showScene){scene.clearSpeakerFocus();stage.draw(true);}
    }
    // One playback owns an air slot. Stop, pause, end, and late network
    // completions are idempotent. The clock uses captions if audio fails.
    function receive(q){
      const serial=++onAir;
      const valid=()=>!destroyed && !paused && serial===onAir && air.active===q;
      const volume=q.who?store.trafficVolume:store.radioVolume;
      const muted=audio.isMuted()||!volume;
      fallbackAt=0;
      audioLost=false;
      heardLine=q;
      const fallback=()=>{
        if(!valid())return;
        audioLost=true;
        fallbackAt=w.now+air.duration(q);
        refresh(true);
      };
      if(muted){fallback();return;}
      const play=playReceived(w,q,volume,()=>{if(valid())refresh(true);});
      Promise.resolve(play).then(res=>{
        if(!valid())return;
        if(!res?.spoken){fallback();return;}
        air.finish(q.serial);
        refresh(true);
      },fallback);
      refresh(true);
    }
    function collisionRisk(){
      if(store.overlap==="off"||!store.trafficVolume||audio.isMuted())return false;
      const rival=air.queue.find(q=>q.station===w.station && !q.own && q.at<=w.now+.9 && q.expires>w.now && (!q.valid||q.valid()));
      if(!rival&&store.overlap!=="next")return false;
      if(!gate(store.overlap,rival||"next",w.calls))return false;
      const playback=audio.playOverlap(Math.min(.85,store.trafficVolume));
      if(!playback)return false;
      if(store.overlap==="next"){store.overlap="occasional";session.saveStore(store);}
      collision=true;
      const token=++onAir;
      w.note("Blocked call","Two transmissions overlapped. No call was graded. Listen, then try again.");
      refresh(true);
      Promise.resolve(playback).finally(()=>{
        if(destroyed||onAir!==token)return;
        collision=false;
        air.unkey(.6);
        if(rival)rival.at=w.now+.75;
        status("Blocked transmission. Listen, then transmit again.",7);
      });
      return true;
    }
    function keyOn(){
      if(paused||destroyed||capturing||reading||collision||w.done)return false;
      audio.unlock();
      if(!air.key()){
        status("Frequency in use. Wait for a gap.",2);return false;
      }
      if(collisionRisk())return false;
      alert="";
      return true;
    }
    function submit(text,voice=false){
      const answer=w.send(text,{voice});
      if(answer.busy){air.unkey();return;}
      if(voice)ptt.classList.remove("fq-keying");
      if(!voice)typed.value="";
      heardLine=air.received.at(-1);
      status(answer.changed?"The situation changed during your call. Listen for an update.":answer.issue?"":voice?"Your call was transmitted.":"",3);
      refresh(true);
    }
    function speak(){
      if(!recognizer.ready||recognizer.denied||!keyOn())return;
      capturing=true;
      releaseRequested=false;
      ptt.classList.add("fq-keying");
      audio.playKeyDown(store.radioVolume);
      audio.setMicActive(true);
      refresh(true);
      const token=++clicks;
      const valid=()=>token===clicks&&!destroyed&&!paused&&(capturing||reading);
      const fail=()=>{
        if(!valid())return;
        keyOff();
        status(recognizer.denied?"Microphone blocked. Type your call below.":"No clear audio. Try the mic again or type your call.",8);
        model();
      };
      Promise.resolve(recognizer.start({
        airborneCTAF:!w.field.tower&&w.own.p.ft>5,meter:ptt,
        onReady:()=>{if(valid()){if(releaseRequested)recognizer.stop();refresh(true);}},
        onRelease:()=>{
          if(!valid())return;
          audio.setMicActive(false);
          audio.playSquelchTail(.1*store.radioVolume);
          reading=true;capturing=false;
          refresh(true);
        },
        onError:fail,
        onEnd:(best,alternatives,meta)=>{
          if(!valid())return;
          const text=best?.trim();
          if(!text){fail();return;}
          reading=capturing=releaseRequested=false;
          ptt.classList.remove("fq-keying");
          audio.setMicActive(false);
          const parsed=w.preview(text,true);
          if(meta?.confidence<.79 || parsed.issue && meta?.choices?.some(t=>!w.preview(t,true).issue)){
            air.unkey();
            typed.value=text;
            status("Check what the mic heard. Edit it, then send or key up again.",10);
            typed.focus({preventScroll:true});
            return;
          }
          submit(text,true);
        }
      })).catch(fail);
    }
    function release(){
      if(!capturing||releaseRequested)return;
      releaseRequested=true;
      recognizer.stop();
      refresh(true);
    }
    function refresh(force=false){
      if(destroyed)return;
      const now=Math.floor(w.now);
      if(!force&&drawn===w.revision&&lastSec===now)return;
      drawn=w.revision;lastSec=now;
      const q=air.active,goal=objective(w),switching=w.need==="tune";
      const locked=!!q||paused||collision||reading||capturing;
      const receiver=$("rx");
      const line=q||heardLine;
      const own=!!(q?.own||q?.who?.id==="own");
      const tx=capturing||reading;
      const statusMode=collision?"blocked":tx?"tx":q?"rx":"idle";
      receiver.dataset.mode=statusMode;
      setText(receiver,collision?"BLOCKED":tx?"TX":q?"RX":"IDLE");
      setText($("time"),time(w.now));
      setText($("freq"),w.freq);
      setText($("frequency-name"),w.field.short+" "+w.label);
      setText($("phase"),flightPosition(w,phaseLabels[w.own.phase]));
      setText($("alt"),w.own.p.ft>1?Math.max(10,Math.round(w.own.p.ft/10)*10).toLocaleString("en-US")+" ft AGL":"On ground");
      const see=captions||audioLost||audio.isMuted()||line?.key==="pilot";
      const who=line?(see?spokenBy(line):"Listen for your callsign"):"Listening";
      setText($("speaker"),collision?"Two calls at once":tx?w.cs.displayFull:who);
      $("speaker").classList.toggle("fq-address",own&&see);
      $("cc").setAttribute("aria-pressed",captions);
      $("line").classList.toggle("fq-old",!!line&&!q&&!tx);
      setText($("line"),collision?"The frequency was stepped on.":tx?(reading?"Reading your call…":"Transmitting…"):
        line?(see?line.text:"Captions off. Use the log to review a call."):"Monitor the frequency before keying up.");
      const stream=w.runwayName?(w.runway==="own"?"You’re on Runway "+w.field.rw:w.runwayName+" on the runway"):
        w.ahead?w.ahead.actor.call+" on "+w.ahead.phase:mode==="pause"?"Paused":w.planes.size+" other aircraft in the area";
      setText($("runway"),stream);
      $("runway").classList.toggle("occupied",!!w.runway&&w.runway!=="own");
      const focused=!!(guided||switching);
      setText($("cue"),focused?goal.title:phaseLabels[w.own.phase]+" · "+w.cs.displayFull);
      setText($("tip"),focused?goal.detail:"Work the frequency. Open Help if you need a cue.");
      $("option").hidden=!w.canChoose;
      if(w.canChoose&&$("maneuver").value!==w.optionPlan)$("maneuver").value=w.optionPlan;
      $("switch").hidden=!switching;
      $("switch").disabled=locked;
      setText($("switch").querySelector("span"),"Tune "+w.nextChannel);
      $("send").disabled=locked||switching||!typed.value.trim();
      typed.disabled=switching||tx;
      ptt.setAttribute("aria-disabled",Boolean(locked&&!capturing||switching));
      setText(ptt.querySelector("span"),reading?"Checking…":capturing?(releaseRequested?"Finishing…":"Release"):q?"Listen":"Hold to talk");
      setText($("speed"),automatic?"Faster gaps · On":"Faster gaps · Off");
      $("speed").setAttribute("aria-pressed",automatic);
      const note=alert&&w.now<alertEnd?alert:guided&&w.repair?w.repair:!guided&&w.repair?"Check your call and try again.":"";
      $("status").hidden=!note;
      setText($("status"),note);
      $("status").classList.toggle("fq-caution",!!w.repair);
    }
    function frame(t){
      if(destroyed)return;
      const dt=Math.max(0,Math.min(.3,(t-(last||t))/1000));last=t;
      if(!paused){
        // Shorten quiet travel between calls only. Never accelerate a
        // readback, a CTAF call, speech capture, or an audible transmission.
        const free=!w.canChoose && !air.busy && !w.pending && !w.question && w.need==="listen"&&!typed.value && !w.repair;
        w.tick(dt*(automatic&&free?3:1));
        if(w.done){review(w);return;}
        if(air.active&&fallbackAt&&w.now>=fallbackAt){
          air.finish(air.active.serial);fallbackAt=0;
        }
        const q=air.take();
        if(q)receive(q);
        if(showScene)updateScene();else stage.draw();
        refresh();
      }
      raf=requestAnimationFrame(frame);
    }
    on("end",()=>panel("end"));
    on("pause",()=>panel("pause"));
    on("log",()=>panel("log"));
    on("hint",()=>panel("help"));
    on("view",view);
    on("cc",()=>{captions=!captions;refresh(true);});
    on("speed",()=>{automatic=!automatic;refresh(true);});
    on("add",()=>recognizer.download());
    $("maneuver").onchange=()=>{w.chooseOption($("maneuver").value);refresh(true);};
    on("switch",()=>{if(w.tune()){heardLine=null;alert="";refresh(true);}});
    function soundButton(){
      $("sound").setAttribute("aria-label",audio.isMuted()?"Turn on radio audio":"Mute radio audio");
      $("sound").innerHTML=icon(audio.isMuted()?"mute":"speaker")+`<span>${audio.isMuted()?"Muted":"Sound"}</span>`;
    }
    on("sound",()=>{
      stopAudio();
      audio.setMuted(!audio.isMuted());
      if(!audio.isMuted())audio.unlock();
      soundButton();
      if(air.active)receive(air.active);
      refresh(true);
    });
    soundButton();
    listen(dialog,"cancel",e=>{e.preventDefault();resume();});
    listen($("form"),"submit",e=>{
      e.preventDefault();
      if(!typed.value.trim()||w.need==="tune"||!keyOn())return;
      submit(typed.value.trim());
    });
    listen(typed,"input",()=>refresh(true));
    listen(ptt,"pointerdown",e=>{
      if(e.button!==0||w.need==="tune")return;
      e.preventDefault();
      ptt.setPointerCapture(e.pointerId);
      speak();
    });
    for(const name of ["pointerup","pointercancel","lostpointercapture"])listen(ptt,name,release);
    listen(window,"keydown",e=>{
      if(e.key==="Escape"&&!paused){e.preventDefault();panel("pause");return;}
      if(e.code!=="Space"||e.repeat||paused||e.ctrlKey||e.metaKey||e.altKey||e.target.closest("input,textarea,select,button:not(#fq-ptt)")||w.need==="tune")return;
      e.preventDefault();speak();
    });
    listen(window,"keyup",e=>{if(e.code==="Space")release();});
    listen(document,"visibilitychange",()=>{if(document.hidden&&!paused)panel("pause");});
    listen(window,"blur",()=>{if(capturing||reading)panel("pause");});
    listen($("map"),"click",e=>{
      const plane=stage.at(e.offsetX,e.offsetY);
      stage.select(plane?.id);
      if(plane)status((plane.actor?.call||w.cs.displayFull)+" · "+phaseLabels[plane.phase]+(plane.p.ft?" · "+Math.round(plane.p.ft/10)*10+" ft AGL":""),4);
    });
    window.__rd={frequency:w,state:()=>({paused,view:showScene?"3d":"map",transmitting:air.keyed,colliding:collision})};
    destroy=()=>{
      destroyed=true;
      ctrl.abort();
      cancelAnimationFrame(raf);
      stage.destroy();scene?.destroy();
      if(dialog.open)dialog.close();
      clicks++;
      keyOff();
      recognizer.cool?.();
      stopAudio();
      audio.setMuted(false);
    };
    if(store.overlap!=="off")audio.prepareOverlap()?.catch(()=>{});
    recognizer.watch(model);
    refresh(true);
    raf=requestAnimationFrame(frame);
  }
  setup();
  return reset;
}
