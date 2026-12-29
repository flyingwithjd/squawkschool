import {towerStations} from "./controller-voices.js?v=d20f1b508d";
import {pilotSpeech} from "./pilot-speech.js?v=d20f1b508d";
import {course} from "../data/directory.js?v=d20f1b508d";
import {bindPracticeLibrary,bindGuide} from "./practice-library.js?v=d20f1b508d";
import {runwayPlan} from "../data/runways.js?v=d20f1b508d";
import {localClips} from "./voice.js?v=d20f1b508d";
import {nextFlight, stageOf, welcome, audioSettings, library, bindTraining, stageBrowser, randomPanel} from "./training.js?v=d20f1b508d";
import {whenUnlocked, watchStartup, retryStartup} from "../../js/gate.js?v=d20f1b508d";
import {esc} from "../../js/core/util.js?v=d20f1b508d";
import {AIRCRAFT_TYPES, RADIO_AIRCRAFT, radioAircraft, buildCallsign, randomTail, sanitizeTail, validTail} from "./callsign.js?v=d20f1b508d";
import {pilotVoices, validPilotVoice} from "./voice-info.js?v=d20f1b508d";
import {createRadioAudio} from "./audio.js?v=d20f1b508d";
import {initTermPopovers} from "./terms.js?v=d20f1b508d";

const STORE_KEY = "sqs.radio.v1";

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const mode=["practice","checkride"].includes(parsed.mode)?parsed.mode:"learn";
      const aircraft=radioAircraft(parsed);
      return {
        tail: validTail(parsed.tail)?sanitizeTail(parsed.tail):"N172SP",
        overlap:["off","busy","next"].includes(parsed.overlap)?parsed.overlap:"occasional",
        scope:["towered","nontowered"].includes(parsed.scope)?parsed.scope:"any",
        previousTail:parsed.previousTail,
        model: aircraft.model,
        type: parsed.type==="November" || aircraft.names.includes(parsed.type) ? parsed.type : aircraft.names[0],
        realism: mode==="learn"?"guided":"real",
        pilotVoice: validPilotVoice(parsed.pilotVoice),
        mode,level:["medium","hard"].includes(parsed.level)?parsed.level:"easy",
        situationHistory:Array.isArray(parsed.situationHistory)?parsed.situationHistory:[],
        situationDecks:parsed.situationDecks && typeof parsed.situationDecks==="object"?parsed.situationDecks:{},
        recentFlights:Array.isArray(parsed.recentFlights)?parsed.recentFlights.slice(-4):[],
        unexpectedGoAround:parsed.unexpectedGoAround,
        lastRandomRunway:parsed.lastRandomRunway,
        drills:parsed.drills || {}, resume:checkpoint(parsed.resume), rate:parsed.rate || 1,
        radioVolume:parsed.radioVolume??1,trafficVolume:parsed.trafficVolume??1,
        light:!!parsed.light,clean:!!parsed.clean,left:!!parsed.left,weak:parsed.weak || [],
        missions: migrateMissions(parsed.missions || {}),
      };
    }
  } catch (e) {}
  return {
    scope:"any",overlap:"occasional",
    tail: "N172SP",
    model: "c172", type: "Skyhawk",
    realism: "guided",
    pilotVoice: "pilot",
    missions: {}, radioVolume:1,trafficVolume:1,mode:"learn",level:"easy", drills:{}, rate:1, weak:[],
  };
}

// v7 renamed the practice airports; carry old progress over to the new mission ids.
function migrateMissions(m) {
  const out = {};
  for (const [k, v] of Object.entries(m || {})) out[k.replace(/^kboi-/, "sqr-").replace(/^keul-/, "sqf-")] = v;
  return out;
}

// A checkpoint needs the flight state and skill scores. Leave typed and
// spoken calls, their original transcripts and clip handles in the debrief.
function checkpoint(flight) {
  if(!flight)return flight;
  return {...flight,
    attempts:(flight.attempts || []).map(({text,original,clip,...score})=>score),
    radioLog:(flight.radioLog || []).filter(entry=>entry.kind!=="pilot")
  };
}

function saveStore(st) {
  const {tap,record,...progress}=st;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch (e) {}
}

const main = document.getElementById("radio-main");
const toastEl = document.getElementById("toast");

const clips=localClips();
window.addEventListener("pagehide",()=>clips.clear());
const audio = createRadioAudio();
const recognizer = pilotSpeech();
const store = loadStore();
const session = {main,store,saveStore,checkpoint,clips,audio,recognizer,clearActive,renderHub,showToast};
let toastTimer = null;

function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
}

// Keep the in-page return from drills and debriefs. Modified clicks
// still open the Radio link in a new tab or window.
document.getElementById("rd-hub-btn").addEventListener("click", (e) => {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  renderHub();
});

function clearActive() {
  document.body.classList.remove("in-sim");
  audio.stop();
  recognizer.cancel();
  audio.setMicActive(false);
  if (session.cleanup) {
    try { session.cleanup(); } catch (e) {}
    session.cleanup = null;
  }
}

// ==================== HUB VIEW ====================
function renderHub(previous) {
  if(!previous?.id || !Array.isArray(previous.ids))previous=null;
  if(previous?.view==="scenario")return openStudyGuide(previous);
  const url=new URL(location.href);
  if(["study","scenarios","listening","practice","frequency"].includes(url.searchParams.get("training"))){
    if(url.searchParams.get("training")==="frequency"){
      for(const key of ["field","start","seed","density"])url.searchParams.delete(key);
    }
    for(const name of ["training","case","call","taxi"])url.searchParams.delete(name);
    history.replaceState(null,"",url);
  }
  // An import can't be aborted. Release the controls and ignore its eventual
  // result if Activities returns here before the flight opens.
  if (pendingLaunch) {
    pendingLaunch();
    releaseHub();
  }
  clearActive();
  delete window.__rd;
  clips.clear();
  // The mute control only lives in the flight menu. Keep drills audible on return.
  if (audio.isMuted()) audio.setMuted(false);
  document.title = "Radio Trainer · Squawk School";
  window.scrollTo({ top: 0, behavior: "instant" });



  main.innerHTML = `
    <div class="rd-hub school">
      <div class="rd-heading">
        <h1>Radio Trainer</h1>
        <button type="button" id="audio-open" class="btn" aria-controls="rd-settings" aria-expanded="false">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 7h4m5 0h9M3 17h9m5 0h4"/><circle cx="9" cy="7" r="2.6"/><circle cx="15" cy="17" r="2.6"/></svg>
          <span id="rd-identity"></span> Settings
        </button>
      </div>
      <section class="rd-prefs" id="rd-settings" aria-label="Radio settings" hidden>
      <section aria-label="Your aircraft" class="rd-plane">
        <label>Aircraft
          <select id="rd-aircraft">
            ${RADIO_AIRCRAFT.map(a=>`<option value="${a.model}" ${a===radioAircraft(store)?"selected":""}>${esc(a.name)}</option>`).join("")}
          </select>
        </label>
        <div class="rd-tail">
          <label>Tail number
            <input id="rd-cs-tail" value="${esc(store.tail)}" maxlength="6" autocapitalize="characters" autocorrect="off" spellcheck="false" aria-describedby="tail-note" placeholder="N172SP">
          </label>
          <button type="button" class="btn" id="rd-cs-rand" aria-label="Random tail number" title="Generate another tail number">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q3 0 5-4M14 9q2-3 4-3h3m-3-3 3 3-3 3"/></svg>
            Random
          </button>
        </div>
        <small id="tail-note" role="status"></small>
      </section>
        <div class="rd-setup">
          <section>
            <label class="label" for="rd-cs-type">Radio callsign</label>
            <select class="rd-cs-select" id="rd-cs-type" aria-label="Callsign prefix"></select>
            <div class="rd-cs-preview" id="rd-cs-preview"></div>
          </section>
        <section aria-label="Radio voices">
          <label class="label" for="rd-voice-sel">Your radio voice</label>
          <div class="rd-voice-row">
            <select class="rd-voice-select" id="rd-voice-sel" aria-describedby="pilot-note">
              ${Object.entries(pilotVoices).map(([id,name])=>`<option value="${id}" ${id===store.pilotVoice?"selected":""}>${name}</option>`).join("")}
            </select>
            <button type="button" class="rd-mini-btn" id="rd-voice-test" aria-label="Preview your radio voice">Preview</button>
          </div>
          <p class="rd-realism-desc" id="pilot-note">Hear your examples and accepted typed calls in this voice. Your device reads any wording outside the recording library.</p>
          <div class="rd-voice-row rd-controller">
            <select class="rd-voice-select" id="controller-name" aria-label="Tower to preview">
              ${Object.entries(towerStations).map(([id,s])=>`<option value="${id}">${s.airport} · ${s.displayName ?? s.name}</option>`).join("")}
            </select>
            <button type="button" class="rd-mini-btn" id="natural-test" aria-label="Preview Tower voice">Preview</button>
          </div>
          <p class="rd-realism-desc"><span id="tower-preview-status" role="status">Each towered airport has its own voice. Choose one to preview.</span> <a href="./audio/credits.txt" target="_blank" rel="noopener">Voice credits</a></p>
        </section>
      </div>

        ${audioSettings(store)}
      </section>
      ${welcome(store)}
      ${library(store)}
      ${stageBrowser(store)}
      ${randomPanel(store)}
      <p class="rd-fict">Fictional practice airports. Check current publications and review local procedures with your instructor.</p>
      <section id="phrasebook" class="rd-slang-sec" hidden aria-labelledby="guide-title">
        <div class="rd-finder">
          <h2 id="guide-title">What you’ll hear</h2>
          <input type="search" placeholder="Find a phrase" aria-label="Find a phrase in the guide" autocomplete="off">
          <select aria-label="Filter examples by skill"><option value="">All skills</option></select>
        </div>
        <aside class="rd-definition" hidden aria-live="polite"></aside>
        <div class="rd-slang-grid"></div>
        <p class="rd-results" role="status" hidden>No phrases found. Try fewer words.</p>
      </section>
    </div>
  `;

  async function singles(host) {
    // Single-call practice needs generated steps, but no simulation or graphics.
    let dependencies;
    try {
      dependencies=await Promise.all([
        import("../data/school.js?v=d20f1b508d"),import("../data/cross-country.js?v=d20f1b508d"),
        import("../data/airports.js?v=d20f1b508d")
      ]);
    } catch(error) { if(host.isConnected && !host.hidden)retryStartup(error,false); return; }
    if(!host.isConnected || host.hidden)return;
    const [{course,practiceCases,withFlightSeed},{arrivals},{randomWeather,createAirport}]=dependencies;
    host.querySelectorAll("details").forEach(d=>d.remove());
    const aircraft=buildCallsign(store.tail,store.type);
    const atTwinStar=buildCallsign(store.tail,store.type,"KSQT");
    const lessons=[...course.filter(m=>m.id!=="field-to-regional"),...arrivals].sort((a,b)=>a.order-b.order);
    const list=document.createDocumentFragment();
    const reviewBtn=host.querySelector("#review-only");
    for (const meta of [...lessons,...practiceCases]) {
      const cs=meta.airportId==="KSQT"?atTwinStar:aircraft;
      const group=document.createElement("details");
      group.className="rd-prefs";
      group.dataset.airport=meta.airportId;
      const plan=runwayPlan(meta.airportId,meta.runways || (meta.crosswindBank?{crosswindBank:true}:{}));
      const leg=meta.id==="regional-to-twin"?(meta.arrival?" · Arrival":" · Departure"):"";
      group.innerHTML="<summary>"+esc((meta.local?meta.title:plan.text(meta.title))+leg)+"</summary>";
      const weather=randomWeather(meta.airportId,createAirport(meta.airportId,meta.runways));
      if(meta.lahso)weather.lahso=true;
      if(meta.departureRunway)weather.departureRunway=meta.departureRunway;
      const seed=(Math.random()*2**31)|0;
      const run=withFlightSeed(seed,()=>plan.scenario(meta.build(cs,weather,store.realism)));
      for(const step of run.steps.filter(s=>s.evalSpec && s.hint && (meta.id!=="field-to-regional" || ["following","transponder","traffic","release"].includes(s.id)))) {
        const btn=document.createElement("button");
        btn.className="rd-answer";
        btn.dataset.call=meta.id+"/"+step.id;
        const review=store.weak.includes(btn.dataset.call);
        btn.dataset.review=String(review);
        btn.textContent=(review?"Review · ":"")+step.prompt;
        btn.onclick=()=>{
          audio.unlock();
          openFlight({id:meta.id,single:step.id,selection:{seed,weather,arrival:!!meta.arrival},practice:{view:"single",ids:[meta.id],call:btn.dataset.call,
            search:host.querySelector("input").value,airport:host.querySelector("select").value,
            review:reviewBtn.getAttribute("aria-pressed")==="true"}});
        };
        group.append(btn);
      }
      if(group.childElementCount>1)list.append(group);
    }
    host.append(list);
    const restore=previous?.view==="single" && previous;
    if(restore){
      host.querySelector("input").value=restore.search;
      host.querySelector("select").value=restore.airport;
      reviewBtn.setAttribute("aria-pressed",String(restore.review));
    }
    host.dispatchEvent(new Event("callsupdated"));
    if(restore){
      const row=Array.from(host.querySelectorAll("[data-call]")).find(b=>b.dataset.call===restore.call);
      if(row && !row.hidden)row.parentElement.open=true;
      const target=row && !row.hidden?row:host.querySelector("input");
      target.focus({preventScroll:true});
      target.scrollIntoView({block:"center"});
      previous=null;
    }
  }
  const preview=main.querySelector(".rd-airframe");
  const aircraftSelect=main.querySelector("#rd-aircraft");
  // The existing six poster images and CSS sketch need no GPU. Build the
  // interactive preview only when someone actually changes aircraft.
  const poster=document.createElement("figure");
  poster.className="hero172";
  const still=document.createElement("div");
  still.className="hero172-stage static-airframe";
  function showAircraft(){
    const model=radioAircraft(store).model;
    still.dataset.aircraft=model;
    still.style.backgroundImage=model==="c172" ? "" : 'url("'+new URL("../css/"+model+".webp",import.meta.url)+'")';
  }
  showAircraft();
  poster.append(still);
  preview.append(poster);
  let stage;
  const scope=main.querySelector("#random-scope");
  scope.value=store.scope;
  scope.onchange=()=>{store.scope=scope.value;saveStore(store)};
  main.querySelector("#random-situation").onclick=()=>{audio.unlock();openFlight({random:scope.value})};
  const launchPractice=(id,practice)=>{
    audio.unlock();
    openFlight({id,practice});
  };
  bindPracticeLibrary(main.querySelector("#situations"),store,launchPractice,previous);
  const guide=bindGuide(main.querySelector(".rd-slang-sec"),{store,audio,launch:launchPractice,showToast},previous);
  bindTraining({main,store,guide,audio,save:saveStore,launch:startMission,home:renderHub,recognizer,singles});
  const tailInput = main.querySelector("#rd-cs-tail");
  const typeSelect = main.querySelector("#rd-cs-type");
  const randBtn = main.querySelector("#rd-cs-rand");
  const previewEl = main.querySelector("#rd-cs-preview");
  const realismDesc = main.querySelector("#rd-realism-desc");
  function refreshPrefixes(){
    const {names}=radioAircraft(store);
    typeSelect.replaceChildren(...AIRCRAFT_TYPES.filter(t=>!t.dropN || names.includes(t.id))
      .map(t=>new Option(t.label,t.id,false,t.id===store.type)));
  }
  function refreshCallsignPreview() {
    if(!main.querySelector(".rd-slang-sec").hidden)guide.show();
    const c = buildCallsign(store.tail, store.type);

    main.querySelector("#rd-identity").textContent=store.type+" "+store.tail;
    previewEl.innerHTML = `
      <span class="mono">Initial call (full · AIM 4-2-4)</span>
      <div><b>"${esc(c.fullSpoken)}"</b></div>
      ${c.type!=="November"?`<div>Same aircraft by registration · <b>“${esc(buildCallsign(c.tail,"November").fullSpoken)}”</b></div>`:""}
      ${store.type==="Twin Star"?`<div>At Twin Star Field, use the manufacturer’s name · <b>“${esc(buildCallsign(store.tail,store.type,"KSQT").fullSpoken)}”</b></div>`:""}
      ${c.body!==c.shortChars ? `<div>After this controller shortens it · <b>“${esc(c.abbrevSpoken)}”</b></div>
        <div>Also heard on frequency · <b>“${esc(c.slangSpoken)}”</b></div>` : ""}
      <div>Use the full ID again after a handoff or with similar callsigns.</div>
    `;
  }

  function refreshRealismDesc() {
    realismDesc.textContent={
      learn:"Follow the examples on each leg.",
      practice:"Make your own calls with hints on request.",
      checkride:"Timed calls without hints or pauses."
    }[store.mode];
  }

  function renderMissionGrid() {
    main.querySelectorAll(".rd-missions[data-group]").forEach(grid=>{
      const list=course.filter(m=>stageOf(m).id===grid.dataset.group);
      grid.innerHTML=list.map(m=>{
        const plan=runwayPlan(m.airportId);
        const hist=store.missions[m.id];
        const title=esc(plan.text(m.title));
        const resume=store.resume?.id===m.id && store.mode!=="checkride";
        const status=resume?"Resume":hist?.done?"Fly again":"Start";
        return `<div class="rd-flight-row">
          <button type="button" class="rd-mcard" data-mission="${esc(m.id)}">
            <span class="rd-flight-no">${hist?.done?"✓":String(course.indexOf(m)+1).padStart(2,"0")}</span>
            <span class="rd-flight-info">
              <strong>${title}</strong>
              <span>${esc(plan.text(m.short))}</span>
              <small>${esc(m.duration)}${hist?.done?" · Best "+Number(hist.bestScore)+"%":""}</small>
            </span>
            <span class="rd-mgo">${status} →</span>
          </button>
          <button class="rd-share" type="button" data-share="${esc(m.id)}" aria-label="Copy link to ${title}" title="Copy flight link">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 15V3m-4 4 4-4 4 4M6 10H4v11h16V10h-2"/>
            </svg>
          </button>
        </div>`;
      }).join("");
    });
    main.querySelectorAll("[data-mission]").forEach(card=>card.onclick=()=>{
      const m=course.find(m=>m.id===card.dataset.mission);
      if(!m)return;
      audio.unlock();
      if(store.resume?.id===m.id && store.mode!=="checkride")startMission(nextFlight(store),store.resume);
      else startMission(m);
    });
    main.querySelectorAll("[data-share]").forEach(button=>{
      button.onclick=async ()=>{
        const link=new URL("?flight="+encodeURIComponent(button.dataset.share),location.href);
        try {
          await navigator.clipboard.writeText(link.href);
          showToast("Link copied");
        } catch {window.prompt("Copy this flight link",link.href)}
      };
    });
  }

  refreshPrefixes();
  refreshCallsignPreview();
  refreshRealismDesc();
  renderMissionGrid();
  if(previous?.view==="single"){
    main.querySelector('[data-library="4"]').click();
  }else if(previous){
    const fromGuide=previous.view==="guide";
    main.querySelector(fromGuide?'[data-library="6"]':'[data-tab="7"]').click();
    const row=main.querySelector(`[data-${fromGuide?"guide-practice":"situation"}="${previous.id}"]`);
    row?.focus({preventScroll:true});
    row?.scrollIntoView({block:"nearest"});
  }
  const note=main.querySelector("#tail-note");
  tailInput.oninput=()=>{
    tailInput.value=tailInput.value.toUpperCase().replace(/[^A-Z0-9]/g,"");
    note.textContent="";
    if(validTail(tailInput.value)){
      store.tail=sanitizeTail(tailInput.value);
      saveStore(store);
      refreshCallsignPreview();
    }
  };
  tailInput.onblur=()=>{
    if(!validTail(tailInput.value))note.textContent="Kept "+store.tail+". Use N followed by up to five characters. Start with 1–9. Use up to two letters at the end, excluding I and O.";
    tailInput.value=store.tail;
  };
  tailInput.onkeydown=e=>{if(e.key==="Enter")tailInput.blur()};

  aircraftSelect.addEventListener("change", () => {
    audio.stop();
    store.model=aircraftSelect.value;
    store.type=radioAircraft(store).names[0];
    saveStore(store);
    refreshPrefixes();
    refreshCallsignPreview();
    showAircraft();
    if (!store.light && !navigator.connection?.saveData && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stage??=import("../../js/views/hero172.js?v=d20f1b508d").then(async m=>{
        if(!preview.isConnected)return;
        const view=await m.mountHero172(preview,true,store.model);
        if(view)poster.remove();
        return view;
      }).catch(()=>{}); // Keep the matching poster on a slow or unavailable connection.
    }
    stage?.then(s=>{if(preview.isConnected)s?.setAircraft(store.model)});
    const list=main.querySelector("#single-list");
    if(!list.hidden)singles(list);
  });

  typeSelect.addEventListener("change", () => {
    store.type = typeSelect.value;
    saveStore(store);
    refreshCallsignPreview();
  });

  randBtn.addEventListener("click", () => {
    note.textContent="";
    store.tail = randomTail(store.tail);
    tailInput.value = store.tail;
    saveStore(store);
    refreshCallsignPreview();
    showToast(`Callsign set to ${store.tail}`);
  });

  main.querySelectorAll("[data-realism]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if(store.mode===btn.dataset.realism)return;
      const wasLive=store.mode==="checkride";
      store.mode = btn.dataset.realism;
      store.realism = store.mode==="learn"?"guided":"real";
      refreshCallsignPreview();
      saveStore(store);
      if(store.resume && (wasLive || store.mode==="checkride")){
        renderHub();
        main.querySelector('[data-realism="'+store.mode+'"]').focus({preventScroll:true});
        return;
      }
      main.querySelectorAll("[data-realism]").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));
      refreshRealismDesc();
    });
  });

  function describeLevel(){
    const desc=main.querySelector("#rd-level-desc");
    desc.textContent={
      easy:"Routine departures, circuits and arrivals.",
      medium:"Shared patterns, traffic sequencing and frequency changes.",
      hard:"Busy frequencies, overlapping traffic, revised clearances and last-minute changes."
    }[store.level]+" New tail number each time.";
    main.querySelector("#scenario-level").value=store.level;
  }
  describeLevel();
  main.querySelector("#scenario-level").onchange=e=>{
    store.level=e.target.value;
    saveStore(store);
    describeLevel();
  };
}

// Keep the hub usable without importing the simulator, scoring engine or
// airport geometry. Audio is still unlocked by the original button gesture.
function startMission(meta,resume,single) {
  openFlight({id:meta.id,resume,single});
}

let pendingLaunch;
function releaseHub() {
  pendingLaunch=null;
  main.inert=false;
  main.removeAttribute("aria-busy");
}

async function openFlight(options) {
  if (pendingLaunch) return;
  const ready=pendingLaunch=watchStartup();
  main.inert=true;
  main.setAttribute("aria-busy","true");
  try {
    if (!session.launch || (!store.light && !session.createAirportScene)) {
      const [{launch},scene]=await Promise.all([
        import("./flight.js?v=d20f1b508d"),
        store.light ? null : import("./scene3d.js?v=d20f1b508d").catch(()=>{
          if (pendingLaunch===ready) showToast("3D unavailable. Switched to the airport map.");
        })
      ]);
      if (pendingLaunch!==ready) return;
      session.launch=launch;
      session.createAirportScene=scene?.createAirportScene;
    }
    if (options.link) {
      const query = new URLSearchParams(location.search);
      if (query.has("lesson") && !query.has("lab")) {
        options.fromLesson = await import("../../js/core/lesson-return.js?v=d20f1b508d")
          .then(m=>m.lessonReturn(query.get("lesson"))).catch(()=>null);
        if (pendingLaunch!==ready) return;
      }
    }
    main.inert=false;
    session.launch(session, options);
    ready();
  } catch(error) {
    if (pendingLaunch!==ready) return;
    if (options.link) throw error; // The shared entry gate handles direct links.
    retryStartup(error,false);
  } finally {
    if (pendingLaunch===ready) releaseHub();
  }
}

async function openFrequency(){
  if(pendingLaunch)return;
  const ready=pendingLaunch=watchStartup();
  clearActive();
  delete window.__rd;
  clips.clear();
  audio.setMuted(false);
  try{
    const {mountFrequency}=await import("./frequency.js?v=d20f1b508d");
    if(pendingLaunch!==ready)return;
    document.title="Busy frequency · Radio Trainer · Squawk School";
    window.scrollTo({top:0,behavior:"instant"});
    session.cleanup=mountFrequency(session);
    ready();
  }catch(error){if(pendingLaunch===ready)retryStartup(error,false)}
  finally{if(pendingLaunch===ready)releaseHub()}
}

async function openStudyGuide(initial){
  if(pendingLaunch)return;
  const ready=pendingLaunch=watchStartup();
  clearActive();
  delete window.__rd;
  clips.clear();
  audio.setMuted(false);
  try{
    const {mountStudyGuide}=await import("./study-guide.js?v=d20f1b508d");
    if(pendingLaunch!==ready)return;
    document.title="Radio call study guide · Radio Trainer · Squawk School";
    window.scrollTo({top:0,behavior:"instant"});
    session.cleanup=mountStudyGuide(main,{store,audio,initial,
      launch:(id,practice,selection)=>openFlight({id,practice,selection})});
    ready();
  }catch(error){if(pendingLaunch===ready)retryStartup(error,false)}
  finally{if(pendingLaunch===ready)releaseHub()}
}

initTermPopovers();
whenUnlocked(()=>{
  const query=new URL(location.href).searchParams;
  if(query.has("flight"))return openFlight({link:true});
  if(query.get("training")==="frequency")return openFrequency();
  if(["study","scenarios"].includes(query.get("training")))return openStudyGuide();
  renderHub();
  const tab={listening:3,practice:7}[query.get("training")];
  if(typeof tab==="number")main.querySelector(`[data-tab="${tab}"]`)?.click();
});
