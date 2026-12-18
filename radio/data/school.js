// Stable mission IDs are shared with saved progress, Flight Lab and instructor links.
// Geometry and phraseology are transformed together by runwayPlan at launch.
import {MISSION_CATALOG, journey} from "./missions.js?v=85519fe9a0";
import {situations as authored, drawSituation} from "./situations.js?v=85519fe9a0";
import {buildEncounter} from "./encounters.js?v=85519fe9a0";
import {localFlights} from "./local-flights.js?v=85519fe9a0";
import {internationalFlights} from "./airspace.js?v=85519fe9a0";
import {towerAtis} from "./regional.js?v=85519fe9a0";
import {AIRPORTS} from "./airports.js?v=85519fe9a0";
import {runwayPlan} from "./runways.js?v=85519fe9a0";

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
  {id:"trip",type:"Cross-country",title:"Full flight",desc:"Depart Twin Star and transition from CTAF to a Class C arrival.",
    lessons:[journey.id]}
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
const catalog=[...MISSION_CATALOG,departure,...localFlights,...internationalFlights];
export const course=stages.flatMap(s=>s.lessons.map(id=>{
  const m=catalog.find(item=>item.id===id);
  if(!m)throw new Error("Unknown flight in Radio School: "+id);
  if(m===journey)return {...m,airportId:"KSQT",title:"Twin Star to Regional",badge:"KSQT → KSQR"};
  return {...m,airportId:s.id};
}));
export const stageOf=m=>stages.find(s=>s.lessons.includes(m?.id)) || stages.find(s=>s.id===m?.airportId);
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

export function nextFlight(store) {
  const saved=store.mode!=="checkride" && course.find(m=>m.id===store.resume?.id);
  if(saved) {
    // A pre-airport-school save may still be part way through a right-hand circuit.
    if(["KSQA","KSQT"].includes(saved.airportId) && (!store.resume.airportId || store.resume.airportId==="KSQF"))
      return saved.id===journey.id ? journey : {...saved,airportId:"KSQF"};
    return saved;
  }
  return course.find(m=>!store.missions[m.id]?.done) || course[0];
}
const local=new Set(["ramp","depart","local","inbound","clear","crosswind","circuit","distance"]);
const delta=new Set(["taxi","short","straight","closed","touch","finish","base-report","parking","transfer","combined"]);
const bravo=new Set(["intersection","yield-foxtrot","blocked","searching","continue","go-pattern"]);
function fieldFor(m,level){
  const key=m.id.slice(6);
  if(m.airportId==="KSQF")return (level?level==="easy":local.has(key))?"KSQA":"KSQT";
  if(m.challenge || m.airportId!=="KSQR" || key.startsWith("entry-") || key==="vector")return m.airportId;
  if(level?level==="easy":delta.has(key))return "KSQM";
  return bravo.has(key)?"KSQI":"KSQR";
}
function place(m,id){
  const stage=stages.find(s=>s.id===id);
  return {...m,airportId:id,badge:stage.title+" · "+m.badge};
}
export const practiceCases=authored.map(m=>place(m,fieldFor(m)))
  .sort((a,b)=>stages.indexOf(stageOf(a))-stages.indexOf(stageOf(b))||a.order-b.order);
export function randomPractice(store,scope){
  const m=drawSituation(store,scope);
  const id=fieldFor(m,m.level);
  return {...place(m,id),runway:runwayPlan(id).number};
}
export function flightLink(id,lab){
  if(lab)return authored.find(m=>m.id===id && m.airportId==="KSQF");
  return course.find(m=>m.id===id) || practiceCases.find(m=>m.id===id);
}
