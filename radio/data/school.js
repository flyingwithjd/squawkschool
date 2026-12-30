import {returnTrip} from "./cross-country.js?v=12b6b359d5";
import {afterHours} from "./after-hours.js?v=12b6b359d5";
import {serviceExchanges} from "./service-exchanges.js?v=12b6b359d5";
import {groundExchanges,towerExchanges,towerFlights,towerJourneys} from "./tower-exchanges.js?v=12b6b359d5";
import {fieldExchanges,fieldFlights,fieldJourneys} from "./field-exchanges.js?v=12b6b359d5";
// Stable mission IDs are shared with saved progress, Flight Lab and instructor links.
// Geometry and phraseology are transformed together by runwayPlan at launch.
import {flightSelection} from "./selection.js?v=12b6b359d5";
import {MISSION_CATALOG, journey} from "./missions.js?v=12b6b359d5";
import {situations as authored, drawSituation} from "./situations.js?v=12b6b359d5";
import {fieldPractice} from "./field-practice.js?v=12b6b359d5";
import {patternEntries} from "./pattern-entries.js?v=12b6b359d5";
import {advancedGround} from "./advanced-ground.js?v=12b6b359d5";
import {towerSequences} from "./tower-sequences.js?v=12b6b359d5";
import {towerPractice} from "./tower-practice.js?v=12b6b359d5";
import {radarPractice} from "./radar-practice.js?v=12b6b359d5";
import {radarSequences} from "./radar-sequences.js?v=12b6b359d5";
import {practiceTopic} from "./practice-topics.js?v=12b6b359d5";
import {buildEncounter} from "./encounters.js?v=12b6b359d5";

// A call selected from a list, a retry and a change of intention all need
// the same traffic and instructions. Keep the random sequence synchronous.
export function withFlightSeed(seed,build) {
  const random=Math.random;
  let h=seed;
  Math.random=()=>{
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try {return build()} finally {Math.random=random}
}
import {localFlights} from "./local-flights.js?v=12b6b359d5";
import {internationalFlights} from "./airspace.js?v=12b6b359d5";
import {towerAtis} from "./regional.js?v=12b6b359d5";
import {AIRPORTS} from "./airports.js?v=12b6b359d5";
import {runwayPlan} from "./runways.js?v=12b6b359d5";

export const stages = [
  {id:"KSQA",type:"Non-towered",title:"Left traffic",desc:"Start with the weather. Then make your own calls as you taxi, fly a left pattern and depart.",
    lessons:["sqf-first-flight","sqf-pattern-first","sqf-dep","county-go-around"]},
  {id:"KSQT",type:"Non-towered",title:"Right traffic",desc:"Join a right pattern, fit in behind other aircraft and cross midfield from the far side.",
    lessons:["sqf-inbound","sqf-busy-saturday","sqf-teardrop","twin-departure-gap"]},
  {id:"KSQM",type:"Towered",title:"Class D",desc:"Start with one runway. Talk to Ground, switch to Tower and read back your clearances.",
    lessons:["municipal-departure","municipal-arrival","liberty-full-stop"]},
  {id:"KSQR",type:"Towered",title:"Class C",desc:"Work parallel runways, taxi restrictions and handoffs between Approach, Tower and Ground.",
    lessons:["sqr-cold-dep","sqr-holdshort-hs1","sqr-arrival","sqr-pattern-slang","sqr-standby-trap","regional-revision"]},
  {id:"KSQI",type:"Towered",title:"Class B",desc:"Five runways in two directions. Get a Bravo clearance, then work up to a departure across three parallels.",
    lessons:["international-arrival","international-correction","international-lahso","international-alignment","international-hotel","international-cargo","international-verify","international-taxi"]},
  {id:"trip",type:"Cross-country",title:"Cross-country flights",desc:"Fly either direction between Twin Star and Regional. Each trip has two airports and one debrief.",
    lessons:[journey.id,returnTrip.id]}
];

const departure={
  id:"municipal-departure",kind:"towered",airportId:"KSQM",badge:"Class D",level:"First tower call",
  title:"From Ground to Tower",duration:"4–6 min",
  short:"Copy ATIS, taxi to the hold line and call Tower for departure.",
  skills:["ATIS","Taxi route","Takeoff clearance"],
  build(cs,w,realism,options){
    const first=authored.find(m=>m.id==="radio-taxi");
    const run=buildEncounter(first,authored,cs,w,{...options,level:"easy"});
    run.startFreq=AIRPORTS.KSQM.freqs.atis.freq;
    run.steps.unshift(towerAtis(w,AIRPORTS.KSQM.name));
    return run;
  }
};
const catalog=[...MISSION_CATALOG,returnTrip,departure,...localFlights,...internationalFlights];
export const course=stages.flatMap(s=>s.lessons.map(id=>{
  const m=catalog.find(item=>item.id===id);
  if(!m)throw new Error("Unknown flight in Radio School: "+id);
  if(m===returnTrip)return returnTrip;
  if(m===journey)return {...m,airportId:"KSQT",title:"Twin Star to Regional",badge:"KSQT → KSQR"};
  return {...m,airportId:s.id};
}));
export const {stageOf,nextFlight} = flightSelection(stages,course,journey);
// Reconstruct the traffic just before a checkpoint. Older saves can predate
// the step that now introduces an aircraft. Rehearsing one call uses the
// same route history, without a saved pose or an ambient aircraft.
export function resumedTraffic(run,index,savedTraffic){
  let actors=run.initialTraffic || [];
  for(const step of run.steps.slice(0,index)){
    if(step.stageTraffic)actors=step.stageTraffic;
    const moves=step.trafficMoves || step.choices?.find(c=>c.correct)?.trafficMoves;
    if(!moves?.length)continue;
    actors=actors.flatMap(actor=>{
      const move=moves.find(m=>m.id===actor.id);
      if(!move)return [actor];
      if(move.removeOnDone)return [];
      const end=move.path.at(-1);
      return [{...actor,path:null,...(typeof end==="string"?{nodeId:end}:{nodeId:null,...end})}];
    });
  }
  if(!savedTraffic?.length)return actors;
  return actors.map(actor=>{
    const saved=savedTraffic.find(t=>t.id===actor.id && t.label===actor.label);
    if(!saved)return actor;
    if(saved.nodeId)return saved.nodeId===actor.nodeId?saved:actor;
    return Number.isFinite(saved.x) && Number.isFinite(saved.z) ? saved : actor;
  });
}

const local=new Set(["ramp","depart","local","inbound","clear","crosswind","circuit","distance"]);
const delta=new Set(["taxi","short","straight","closed","touch","finish","base-report","parking","transfer","combined"]);
const bravo=new Set(["intersection","yield-foxtrot","blocked","searching","continue","go-pattern"]);
function fieldFor(m,level){
  if(m.local)return m.airportId;
  const key=m.id.slice(6);
  if(m.airportId==="KSQF")return (level?level==="easy":local.has(key))?"KSQA":"KSQT";
  if(m.challenge || m.airportId!=="KSQR" || key.startsWith("entry-") || key==="vector")return m.airportId;
  if(level?level==="easy":delta.has(key))return "KSQM";
  return bravo.has(key)?"KSQI":"KSQR";
}
function place(m,id){
  const stage=stages.find(s=>s.id===id);
  return {...m,airportId:id,badge:(m.runways?.towerClosed?"Tower closed":stage.title)+" · "+m.badge};
}
const multiCall=[...patternEntries,...advancedGround,...towerSequences,...radarSequences,...fieldExchanges,...groundExchanges,...towerExchanges,...serviceExchanges,...fieldFlights,...towerFlights,...fieldJourneys,...towerJourneys,...afterHours];
const exchanges=[...fieldPractice,...towerPractice,...radarPractice,...multiCall];
// Keep isolated repetitions in the library. Random situations should
// have an exchange and a next decision.
const linkedIds=new Set([
  "change-full-stop","after-the-touch","occupied-on-final","spacing-call","leave-downwind","out-after-traffic",
  "report-midfield","last-three","crosswind-request","need-a-minute","contact-ground","monitor-ground",
  "confirm-landing","left-turnout","squawk-ident","flight-following","heading-check","field-in-sight",
  "delta-transition","delta-outside","request-short","full-stop-taxi-back","short-approach","back-taxi",
  "similar-callsigns","on-the-go","wind-check","say-direction","say-parking","extend-upwind","report-final",
  "expedite-unable","traffic-update","spacing-turn","maintain-visual","lost-traffic","wake-delay","ask-final",
  "parallel-change","missed-turn","new-service","departure-check","taxi-again",
  ...multiCall.filter(m=>m.levels.length).map(m=>m.id.slice(6))
]);
export const linkedPractice=exchanges.filter(m=>linkedIds.has(m.id.slice(6)));
export const practiceCases=[...authored,...exchanges].map((m,i)=>{
  const id=fieldFor(m);
  return practiceTopic(place({...m,order:m.order || i+1},id),runwayPlan(id,m.runways));
})
  .sort((a,b)=>stages.indexOf(stageOf(a))-stages.indexOf(stageOf(b))||a.order-b.order);
export function randomPractice(store,scope){
  const m=drawSituation(store,scope,linkedPractice);
  const id=fieldFor(m,m.level);
  return {...place(m,id),runway:runwayPlan(id,m.runways).number};
}
export function flightLink(id,lab){
  if(lab)return authored.find(m=>m.id===id && m.airportId==="KSQF");
  return course.find(m=>m.id===id) || practiceCases.find(m=>m.id===id);
}
