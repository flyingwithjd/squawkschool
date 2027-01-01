import {arrivalFor} from "../data/cross-country.js?v=9c1dee524a";
import {overlapGate} from "./overlap.js?v=9c1dee524a";
import {assignControllers} from "./controller-voices.js?v=9c1dee524a";
import {liveFlight} from "./live-flight.js?v=9c1dee524a";
import {responseClock, missionFacts, landingPlan} from "./checkride.js?v=9c1dee524a";
import {beforeCall, callNavigation, exchangeStart, leadsToReply as pairedListen} from "./call-navigation.js?v=9c1dee524a";
import {controllerDelivery} from "../data/controller-calls.js?v=9c1dee524a";
import {progressiveTaxi} from "../data/progressive-taxi.js?v=9c1dee524a";
import {flightVariation} from "../data/practice-topics.js?v=9c1dee524a";
import {course, nextFlight, practiceCases as situations, randomPractice, flightLink, resumedTraffic, withFlightSeed} from "../data/school.js?v=9c1dee524a";
import {spokenExample, spokenPilotCall, reviewExample} from "./phraseology.js?v=9c1dee524a";
import {clarifications,isShortAnswer,repeatParts} from "./clarifications.js?v=9c1dee524a";
import {runwayPlan} from "../data/runways.js?v=9c1dee524a";
import {readingDifference} from "./voice.js?v=9c1dee524a";
import {createMapScene} from "./map-scene.js?v=9c1dee524a";
import {esc} from "../../js/core/util.js?v=9c1dee524a";
import {AIRPORTS, createAirport, FEET_PER_UNIT, randomWeather} from "../data/airports.js?v=9c1dee524a";
import {pickAmbientChatter, buildAwosBroadcast} from "../data/missions.js?v=9c1dee524a";
import {towerAtis} from "../data/regional.js?v=9c1dee524a";
import {radioAircraft, buildCallsign, randomTail} from "./callsign.js?v=9c1dee524a";
import {interpretTransmission, evaluateTransmission, transcriptEdits} from "./evaluator.js?v=9c1dee524a";
import {createAirportDiagram} from "./diagram.js?v=9c1dee524a";
import {termify} from "./terms.js?v=9c1dee524a";

// Same review threshold as in the P6/P7 comparison. Confidence decides whether to
// verify the transcript, never how many points a transmission earns.
const REVIEW_THRESHOLD = 0.79;

// ==================== FULL-SCREEN GLASS COCKPIT ====================
function skillReport(attempts) {
  const groups=new Map();
  for(const a of attempts) for(const c of a.firstChecks || a.checks) {
    const name=/Callsign/i.test(c.label)?"Identification":/runway|hold short|cross |taxiway|taxi route/i.test(c.label)?"Runways & taxi":/altitude|position|downwind|base|final/i.test(c.label)?"Position":/freq|ATIS/i.test(c.label)?"Frequencies & ATIS":"Message details";
    const counts=groups.get(name) || [0,0];
    counts[0]+=Number(c.ok && !(a.earlyAbbrev && name==="Identification"));
    counts[1]++;
    groups.set(name,counts);
  }
  return [...groups].sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).map(([name,[ok,n]])=>
    `<div class="rd-skill-row"><span>${esc(name)}</span><progress aria-label="${esc(name)}" value="${ok}" max="${n}"></progress><span class="mono">${ok}/${n}</span></div>`).join("");
}

function startRandomSituation(session,scope="any") {
  const {store, saveStore, audio}=session;
  audio.unlock();
  const meta=randomPractice(store,scope);
  // Random practice keeps the user's personal callsign intact.
  const tail=randomTail(store.tail,store.previousTail);
  store.previousTail=tail;
  saveStore(store);
  startMission(session,{...meta,practiceTail:tail});
}

function startMission(session, meta, resume=null, single=null, carry=null, restart=null, fromLesson=null) {
  const {main,store,saveStore,checkpoint,clips,audio,recognizer,clearActive,renderHub,showToast,createAirportScene}=session;
  const live=store.mode==="checkride",guided=store.mode==="learn";
  const skipLabel='Skip animation <svg aria-hidden="true" viewBox="0 0 18 16" width="16" height="16" fill="currentColor"><path d="M1 2v12l9-6zM10 2v12l8-6z"/></svg>';
  if(live)resume=null;
  // Each new flight opens on the mic. A timed flight needs an immediate
  // way to respond even while the local voice model is unavailable.
  let inputMode=!recognizer.supported || recognizer.denied || (live && !recognizer.ready) ? "type" : "ptt";
  if(!carry) clips.clear();
  if (resume?.arrival) meta=arrivalFor(resume.id);
  let unable=resume?.unable || single?.startsWith("normal-") || false;
  clearActive();
  if (!meta) return renderHub();

  const runways=resume?.runways || restart?.runways || carry?.runways || meta.runways || (meta.crosswindBank?{crosswindBank:true}:{});
  const plan=runwayPlan(meta.airportId,runways);
  const airport=createAirport(meta.airportId,runways);
  const aircraft=resume?.aircraft || restart?.aircraft || carry?.aircraft || {model:store.model,type:store.type,tail:meta.practiceTail || store.tail};
  const callsign=buildCallsign(aircraft.tail,aircraft.type,meta.airportId);
  const registration=buildCallsign(aircraft.tail,"November");
  const weather = restart?.weather || resume?.weather || randomWeather(meta.airportId,airport);
  if (meta.departureRunway) weather.departureRunway=meta.departureRunway;
  if (meta.lahso) airport.lahso=weather.lahso=true;
  // Builds are re-run when the pilot SAYS a different intention (touch and go / full stop) for a circuit.
  // A seeded Math.random keeps any randomized parts of a mission identical between rebuilds.
  const runSeed = restart?.seed ?? resume?.seed ?? ((Math.random() * 2 ** 31) | 0);
  const trafficSeed=carry?.trafficSeed ?? resume?.trafficSeed ?? restart?.trafficSeed ?? runSeed;
  if(!carry)audio.resetTrafficVoices(trafficSeed);
  const demoShort=meta.id==="radio-last-three";
  const delivery={seed:runSeed,guided:guided && !demoShort};
  const taxiRequests=new Set(resume?.taxiRequests || restart?.taxiRequests || []);
  function buildRun(intents,contact) {
    const raw=withFlightSeed(runSeed,()=>meta.build(callsign, weather, store.realism, { intents, unable, contact }));
    if(airport.type==="towered")progressiveTaxi(raw,callsign,taxiRequests);
    return controllerDelivery(plan.scenario(raw),callsign,delivery);
  }
  const replayLap=Number(single?.match(/-l(\d+)-/)?.[1] || 0);
  const source = (single && restart?.script) || buildRun(resume?.intents || Array(replayLap).fill("tng"));
  const run = single ? {...source} : source;
  for (const [key,ft] of Object.entries(run.altitudeOverride || {})) {
    airport.nodes[key].altFt=ft;
    airport.nodes[key].y=ft/FEET_PER_UNIT;
  }
  let previousMessage=null,shortCallAllowed=false;
  if (single) {
    const index=run.steps.findIndex(s=>s.id===single);
    if (index<0) return renderHub();
    // Rehearsing one call starts everyone at that point of the flight.
    // Otherwise an aircraft that already landed can reappear on final.
    // Include the incoming calls that set up this response. A pilot
    // reporting traffic on CTAF can be as important as a Tower clearance.
    const start=exchangeStart(run.steps,index);
    const entry=beforeCall(run,start);
    run.startNode=entry.nodeId;
    if(start===index && (run.steps[index].kind==="readback" || entry.lastAtc===run.steps[index-1]?.arrivalAtc)){
      previousMessage=entry.lastAtc;
    }
    shortCallAllowed=entry.abbrevAllowed;
    run.initialTraffic=resumedTraffic(run,start);
    const target=run.steps[index];
    const selected={...target,atcReply:target.evalSpec?.requestRepeat || target.progressiveRequest ? target.atcReply : null,
      atcConfirm:null,decide:false};
    const next=run.steps[index+1];
    const action=next?.choices?.find(c=>c.correct);
    // Let the student watch the result without adding another exchange.
    if(!selected.replyPath && !selected.trafficMoves && next?.kind==="taxi" &&
      (action?.trafficMoves?.length || action?.path?.some(id=>airport.nodes[id]?.onRunway))) {
      selected.replyPath=action.path;
      selected.stageTraffic=next.stageTraffic || selected.stageTraffic;
      selected.trafficMoves=action.trafficMoves;
      selected.trafficCue=next.trafficCue;
      selected.waitForTraffic=next.waitForTraffic;
    }
    run.startFreq=airport.freqs[selected.freqKey]?.freq || run.startFreq;
    run.steps=[...run.steps.slice(start,index),selected];
  }

  document.body.classList.add("in-sim");
  const title=meta.local?meta.title:plan.text(meta.title);
  const practice=(meta.situation && !meta.isRandom || single) && session.practice;
  document.title = `${title} · Radio · Squawk School`;

  const state = {
    runways, aircraft, trafficSeed, stepIdx: 0, live, standby:live && !carry,
    controllers:assignControllers(store.pilotVoice,resume?.controllers || carry?.controllers || restart?.controllers,airport.id),
    nodeId: run.startNode,
    activeFreq: run.startFreq,
    abbrevAllowed: false,
    showTranscript: store.realism !== "real",
    showHint: false,
    retryHint: "",
    lastAtc: null,
    lastChannel:null,
    atcAlert: false,
    feedback: null,
    radioLog: [],
    voiceDraft: "",
    pttLive: false,
    moving: false,
    skipAnimations: carry?.skipAnimations ?? false,
    arrivalAudio: false,
    attempts: [],
    incursions: 0,
    tipsCollected: new Set(),
    waitingForContinue: false,
    pendingExchange: null,
    modal: null, // null | "diagram" | "kneeboard" | "log"
    kb: { atis: "", rwy: "", taxi: "", hold: "", freq: "" },
    intents: [],
    tngCount: 0,
    voiceFail: false,
    lastHeard: "",
    editHeard: false,
    lastRef: "",
  };

  if (carry) {
    state.attempts=carry.attempts;
    state.radioLog=carry.radioLog;
    state.incursions=carry.incursions;
    state.tipsCollected=carry.tipsCollected;
  }
  if (resume) {
    for(const key of ["nodeId","activeFreq","abbrevAllowed","attempts","incursions","radioLog","kb","intents","tngCount","lastAtc"]) state[key]=resume[key];
    state.tipsCollected=new Set(resume.tips);
  }
  if (single) state.abbrevAllowed=shortCallAllowed;
  // Preserve the branch as it was when the pilot spoke. A later request
  // can change this flight's remaining steps, even for the same step ID.
  // Never serialize a scenario, clip or transcript into saved progress.
  const rehearsals=carry?.rehearsals || new WeakMap();
  const conditions={runways,weather,seed:runSeed,aircraft,trafficSeed,controllers:state.controllers};
  const priorLeg=carry?.conditions || resume?.priorLeg;
  function logAttempt(attempt,leadIn){
    state.attempts.push(attempt);
    rehearsals.set(attempt,{...conditions,script:{...source},taxiRequests:[...taxiRequests],leadIn});
  }
  const freqEntries = Object.entries(airport.freqs).filter(([station,f])=>
    !f.optional || source.steps.some(step=>step.freqKey===station));
  const browse=!live && !single && callNavigation(run.steps,0).total>1;

  main.innerHTML = `
    <div class="fs-app" id="fs-app" data-mode="${esc(store.mode)}">
      <!-- Layer 0: Full-bleed 3D World -->
      <div class="fs-canvas" id="fs-canvas"></div>
      <div class="fs-altitude" hidden>
        <span class="fs-alt-scale" aria-hidden="true"></span>
        <div><span class="fs-flight-phase">Airborne</span> <strong></strong> <span>FT MSL</span></div>
      </div>

      <!-- Layer 1: Slim Floating Top Bar -->
      <div class="fs-top">
        <div class="fs-pillrow">
          <a class="fs-home" href="/"><img src="../assets/brand/squawk-mark.svg?v=9c1dee524a" alt="Squawk School home" width="40" height="14"></a>
          <button type="button" class="fs-iconbtn fs-nav-btn" id="fs-exit" title="Back to Radio" aria-label="Back to Radio">← <span>Radio</span></button>
          <button type="button" class="fs-iconbtn fs-nav-btn" id="fs-reset" title="Restart lesson" aria-label="Restart lesson">↺ <span>Restart</span></button>
        </div>

        <div class="fs-status">
          <span>${esc(store.mode)} <span class="fs-field-name">· ${esc(airport.name)}</span></span>
          <div class="fs-step-nav" role="group" aria-label="Flight progress">
            ${browse?'<button type="button" id="fs-prev-call" aria-label="Previous call" title="Previous call"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M12.5 4 6.5 10l6 6"/></svg></button>':""}
            <span id="fs-step-pill" aria-live="polite"></span>
            ${browse?'<button type="button" id="fs-next-call" aria-label="Next call" title="Next call"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="m7.5 4 6 6-6 6"/></svg></button>':""}
          </div>
          ${live?'<span id="fs-clock" role="timer"></span>':""}
        </div>

        <div class="fs-pillrow">
          <details class="fs-tools"><summary class="fs-iconbtn" aria-label="More flight tools">•••</summary>
            <div class="fs-tool-list">
            <button type="button" class="fs-iconbtn" id="fs-kb-btn">Kneeboard</button>
          <button type="button" class="fs-iconbtn" id="fs-log-btn" title="Radio log">Radio log</button>
            ${live?"":'<button type="button" class="fs-iconbtn" id="fs-fast" aria-pressed="false">Skip animations</button>'}
          <button type="button" class="fs-iconbtn muted" id="fs-mute-btn" aria-pressed="${audio.isMuted() ? "true" : "false"}" title="Toggle VHF audio">${audio.isMuted() ? "Unmute" : "Mute"}</button></div></details>
        </div>
      </div>

      <div class="fs-look" role="group" aria-label="Scan the runway" hidden>
        <button type="button" data-look="left" aria-pressed="false">← Look left</button>
        <button type="button" data-look="ahead" aria-pressed="true">Ahead</button>
        <button type="button" data-look="right" aria-pressed="false">Look right →</button>
      </div>
      <div class="fs-look" id="fs-watch" role="group" aria-label="Camera view" hidden>
        <button type="button" data-camera="own" aria-pressed="false">My aircraft</button>
        <button type="button" data-camera="traffic" aria-pressed="true">Follow traffic</button>
      </div>
      <!-- Keep the identity and map shortcut visible at every viewport size. -->
      <button type="button" class="fs-gps" id="fs-gps" aria-label="Open airport map with traffic and taxiways" title="Airport map (M)" aria-controls="fs-modal">
        <span class="fs-gps-head">
          <span class="fs-gps-cs">${esc(airport.id)} · <span class="fs-radio-model">${esc(radioAircraft(aircraft).name)} · </span><b class="fs-radio-tail">${esc(callsign.tail)}</b></span>
          <span id="fs-gps-mode"><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"><path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"/></svg>Map</span>
        </span>
        <span class="fs-gps-telem" id="fs-gps-telem">HDG ---° · --- FT</span>
      </button>

      <div class="fs-console">
      <div class="fs-plan" hidden aria-live="polite" aria-atomic="true"></div>
      <div class="fs-flow">
      <!-- Floating Speaker Focus Camera Badge (visible when camera pans to Tower or speaking aircraft) -->
      <button type="button" class="fs-spk-pill" id="fs-spk-pill" hidden></button>

      <!-- Layer 3: Floating ATC Live Radio Subtitle -->
      <div class="fs-atc" id="fs-atc" hidden></div>

      <!-- Layer 4: Always-Visible Bottom Cockpit Dock -->
      <div class="fs-dock" id="fs-dock"></div></div>
      <div class="fs-map-slot">
        <button type="button" class="fs-map-preview" aria-label="Expand airport diagram">
          <span class="fs-map-name">${esc(airport.name)}<span>Map ↗</span></span>
          <span id="fs-gps-map" aria-hidden="true"></span>
          <span class="fs-map-position" id="fs-position"></span>
        </button>
      </div>
        <div class="fs-com" role="group" aria-label="COM1 Radio">
          <span class="rd-com-led" id="fs-led"></span>
          ${freqEntries.map(([key, f]) => `
            <button type="button" class="fs-freq ${f.freq === state.activeFreq ? "on" : ""}" data-freq="${esc(f.freq)}" data-fkey="${esc(key)}" aria-label="${esc(f.label)} ${esc(f.freq)}" aria-pressed="${f.freq===state.activeFreq}">
              <span>${esc(f.short)}</span><b>${esc(f.freq)}</b>
            </button>
          `).join("")}
        </div>
      <div class="fs-action-bar"></div></div>

      <!-- Layer 5: Floating Modal Sheet (Full GPS Diagram / Kneeboard / Radio Log) -->
      <div class="fs-modal-bg" id="fs-modal-bg" hidden>
        <div class="fs-modal" id="fs-modal">
          <div class="fs-modal-head">
            <span class="label" id="fs-modal-title">Airport Diagram</span>
            <button type="button" class="rd-mini-btn" id="fs-modal-close">Close ✕</button>
          </div>
          <div class="fs-modal-body" id="fs-modal-body"></div>
        </div>
      </div>
    </div>
  `;

  const canvasHost = main.querySelector("#fs-canvas");
  const gpsMapHost = main.querySelector("#fs-gps-map");
  const gpsTelemEl = main.querySelector("#fs-gps-telem");
  const altitudeEl=main.querySelector(".fs-altitude");
  const altitudeValue=altitudeEl.querySelector("strong");
  const phaseLabel=altitudeEl.querySelector(".fs-flight-phase");
  const positionEl = main.querySelector("#fs-position");
  const spkPillEl = main.querySelector("#fs-spk-pill");
  const stepPillEl = main.querySelector("#fs-step-pill");
  const previousCall=main.querySelector("#fs-prev-call");
  const nextCall=main.querySelector("#fs-next-call");
  const ledEl = main.querySelector("#fs-led");
  const atcEl = main.querySelector("#fs-atc");
  const dockEl = main.querySelector("#fs-dock");
  const fsMuteBtn = main.querySelector("#fs-mute-btn");
  const modalBg = main.querySelector("#fs-modal-bg");
  const modalTitle = main.querySelector("#fs-modal-title");
  const modalBody = main.querySelector("#fs-modal-body");

  let scene3d;
  if (!store.light && createAirportScene) {
    try { scene3d=createAirportScene(canvasHost,airport,{...weather,aircraft:aircraft.model}); }
    catch (e) { showToast("3D unavailable. Switched to the airport map."); }
  }
  const mapOnly=!scene3d;
  if (!scene3d) {
    scene3d=createMapScene(canvasHost,airport);
  }
  const look=main.querySelector(".fs-look");
  if(look && scene3d.lookAlongRunway){
    for(const button of look.querySelectorAll("button"))button.onclick=()=>{
      clearTimeout(speakerReturnTimer);
      scene3d.lookAlongRunway(state.nodeId,button.dataset.look==="ahead"?null:button.dataset.look);
      syncHud();
    };
  }
  const panel=main.querySelector(".fs-console");
  const brief=panel.querySelector(".fs-plan");
  function showPlan(){
    const goal=landingPlan(run.steps,state.stepIdx,state.intents);
    const html=goal ? `<span>${goal.choice?"Your choice":"Plan"}</span><strong>${esc(goal.now)}</strong>`+
      (goal.next?`<span class="fs-plan-next">then ${esc(goal.next.toLowerCase())}</span>`:"") : "";
    if(brief.innerHTML!==html)brief.innerHTML=html;
    brief.hidden=!goal;
  }
  const flow=panel.querySelector(".fs-flow");
  const actions=panel.querySelector(".fs-action-bar");
  actions.classList.toggle("rd-left",!!store.left);
  const miniGps = createAirportDiagram(gpsMapHost, airport, { compact: true });
  let fullDiagInstance = null;
  let diagramView="auto";
  let speakerReturnTimer = null;
  let activeSpeakerMsg = null;
  const watch=main.querySelector("#fs-watch");
  let watchedTraffic=null;
  for(const button of watch.children)button.onclick=()=>{
    if(!watchedTraffic)return;
    if(button.dataset.camera==="traffic")scene3d.focusSpeaker(watchedTraffic);
    else scene3d.clearSpeakerFocus();
  };

  const fastButton=main.querySelector("#fs-fast");
  fastButton?.setAttribute("aria-pressed",String(state.skipAnimations));
  const motion=live?liveFlight(scene3d,airport,failLive):scene3d;
  const clock=live?responseClock(main.querySelector("#fs-clock"),()=>{
    const step=currentStep();
    failLive(step.kind==="listen"?"You missed the frequency change.":
      "No response in time on "+airport.freqs[step.freqKey].label+".");
  },()=>performance.now(),motion.nextLimit):null;
  let ticker;
  function failLive(reason,example){
    if(state.finished || !dockEl.isConnected)return;
    state.failure={reason,example:example || currentStep()?.hint || currentStep()?.choices?.find(c=>c.correct)?.label,
      position:airport.nodes[state.nodeId]?.area,heard:state.lastHeard};
    finishMission();
  }
  // Match by ID across curriculum changes. Pre-ID saves used only the index.
  const savedSteps=resume && !resume.stepId && airport.type==="towered"
    ? run.steps.filter(s=>!(["departure-info","copy-departure","approach-code","approach-inbound","readback-entry","ack-parking"].includes(s.id)
      || (meta.id==="international-arrival" && ["direct","descent","inbound"].includes(s.id))
      || (s.id==="atis" && !meta.arrival && meta.id!=="sqr-cold-dep")
      || (s.id==="readback-tower-ho" && meta.id==="sqr-standby-trap"))) : null;
  const savedId=resume?.stepId || savedSteps?.[resume.stepIdx]?.id;
  const startIndex=savedId?Math.max(0,run.steps.findIndex(s=>s.id===savedId)):resume?.stepIdx || 0;
  // Older flights switched to Tower while still outside the airspace.
  // Restore the location reached by the new inbound leg on those saves.
  if(resume && airport.type==="towered" && ["outside","outside_hold"].includes(state.nodeId)){
    const lastLeg=run.steps.slice(0,startIndex).findLast(s=>s.kind==="taxi");
    if(lastLeg?.choices?.find(c=>c.correct)?.path?.at(-1)==="inbound_5mi")state.nodeId="inbound_5mi";
  }
  scene3d.placeAtNode(state.nodeId);
  motion.setTraffic(resume ? resumedTraffic(run,startIndex,resume.traffic) : run.initialTraffic || []);
  miniGps.setTraffic(scene3d.getTrafficPositions());

  function cameraChoice(following){
    watch.hidden=false;
    look.hidden=true;
    watch.children[0].setAttribute("aria-pressed",String(!following));
    watch.children[1].setAttribute("aria-pressed",String(following));
  }
  scene3d.setSpeakerFocusListener((focus) => {
    if (!spkPillEl || live) return;
    if(watchedTraffic)cameraChoice(!!focus?.watchTraffic);
    if (focus) {
      spkPillEl.hidden = false;
      spkPillEl.className = `fs-spk-pill ${focus.type === "traffic" ? "traffic" : "tower"}`;
      if (focus.type === "traffic") {
        // Where is it relative to you (clock position + distance), and what it means for you.
        const own = scene3d.getState();
        const tp = scene3d.getTrafficPositions().find(t=>t.id===focus.traffic.id);
        let where = "";
        // During a crossing the initial bearing is immediately stale.
        if (tp && !activeSpeakerMsg?.watchTraffic) {
          const brg = (Math.atan2(tp.x - own.x, -(tp.z - own.z)) * 180) / Math.PI;
          const rel = (((brg - own.hdg) % 360) + 360) % 360;
          const clock = Math.round(rel / 30) % 12 || 12;
          const nm = miniGps.unitsToNm(Math.hypot(tp.x - own.x, tp.z - own.z));
          where = ` · ${clock} o'clock, ${nm < 0.95 ? nm.toFixed(1) : Math.round(nm)} NM`;
        }
        const cue = activeSpeakerMsg?.cue || focus.location || "Look for the transmitting aircraft on the map.";

        spkPillEl.innerHTML = `<span class="fs-spk-who">${esc(focus.label)}${where}</span><span class="fs-spk-cue">${esc(cue)}</span><span class="fs-spk-back">Return to aircraft</span>`;
      } else {
        spkPillEl.textContent = `${focus.label} · Return to aircraft`;
      }
    } else {
      spkPillEl.hidden = true;
    }
  });

  const toolsMenu=main.querySelector(".fs-tools");
  main.querySelector("#fs-app").addEventListener("click",e=>{
    if (!e.target.closest(".fs-tools summary")) toolsMenu.open=false;
  });

  spkPillEl.addEventListener("click", ()=>{
    if(watchedTraffic)scene3d.clearSpeakerFocus();
    else returnToAircraft();
  });
  function returnToAircraft() {
    clearTimeout(speakerReturnTimer);
    activeSpeakerMsg = null;
    scene3d.clearSpeakerFocus();
    miniGps.setActiveSpeaker(null);
    if (fullDiagInstance) fullDiagInstance.setActiveSpeaker(null);
  }

  function computeDisplayAlt(sceneState) {
    const node = airport.nodes[state.nodeId];
    if (!sceneState.moving && node) {
      if (run.altitudeOverride && run.altitudeOverride[state.nodeId] != null) {
        return run.altitudeOverride[state.nodeId];
      }
      if (node.altFt != null) return node.altFt;
      if (node.ground) return airport.elevation;
    }
    return sceneState.onGround ? airport.elevation : Math.round(airport.elevation + sceneState.y * FEET_PER_UNIT);
  }

  let lastTelemetry;
  function syncHud() {
    const s = scene3d.getState();
    if(look && scene3d.lookAlongRunway){
      const busy=state.moving || state.waitingForContinue;
      const hideLook=!watch.hidden || scene3d.getSpeakerFocus()?.type==="traffic" || (busy && !state.holding) || state.arrivalAudio || s.moving ||
        !airport.nodes[state.nodeId]?.holdShort || state.finished || state.standby || !currentStep();
      if (look.hidden!==hideLook) look.hidden=hideLook;
      if(!look.hidden){
        const direction=scene3d.getRunwayLook() || "ahead";
        if(look.dataset.direction!==direction){
          look.dataset.direction=direction;
          for(const button of look.children)button.setAttribute("aria-pressed",String(button.dataset.look===direction));
        }
      }
    }
    const liveTraffic = scene3d.getTrafficPositions();
    miniGps.updateOwnship(s.x, s.z, s.hdg, s.onGround, liveTraffic);
    fullDiagInstance?.updateOwnship(s.x, s.z, s.hdg, s.onGround, liveTraffic);

    let node = airport.nodes[state.nodeId];
    let transit = "";
    // The route contains destinations only. Don't announce a reporting
    // point, runway exit or hold line as soon as motion starts.
    if (state.moving && state.movePath?.length) {
      const end=state.movePath.at(-1);
      let best = Math.hypot(node.x - s.x, node.z - s.z);
      for (const id of state.movePath) {
        const n = airport.nodes[id];
        if (!n || !n.area) continue;
        const d = Math.hypot(n.x - s.x, n.z - s.z);
        if (d < best) { best = d; node = n; }
      }
      if(s.moving && !state.holding){
        if(end==="midfield_over")transit="Inbound to midfield";
        else if(state.nodeId==="midfield_over" && node===airport.nodes.midfield_over)transit="Outbound for the teardrop entry";
        else if(node===airport.nodes[end] && (node.holdShort || end.startsWith("clear_") || !node.ground)){
          transit="Next · "+node.area;
        }
      }
    }
    const altFt = computeDisplayAlt(s);
    // Show ownship altitude only in the student's chase view. Traffic and
    // tower cameras may be thousands of feet away from the student.
    altitudeEl.hidden=mapOnly || s.onGround || !!scene3d.getSpeakerFocus?.() || state.standby;
    if(!altitudeEl.hidden){
      const value=altFt.toLocaleString("en-US");
      const phase=currentStep()?.evalSpec?.climbReport || s.departing || s.pitch>1 ? "Climbing" :
        s.pitch < -1 ? "Descending" : "Airborne";
      if(altitudeValue.textContent!==value){
        altitudeValue.textContent=value;
        altitudeEl.style.setProperty("--alt-offset",(altFt%500)/10+"px");
      }
      if(phaseLabel.textContent!==phase)phaseLabel.textContent=phase;
    }
    const hdgStr = String(Math.round(((s.hdg % 360) + 360) % 360) || 360).padStart(3, "0");
    const landingRunway=state.moving && currentStep()?.evalSpec?.runwayChange && !unable
      ? currentStep().evalSpec.runway : airport.activeRunway;
    const strip=airport.runways.find(r=>r.ends.includes(landingRunway)) || airport.runways[0];
    const end=strip.ends[0]===landingRunway?1:2;
    const dx=strip["x"+end]-strip["x"+(3-end)], dz=strip["z"+end]-strip["z"+(3-end)];
    const length=Math.hypot(dx,dz);
    const x=s.x-strip["x"+end], z=s.z-strip["z"+end];
    const along=(dx*x+dz*z)/length;
    const final=!s.onGround && along>0 && Math.abs(dx*z-dz*x)<2*length &&
      (dx*Math.sin(s.hdg*Math.PI/180)-dz*Math.cos(s.hdg*Math.PI/180))<-.97*length;
    const offset=meta.id==="international-alignment" && !s.onGround && along>0;
    const exactDistNm=final ? along/90 : offset ? Math.hypot(x,z)/90 : !s.moving ? node?.distNm : null;
    const gps = miniGps.getGpsInfo(s.x, s.z, s.onGround, exactDistNm);

    const telemetry = !s.onGround
      ? `<em>${gps.distNm.toFixed(1)} NM · ${final?"FINAL":offset?"TO "+airport.activeRunway:String(gps.brg).padStart(3, "0")+"°"}</em><span>${altFt.toLocaleString()} FT</span>`
      : `<span>HDG ${hdgStr}°</span><span>${altFt.toLocaleString()} FT</span>`;
    if (telemetry!==lastTelemetry) gpsTelemEl.innerHTML=lastTelemetry=telemetry;
    const area=transit || node?.area || "";
    if(area!==positionEl.textContent)positionEl.textContent=area;
  }
  syncHud();
  const syncInterval = setInterval(() => {
    if (!live && state.moving && scene3d.syncMovement) {
      const {remaining, holding} = scene3d.syncMovement();
      // Finishing a leg can enter a new step or dispose this scene.
      if (state.finished || !dockEl.isConnected) return;
      const label = dockEl.querySelector("#fs-movement");
      if (state.moving && label && remaining > 0) {
        const phase = holding ? (state.holding ? "Holding" : "Traffic") :
          scene3d.getState().onGround ? "Taxiing" : "Flying";
        const text = phase + " · " + Math.ceil(remaining / 1000) + "s";
        if (label.textContent !== text) label.textContent = text;
      }
    }
    syncHud();
  }, 120);

  // Top bar actions
  const exitFlight = main.querySelector("#fs-exit");
  const origin = meta.fromLab ? {href:"/flight",title:"Flight Lab"} : fromLesson;
  const exit = origin ? () => { location.href = origin.href; } :
    () => renderHub(practice?{...practice,id:meta.id}:null);
  if (origin) {
    exitFlight.querySelector("span").textContent = meta.fromLab ? "Lab" : "Lesson";
    exitFlight.title = "Return to " + origin.title;
    exitFlight.setAttribute("aria-label", exitFlight.title);
  }
  exitFlight.onclick = exit;
  fsMuteBtn.addEventListener("click", () => {
    audio.unlock();
    audio.setMuted(!audio.isMuted());
    const m = audio.isMuted();
    fsMuteBtn.textContent = m ? "Unmute" : "Mute";
    fsMuteBtn.setAttribute("aria-pressed", m ? "true" : "false");
    syncReception();
  });

  // Modals: Full GPS Diagram, Kneeboard, Radio Log
  function openModal(kind) {
    state.modal = kind;
    recognizer.cool?.();
    if(state.pttLive)cancelMic();
    modalBg.hidden = false;
    fullDiagInstance = null;

    if (kind === "reset") {
      modalTitle.textContent="Restart lesson?";
      modalBody.innerHTML='<p>Start this '+(single?"call":"flight")+' over and clear this attempt. Your completed flights and best scores stay saved.</p><div class="btns mt"><button class="btn pri" id="confirm-reset">Restart lesson</button><button class="btn" id="cancel-reset">Keep flying</button></div>';
      modalBody.querySelector("#cancel-reset").onclick=closeModal;
      modalBody.querySelector("#confirm-reset").onclick=restartLesson;
      modalBody.querySelector("#cancel-reset").focus();
    } else if (kind === "diagram") {
      const complex=airport.runways.length>2;
      modalTitle.textContent = airport.name+" · Map";
      const views=complex?[["auto","Overview"],["main",parseInt(airport.runways[0].ends[1])+" L/C/R"],
        ["pair",parseInt(airport.runways.find(r=>r.axis)?.ends[0])+" L/R"],["follow","Follow"]]:
        [["auto","Overview"],["airport","Airport"],["follow","Follow"]];
      modalBody.innerHTML = `<div class="fs-map-views" role="group" aria-label="Map view">
        ${views.map(([key,label])=>`<button type="button" data-view="${key}" aria-pressed="${key===diagramView}">${label}</button>`).join("")}
      </div><div class="fs-modal-diag" id="fs-modal-diag"></div>`;
      fullDiagInstance = createAirportDiagram(modalBody.querySelector("#fs-modal-diag"), airport, { compact: false });
      fullDiagInstance.setView(diagramView);
      const controls=modalBody.querySelectorAll("[data-view]");
      for(const button of controls)button.onclick=()=>{
        diagramView=button.dataset.view;
        for(const option of controls)option.setAttribute("aria-pressed",String(option===button));
        fullDiagInstance.setView(diagramView);
      };
      fullDiagInstance.setTraffic(scene3d.getTrafficPositions());
      fullDiagInstance.setRouteHint(mapRoute(currentStep()));
      const s = scene3d.getState();
      fullDiagInstance.updateOwnship(s.x, s.z, s.hdg, s.onGround);
      if (activeSpeakerMsg) fullDiagInstance.setActiveSpeaker(activeSpeakerMsg);
    } else if (kind === "kneeboard") {
      modalTitle.textContent = "Kneeboard Scratchpad";
      modalBody.innerHTML = `
        <div class="rd-kb-grid">
          <div class="rd-kb-cell"><label for="kb-atis">ATIS</label><input id="kb-atis" maxlength="6" value="${esc(state.kb.atis)}" placeholder="${airport.type === "towered" ? "B" : "AWOS"}"></div>
          <div class="rd-kb-cell"><label for="kb-rwy">RWY</label><input id="kb-rwy" maxlength="5" value="${esc(state.kb.rwy)}" placeholder="${esc(airport.activeRunway)}"></div>
          <div class="rd-kb-cell"><label for="kb-taxi">TAXI</label><input id="kb-taxi" maxlength="48" value="${esc(state.kb.taxi)}" placeholder="${airport.type === "towered" ? "B, F" : "A"}"></div>
          <div class="rd-kb-cell"><label for="kb-hold">HOLD</label><input id="kb-hold" maxlength="6" value="${esc(state.kb.hold)}" placeholder="${airport.activeRunway}"></div>
          <div class="rd-kb-cell"><label for="kb-freq">NEXT</label><input id="kb-freq" maxlength="7" value="${esc(state.kb.freq)}" placeholder="${airport.type === "towered" ? "118.1" : "122.8"}"></div>
        </div>
        <p class="dim" style="font-size:13.5px;margin:12px 0 0">Jot clearances here just like on a cockpit kneeboard — saved for this flight.</p>
      `;
      ["atis", "rwy", "taxi", "hold", "freq"].forEach((k) => {
        const inp = modalBody.querySelector(`#kb-${k}`);
        inp.addEventListener("input", () => { state.kb[k] = inp.value; });
      });
    } else if (kind === "log") {
      modalTitle.textContent = `Radio Log (${state.radioLog.length})`;
      modalBody.innerHTML = state.radioLog.length
        ? `<div class="rd-loglist">${state.radioLog.map((item) => `<div class="rd-logitem ${esc(item.kind)}"><span class="rd-logwho">${esc(item.who)}</span>${esc(item.text)}</div>`).join("")}</div>`
        : `<p class="dim" style="margin:0">No radio transmissions logged yet.</p>`;
    }
  }
  function closeModal() {
    state.modal = null;
    modalBg.hidden = true;
    fullDiagInstance = null;
  }

  function restartLesson() {
    const firstLeg=meta.arrival && !single;
    const settings=firstLeg ? priorLeg || {runways,aircraft,trafficSeed} : single ? {...conditions,script:source} : conditions;
    startMission(session,firstLeg?flightLink(meta.id):meta,null,single,null,settings,fromLesson);
  }
  main.querySelector("#fs-reset").onclick=()=>openModal("reset");
  panel.querySelector(".fs-map-preview").onclick=()=>openModal("diagram");
  main.querySelector("#fs-gps").addEventListener("click", () => openModal("diagram"));
  main.querySelector("#fs-kb-btn").addEventListener("click", () => openModal("kneeboard"));
  main.querySelector("#fs-log-btn").addEventListener("click", () => openModal("log"));
  main.querySelector("#fs-modal-close").addEventListener("click", closeModal);
  modalBg.addEventListener("click", (e) => { if (e.target === modalBg) closeModal(); });

  // Frequency tuning
  function getFreqMeta(freq) {
    return Object.values(airport.freqs).find((f) => f.freq === freq);
  }
  function getFreqKeyByFreq(freq) {
    const entry = Object.entries(airport.freqs).find(([, f]) => f.freq === freq);
    return entry ? entry[0] : null;
  }

  function tuneFreq(freq, { quiet = false } = {}) {
    if(live && (state.standby || !clock.tick() || receiving || state.waitingForContinue || state.moving || state.pttLive))return;
    if (freq===state.activeFreq && receiving) return;
    if (state.activeFreq!==freq) {
      // Stay on the issuing channel throughout a clearance, including
      // the feedback interval before an automatic hold or crossing.
      if(state.moving || state.arrivalAudio || state.pendingExchange?.busy || state.pttLive ||
          (state.waitingForContinue && (receiving || run.steps[state.stepIdx+1]?.kind==="taxi"))) {
        showToast("Finish the current step before changing COM1.");
        return;
      }
      audio.stop();
      // Checking ATIS and coming back to this same exchange is not a
      // handoff. Restore the instruction AND the form of ID ATC used.
      if(state.lastAtc && !["atis","awos"].includes(state.lastAtc.role)){
        state.lastChannel={freq:state.activeFreq,msg:state.lastAtc,index:state.stepIdx,short:state.abbrevAllowed};
      }
      const back=state.lastChannel?.freq===freq && state.lastChannel.index===state.stepIdx && state.lastChannel;
      state.lastAtc=back?.msg || null;
      state.abbrevAllowed=!!back?.short;
      renderAtcPill();
    }
    state.activeFreq = freq;
    const fm = getFreqMeta(freq);
    main.querySelectorAll(".fs-freq").forEach((b) => {
      b.classList.toggle("on", b.dataset.freq === freq);
      b.setAttribute("aria-pressed",String(b.dataset.freq===freq));
      b.classList.remove("need");
    });
    if (!quiet) {
      audio.playKeyDown();
      showToast(`COM1 ${freq} · ${fm ? fm.label : ""}`);
    }
    const step = currentStep();
    if (step && step.kind === "listen" && airport.freqs[step.freqKey]?.freq === freq && step.broadcast) {
      receiveStep(step);
    } else if (!quiet && step && !state.moving && !state.pttLive) {
      // A student can copy weather on any flight, even one that starts
      // directly on Ground or Approach. Never advance the lesson for this.
      const station=getFreqKeyByFreq(freq);
      if(station==="atis") playBroadcast(plan.scenario(towerAtis(weather,airport.name,meta.crosswindBank)).broadcast);
      if(station==="awos") playBroadcast(buildAwosBroadcast(airport,weather));
    }
    renderDock();
  }
  main.querySelectorAll(".fs-freq").forEach((b) => {
    b.addEventListener("click", () => { audio.unlock(); tuneFreq(b.dataset.freq); });
  });

  // A reply on the same channel follows the audio directly. Weather and
  // station changes still have a separate step to copy or tune.
  function leadsToReply(index) {
    return pairedListen(run.steps,index);
  }

  function updateCallNav(){
    const nav=callNavigation(run.steps,state.stepIdx);
    stepPillEl.textContent=nav.position+"/"+nav.total;
    if(!browse)return;
    previousCall.disabled=nav.previous==null;
    nextCall.disabled=nav.next==null;
    nextCall.title=hasCredit(currentStep()) || !currentStep()?.evalSpec ?
      "Next call" : "Next call · Unanswered calls won’t earn credit";
  }

  function sameCall(attempt,step){
    return !!attempt.arrival===!!meta.arrival && attempt.step===step.id;
  }
  function hasCredit(step){
    return step && state.attempts.some(a=>a.passed && sameCall(a,step));
  }
  function markSkipped(step){
    if(!step?.evalSpec || state.attempts.some(a=>(a.skipped || a.passed) && sameCall(a,step)))return;
    logAttempt({step:step.id,arrival:!!meta.arrival,skipped:true,score:null,
      passed:false,example:step.hint,checks:[],notes:[]});
    showToast(live?"Call skipped. Checkride will be unscored.":"Call skipped. Return to it for flight credit.");
  }

  // Seek to the start of the exchange without running the animations or
  // submitting the example on the pilot's behalf. Keep the same flight seed.
  function goToCall(direction){
    if(!browse || state.finished || state.modal)return;
    const nav=callNavigation(run.steps,state.stepIdx);
    const target=nav[direction];
    if(target==null)return;
    const index=exchangeStart(run.steps,target);
    const start=beforeCall(run,index);
    audio.unlock();
    audio.stop();
    receiving=null;
    recognizer.cancel();
    audio.setMicActive(false);
    ledEl.className="rd-com-led";
    returnToAircraft();
    watch.hidden=true;
    watchedTraffic=null;
    if(direction==="next")markSkipped(run.steps[nav.target]);
    // Pending audio and motion callbacks compare step identity. Even a rapid
    // back/forward round trip must invalidate the original callback.
    run.steps=run.steps.map(s=>({...s}));
    const step=run.steps[index];
    if(state.clip && !state.attempts.some(a=>a.clip===state.clip))clips.discard(state.clip);
    Object.assign(state,start,{activeFreq:airport.freqs[step.freqKey].freq,
      moving:false,holding:false,movePath:[],pttLive:false,ambientId:null,
      lastChannel:null,atcAlert:false,voiceSource:"",clip:null,voiceFail:false});
    scene3d.placeAtNode(state.nodeId);
    motion.setTraffic(resumedTraffic(run,index));
    for(const button of main.querySelectorAll(".fs-freq")){
      const on=button.dataset.freq===state.activeFreq;
      button.classList.toggle("on",on);
      button.classList.remove("need");
      button.setAttribute("aria-pressed",String(on));
    }
    atcEl.hidden=true;
    enterStep(index);
    if(start.lastAtc && (step.kind==="readback" ||
        (step.kind==="transmit" && start.lastAtc===run.steps[index-1]?.arrivalAtc)))playBroadcast(start.lastAtc);
  }
  if(browse){
    previousCall.onclick=()=>goToCall("previous");
    nextCall.onclick=()=>goToCall("next");
  }

  async function receiveStep(step){
    clock?.clear();
    // Muted speech still lasts for the reading time of each transmission.
    if(step.trafficSequence && audio.isMuted())state.showTranscript=true;
    if(step.pauseMs){
      // Stand by is a listening turn. Keep PTT closed during the short
      // quiet gap, including when captions replace audio.
      await new Promise(resolve=>setTimeout(resolve,step.pauseMs));
      if(state.finished || currentStep()!==step || state.activeFreq!==airport.freqs[step.freqKey]?.freq)return;
    }
    await playBroadcast(step.broadcast);
    if (!live && !leadsToReply(state.stepIdx)) return;
    // Replay may have replaced the first playback, or the pilot tuned away.
    if (!await waitForRadio() || state.finished || currentStep() !== step ||
        state.activeFreq !== airport.freqs[step.freqKey]?.freq) return;
    enterStep(state.stepIdx + 1);
  }

  function currentStep() {
    return run.steps[state.stepIdx] || null;
  }

  function addLog(who, text, kind = "atc") {
    state.radioLog.unshift({ who, text, kind });
  }

  function beginSpeakerVisualFocus(msg, sender) {
    clearTimeout(speakerReturnTimer);
    activeSpeakerMsg = msg;
    miniGps.setActiveSpeaker(msg);
    if (fullDiagInstance) fullDiagInstance.setActiveSpeaker(msg);
    // A pilot call shows the aircraft even while we're moving or holding
    // short. Keep the runway in view for controller calls in those phases.
    const node=airport.nodes[state.nodeId];
    const protect=state.moving || scene3d.getState().moving || node?.onRunway || /^(final|short_fin|hs_|base_|wide_base|go_around)/.test(state.nodeId);
    if (sender || !protect) scene3d.focusSpeaker(msg);
    else scene3d.clearSpeakerFocus();
  }

  function endSpeakerVisualFocus(holdMs = 700) {
    clearTimeout(speakerReturnTimer);
    speakerReturnTimer = setTimeout(returnToAircraft, holdMs);
  }

  let receiving=null,overlapPlayback=null,repeatBlocked=null;
  const collision=overlapGate();
  const overlapVolume=Math.min(store.radioVolume,store.trafficVolume);
  const canOverlap=()=>store.mode==="practice" && store.overlap!=="off" && !store.clean &&
    overlapVolume>0 && !audio.isMuted() && !/^(?:radio-)?(?:blocked|tower-blocked|taxi-again|say-again-code|missed-handoff)$/.test(meta.id);

  // A training cue represents the signal at a receiver, not a guarantee
  // that a transmitting pilot will hear the double. Intercept *before*
  // opening the mic or touching the student's draft, attempts or clearance.
  function interruptedAtKey(step){
    if(!canOverlap() || state.feedback || state.reviewVoice || state.partial || state.micFailure ||
        state.lastAtc?.breakup || state.attempts.some(a=>sameCall(a,step)) ||
        !collision(store.overlap,step.id,state.attempts.filter(a=>a.passed).length))return false;
    const playback=audio.playOverlap(overlapVolume);
    if(!playback)return false;
    if(store.overlap==="next"){store.overlap="off";saveStore(store)}
    receiving=overlapPlayback=playback;
    ledEl.className="rd-com-led rx";
    syncReception();
    playback.then(result=>{
      if(overlapPlayback!==playback)return;
      overlapPlayback=null;
      if(receiving!==playback)return;
      receiving=null;
      if(!dockEl.isConnected)return;
      ledEl.className="rd-com-led";
      if(currentStep()===step && result?.spoken){
        repeatBlocked=step;
        showToast("Frequency clear. Repeat the full call. No points lost.");
      }
      syncReception();
    });
    return true;
  }

  // Hold-to-talk is unavailable while we hear the other end. Show that
  // state immediately, including pre-roll, replays and a “say altitude”
  // follow-up. Keep the mic warm so a reply can start at the squelch tail.
  function syncReception(){
    const button=actions.querySelector("#fs-ptt-btn");
    if(!button || state.pttLive)return;
    const blocked=overlapPlayback && receiving===overlapPlayback;
    button.querySelector(".fs-rx-label").textContent=blocked?"Blocked · Listen…":"Receiving…";
    button.classList.toggle("fs-blocked",!!blocked);
    if(repeatBlocked && repeatBlocked===currentStep() && !state.reviewVoice){
      button.querySelector("span:last-child").textContent=store.tap?"Tap to retry":"Hold to retry";
    }
    if(receiving && !audio.isMuted())button.setAttribute("aria-disabled","true");
    else button.removeAttribute("aria-disabled");
  }
  const isPilotCall=msg=>/^(traffic|ambient)/.test(msg.voiceRole || msg.role);
  function callerStillPresent(msg) {
    // A later stage can reuse the same "visitor" ID for another pilot.
    if(!msg?.trafficId || !isPilotCall(msg))return true;
    return scene3d.getTrafficPositions().some(t=>t.id===msg.trafficId && msg.speaker.includes(t.label));
  }
  async function waitForRadio() {
    while (dockEl.isConnected && receiving) await receiving;
    return dockEl.isConnected;
  }
  function playBroadcast(msg, { alert = false, slow=false, repeatText } = {}) {
    if (!msg) return Promise.resolve();
    state.lastAtc = msg;
    state.voiceFail = false;
    state.atcAlert = alert;
    if (msg.setsAbbrev) state.abbrevAllowed = true;
    // Log and play the part ATC repeated. Keep the original message
    // for Replay, the transcript and a second, different question.
    addLog(msg.speaker, repeatText || msg.text, alert ? "warn" : "atc");
    if(msg.breakup && (audio.isMuted() || !store.radioVolume))state.showTranscript=true;
    renderAtcPill();
    const muted = audio.isMuted();
    const role=msg.voiceRole || msg.role || "ground";
    // Ground and Tower can address a traffic aircraft. Their transmissions
    // still come from the station, even when that aircraft is highlighted.
    const fromPilot=isPilotCall(msg);
    const sender=fromPilot && scene3d.getTrafficPositions().find(t=>t.id===msg.trafficId);
    beginSpeakerVisualFocus(msg, sender);
    const playback=audio.speak({
      text: msg.tts || spokenExample(repeatText || msg.text),
      breakup:msg.breakup,
      role,controllerVoice:state.controllers[role],
      transmitter:fromPilot ? {model:sender?.kind || msg.spawn?.model,call:sender?.label || msg.speaker || role} : null,
      realism: store.realism, speed:slow ? .75 : (live ? 1 : store.rate)*(msg.pace||1), clean:store.clean,
      volume:(msg.trafficId || /traffic|ambient/.test(role)) ? store.trafficVolume : store.radioVolume,
      onStart: () => { ledEl.className = "rd-com-led rx"; },
      onNoVoice: () => {
        if (!state.voiceFail) {
          state.voiceFail = true;
          if(live){
            failLive("Radio audio was unavailable. Check audio and restart the flight.");
            return;
          }
          state.showTranscript = true;
          renderAtcPill();
          showToast("Audio unavailable. Tap Replay to try again.");
        }
      },
      onEnd: () => {
        ledEl.className = "rd-com-led";
        // Hold the camera briefly unless the next speaker takes over.
        endSpeakerVisualFocus(muted ? 2200 : sender ? 250 : 750);
      },
    });
    receiving=playback;
    syncReception();
    playback.then(result=>{
      if(receiving!==playback) return; // Another broadcast took over.
      receiving=null;
      syncReception();
      if(result?.cancelled){
        ledEl.className="rd-com-led";
        if(activeSpeakerMsg===msg)returnToAircraft();
      }
    });
    return playback;
  }

  function renderAtcPill() {
    if (!state.lastAtc) {
      atcEl.hidden = true;
      return;
    }
    if(live){
      atcEl.hidden=false;
      atcEl.innerHTML=`<div class="fs-atc-head"><span class="fs-atc-spk">${esc(state.lastAtc.speaker.split(" · ")[0])}</span></div>`;
      return;
    }
    atcEl.hidden = false;
    atcEl.className = `fs-atc${state.atcAlert ? " alert" : ""}`;
    atcEl.innerHTML = `
      <div class="fs-atc-head">
        <span class="fs-atc-spk">${esc(state.lastAtc.speaker.split(" · ")[0])}</span>
        <div class="fs-atc-acts">
          <button type="button" class="rd-mini-btn" id="fs-sayagain" title="Replay (R)">↻ Replay</button>
          ${state.showTranscript && store.rate>.75 ? '<button type="button" class="rd-mini-btn" id="fs-slower" aria-label="Replay at 0.75× speed" title="Replay slowly">↻ 0.75×</button>' : ""}
          <button type="button" class="rd-mini-btn" id="fs-toggletxt" aria-expanded="${state.showTranscript}">${state.showTranscript ? "Hide" : "Show"}</button>
        </div>
      </div>
      ${state.showTranscript
        ? `<p class="fs-atc-txt">"${termify(state.lastAtc.text)}"</p>`
        : `<div class="fs-atc-hid">Ear training: tap <b>Show</b> to read it</div>`
      }
      ${state.voiceFail ? `<div class="fs-atc-hid">Tap Replay to restart audio. Check media volume and the selected speaker.</div>` : ""}
    `;
    function replay(slow){
      audio.unlock();
      if(!state.moving && !state.pendingExchange?.speaking && !(state.pendingExchange?.busy && currentStep()?.replyPath)) playBroadcast(state.lastAtc, { alert: state.atcAlert, slow });
    }
    atcEl.querySelector("#fs-sayagain").onclick=()=>replay(false);
    const slower=atcEl.querySelector("#fs-slower");
    if(slower)slower.onclick=()=>replay(true);
    atcEl.querySelector("#fs-toggletxt").addEventListener("click", () => {
      state.showTranscript = !state.showTranscript;
      renderAtcPill();
    });
  }

  // A clearance often starts at the current hold line. The first
  // waypoint in the script is already on the other side of that line.
  function routeFromHere(step){
    const path=step.routeHint;
    return airport.nodes[state.nodeId]?.ground && path[0]!==state.nodeId ? [state.nodeId,...path] : path;
  }
  function mapRoute(step){
    if(!live && state.moving && step?.evalSpec?.orbit)return [state.nodeId,...state.movePath];
    return store.realism==="guided" && step?.routeHint ? routeFromHere(step) : [];
  }
  function updateRouteHint() {
    const step = currentStep();
    const route=mapRoute(step);
    scene3d.setRouteHint(!mapOnly && step?.evalSpec?.orbit ? [] : route);
    miniGps.setRouteHint(route);
    if (fullDiagInstance) fullDiagInstance.setRouteHint(route);
  }

  function enterStep(idx) {
    if(state.finished || !dockEl.isConnected)return;
    clock?.clear();
    state.arrivalAudio = false;
    state.repeats=0;
    state.voiceRepeat=false;
    state.stepIdx = idx;
    state.voiceDraft = "";
    state.reviewVoice = false;
    state.showHint = guided;
    state.retryHint = "";
    state.feedback = null;
    state.waitingForContinue = false;
    state.pendingExchange = null;
    state.lastHeard = "";
    state.interpreted="";
    state.alternatives = [];
    state.editHeard = false;
    state.partial=null;

    state.micFailure="";
    updateCallNav();

    if (idx >= run.steps.length) {
      finishMission();
      return;
    }

    const step = currentStep();
    showPlan();
    if(step.stageTraffic) {
      motion.setTraffic(step.stageTraffic);
      miniGps.setTraffic(scene3d.getTrafficPositions());
    }
    if(!callerStillPresent(state.lastAtc)){
      state.lastAtc=null;
      atcEl.hidden=true;
    }
    if(!callerStillPresent(state.lastChannel?.msg))state.lastChannel=null;
    if (!live && !single && !meta.isRandom && !meta.situation) {
      const {nodeId,activeFreq,abbrevAllowed,attempts,incursions,radioLog,kb,intents,tngCount,lastAtc}=state;
      store.resume=checkpoint(JSON.parse(JSON.stringify({id:meta.id,airportId:meta.airportId,...conditions,priorLeg,arrival:!!meta.arrival,unable,taxiRequests:[...taxiRequests],stepId:step.id,stepIdx:idx,nodeId,activeFreq,abbrevAllowed,attempts,incursions,radioLog,kb,intents,tngCount,lastAtc,tips:[...state.tipsCollected],traffic:scene3d.getTrafficPositions({checkpoint:true}).map(t=>({...t,model:t.kind}))})));
      saveStore(store);
    }
    updateRouteHint();
    if(live)motion.prepare(run.steps.slice(idx),state.nodeId);
    // Fly the cleared route. Keep the checkpoints so a resumed flight
    // starts at the same position and still observes runway holds.
    if(step.kind==="taxi"){
      syncHud();
      runLeg(step);
      return;
    }
    if(live){
      const tuning=step.freqKey && airport.freqs[step.freqKey].freq!==state.activeFreq;
      const initialReplay=single && previousMessage;
      if(!initialReplay && (step.kind!=="listen" || tuning))clock.start(step,inputMode==="type",tuning);
    }
    syncHud();

    if (step.kind==="transmit" && !receiving && !single && !leadsToReply(idx-1)) {
      atcEl.hidden=true;
    }
    if (step.kind === "listen" && step.broadcast) {
      const needFreq = airport.freqs[step.freqKey]?.freq;
      if (needFreq && state.activeFreq === needFreq && !audio.needsTap()) {
        receiveStep(step);
      }
    }

    renderDock();
  }

  function retryCurrentStep() {
    audio.stop();
    state.editHeard = false;
    state.voiceDraft = "";
    state.feedback = null;
    state.waitingForContinue = false;
    state.pendingExchange = null;
    renderDock();
  }

  async function proceedFromPassedStep() {
    if (!state.waitingForContinue) return;
    const pending = state.pendingExchange;
    if (pending) {
      await pending.play();
      if (!dockEl.isConnected || pending !== state.pendingExchange) return;
    }
    enterStep(state.stepIdx + 1);
  }

  function checkCorrectFreq(step) {
    if (!step.freqKey) return true;
    const expected = airport.freqs[step.freqKey];
    if (!expected || state.activeFreq === expected.freq) return true;

    if(live)return false;
    audio.playAlert("warn");
    const btn = main.querySelector(`.fs-freq[data-freq="${CSS.escape(expected.freq)}"]`);
    if (btn) btn.classList.add("need");
    renderDock();
    return false;
  }

  function airborneCTAF(){
    return currentStep()?.freqKey==="ctaf" && airport.nodes[state.nodeId]?.ground===false;
  }

  function reviewPrompt(result) {
    if(result.passed) return "Some words were unclear. Check what the mic heard.";
    const labels=result.missingCritical.length?result.missingCritical:result.missingStandard;
    const fields=labels.map(label=>label.split(" (")[0].replace(/^(Runway|Heading|Frequency|Squawk|ATIS) .*/,"$1"));
    if(fields.includes("Altitude") && result.altitudes.length){
      return "I heard "+result.altitudes.map(n=>n.toLocaleString("en-US")).join(" and ")+" ft. Check the altitude.";
    }
    if(!fields.length || fields.some(field=>field.length>32))return "Check the transcript before grading this call.";
    return "Check the transcript for "+fields.slice(0,2).join(" and ").toLowerCase()+".";
  }

  function handlePilotTransmission(rawText,voice=false,localResult=null) {
    const step = currentStep();
    if (!step || (step.kind !== "transmit" && step.kind !== "readback")) return;
    if(overlapPlayback && receiving===overlapPlayback){
      showToast("Wait for the frequency to clear.");
      return;
    }
    if (!rawText || !rawText.trim()) {
      showToast("Say or type your call first.");
      return;
    }
    if(live && (!clock.tick() || receiving || state.waitingForContinue || state.finished))return;
    if (!checkCorrectFreq(step)) return;

    repeatBlocked=null;
    if (dockEl.querySelector(".fs-hint [data-playing]")) audio.stop();
    if (audio.isTransmitting() && !audio.isMuted() && step.freqKey === "ctaf") {
      audio.playAlert("warn");
      state.feedback = {
        kind: "warn",
        title: "Stepped on transmission!",
        body: `Wait for the squelch tail on ${airport.freqs?.ctaf?.freq || "122.8"} before keying your mic (AIM 4-2-2).`,
        checklist: [],
        tips: [],
      };
      renderDock();
      return;
    }

    state.lastHeard = rawText;
    // A clarification is a separate transmission. Reusing the initial
    // text lets the first call's ID mask a missing or incorrect second ID.
    const partial = isShortAnswer(rawText,state.partial,callsign);
    const spec=partial ? state.partial.spec : step.evalSpec;
    const alternatives=voice ? state.alternatives : [];
    const context={voice,airport,alternatives,airborneCTAF:airborneCTAF(),positionReport:step.kind==="transmit"};
    const interpreted=interpretTransmission(rawText,spec,context);
    state.interpreted=interpreted.toLowerCase()!==rawText.toLowerCase()?interpreted:"";
    const res = evaluateTransmission(rawText, spec, {
      ...context,
      callsign,
      weather,
      abbrevAllowed: state.abbrevAllowed,
      traffic:scene3d.getTrafficPositions(),
    });

    // Let the pilot verify uncertain words before an attempt is logged.
    // The decoder never sees the grader, correct response or runway assignment.
    const uncertain=localResult && localResult.confidence<REVIEW_THRESHOLD;
    const ask=query=>{
      state.partial=query;
      state.voiceDraft="";
      state.feedback={kind:"warn",clarification:true,title:"Clarify "+query.name,
        body:"Reply to the controller. You can keep the rest of your call.",checklist:[],tips:[]};
      addLog(callsign.displayFull+" (YOU)",rawText,"pilot");
      renderDock();
      playBroadcast({role:step.freqKey,speaker:airport.freqs[step.freqKey].label,text:query.question});
    };
    const adviseAtis=query=>ask({...query,spec:{...query.spec,verifyAtis:false},question:query.advisory,
      cue:"Copy the current ATIS, return to "+airport.freqs[step.freqKey].short+" and report the code with your callsign."});
    if(!live && !partial && !state.editHeard && !uncertain && airport.type==="towered" &&
       res.omittedDetail && !res.earlyAbbrev && res.missingCritical.length===1 && !res.missingStandard.length){
      const q=clarifications(step,weather,callsign,state.abbrevAllowed,registration).find(q=>q.key===res.omittedDetail);
      if(q){
        const query={...q,intent:res.intent,contact:res.contact,progressive:res.pendingProgressive,
          tips:res.polishTips,leadIn:[rawText],checks:res.checklist};
        return q.key==="atis" && res.withoutAtis ? adviseAtis(query) : ask(query);
      }
    }
    if(live && uncertain && !res.passed && !res.sayAgain && !state.voiceRepeat){
      // One clean retry, with no answer hints. The flight keeps moving.
      state.voiceRepeat=true;
      clock.start(step,false);
      state.micFailure="Unclear transmission. Say again.";
      renderDock();
      return;
    }
    // A strong, passing call doesn't need a second click just because
    // the recognizer disagreed on a filler. Never waive a critical miss.
    if(localResult && !live && (!res.passed || (uncertain && res.score<=90)) && !res.sayAgain){
      state.reviewVoice=true;
      state.feedback=null;
      state.voiceSource=rawText;
      state.voiceChoices=localResult.choices || [];
      state.voiceReview=reviewPrompt(res);
      state.voiceDraft=rawText;
      const missed=res.checklist.filter(item=>!item.ok).map(item=>item.label);
      state.voiceEdits=state.voiceChoices.length?[]:transcriptEdits(rawText,{
        altitude:missed.some(label=>label.startsWith("Altitude")) && spec.altitude,
        keywords:spec.keywords?.filter(k=>missed.includes(k.label))
      });
      renderDock();
      return;
    }
    if (res.sayAgain) {
      const slow=res.slow;
      if(!state.lastAtc){
        state.voiceDraft="";
        renderDock();
        showToast("No transmission on this frequency.");
        return;
      }
      addLog(callsign.displayFull+" (YOU)",rawText,"pilot");
      state.voiceDraft="";
      const repeatText=res.repeatPart && repeatParts(state.lastAtc,callsign)[res.repeatPart];
      const playback={slow,alert:state.atcAlert,repeatText};
      if(live){
        const fresh=state.repeats++===0;
        if(fresh)clock.clear();
        state.waitingForContinue=true;
        renderDock();
        playBroadcast(state.lastAtc,playback).then(()=>{
          if(state.finished || !dockEl.isConnected || step!==currentStep())return;
          state.waitingForContinue=false;
          if(fresh)clock.start(step,inputMode==="type");
          renderDock();
        });
        return;
      }
      state.feedback = {
        kind: "ok",
        title: airport.type==="towered" || step.freqKey==="approach"?"Asked ATC to say again":"Listen again",
        body: repeatText?`Repeating the ${res.repeatPart}${slow?" at 0.75× speed":""}. Read back both parts when ready.`:
          slow?"Replaying at 0.75× speed.":res.polishTips[0],
        checklist: [],
        tips: [],
      };
      renderDock();
      playBroadcast(state.lastAtc,playback);
      return;
    }

    if(partial && res.passed && res.needsAtis){
      const query=state.partial;
      return adviseAtis({...query,tips:[...query.tips,...res.polishTips],leadIn:[...query.leadIn,query.question,rawText]});
    }
    if(partial && res.passed) {
      res.intent=state.partial.intent;
      res.contact=state.partial.contact;
      res.progressive=!!state.partial.progressive;
      res.polishTips=[...new Set([...state.partial.tips,...res.polishTips])];
      res.score=Math.min(res.score,90);
      res.perfect=false;
      const name=state.partial.name;
      res.summary=name[0].toUpperCase()+name.slice(1)+" clarification received. Include "+(name==="ATIS"?"the ATIS code":"your "+name)+" on the initial call next time.";
    }
    if(res.passed && (step.evalSpec.canProgressive || step.evalSpec.progressiveInitial) && res.progressive!==taxiRequests.has(step.id)){
      if(res.progressive)taxiRequests.add(step.id);
      else taxiRequests.delete(step.id);
      const branch=buildRun(state.intents);
      // A single replay may switch between reading back the route and
      // requesting help. Never move on the request itself.
      if(single)run.steps[state.stepIdx]=branch.steps.find(s=>s.id===step.id);
      else{
        run.steps=branch.steps;
        state.stepIdx=run.steps.findIndex(s=>s.id===step.id);
      }
      updateCallNav();
    }
    if (res.passed && spec.trafficReport==="sequence" && !single) {
      // Reuse the flight seed so weather, runway and subsequent events stay put.
      run.steps=buildRun(state.intents,res.contact).steps;
      updateCallNav();
    }
    if(res.passed && spec.runwayChange){
      // Rebuild from the same seed. Even a single-call rehearsal must
      // not fly the runway that the pilot has just declined.
      unable=res.declined;
      const branch=buildRun(state.intents);
      if(single)currentStep().replyPath=branch.steps.find(s=>s.id===step.id)?.replyPath;
      else run.steps=branch.steps;
      updateCallNav();
    }
    const previous = state.attempts.at(-1);
    const editing = state.editHeard && previous && !previous.skipped && sameCall(previous,step);
    if(!partial) state.partial=null;
    if (editing) {
      state.attempts.pop();
      const index = state.radioLog.findIndex(x=>x.kind==="pilot");
      if (index>=0) state.radioLog.splice(index,1);
    }
    state.editHeard = false;
    state.micFailure="";
    // A student can return to a bypassed call and earn credit for it.
    if(res.passed)state.attempts=state.attempts.filter(a=>!a.skipped || !sameCall(a,step));
    addLog(callsign.displayFull+" (YOU)", rawText, "pilot");
    const example=partial ? state.partial.hint : reviewExample(currentStep(),res,callsign);
    logAttempt({ voice,clip:editing?previous.clip:voice?state.clip:null,arrival:!!meta.arrival,step:step.id, text:rawText, example, query:state.partial?.question, original:editing ? previous.original : voice && state.voiceSource || rawText,
      station:airport.freqs[step.freqKey]?.short,score:res.score, passed:res.passed, checks:res.checklist,
      firstChecks:state.partial?.checks,earlyAbbrev:res.earlyAbbrev,
      notes:partial && res.passed?[res.summary,...res.polishTips]:res.polishTips, critical:res.needsReadback },state.partial?.leadIn);

    if(live){
      clock.clear();
      if(!res.passed)return failLive(res.summary,example);
    }

    // Keep the cue available while editing the transcript or changing input modes.
    state.showHint = guided;
    state.retryHint = res.passed ? "" : res.retryHint || (step.kind==="readback"
      ? `${step.prompt} Replay the instruction and listen for the items marked ✗.`
      : `${step.prompt} Keep the parts marked ✓ and add the missing details in your next call.`);
    if (res.needsReadback) {
      audio.playAlert("warn");
      state.feedback = {
        kind: "bad",
        title: step.kind === "readback" ? "Check your readback" : "Try again",
        body: res.summary,
        checklist: res.checklist,
        tips: res.polishTips,
      };
      renderDock();
      if (step.readbackChallenge) {
        playBroadcast(step.readbackChallenge, { alert: true });
      }
      return;
    }

    if (!res.passed) {
      audio.playAlert("warn");
      state.feedback = {
        kind: "warn",
        title: "Try once more",
        body: res.summary,
        checklist: res.checklist,
        tips: res.polishTips,
      };
      renderDock();
      return;
    }

    // Spoken intentions pick what happens next: rebuild the rest of the flight for this circuit.
    let liveStep = currentStep();
    if (!single && step.id==="readback-option") {
      unable=res.declined;
      run.steps=buildRun(state.intents).steps;
      liveStep=currentStep();
      updateCallNav();
    }
    // A voluntary intention on downwind should carry through to final.
    const decides = step.decide || step.evalSpec?.keywords?.some(k=>k.intent && (!k.optional || res.intent));
    if (decides && !single) {
      const lap = step.lap || 0;
      const want = res.intent || state.intents[lap] || "full";
      const changed=(state.intents[lap] || "full") !== want;
      if(changed)state.intents=state.intents.slice(0,lap);
      state.intents[lap]=want;
      if (changed) {
        const fresh = buildRun(state.intents);
        const ni = fresh.steps.findIndex((x) => x.id === step.id);
        if (ni >= 0) {
          run.steps = fresh.steps;
          state.stepIdx = ni;
          liveStep = run.steps[ni];
          updateCallNav();
        }
      }
      showPlan();
      if (!res.intent) {
        state.tipsCollected.add(`Say your intentions on ${airport.type === "nontowered" ? "final (AIM 4-1-9)" : "initial contact and when Tower asks"}. Without them the call can't score 100%.`);
      }
    }

    completeExchange(liveStep,res,rawText,voice);
  }

  function skipCall(step) {
    if(step!==currentStep() || state.finished || state.waitingForContinue ||
        state.moving || state.pttLive || !dockEl.isConnected) return;
    clock?.clear();
    recognizer.cancel();
    audio.setMicActive(false);
    audio.stop();
    state.reviewVoice=false;
    state.voiceDraft="";
    state.lastHeard="";
    markSkipped(step);
    completeExchange(step);
  }

  // Follow the scripted route, traffic and ATC response on a skip too.
  // Never invent a student transmission or claim a visual contact.
  function completeExchange(liveStep,res,rawText,voice) {
    const reply = single && !liveStep.progressiveRequest && !liveStep.evalSpec?.requestRepeat ? null : liveStep.atcReply || liveStep.atcConfirm;
    const moves = liveStep.trafficMoves;
    // A touch-and-go can finish back at its starting point.
    const path = liveStep.replyPath;
    const flyPath = path?.length && (path.length > 1 || state.nodeId !== path[0]);
    const showMovement = moves?.length || flyPath;
    state.feedback = res ? {
      kind: "ok",
      title: res.perfect ? "Excellent" : "Good call",
      score: res.score,
      body: res.summary,
      checklist: res.checklist,
      tips: res.polishTips,
    } : null;
    state.waitingForContinue = true;

    // Speak accepted typed calls immediately. Continue and automatic
    // advance share one exchange, including calls that have no ATC response.
    const readAloud=res && !voice && inputMode!=="ptt" && !audio.isMuted() && store.radioVolume>0;
    let playback;
    const verdict=state.feedback;
    const current=()=>!state.finished && dockEl.isConnected && state.feedback===verdict && state.pendingExchange===pending;
    async function speakPilot() {
      if(!readAloud)return;
      if(receiving)await waitForRadio();
      if(!current() || audio.isMuted())return;
      pending.speaking=true;
      try {
        await audio.speak({text:spokenPilotCall(rawText,callsign),role:"pilot",pilotVoice:store.pilotVoice,
          transmitter:{model:aircraft.model,call:callsign.tail},speed:live?1:store.rate,volume:store.radioVolume,clean:store.clean,
          onStart:()=>{ledEl.className="rd-com-led tx"},
          onNoVoice:()=>showToast("Pilot voice unavailable. Your call is shown on screen.")});
      } finally {
        pending.speaking=false;
        ledEl.classList.remove("tx");
      }
    }
    async function finishExchange() {
      await pilotDone;
      if (current() && showMovement) {
        const route=flyPath ? path : [state.nodeId];
        await new Promise(done=>playMovement(liveStep,route,moves,done));
        if(!current())return;
        state.nodeId=route.at(-1);
        if(live)motion.prepare(run.steps.slice(state.stepIdx+1),state.nodeId);
        syncHud();
      }
      if(reply && current()) {
        if(showMovement && !live){
          state.arrivalAudio=true;
          renderDock();
        }
        await playBroadcast(reply,{slow:res?.slow});
        if(showMovement && current())state.arrivalAudio=false;
      }
      pending.busy=false;
    }
    const pending = (reply || readAloud || showMovement) ? {busy:true,play:()=>playback??=finishExchange()} : null;
    state.pendingExchange = pending;
    renderDock();
    const pilotDone=speakPilot().then(()=>{if(!reply && !showMovement && pending)pending.busy=false});
    if(live || !res){
      if(pending)pending.play().then(()=>{if(current())enterStep(state.stepIdx+1)});
      else enterStep(state.stepIdx+1);
      return;
    }
    // Clean calls flow into the next exchange. Opening a breakdown,
    // retrying, or pausing the flight keeps the debrief under pilot control.
    const autoReply=reply && (res.perfect || liveStep.replyPath);
    if(autoReply || (res.perfect && !single)){
      const feedback=dockEl.querySelector(".fs-fb");
      let reviewing=false;
      feedback?.addEventListener("toggle",e=>{if(e.target.open)reviewing=true},true);
      setTimeout(async()=>{
        if(!current() || state.modal || reviewing || document.hidden)return;
        if(pending)await pending.play();
        if(!current())return;
        if(!state.modal && !reviewing && (res.perfect || run.steps[state.stepIdx+1]?.kind==="readback")){
          enterStep(state.stepIdx+1);
        }else if(showMovement)renderDock();
      },autoReply?260:2000);
    }
  }

  // Resolve the same movement callbacks as a normal arrival. Leave the
  // radio, the student's response and any subsequent clearance alone.
  function skipMovement(){
    if(state.moving) scene3d.skipAnimation();
  }
  fastButton?.addEventListener("click",()=>{
    state.skipAnimations=!state.skipAnimations;
    fastButton.setAttribute("aria-pressed",String(state.skipAnimations));
    if(state.skipAnimations)skipMovement();
    showToast(state.skipAnimations?"Skipping animations for this flight":"Animations on");
  });

  // A hold or a clearance dependent on another aircraft is one movement
  // with two participants. Only the last arrival can release the next call.
  function playMovement(step,path,moves,done) {
    returnToAircraft();
    const hold=path.length===1 && path[0]===state.nodeId;
    const traffic=!!moves?.length;
    state.holding=hold && !!airport.nodes[state.nodeId]?.ground;
    state.moving=true;
    state.movePath=path;
    if(step.evalSpec?.orbit)updateRouteHint();
    renderDock();
    let remaining=Number(!hold)+Number(traffic);
    const arrived=()=>{
      if (--remaining>0 || state.finished || currentStep()!==step || !dockEl.isConnected) return;
      const previousWatch=watchedTraffic;
      if(previousWatch){
        watch.hidden=true;
        watchedTraffic=null;
      }
      state.moving=false;
      state.holding=false;
      done();
      // The arriving pilot may immediately call clear. Let that call take
      // over the same camera before deciding whether to fly back to us.
      if(previousWatch && activeSpeakerMsg===previousWatch)returnToAircraft();
    };
    if (!remaining) return arrived();
    if (!hold) motion.animateToNodes(path,{onDone:arrived});
    // Watch the arrival through touchdown and turnoff. On departures and
    // go-arounds, keep the camera on the student and show traffic on GPS.
    if (traffic && !live && !state.skipAnimations && (hold || step.waitForTraffic)) {
      watchedTraffic=activeSpeakerMsg={trafficId:moves[0].id,watchTraffic:true,
        cue:step.trafficCue || "Watch the traffic and keep the runway clear."};
      if(step.evalSpec?.orbit){
        if(!mapOnly)cameraChoice(false);
      }else scene3d.focusSpeaker(activeSpeakerMsg);
      miniGps.setActiveSpeaker(activeSpeakerMsg);
      fullDiagInstance?.setActiveSpeaker(activeSpeakerMsg);
    }
    if(traffic)motion.animateTraffic(moves,{onDone:arrived});
    if(state.skipAnimations && currentStep()===step)skipMovement();
  }

  function runLeg(step) {
    const choice = step.choices.find(c=>c.correct);
    const next = run.steps[state.stepIdx+1];

    if (step.tng) {
      showToast(`Touch-and-go ${state.tngCount+1} · Another circuit`);
    }
    // Keep background calls on transit legs, away from readbacks and scripted traffic.
    if (!live && !state.skipAnimations && !choice.trafficMoves?.length && !step.waitForTraffic && !meta.situation && next?.kind==="taxi" && !step.arrivalAtc && (store.realism === "real" || meta.isRandom) && Math.random() < 0.55) {
      const fk = getFreqKeyByFreq(state.activeFreq);
      const route=next.routeHint || next.choices?.find(c=>c.correct)?.path || [];
      const chatter = fk ? plan.scenario(pickAmbientChatter(airport.id, fk, [callsign.displayFull,...scene3d.getTrafficPositions().map(t=>t.label)],route,run)) : null;
      if (chatter?.spawn?.x != null && plan.delta) {
        const rad=plan.delta*Math.PI/180;
        for(const pos of [chatter.spawn,...chatter.spawn.path]) {
          if(typeof pos!=="object") continue;
          const {x,z}=pos;
          pos.x=x*Math.cos(rad)-z*Math.sin(rad);
          pos.z=x*Math.sin(rad)+z*Math.cos(rad);
          pos.hdg=(pos.hdg+plan.delta+360)%360;
        }
      }
      if (chatter) {
        setTimeout(() => {
          if (!dockEl.isConnected || currentStep()!==step || !state.moving || audio.isTransmitting()) return;
          // Anyone you hear is put in the scene and on the GPS where their call says they are.
          if (chatter.spawn) {
            if (state.ambientId && state.ambientId !== chatter.spawn.id) scene3d.removeTraffic(state.ambientId);
            state.ambientId = chatter.spawn.id;
            scene3d.addTraffic(chatter.spawn);
            miniGps.setTraffic(scene3d.getTrafficPositions());
          }
          playBroadcast(chatter);
        }, 750);
      }
    }

    const advance = () => {
      if (!dockEl.isConnected || state.finished || currentStep() !== step) return;
      state.moving = false;
      if(step.tng)state.tngCount += 1;
      state.nodeId = choice.path[choice.path.length - 1];
      syncHud();
      if (step.arrivalAtc) {
        if(live)motion.prepare(run.steps.slice(state.stepIdx+1),state.nodeId);
        playBroadcast(step.arrivalAtc);
      }
      if (receiving) {
        if (!live) {
          state.arrivalAudio = true;
          renderDock();
        }
        waitForRadio().then(active=>{if(active && currentStep()===step)enterStep(state.stepIdx+1)});
      } else {
        enterStep(state.stepIdx + 1);
      }
    };

    playMovement(step,choice.path,choice.trafficMoves,advance);
  }

  function renderDock() {
    recognizer.cool?.();
    if(state.pttLive || recognizer.isListening()) {
      state.pttLive=false;
      recognizer.cancel();
      ledEl.className="rd-com-led";
      audio.setMicActive(false);
    }
    const step = currentStep();
    if (!step) return;

    // During a movement keep listening to the controller who issued it.
    const towered=airport.type==="towered" || step.freqKey==="approach";
    const channel=step.freqKey || (towered && step.kind==="taxi" &&
      run.steps.slice(0,state.stepIdx).findLast(s=>s.freqKey)?.freqKey);
    const freqNeeded = airport.freqs[channel];
    const wrongFreq = freqNeeded && state.activeFreq !== freqNeeded.freq;
    const tuneFirst=wrongFreq && !state.waitingForContinue && !state.moving && !state.arrivalAudio;
    if (tuneFirst && guided) {
      main.querySelector('.fs-freq[data-fkey="'+channel+'"]')?.classList.add("need");
    }
    const liveFacts=live?missionFacts(step,meta,airport.nodes[state.nodeId],run,weather,plan):"";
    const liveDisplay=live?`<div class="fs-live-facts"><strong>${esc(airport.nodes[state.nodeId]?.area||airport.name)}</strong>${esc(liveFacts)}</div>`:"";
    if(live && (wrongFreq || step.kind==="listen" || state.moving || state.waitingForContinue)){
      panel.dataset.phase=wrongFreq?"tune":state.moving?"moving":"listen";
      panel.classList.remove("has-feedback");
      panel.classList.toggle("moving",!!state.moving);
      dockEl.innerHTML=state.moving?`<div class="fs-live-facts">${state.holding?"Holding position":esc(airport.name)}</div>`:liveDisplay;
      actions.replaceChildren();
      flow.scrollTop=0;
      main.querySelector("#fs-app").style.setProperty("--completed",(state.stepIdx/run.steps.length*100)+"%");
      return;
    }
    if(tuneFirst) {
      const guide=store.mode==="learn";
      const roles={
        atis:"Listen for airport conditions and the information letter.",
        awos:"Listen to the local weather.",
        ctaf:"Switch to the traffic frequency to make your call.",
        ground:step.kind==="listen"?"Monitor Ground and listen for your callsign.":"Call Ground for taxi instructions.",
        tower:"Tower handles the runway and traffic pattern.",
        departure:"Check in with Departure after Tower hands you off.",
        approach:"Call Approach before entering the airspace."
      };
      const prompt=step.kind==="readback"?"Acknowledge on the frequency that issued the instruction before switching.":
        guide && roles[channel] ? roles[channel] : "Select the next station on COM1.";
      dockEl.innerHTML=`<div class="fs-cue"><div class="fs-cue-tag">COM1 · ${esc(state.activeFreq)}</div>
        <p class="fs-cue-txt">${esc(prompt)}${guide?" Tune "+esc(freqNeeded.label)+" ("+esc(freqNeeded.freq)+").":""}</p>
        ${guide?"":"<p class='fs-cue-txt'>"+esc(step.prompt)+"</p>"}</div>`;
      actions.replaceChildren();
      panel.dataset.phase="tune";
      panel.classList.remove("has-feedback","moving");
      flow.scrollTop=0;
      return;
    }

    const kindTags = {
      listen: "LISTEN",
      transmit: "Your call",
      readback: "Read back",
    };

    let html = "";
    const skipButton='<button type="button" class="rd-mini-btn" id="fs-skip-call" title="Continue without credit for this call">Skip call →</button>';
    if(state.micFailure && !state.moving && !state.waitingForContinue){
      html+=`<div class="fs-fb warn" role="status"><div class="fs-miss"><span>${esc(state.micFailure)}</span>${skipButton}</div></div>`;
    }

    // Keep the verdict and the actual call visible. Detail is optional on a clean call.
    if (!live && !state.moving && !state.arrivalAudio && state.feedback) {
      const checks=state.feedback.checklist || [];
      const matched=checks.filter(c=>c.ok).length;
      const checksHtml=checks.length ? `<details class="fs-checklist" ${matched===checks.length?"":"open"}>
        <summary>${matched} of ${checks.length} items heard</summary>
        <ul>${checks.map(c=>`<li class="${c.ok?"matched":"missed"}">${c.ok?"✓":"✗"} ${esc(c.label)}</li>`).join("")}</ul>
      </details>` : "";
      const seenT = new Set();
      const heardHtml = state.lastHeard && (step.kind === "transmit" || step.kind === "readback")
        ? `<div class="fs-heard"><span class="mono">${state.attempts.at(-1)?.voice ? "Heard":"Your call"}</span><p>${esc(state.lastHeard)}</p>
            ${state.feedback.kind !== "ok" || state.feedback.title==="Good call" ? `<button type="button" class="rd-mini-btn" id="fs-edit-heard">Edit</button>` : ""}</div>`
        : "";
      html += `
        <div role="status" class="fs-fb ${esc(state.feedback.kind)}">
          <div class="fs-miss"><b>${esc(state.feedback.title)}${state.feedback.score != null ? " · "+state.feedback.score+"%" : ""}</b>
            ${state.retryHint && state.feedback.kind!=="ok" && !state.feedback.clarification ? skipButton : ""}</div>
          ${state.feedback.title==="Excellent"?"":`<div>${termify(state.feedback.body, seenT)}</div>`}
          ${heardHtml}
          ${checksHtml}
          ${state.interpreted?`<details class="fs-interpret"><summary>How the trainer read it</summary><p>${esc(state.interpreted)}</p></details>`:""}
          ${!state.waitingForContinue && state.alternatives?.length ? '<details><summary>Other transcripts</summary>'+state.alternatives.map((t,i)=>'<button class="rd-opt" data-alt="'+i+'">'+esc(t)+'</button>').join("")+'</details>' : ""}
          ${state.feedback.tips && state.feedback.tips.length
            ? `<ul class="fs-fb-tips">${state.feedback.tips.map((t) => `<li>${termify(t, seenT)}</li>`).join("")}</ul>`
            : ""}
          ${step.ref ? `<div class="fs-ref mono">${termify(step.ref, seenT)}</div>` : ""}
        </div>
      `;
    }

    const isComms = (step.kind === "transmit" || step.kind === "readback") && !state.waitingForContinue;
    if(isComms && state.reviewVoice){
      html+=`<form class="fs-review-call" id="fs-type-form">
        <div class="fs-review-title"><label for="fs-type-in">Is this what you said?</label><span class="mono">Unscored</span></div>
        <small id="fs-review-prompt" role="status">${esc(state.voiceReview)}</small>
        <textarea id="fs-type-in" rows="3" aria-describedby="fs-review-prompt" autocapitalize="off" autocorrect="off" spellcheck="false" required>${esc(state.voiceDraft)}</textarea>
        ${state.clip?'<audio controls hidden preload="none" aria-label="Your recording"></audio>':""}
        ${state.voiceChoices.length?`<div class="fs-voice-edits" aria-label="Other readings">
          ${state.voiceChoices.map((choice,i)=>{
            const {from,to}=readingDifference(state.voiceSource,choice);
            return `<button type="button" data-reading="${i}" aria-pressed="false"><span>${esc(from)}</span> → ${esc(to)}</button>`;
          }).join("")}</div>`:""}
        ${state.voiceEdits?.length?`<div class="fs-voice-edits">${state.voiceEdits.map(({from,to},i)=>`<button type="button" data-edit="${i}" aria-pressed="false">${esc(from)} → ${esc(to)}</button>`).join("")}</div>`:""}
        <small>Edit any misheard words or record again.</small>
        <button type="submit" class="btn pri">Grade this call</button>
      </form>`;
    } else if (isComms && (inputMode === "type" || state.editHeard)) {
      html += `
        <form class="fs-typeform" id="fs-type-form" autocomplete="off">
          <input type="text" id="fs-type-in" value="${esc(state.editHeard ? (state.interpreted || state.lastHeard) : state.voiceDraft)}" placeholder="Type your radio call..." aria-label="Type your radio call" autocapitalize="off" autocorrect="off" spellcheck="false">
          <button type="submit" class="btn pri">Transmit</button>
        </form>
      `;
    }

    // Live spoken draft bubble while using Voice PTT
    if (isComms && inputMode === "ptt" && state.voiceDraft && !state.reviewVoice && !state.feedback) {
      html += `<div class="fs-draft" id="fs-draft">"${esc(state.voiceDraft)}"</div>`;
    }

    // After a miss, offer one hint first. Full examples stay optional outside Checkride.
    const retry = isComms && !live && state.retryHint;
    const hint = state.partial?.hint || step.hint;
    const initialID=towered && step.evalSpec?.facility && !state.partial && callsign.type!=="November" &&
      hint?.includes(callsign.fullSpoken);
    const shortReply=!state.partial && step.evalSpec?.allowAbbrev && state.abbrevAllowed &&
      hint?.includes(callsign.abbrevSpoken) && callsign.shortChars!==callsign.body;
    const alternate=step.also;
    const example = isComms && hint && store.mode!=="checkride"
      ? `<p>“${esc(spokenExample(hint))}”</p>
        <div class="fs-playbacks">
          <button type="button" class="rd-mini-btn" id="hear-example">Hear ${initialID?esc(callsign.type):"example"}</button>
          ${initialID?`<button type="button" class="rd-mini-btn" id="hear-registration">Hear November</button>`:""}
        </div>
        ${initialID?`<p class="fs-coach">“${esc(registration.fullSpoken)}” identifies the same plane.</p>`:""}
        ${step.coach && !state.partial?`<p class="fs-coach">${esc(step.coach)}</p>`:""}
        ${step.progressiveExample && !state.partial?`<p class="fs-coach"><strong>Unsure of the route?</strong> “${esc(spokenExample(step.progressiveExample))}” Ground will guide you one instruction at a time.</p>`:""}
        ${alternate && !state.partial?`<p class="fs-coach"><strong>${esc(step.alsoWhen || "Also works")}</strong> “${esc(spokenExample(alternate))}”</p>`:""}
        ${shortReply?`<p class="fs-coach">ATC shortened your ID. The FAA example keeps the prefix. You may hear just “${esc(callsign.slangSpoken)}” here, too.</p>
          <button type="button" class="rd-mini-btn" id="hear-short">Hear shorter reply</button>`:""}` : "";
    const help = state.moving ? "" : retry ? `<p>${esc(retry)}</p>${example}` : example;
    const helpLabel = "Example";
    let cue=step.prompt;
    if(!guided && !live && isComms){
      if(step.kind==="readback"){
        cue=missionFacts(step,meta,airport.nodes[state.nodeId],run,weather,plan) ||
          (step.evalSpec?.trafficReport?"Report whether you have the traffic in sight.":"Respond to the last transmission.");
        if(step.evalSpec?.trafficReport==="either")cue="Read back the instruction and tell Tower whether you see the traffic.";
        if(step.evalSpec?.shortApproach)cue="Read back the clearance if you can make the short approach. Otherwise, tell Tower you’re unable.";
      }else if(step.practicePrompt){
        cue=step.practicePrompt;
      }else if(!meta.situation || (meta.isRandom && meta.level==="hard" && !towered)){
        // Some introductory lessons spell out the order of the call.
        // Practice keeps the situation, with the script behind Example.
        const facts=missionFacts(step,meta,airport.nodes[state.nodeId],run,weather,plan);
        const area=airport.nodes[state.nodeId]?.area;
        if(airport.type==="nontowered" || step.id==="call-ground"){
          cue=[area,facts].filter(Boolean).join(" · ");
        }
      }
    }
    if(!live && towered && isComms && step.freqKey==="ground"){
      if(step.kind==="transmit" && step.evalSpec?.atis && !step.evalSpec.taxiways){
        cue+=" Ground will assign the route.";
      }else if(step.progressiveLeg){
        cue=step.prompt;
      }else if(step.evalSpec?.canProgressive){
        cue="Read back the route and any restrictions. If unsure, stay stopped and request progressive taxi.";
      }else if(!guided && step.kind==="readback" && step.evalSpec?.taxiways?.length){
        cue="Read back Ground’s route in order, including any runway restrictions. Use Replay to hear it again.";
      }
    }
    if(!live && isComms && step.kind==="readback" && step.freqKey==="tower"){
      const instruction=state.lastAtc?.text || "";
      if(/\breport (?:right |left )?base\b/i.test(instruction)){
        cue="Acknowledge Tower now. Make the position report once you’re established on base.";
      }else if(!guided && /\breport midfield\b/i.test(instruction)){
        cue="Read back Tower’s instructions now. Report midfield when you reach it on downwind.";
      }
    }
    if(state.partial)cue=state.partial.cue;
    if(!live && step.evalSpec?.requestRepeat && state.lastAtc?.breakup){
      cue="The call broke up. Stay stopped and transmit “say again” with your callsign. Replay has the same gap.";
    }
    if(state.moving){
      const leg=step.choices?.find(c=>c.correct);
      const destination=airport.nodes[state.movePath.at(-1)]?.area;
      cue=step.trafficCue || leg?.label || (state.holding?"Watch for traffic.":destination);
    }
    html += live?liveDisplay:state.arrivalAudio?"":`
      <div class="fs-cue">
        <div class="fs-cue-top">
          ${state.moving
            ? `<span class="fs-cue-tag" id="fs-movement">${state.holding?"Holding position…":airport.nodes[state.nodeId]?.ground ? "Taxiing…" : "Flying…"}</span>`
            : `<span class="fs-cue-tag">${esc(kindTags[step.kind])}${freqNeeded ? " · "+esc(freqNeeded.short) : ""}</span>`}
          ${help ? `<button type="button" class="rd-mini-btn${retry?" fs-retry-hint":""}" id="fs-hint-btn" aria-expanded="${state.showHint}" aria-controls="fs-call-help">
            ${retry ? `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM9 20h6m-5 3h4"/></svg>` : ""}
            <span>${state.showHint ? "Hide "+helpLabel.toLowerCase() : helpLabel}</span>
          </button>` : ""}
        </div>
        <p class="fs-cue-txt">${termify(cue)}</p>
        ${help ? `<div id="fs-call-help" class="fs-hint" ${state.showHint?"":"hidden"}>${help}</div>` : ""}
      </div>
    `;

    // Shared links and Flight Lab can open on a call before any tap in this page.
    const tapToPlay = step.kind === "listen" && step.broadcast && !wrongFreq && audio.needsTap();
    if (state.moving) {
      html += `
        <div class="fs-controls">
          <button type="button" class="fs-sidebtn pri" id="fs-skip-anim">${skipLabel}</button>
        </div>
      `;
    } else if (state.arrivalAudio) {
      html += `<div class="fs-controls">
        <button type="button" class="fs-sidebtn pri" id="fs-skip-audio">Skip audio</button>
      </div>`;
    } else if (leadsToReply(state.stepIdx) && !tapToPlay && !wrongFreq) {
      html += `<div class="fs-controls">
        <span class="fs-sidebtn fs-progress">Listening…</span>
        <button type="button" class="fs-sidebtn" id="fs-listen-replay">↻ Replay</button>
      </div>`;
    } else if (step.kind === "listen") {
      html += `
        <div class="fs-controls">
          <button type="button" class="fs-sidebtn pri" id="fs-listen-next">${tapToPlay ? "▶ Play call" : esc(guided && step.nextLabel || "Continue →")}</button>
          ${tapToPlay ? "" : '<button type="button" class="fs-sidebtn" id="fs-listen-replay">↻ Replay</button>'}
        </div>
      `;
    } else if (state.waitingForContinue && !state.feedback) {
      html += '<div class="fs-controls"><span class="fs-progress">Call skipped</span></div>';
    } else if (state.waitingForContinue) {
      html += `
        <div class="fs-controls">
          <button type="button" class="fs-sidebtn pri" id="fs-continue-btn">${step.evalSpec?.orbit?"Watch turn":!live && step.trafficMoves?.length?"Watch traffic":step.replyPath && !step.atcReply?"Watch flight":"Continue"} →</button>
          <button type="button" class="fs-sidebtn" id="fs-retry-btn">↻ Retry call</button>
        </div>
      `;
    } else {
      // Direct links can reach a transmission before the pilot visits the hub.
      html += `
        <div class="fs-controls fs-inputs">
          <button type="button" class="fs-ptt" id="fs-download" title="Voice requires the aviation speech recognition download. Calls are transcribed on this device." hidden></button>
          <button type="button" class="fs-ptt" id="fs-ptt-btn" disabled>
            <span class="fs-rx-label" role="status">Receiving…</span>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
              <rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6"/>
            </svg>
            <span>${state.reviewVoice?"Record again":store.tap?"Tap to talk":"Hold to Talk"}<small hidden>Standby · Not recording</small></span>
          </button>
          <button type="button" class="fs-sidebtn ${inputMode === "type" ? "on" : ""}" data-inmode="type" aria-pressed="${inputMode==="type"}">${inputMode==="type"?"Close typing":"Type call"}</button>
        </div>
      `;
    }

    dockEl.querySelector(".fs-review-call audio")?.pause();
    dockEl.innerHTML = html;
    actions.replaceChildren();
    const typed=dockEl.querySelector(".fs-typeform");
    if(typed)actions.append(typed);
    const controls=dockEl.querySelector(".fs-controls");
    if(controls?.classList.contains("fs-inputs")){
      const typeOnly=!recognizer.supported || recognizer.denied || (live && !recognizer.ready);
      if(typeOnly)controls.remove();
    }
    dockEl.querySelector("#fs-skip-call")?.addEventListener("click",()=>skipCall(step));
    if(controls?.isConnected)actions.append(controls);
    syncReception();
    panel.dataset.phase=state.moving?"moving":state.arrivalAudio?"receiving":step.kind;
    panel.classList.toggle("has-feedback",!state.moving && !state.arrivalAudio && (!!state.feedback || state.reviewVoice || !!state.micFailure));
    panel.classList.toggle("moving",!!state.moving);
    flow.scrollTop=0;
    dockEl.querySelectorAll("details").forEach(d=>d.addEventListener("toggle",()=>{
      if(!d.open || !d.isConnected || !d.matches(":focus-within") || d.offsetHeight>flow.clientHeight) return;
      d.scrollIntoView({block:"nearest"});
    }));
    const progress=main.querySelector("#fs-app");
    progress.style.setProperty("--completed",((state.stepIdx+Number(state.waitingForContinue))/run.steps.length*100)+"%");

    dockEl.querySelectorAll("[data-alt]").forEach(btn=>btn.onclick=()=>{
      state.editHeard=true;
      handlePilotTransmission(state.alternatives[+btn.dataset.alt],true);
    });
    // Bind dock listeners
    const skipAnimBtn = actions.querySelector("#fs-skip-anim");
    if (skipAnimBtn) {
      skipAnimBtn.addEventListener("click", skipMovement);
    }
    actions.querySelector("#fs-skip-audio")?.addEventListener("click", () => {
      audio.stop();
      ledEl.className = "rd-com-led";
      endSpeakerVisualFocus(0);
    });

    const hintBtn = dockEl.querySelector("#fs-hint-btn");
    if (hintBtn) {
      const helpPanel = dockEl.querySelector("#fs-call-help");
      const details = helpPanel.querySelector("details");
      const stopExample = () => { if(dockEl.querySelector(".fs-hint [data-playing]"))audio.stop(); };
      details?.addEventListener("toggle", () => { if(!details.open) stopExample(); });
      hintBtn.addEventListener("click", () => {
        // Toggle in place so opening help never replaces a draft.
        state.showHint = helpPanel.hidden;
        helpPanel.hidden = !state.showHint;
        hintBtn.setAttribute("aria-expanded", String(state.showHint));
        hintBtn.querySelector("span").textContent = state.showHint ? "Hide "+helpLabel.toLowerCase() : helpLabel;
        if (state.showHint) {
          helpPanel.scrollIntoView({block:"nearest"});
        } else {
          stopExample();
          if(details) details.open = false;
        }
      });
    }

    function bindPlayback(exampleButton,text){
      if(!exampleButton)return;
      const label=exampleButton.textContent;
      exampleButton.onclick=async()=>{
        if(exampleButton.dataset.playing){audio.stop();return}
        if(receiving){showToast("Wait for the radio call to finish.");return}
        if(audio.isMuted()){showToast("Unmute in the ••• menu to hear an example.");return}
        exampleButton.dataset.playing="1";
        exampleButton.textContent="Stop";
        audio.unlock();
        await audio.speak({text:spokenPilotCall(text,callsign),role:"pilot",pilotVoice:store.pilotVoice,speed:store.rate,clean:true,onNoVoice:()=>showToast("No voice available. Follow the written example.")});
        delete exampleButton.dataset.playing;
        exampleButton.textContent=label;
        };
    }
    const exampleButton=dockEl.querySelector("#hear-example");
    bindPlayback(exampleButton,hint);
    if(initialID)bindPlayback(dockEl.querySelector("#hear-registration"),hint.replace(callsign.fullSpoken,registration.fullSpoken));
    if(shortReply)bindPlayback(dockEl.querySelector("#hear-short"),hint.replace(callsign.abbrevSpoken,callsign.slangSpoken));
    const editHeardBtn = dockEl.querySelector("#fs-edit-heard");
    if (editHeardBtn) {
      editHeardBtn.addEventListener("click", () => {
        if (state.feedback?.clarification) state.partial=null;
        state.editHeard = true;
        state.waitingForContinue=false;
        if(state.pendingExchange)audio.stop();
        state.pendingExchange=null;
        state.feedback = null;
        renderDock();
        setTimeout(() => panel.querySelector("#fs-type-in")?.focus(), 20);
      });
    }

    const listenNext = actions.querySelector("#fs-listen-next");
    if (listenNext) {
      listenNext.disabled=!!wrongFreq;
      listenNext.addEventListener("click", async () => {
        audio.unlock();
        if (tapToPlay) {
          receiveStep(step);
          renderDock();
          return;
        }
        if (receiving) {
          listenNext.disabled=true;
          // Acknowledging the weather ends the broadcast, including a replay
          // or a recording still loading. Other calls finish before moving on.
          if (step.freqKey==="atis" || step.freqKey==="awos") {
            audio.stop();
            ledEl.classList.remove("rx");
          } else listenNext.textContent="Listening…";
          if (!await waitForRadio() || !listenNext.isConnected) return;
        }
        returnToAircraft();
        if (guided && step.autoTuneNext) tuneFreq(step.autoTuneNext, { quiet: true });
        enterStep(state.stepIdx + 1);
      });
    }
    const listenReplay = actions.querySelector("#fs-listen-replay");
    if (listenReplay && step.broadcast) {
      listenReplay.disabled=!!wrongFreq;
      listenReplay.addEventListener("click", () => { audio.unlock(); playBroadcast(step.broadcast); });
    }

    const retryBtn = actions.querySelector("#fs-retry-btn");
    if (retryBtn) retryBtn.addEventListener("click", () => { audio.unlock(); retryCurrentStep(); });
    const contBtn = actions.querySelector("#fs-continue-btn");
    if (contBtn) contBtn.addEventListener("click", () => {
      audio.unlock();
      if (state.pendingExchange) {
        contBtn.disabled=true;
        contBtn.textContent="Listening…";
      }
      proceedFromPassedStep();
    });

    actions.querySelector('[data-inmode="type"]')?.addEventListener("click",()=>{
      inputMode=inputMode==="type" ? "ptt" : "type";
      state.reviewVoice=false;
      renderDock();
      if(inputMode==="type")panel.querySelector("#fs-type-in")?.focus();
    });

    const typeForm = panel.querySelector("#fs-type-form");
    if (typeForm) {
      const input=typeForm.querySelector("#fs-type-in");
      const player=typeForm.querySelector("audio");
      if(player)clips.attach(player,state.clip);
      const readings=typeForm.querySelectorAll("[data-reading]");
      function updateReadings(){
        // Do not discard a manual edit when changing the acoustic reading.
        const edited=input.value!==state.voiceSource && !state.voiceChoices?.includes(input.value);
        for(const button of readings){
          button.disabled=edited;
          button.setAttribute("aria-pressed",String(input.value===state.voiceChoices[button.dataset.reading]));
        }
      }
      if(live || state.reviewVoice)input.oninput=()=>{state.voiceDraft=input.value;updateReadings()};
      for(const button of readings){
        button.onclick=()=>{
          const next=state.voiceChoices[button.dataset.reading];
          state.voiceDraft=input.value=input.value===next ? state.voiceSource : next;
          updateReadings();
        };
      }
      updateReadings();
      for(const button of typeForm.querySelectorAll("[data-edit]")){
        const {from,to}=state.voiceEdits[button.dataset.edit];
        button.onclick=()=>{
          const undo=button.getAttribute("aria-pressed")==="true";
          const original=undo?to:from;
          if(!input.value.includes(original)){input.focus();return}
          input.value=input.value.replace(original,undo?from:to);
          state.voiceDraft=input.value;
          button.setAttribute("aria-pressed",String(!undo));
          button.textContent=undo?from+" → "+to:"Undo · "+to;
        };
      }
      typeForm.addEventListener("submit", (e) => {
        e.preventDefault();
        audio.unlock();
        const val = input.value.trim();
        if(!val)return;
        player?.pause();
        const review=state.reviewVoice;
        state.reviewVoice=false;
        state.voiceDraft = val;
        handlePilotTransmission(val,review);
      });
    }

    const pttBtn = actions.querySelector("#fs-ptt-btn");
    if (pttBtn && recognizer.supported && !recognizer.denied) {
      const download=actions.querySelector("#fs-download");
      const standbyNote=pttBtn.querySelector("small");
      download.onclick=()=>recognizer.download();
      recognizer.watch(()=>{
        if(!pttBtn.isConnected)return;
        const {ready,phase,progress}=recognizer;
        pttBtn.hidden=!ready;
        pttBtn.disabled=!ready;
        download.hidden=ready;
        download.disabled=phase!=="needed" && phase!=="error";
        if(ready){
          if(canOverlap())audio.prepareOverlap();
          if(inputMode==="ptt" && !state.modal && !state.reviewVoice && !wrongFreq){
            recognizer.warm?.(active=>{standbyNote.hidden=!active});
          }
          return;
        }
        download.textContent=phase==="needed"?"Add voice · 58 MB":
          phase==="error"?"Retry voice · 58 MB":
          phase==="loading" && progress<100?"Downloading · "+progress+"%":"Starting Voice…";
      });
      const beginPtt = (e) => {
        e.preventDefault();
        if (!recognizer.ready || pttBtn.disabled || state.pttLive) return;
        if(dockEl.querySelector(".fs-hint [data-playing]"))audio.stop();
        if (receiving && !audio.isMuted()) {showToast("Frequency busy. Listen for the end of the call.");return}
        audio.unlock();
        if (!checkCorrectFreq(step) || interruptedAtKey(step)) return;
        repeatBlocked=null;
        inputMode="ptt";
        const type=actions.querySelector("[data-inmode=type]");
        type.classList.remove("on");
        type.setAttribute("aria-pressed","false");
        panel.querySelector(".fs-typeform")?.remove();
        state.alternatives = [];
        dockEl.querySelector(".fs-review-call audio")?.pause();
        if(state.clip && !state.attempts.some(a=>a.clip===state.clip))clips.discard(state.clip);
        state.voiceSource="";
        state.clip=null;

        dockEl.querySelector(".fs-review-call")?.remove();
        dockEl.querySelector(".fs-fb")?.remove();
        state.micFailure="";
        panel.classList.remove("has-feedback");
        state.reviewVoice=false;
        state.pttLive = true;
        state.voiceDraft = "";
        state.feedback = null;
        state.editHeard = false;
        // Keep the key click ahead of capture. Only show TX once the
        // recorder is running, especially on the first permission prompt.
        audio.playKeyDown();
        audio.setMicActive(true);
        const label=pttBtn.querySelector("span:last-child");
        label.textContent="Starting mic…";
        recognizer.start({
          airborneCTAF:airborneCTAF(),
          keepClip:store.record,
          meter:pttBtn,
          onReady:()=>{
            ledEl.className="rd-com-led tx";
            pttBtn.classList.add("live");
            label.textContent=store.tap?"Tap to finish":"Listening… Release";
          },
          onRelease:()=>{
            audio.setMicActive(false);
            audio.playSquelchTail(0.11);
          },
          onEnd: (best, alternatives, localResult) => {
            if (!dockEl.isConnected || currentStep() !== step) return;
            state.alternatives = alternatives || [];
            state.pttLive=false;
            ledEl.className="rd-com-led";
            audio.setMicActive(false);
            const text=best.trim();
            if(localResult?.clip && text)state.clip=clips.keep(localResult.clip);
            if(text)handlePilotTransmission(text,true,localResult);
            else {state.micFailure="No speech detected. Check your mic and try again.";renderDock()}
          },
          onError: (err) => {
            audio.setMicActive(false);
            state.pttLive = false;
            ledEl.className = "rd-com-led";
            if (recognizer.denied) {
              inputMode="type";
              state.micFailure="Microphone access blocked. You can still type the call.";
            } else {
              state.micFailure=({
                model:"Retry the Voice download or use Type.",
                long:"Keep calls under 30 seconds and try again.",
                early:"The mic wasn’t ready. Allow access, then try again.",
                startup:"The mic didn’t start. Check microphone access or use Type.",
                short:"That recording was too short. Hold through the last word.",
                silent:"No sound from the mic. Check your input device and mute switch.",
                interrupted:"Microphone interrupted. Reconnect it or try again.",
                missing:"No microphone found. Connect one or use Type.",
                busy:"Microphone unavailable. Close other calls or use Type.",
                timeout:"The call took too long to process. Try again or use Type."
              })[err] || "Couldn’t read this recording. Try again or use Type.";
            }
            renderDock();
            recognizer.cool?.();
          },
        });
      };
      const endPtt = (e) => {
        if (e) e.preventDefault();
        if (!state.pttLive) return;
        state.pttLive = false;
        pttBtn.querySelector("span:last-child").textContent="Processing…";
        pttBtn.disabled=true;
        pttBtn.classList.remove("live");
        ledEl.className = "rd-com-led";
        clock?.released();
        recognizer.stop();
      };
      pttBtn.addEventListener("pointerdown", e=>{
        if (store.tap && state.pttLive) return endPtt(e);
        if (e.isTrusted) pttBtn.setPointerCapture(e.pointerId);
        beginPtt(e);
      });
      pttBtn.addEventListener("pointerup", e=>{if(!store.tap) endPtt(e)});
      pttBtn.addEventListener("pointercancel", endPtt);
      pttBtn.addEventListener("lostpointercapture",e=>{if(!store.tap)endPtt(e)});
      pttBtn.addEventListener("pointerleave", (e) => { if (!store.tap && state.pttLive && e.buttons === 0) endPtt(e); });
    }
  }

  // Desktop keyboard shortcuts
  const onKeyDown = (e) => {
    if (e.target.closest?.(".fs-review-call, input, textarea, select, [data-inmode], #fs-skip-call, .fs-step-nav, #fs-gps")) return;
    if(e.code==="Escape" && toolsMenu.open){toolsMenu.open=false;return}
    if (e.code === "Escape" && state.modal) { closeModal(); return; }
    if (state.modal || toolsMenu.open) return;
    if (!live && e.code === "KeyR" && !atcEl.hidden && state.lastAtc) {
      e.preventDefault();
      atcEl.querySelector("#fs-sayagain")?.click();
    } else if (e.code === "KeyM") {
      e.preventDefault();
      state.modal === "diagram" ? closeModal() : openModal("diagram");
    } else if (e.code === "Space" && !e.repeat) {
      const ptt = actions.querySelector("#fs-ptt-btn");
      if (ptt && !ptt.disabled) {
        e.preventDefault();
        ptt.dispatchEvent(new PointerEvent("pointerdown"));
      }
    }
  };
  const onKeyUp = (e) => {
    if (e.code === "Space" && state.pttLive) {
      const ptt = actions.querySelector("#fs-ptt-btn");
      if (ptt) {
        e.preventDefault();
        ptt.dispatchEvent(new PointerEvent("pointerup"));
      }
    }
  };
  const cancelMic=()=>{
    if(!state.pttLive)return;
    renderDock();
    showToast("Microphone paused. Try that call again.");
  };
  window.addEventListener("blur",cancelMic);
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("keyup", onKeyUp);

  session.cleanup = () => {
    window.removeEventListener("blur",cancelMic);
    clearInterval(syncInterval);
    if(live){clearInterval(ticker);motion.destroy()}
    clearTimeout(speakerReturnTimer);
    document.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("keyup", onKeyUp);

    scene3d.destroy();
  };

  async function finishMission() {
    if(state.finished)return;
    state.finished=true;
    clock?.clear();
    const failure=state.failure;
    if (!failure && receiving && live){
      if(!await waitForRadio())return;
    }
    if (!failure && receiving) {
      dockEl.innerHTML='<span class="label">Receiving final call…</span>';
      actions.innerHTML='<div class="fs-controls"><button class="fs-sidebtn pri" id="skip-last">Skip audio</button></div>';
      actions.querySelector("#skip-last").onclick=()=>audio.stop();
      if (!await waitForRadio()) return;
    }
    const destination=!failure && !single && !meta.arrival && arrivalFor(meta.id);
    if (destination) return startMission(session,destination,null,null,{...state,conditions,rehearsals},null,fromLesson);
    clearActive();
    audio.playAlert(failure?"warn":"ok");

    const criticalErrors=state.attempts.filter(a=>a.critical).length;
    const graded=state.attempts.filter(a=>!a.skipped);
    const skipped=state.attempts.length-graded.length;
    const scores = graded.map(a=>a.score);
    const avgScore = scores.length
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0;

    const first = graded.filter((a,i,list)=>list.findIndex(b=>a.step===b.step && a.arrival===b.arrival)===i);
    for (const attempt of first) {
      const key=meta.id+"/"+attempt.step;
      store.weak=store.weak.filter(k=>k!==key);
      if (attempt.score<100 && (!meta.isRandom || meta.local)) store.weak.push(key);
    }
    if(!failure && !single && !live && !meta.situation && !meta.isRandom)store.resume=null;
    if (!failure && !skipped && (!meta.isRandom || meta.situation) && !single) {
      const prev = store.missions[meta.id] || {};
      store.missions[meta.id] = {
        done: true,
        bestScore: Math.max(prev.bestScore || 0, avgScore),
        clean: Boolean(prev.clean || state.incursions === 0 && !criticalErrors),
        lastAt: Date.now(),
      };
      saveStore(store);
    }

    saveStore(store);
    // A variation is a short detour. Finishing it should put the next
    // course flight back on the main button, with the original credit intact.
    const variation=!failure && !skipped && !live && !single && !meta.isRandom && !meta.situation && !origin &&
      flightVariation(meta,first,store,situations);
    const ordered = meta.variationFor ? course : practice?practice.ids.map(id=>situations.find(m=>m.id===id)).filter(Boolean):meta.situation?situations:course;
    const canStudy=!meta.fromLab&&(!meta.isRandom||meta.local)&&situations.some(m=>m.id===meta.id&&m.airportId===airport.id);
    const curIdx = ordered.findIndex((m) => m.id === (meta.variationFor || meta.id));
    const nextMeta = curIdx >= 0 ? ordered[curIdx+1] : null;
    const nextField=nextMeta && nextMeta.airportId!==airport.id ? AIRPORTS[nextMeta.airportId].name+" · " : "";
    window.scrollTo(0,0);
    const tips = [...new Set([...state.tipsCollected,...state.attempts.flatMap(a=>a.notes)])];
    const fullStop=!failure && airport.nodes[state.nodeId]?.ground;
    const seenT = new Set();

    main.innerHTML = `
      <div class="rd-debrief">
        <span class="label rd-debrief-label">${esc(airport.id)} · ${esc(meta.badge)} · Debrief</span>
        <h1 class="ul rd-debrief-h">${failure?"Checkride failed.":skipped?(live?"Checkride unscored.":single?"Call skipped.":"Flight review."):live?"Checkride passed.":single?"Call complete.":state.incursions === 0 && !criticalErrors ? "Clean flight." : "Mission complete."}</h1>
        <p class="dim mt" style="font-size:18px">${esc(title)} flown as <b>${esc(callsign.displayFull)}</b> (${esc({learn:"Learn",practice:"Practice",checkride:"Checkride"}[store.mode])}${state.tngCount ? ` · ${state.tngCount} touch-and-go${state.tngCount > 1 ? "s" : ""}${fullStop?", then a full stop":""}` : ""}).</p>

        ${failure?`<div class="rd-result" role="alert"><strong>${esc(failure.reason)}</strong>
          <p>${esc(failure.position||"")}</p>
          ${failure.heard?`<p>Heard “${esc(failure.heard)}”</p>`:""}
          ${failure.example?`<p>Review · ${esc(spokenExample(failure.example))}</p>`:""}</div>`:""}
        <div class="rd-stats">
          <div class="rd-stat ${avgScore >= 85 ? "ok" : ""}">
            <span class="label">Average call score</span>
            <b>${!scores.length?"—":avgScore+"%"}</b>
          </div>
          <div class="rd-stat ${criticalErrors ? "warn" : "ok"}">
            <span class="label">Critical radio errors</span>
            <b>${criticalErrors}</b>
          </div>
          <div class="rd-stat">
            <span class="label">Graded calls</span>
            <b>${graded.length}</b>
          </div>
        </div>
        ${criticalErrors?`<section class="rd-errors" aria-label="Critical radio errors">
          ${state.attempts.map((a,i)=>{
            if(!a.critical)return "";
            const missed=a.checks.filter(c=>c.critical && !c.ok).map(c=>c.label);
            const fixed=state.attempts.slice(i+1).some(next=>next.passed && next.step===a.step && !!next.arrival===!!a.arrival);
            return `<button type="button" data-review-call="${i}" aria-controls="rd-attempt-${i}">
              <span><strong>Call ${i+1}${a.station?" · "+esc(a.station):""}</strong>${fixed?" · Corrected on retry":""}
              <span>Missing or incorrect · ${esc(missed.join(", ") || "Required readback")}</span></span>
              <span>Review ↓</span></button>`;
          }).join("")}
        </section>`:""}

        ${(run.why || meta.why)?`<aside class="rd-call-why"><strong>Why this call matters</strong><p>${esc(run.why || meta.why)}</p>${run.ref?`<small>${esc(run.ref)}</small>`:""}</aside>`:""}
        ${practice?.set?`<p class="label">Practice set · ${curIdx+1} of ${ordered.length}${nextMeta?"":failure?"":" · End of set"}</p>`:""}
        <div class="btns rd-restart-row">
          ${single || failure ? "" : meta.isRandom
            ? `<button type="button" class="btn pri arrow" id="rd-next-rand">Next random situation</button>`
            : !nextMeta ? "" : `<button type="button" class="btn pri arrow" id="rd-next-m">${meta.variationFor?"Next flight":"Next"} · ${esc(nextField+nextMeta.title)}</button>`}
          <button class="btn${single || failure || (!meta.isRandom && !nextMeta)?" pri":""}" id="restart-top">${single?"Repeat call":"Restart lesson"}</button>
          <button class="btn ghost" id="rd-back-hub">${meta.fromLab?"Back to Flight Lab":fromLesson?"Back to lesson":practice?.view==="scenario"?"Back to study guide":practice?.view==="guide"?"Back to reference":practice?.view==="single"?"Back to single calls":practice?"Back to situations":"Flight library"}</button>
        </div>
        <div class="rd-card">
          <span class="label">Coaching notes</span>
          <p class="rd-score-note">Your score averages all attempts. ${live?"":"Correcting a transcript replaces that attempt. "}For voice calls, we check the runway number and side. The way your device writes the digits costs no points.</p>
          ${skipped?`<p class="rd-score-note">${skipped} ${skipped===1?"call":"calls"} skipped. Only graded attempts count toward the average. Complete every call to earn flight credit.</p>`:""}
          ${failure?"":tips.length
            ? `<ul class="rd-tips-list">${tips.map((t) => `<li>${termify(t, seenT)}</li>`).join("")}</ul>`
            : skipped?"":`<p style="margin:0;color:var(--ink2)">No safety flags and clean readbacks.${variation?"":" Try a random flight at real-world pace next."}</p>`
          }
          ${variation?`<button type="button" class="rd-variation" id="rd-variation">
            <span><small class="label">Try a variation · ${esc(AIRPORTS[variation.airportId].name)}</small>
            <strong>${esc(variation.title)}</strong></span><span aria-hidden="true">→</span>
          </button>`:""}
        </div>

        <section class="rd-review"><h2>Skills on first attempts</h2>
          ${skillReport(first)}
          <a class="btn" href="/lesson/rc1">Review radio fundamentals ↗</a>
        </section>
        <section class="rd-review"><h2>Call review</h2>${first.length?`<p class="dim">${first.filter(a=>a.passed && !a.query).length} of ${first.length} calls accepted on your first try.</p>`:""}
          ${state.attempts.map((a,i)=>`<details class="rd-prefs" id="rd-attempt-${i}"><summary>Call ${i+1} · ${a.critical?"Critical error · ":""}${a.skipped?"Skipped":a.score+"% · "+esc(a.checks.find(c=>!c.ok && c.critical)?.label || a.checks.find(c=>!c.ok)?.label || (a.passed?"Accepted":"Review"))}</summary>
          ${(rehearsals.get(a)?.leadIn||[]).map((line,n)=>`<p class="dim">${n%2?"ATC":"You"} · ${esc(line)}</p>`).join("")}
          ${a.query?`<p class="dim">ATC · ${esc(a.query)}</p>`:""}
          ${a.skipped?"":a.text?"<p>"+esc(a.text)+"</p>":'<p class="dim">Resumed flight · Earlier call text wasn’t saved.</p>'}
          ${a.clip?`<audio controls hidden preload="none" data-clip="${a.clip}"></audio>`:""}${a.original!==a.text?`<p class="dim">Original transcript · ${esc(a.original)}</p>`:""}
          <p class="label">Example</p><p>${esc(spokenExample(a.example))}</p>
          <div class="rd-checks">${a.checks.map(c=>`<span class="rd-chk ${c.ok?"ok":"miss"}">${c.ok?"✓":"×"} ${esc(c.label)}</span>`).join("")}</div>
          ${a.notes?.length?`<ul class="rd-tips-list">${a.notes.map(note=>`<li>${esc(note)}</li>`).join("")}</ul>`:""}
          <div class="rd-rehearse"><button class="btn" data-repeat="${i}">Practice this call</button>
          ${canStudy?`<button type="button" class="btn ghost" data-study="${i}" aria-expanded="false" aria-controls="rd-study-${i}">Study this call</button>`:""}</div>
          ${canStudy?`<div hidden id="rd-study-${i}"></div>`:""}</details>`).join("")}
        </section>
      </div>
    `;
    // Keep the student's recording and place in the practice set intact.
    // One open example also ensures there is only one active audio player.
    if(canStudy){
      let shown;
      function hideExample(){
        if(!shown)return;
        shown.release?.();
        shown.panel.hidden=true;
        shown.panel.replaceChildren();
        shown.button.setAttribute("aria-expanded","false");
        shown.button.textContent="Study this call";
        shown=null;
      }
      session.cleanup=hideExample;
      for(const button of main.querySelectorAll("[data-study]")){
        const panel=document.getElementById(button.getAttribute("aria-controls"));
        const row=button.closest("details");
        row.addEventListener("toggle",()=>{if(!row.open&&shown?.button===button)hideExample()});
        button.onclick=async()=>{
          const open=shown?.button===button;
          hideExample();
          if(open)return;
          const view=shown={button,panel};
          const a=state.attempts[+button.dataset.study];
          const script=rehearsals.get(a)?.script||source;
          button.setAttribute("aria-expanded","true");
          button.textContent="Hide example";
          panel.hidden=false;
          try{
            const {reviewExchange}=await import("./study-guide.js?v=9c1dee524a");
            if(view!==shown||!panel.isConnected)return;
            view.release=reviewExchange(panel,{meta,flight:{airport,run:script,callsign,weather,seed:runSeed},
              stepId:a.step,store,audio,roster:state.controllers});
            if(!view.release)throw new Error("Call no longer available");
            if(panel.getBoundingClientRect().bottom>innerHeight)button.scrollIntoView({block:"start"});
          }catch{
            if(view===shown){hideExample();showToast("Couldn’t open the diagram. Your call and score are still here.")}
          }
        };
      }
    }
    main.querySelector("#restart-top").onclick=restartLesson;
    if(variation)main.querySelector("#rd-variation").onclick=()=>startMission(session,{...variation,variationFor:meta.id});
    for(const button of main.querySelectorAll("[data-review-call]"))button.onclick=()=>{
      const detail=document.getElementById(button.getAttribute("aria-controls"));
      detail.open=true;
      detail.querySelector("summary").focus({preventScroll:true});
      detail.scrollIntoView({block:"start"});
    };
    main.querySelector("#rd-back-hub").onclick=exit;
    main.querySelectorAll("[data-clip]").forEach(player=>clips.attach(player,+player.dataset.clip));
    main.querySelectorAll("[data-repeat]").forEach(btn=>btn.onclick=()=>{
      const a=state.attempts[+btn.dataset.repeat];
      const departure=meta.arrival && !a.arrival;
      const replay=rehearsals.get(a) || (departure ? priorLeg :
        source.steps.some(s=>s.id===a.step) ? {...conditions,script:source} : conditions);
      startMission(session,departure?flightLink(meta.id):meta,null,a.step,null,replay,fromLesson);
    });
    const nextRandBtn = main.querySelector("#rd-next-rand");
    if (nextRandBtn) {
      nextRandBtn.addEventListener("click", () => {
        startRandomSituation(session,meta.randomScope);
      });
    }
    const nextMBtn = main.querySelector("#rd-next-m");
    if (nextMBtn && nextMeta) {
      nextMBtn.addEventListener("click", () => practice?.view==="scenario" ?
        renderHub({...practice,id:nextMeta.id,index:0,method:"full"}) : startMission(session,nextMeta));
    }
  }

  // Read-only hook for automated tests (tests/radio-v7.mjs).
  window.__rd = { get step() { return currentStep(); }, state, run, meta, airport, scene: scene3d };
  function beginFlight(){
    if(live){
      motion.start();
      ticker=setInterval(clock.tick,125);
    }
    enterStep(startIndex);
    if (resume?.lastAtc && currentStep()?.kind!=="listen") renderAtcPill();
    if (single && previousMessage) {
      playBroadcast(previousMessage).then(()=>{
        if(live && !state.finished && dockEl.isConnected)clock.start(currentStep(),inputMode==="type");
      });
    }
  }

  // Open the actual cockpit on the first click. The live clock, flight tracks
  // and first transmission all start together, after the student is ready.
  if(!state.standby)return beginFlight();
  const com=main.querySelector(".fs-com");
  com.inert=true;
  panel.dataset.phase="ready";
  showPlan();
  const method=inputMode==="type"?"Typing":store.tap?"Tap to talk":"Hold to talk";
  const muted=!store.radioVolume || !store.trafficVolume;
  dockEl.innerHTML=`<section class="fs-ready" aria-labelledby="ready-airport">
    <h2 id="ready-airport">${esc(airport.name)}</h2>
    <div class="fs-ready-info">${esc(callsign.displayFull)} · ${method}</div>
    <p id="live-brief">Tune COM1 and respond in real time. Ask “say again” for a repeat. A timeout or incorrect response ends the flight. If the mic misses a call, skipping it leaves the checkride unscored.</p>
    ${muted?`<p class="fs-ready-warning">${!store.radioVolume?"ATC":"Traffic"} volume is off. Adjust it in Aircraft &amp; audio before starting.</p>`:""}
  </section>`;
  actions.innerHTML='<button type="button" class="btn pri" id="start-live" aria-describedby="live-brief">I’m ready – Start</button>';
  const ready=actions.querySelector("#start-live");
  ready.onclick=()=>{
    if(!state.standby || !ready.isConnected || state.modal)return;
    state.standby=false;
    audio.unlock();
    com.inert=false;
    dockEl.replaceChildren();
    actions.replaceChildren();
    beginFlight();
  };
  ready.focus({preventScroll:true});
}

// Resolve the lightweight menu entry against the full definition only on launch.
export function launch(session, {id,resume,single,selection,random,link,fromLesson,practice}) {
  session.practice=practice;
  if (random) return startRandomSituation(session,random);
  if (!link) {
    const flight=resume ? nextFlight(session.store) :
      single && selection?.arrival ? arrivalFor(id) : flightLink(id);
    return startMission(session,flight,resume,single,null,selection);
  }
  const url=new URL(location.href);
  const flight=flightLink(url.searchParams.get("flight"),url.searchParams.has("lab"));
  if (flight) {
    const lab = Number(url.searchParams.get("lab"));
    const dir = Number(url.searchParams.get("dir")), speed = Number(url.searchParams.get("kt"));
    for (const key of ["flight","lab","dir","kt","lesson"]) url.searchParams.delete(key);
    history.replaceState(null,"",url);
    if (flight.situation && flight.airportId === "KSQF" && Number.isInteger(lab) && lab >= 1 && lab <= 36) {
      const runways = {field:lab};
      const weather = randomWeather("KSQF",createAirport("KSQF", runways));
      if (Number.isInteger(dir) && dir > 0 && dir <= 360 && Number.isInteger(speed) && speed > 0 && speed <= 30) {
        weather.windDir=dir;
        weather.windSpd=speed;
      }
      return startMission(session,{...flight,fromLab:true},null,null,null,{runways,weather});
    }
    return startMission(session,flight,null,null,null,null,fromLesson);
  }
  session.renderHub();
}
