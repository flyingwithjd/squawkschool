import {afterHours} from "./after-hours.js?v=a9a436c6c2";
import {foundations} from "./foundations.js?v=a9a436c6c2";
import {serviceExchanges} from "./service-exchanges.js?v=a9a436c6c2";
import {groundExchanges,towerExchanges,towerFlights,towerJourneys} from "./tower-exchanges.js?v=a9a436c6c2";
import {fieldExchanges,fieldFlights,fieldJourneys} from "./field-exchanges.js?v=a9a436c6c2";
// The study guide is an index into the live Radio Trainer exercises.
// The diagram, recorded example and simulator all use the same script.
import {practiceCases,withFlightSeed,resumedTraffic} from "./school.js?v=a9a436c6c2";
import {createAirport,randomWeather} from "./airports.js?v=a9a436c6c2";
import {runwayPlan} from "./runways.js?v=a9a436c6c2";
import {controllerDelivery} from "./controller-calls.js?v=a9a436c6c2";
import {progressiveTaxi} from "./progressive-taxi.js?v=a9a436c6c2";
import {buildCallsign} from "../js/callsign.js?v=a9a436c6c2";
import {beforeCall} from "../js/call-navigation.js?v=a9a436c6c2";
import {spokenPilotCall,spokenExample} from "../js/phraseology.js?v=a9a436c6c2";

const lessons=[
  ["Joining the pattern","Non-towered",[
    ["direct-midfield","Direct midfield entry"],
    ["teardrop-45","Teardrop to the 45°"],
    ["practice-return","Back from the practice area"],
    ["midfield-right","Direct entry to right traffic"],
    ["teardrop-right","Teardrop to right traffic"],
    ["busy-overhead","Crossing above traffic"],
    ["defer-entry","Waiting for a gap"]
  ]],
  ["Sharing the pattern","Non-towered",[
    ["base-extended","Extending downwind"],
    ["long-final","Reporting a long final"],
    ["practice-approach","Low pass on a practice approach"],
    ["opposite-final","An arrival the other way"],
    ["birds-final","Go around for birds"]
  ]],
  ["Using the runway","Non-towered",[
    ["birds-hold","Birds on the runway"],
    ["taxi-back-ctaf","Taxi back after landing"],
    ["backtaxi-full","Back-taxi for full length"],
    ["intersection-ctaf","Intersection departure"],
    ["stop-go-ctaf","Stop and go"],
    ["runway-alert","Stuck on the runway"]
  ]],
  ["Taxi instructions","Ground",[
    ["unfamiliar","Ask for progressive taxi"],
    ["taxiway-limit","Hold short of a taxiway"],
    ["yankee-tango","Three taxiways and a crossing"],
    ["parallel-taxi","Two runway crossings"],
    ["taxi-in-crossings","Taxi across the airport"],
    ["west-ramp","Four crossings to the cargo ramp"]
  ]],
  ["Arrivals and landings","Tower",[
    ["base-entry","Join on right base"],
    ["number-three","Number three to land"],
    ["continue-one","Continue and report a mile out"],
    ["unable-short","Decline a short approach"],
    ["pilot-around","Call a go-around"],
    ["exit-unable","Unable to make the exit"],
    ["combined","Taxi to parking with Tower"]
  ]],
  ["Working with Tower","Tower",[
    ["bravo-sixteen","Departure from Bravo 16"],
    ["lineup-check","Silence after line up and wait"],
    ["delayed-ready","Wait for a runway inspection"],
    ["wildlife-tower","Report birds to Tower"],
    ["option-delay","More time on the runway"],
    ["tower-departure-vector","Heading and handoff"]
  ]],
  ["Radar services","Approach and Departure",[
    ["departure-check","Check in while climbing"],
    ["new-service","Ask for flight following"],
    ["bravo-transition","Request a Class B transition"],
    ["charlie-limit","Class C altitude limit"],
    ["bravo-lower","Request lower for clouds"],
    ["traffic-vector","Ask for a traffic vector"],
    ["weather-turn","Decline a turn toward clouds"]
  ]],
  ["Say again","Broken transmissions",[
    ["blocked","Tower breaks up"],
    ["taxi-again","A missing taxiway"],
    ["say-again-code","Missing squawk digits"]
  ]],
  ["More local flights","Non-towered",fieldExchanges.map(m=>[m.id.slice(6),m.title])],
  ["Changes on the ground","Towered",groundExchanges.map(m=>[m.id.slice(6),m.title])],
  ["Through the circuit","Towered",towerExchanges.map(m=>[m.id.slice(6),m.title])],
  ["Changing frequencies","Radar & local",serviceExchanges.map(m=>[m.id.slice(6),m.title])],
  ...foundations,
  ["Listening on CTAF","Non-towered",fieldFlights.filter(m=>m.id!=="radio-county-solo").map(m=>[m.id.slice(6),m.title])],
  ["Changes from ATC","Towered",towerFlights.filter(m=>m.id!=="radio-liberty-solo").map(m=>[m.id.slice(6),m.title])],
  ["Your first circuit","Start here",[
    ["county-solo","Non-towered circuit"],
    ["liberty-solo","Towered circuit"]
  ]],
  ["Returning to the field","Non-towered",fieldJourneys.map(m=>[m.id.slice(6),m.title])],
  ["From taxi to arrival","Towered",towerJourneys.map(m=>[m.id.slice(6),m.title])],
  ["When Tower is closed","Non-towered",afterHours.map(m=>[m.id.slice(6),m.title])]
];
const explanation={
  blocked:"A runway number alone gives you no instruction to move. Stay stopped and ask Tower to say again with your callsign.",
  unfamiliar:"If you lose your place on the diagram, stop and tell Ground where you are. Ask for progressive taxi. Confirm each direction and wait for permission before crossing any runway.",
  combined:"Foxtrot is your exit. Bravo is the route to parking. When Tower is also handling ground traffic and asks you to stay on frequency, keep listening on Tower."
};
const catalog=new Map(practiceCases.map(m=>[m.id.slice(6),m]));
export const scenarioTopics=lessons.map(([title,station,rows],group)=>({
  title,station,group,items:rows.map(([id,label,captions,why])=>({id,label,group,meta:catalog.get(id),captions:captions?.split("|"),why}))
}));
export const scenarios=scenarioTopics.flatMap(topic=>topic.items);
// Keep the diagram groups stable while putting a whole flight before
// the individual skills. Both pickers and Next follow this progression.
export const guideTopics=[
  25,12,16,7,                    // First flights, basic calls and repetition
  13,0,26,14,1,2,15,8,23,28,           // Non-towered
  3,17,9,5,18,19,4,10,20,24,27,    // Towered
  21,6,22,11                     // Airspace and radar
].map(group=>scenarioTopics[group]);
export const findScenario=id=>scenarios.find(row=>row.id===id || row.meta.id===id);

export function buildScenario(item,store,method="full",seed=1217){
  const meta=item.meta,airport=createAirport(meta.airportId,meta.runways);
  const plan=runwayPlan(airport.id,meta.runways);
  const callsign=buildCallsign(store.tail,store.type,airport.id);
  const weather=withFlightSeed(seed,()=>randomWeather(airport.id,airport));
  if(meta.departureRunway)weather.departureRunway=meta.departureRunway;
  if(meta.lahso)airport.lahso=weather.lahso=true;
  const base=()=>withFlightSeed(seed,()=>meta.build(callsign,weather,store.realism||"guided",{}));
  function exchange(request){
    const raw=base();
    if(airport.type==="towered")progressiveTaxi(raw,callsign,new Set(request?[request.id]:[]));
    return controllerDelivery(plan.scenario(raw),callsign,{seed,guided:store.realism!=="real"});
  }
  const normal=exchange();
  const standard=normal.steps.filter(s=>s.evalSpec);
  const taxiOptions=[];
  // A pilot can first need help partway through a long clearance. List
  // every available stopping point, using the original (unsplit) sequence.
  let late=false;
  for(const [index,step] of standard.entries()){
    const {progressiveInitial,canProgressive,crossRunway}=step.evalSpec;
    if(progressiveInitial)taxiOptions.push({value:"early",label:"Progressive · Request taxi",id:step.id,index});
    if(!canProgressive)continue;
    const limit=crossRunway||standard[index-1]?.evalSpec.holdTaxiway;
    const location=limit?"Before "+limit:late?"Call "+(index+1):"After instructions";
    taxiOptions.push({value:late?"after-"+step.id:"after",label:"Progressive · "+location,id:step.id,index});
    late=true;
  }
  const requested=taxiOptions.find(o=>o.value===method||o.value!=="early"&&method==="after-"+o.id);
  const run=requested?exchange(requested):normal;
  return {...scenarioFromRun(item,{airport,run,callsign,weather,seed}),after:late,early:taxiOptions.some(o=>o.value==="early"),
    taxiOptions,method:requested?.value||"full",requestIndex:requested?.index??0};
}

// A debrief uses the original exchange, including the traffic, ATIS,
// callsign, controller wording and any progressive taxi request.
export function scenarioFromRun(item,{airport,run,callsign,weather,seed}){
  run={...run,why:run.why||item.why||explanation[item.id]};
  const calls=[],pending=[];
  let captionIndex=0;
  for(const [node,alt] of Object.entries(run.altitudeOverride||{})){
    if(airport.nodes[node])airport.nodes[node].altFt=alt;
  }
  for(const [n,source] of run.steps.entries()){
    const step={...source};
    if(step.broadcast?.text)pending.push(step.pauseMs?{...step.broadcast,pauseMs:step.pauseMs}:step.broadcast);
    if(step.evalSpec){
      const {nodeId,abbrevAllowed}=beforeCall(run,n);
      const name=step.progressiveLeg?null:item.captions?.[captionIndex++];
      if(name&&!step.progressiveRequest&&!step.progressiveLeg){
        step.study={name,focus:name,when:step.prompt};
      }
      const example=step.progressiveRequest?step.progressiveExample:step.hint;
      const node=airport.nodes[nodeId];
      const traffic=step.stageTraffic || resumedTraffic(run,n);
      const channel=airport.freqs[step.freqKey] || Object.values(airport.freqs).find(f=>f.freq===run.startFreq);
      calls.push({step,n,example,spoken:spokenPilotCall(example,callsign),nodeId,node,channel,traffic,
        incoming:pending.splice(0),abbrevAllowed});
    }
    for(const msg of [step.atcReply||step.atcConfirm,step.arrivalAtc])if(msg?.text)pending.push(msg);
  }
  return {airport,weather,seed,run,calls,callsign,closing:pending};
}
export function radioLine(msg){
  return {text:msg.tts||spokenExample(msg.text),role:msg.voiceRole||msg.role,breakup:msg.breakup,pace:msg.pace,pauseMs:msg.pauseMs,
    label:msg.role.startsWith("traffic")?"Traffic":msg.role,
    transcript:msg.text};
}
