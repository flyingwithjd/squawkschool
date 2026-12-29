// Each airport keeps its own weather, runway plan and controllers. Only the
// airplane, radio log, task history and the user's progress cross the time jump.
import {MISSION_CATALOG,journey,secondLeg,buildAwosBroadcast} from "./missions.js?v=b195fa0acb";
import {controllerScript} from "./controller-calls.js?v=b195fa0acb";
import {fieldJourneys} from "./field-exchanges.js?v=b195fa0acb";
import {AIRPORTS} from "./airports.js?v=b195fa0acb";

const outbound=MISSION_CATALOG.find(m=>m.id==="sqr-cold-dep");
const overhead=fieldJourneys.find(m=>m.id==="radio-twin-overhead");

export const returnTrip=controllerScript({
  id:"regional-to-twin",airportId:"KSQR",kind:"towered",runways:{tower:10},
  level:"Complete flight",title:"Regional to Twin Star",badge:"KSQR → KSQT",order:13,
  short:"Depart a Class C airport, leave radar service and join right traffic over midfield at a non-towered field.",
  duration:"12–18 min",skills:["Ground and Tower","Radar release","CTAF","Teardrop entry"],
  build(cs,w,realism,options){
    // The standard departure is in the source runway frame. The selected
    // Runway 10R rotates its westbound prompts and scoring together to east.
    const run=outbound.build(cs,w,realism,options);
    run.steps.push(
      {id:"leave-regional",kind:"taxi",prompt:"Departure has you in radar contact. Stay on this frequency as you fly clear of Regional.",
        choices:[{label:"Continue on course",correct:true,path:["dep_west","outbound_boundary"]}]},
      {id:"departure-release",kind:"listen",freqKey:"departure",
        prompt:"You’re now 21 miles from Regional. Listen for Departure’s instructions.",
        broadcast:{role:"departure",speaker:"Squawk Departure · 125.2",
          text:cs.fullSpoken+", radar service terminated, squawk VFR, frequency change approved."}},
      {id:"ack-release",kind:"readback",freqKey:"departure",ref:"AIM 3-2-4 · 4-1-20",
        prompt:"Acknowledge both the transponder instruction and the frequency change before leaving Departure.",
        hint:"Squawk VFR, frequency change approved, "+cs.fullSpoken+".",
        evalSpec:{callsign:true,keywords:[
          {label:"Squawk VFR",any:["squawk vfr","squawk v f r","squawk 1200"],critical:true},
          {label:"Change frequency",any:["frequency change","changing frequency","switching","going to advisory","over to advisory","change to advisory"],critical:true}
        ],forbid:["standby","ident","remaining with you","staying with you"]},
        coach:"Set the U.S. VFR code 1200 with altitude reporting on. The next stop is the weather at Twin Star."}
    );
    return run;
  }
});

export const twinArrival={
  ...returnTrip,airportId:"KSQT",kind:"nontowered",local:true,arrival:true,runways:{field:30},
  build(cs,w,realism,options){
    const airport=AIRPORTS.KSQT;
    const run=overhead.build(cs,w,realism,{...options,returning:true});
    const inbound=run.steps[0];
    inbound.stageTraffic=run.initialTraffic;
    return {...run,startNode:"weather_sw",startFreq:airport.freqs.awos.freq,initialTraffic:[],
      steps:[
        {id:"awos",kind:"listen",freqKey:"awos",
          prompt:"Later in the flight, 14 miles southwest of Twin Star. Check the wind and altimeter before switching to CTAF.",
          broadcast:buildAwosBroadcast(airport,w),nextLabel:"Continue inbound",ref:"AIM 4-1-9"},
        {id:"toward-twin",kind:"taxi",prompt:"Monitor CTAF as you approach Twin Star from the southwest.",
          choices:[{label:"Continue to ten miles",correct:true,path:["arrival_sw"]}]},
        ...run.steps
      ]};
  }
};

// Resolve by the saved flight ID, never by which airport happens to have
// the same step name. Both routes can be resumed during their second leg.
export const arrivals=[secondLeg,twinArrival];
export const arrivalFor=id=>arrivals.find(m=>m.id===id);
