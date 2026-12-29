// The study guide is an index into the live Radio Trainer exercises.
// The diagram, recorded example and simulator all use the same script.
import {practiceCases,withFlightSeed,resumedTraffic} from "./school.js?v=0e7b6f4963";
import {createAirport,randomWeather} from "./airports.js?v=0e7b6f4963";
import {runwayPlan} from "./runways.js?v=0e7b6f4963";
import {controllerDelivery} from "./controller-calls.js?v=0e7b6f4963";
import {progressiveTaxi} from "./progressive-taxi.js?v=0e7b6f4963";
import {buildCallsign} from "../js/callsign.js?v=0e7b6f4963";
import {beforeCall} from "../js/call-navigation.js?v=0e7b6f4963";
import {spokenPilotCall,spokenExample} from "../js/phraseology.js?v=0e7b6f4963";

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
    ["say-again-code","A missing squawk code"]
  ]]
];
const explanation={
  blocked:"A runway number alone gives you no instruction to move. Hold position, use your callsign and ask Tower to say again. Wait for the complete instruction.",
  unfamiliar:"If you lose your place on the diagram, stop and tell Ground where you are. Ask for progressive taxi. Confirm each direction and wait for permission before crossing any runway.",
  combined:"Foxtrot is your exit. Bravo is the route to parking. When Tower is also handling ground traffic and asks you to stay on frequency, keep listening on Tower."
};
const catalog=new Map(practiceCases.map(m=>[m.id.slice(6),m]));
export const scenarioTopics=lessons.map(([title,station,rows],group)=>({
  title,station,group,items:rows.map(([id,label])=>({id,label,group,meta:catalog.get(id)}))
}));
export const scenarios=scenarioTopics.flatMap(topic=>topic.items);
export const findScenario=id=>scenarios.find(row=>row.id===id || row.meta.id===id);

export function buildScenario(item,store,method="full",seed=1217){
  const meta=item.meta,airport=createAirport(meta.airportId,meta.runways);
  const plan=runwayPlan(airport.id,meta.runways);
  const callsign=buildCallsign(store.tail,store.type,airport.id);
  const weather=withFlightSeed(seed,()=>randomWeather(airport.id,airport));
  const base=()=>withFlightSeed(seed,()=>meta.build(callsign,weather,store.realism||"guided",{}));
  function exchange(request){
    const raw=base();
    if(airport.type==="towered")progressiveTaxi(raw,callsign,new Set(request?[request.id]:[]));
    return controllerDelivery(plan.scenario(raw),callsign,{seed,guided:store.realism!=="real"});
  }
  const normal=exchange();
  const first=normal.steps.find(s=>s.evalSpec?.progressiveInitial);
  const eligible=normal.steps.filter(s=>s.evalSpec?.canProgressive);
  const after=eligible.find(s=>method==="after-"+s.id)||eligible[0];
  const request=method==="early"?first:method.startsWith("after")?after:null;
  const run=request?exchange(request):normal;
  run.why ||= explanation[item.id];
  const calls=[],pending=[];
  for(const [node,alt] of Object.entries(run.altitudeOverride||{})){
    if(airport.nodes[node])airport.nodes[node].altFt=alt;
  }
  for(const [n,step] of run.steps.entries()){
    if(step.broadcast?.text)pending.push(step.broadcast);
    if(step.evalSpec){
      const {nodeId,abbrevAllowed}=beforeCall(run,n);
      const example=step.progressiveRequest?step.progressiveExample:step.hint;
      const node=airport.nodes[nodeId];
      const traffic=step.stageTraffic || resumedTraffic(run,n);
      const channel=airport.freqs[step.freqKey] || Object.values(airport.freqs).find(f=>f.freq===run.startFreq);
      calls.push({step,n,example,spoken:spokenPilotCall(example,callsign),nodeId,node,channel,traffic,
        incoming:pending.splice(0),abbrevAllowed});
    }
    for(const msg of [step.atcReply||step.atcConfirm,step.arrivalAtc])if(msg?.text)pending.push(msg);
  }
  return {airport,weather,seed,run,calls,callsign,after:!!after,early:!!first,closing:pending};
}
export function radioLine(msg){
  return {text:msg.tts||spokenExample(msg.text),role:msg.voiceRole||msg.role,breakup:msg.breakup,
    label:msg.role.startsWith("traffic")?"Traffic":msg.role,
    transcript:msg.breakup?msg.text.replace(/[,. ]+$/,"")+" … [static]":msg.text};
}
