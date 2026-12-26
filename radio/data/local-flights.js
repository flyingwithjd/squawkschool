import {controllerScript} from "./controller-calls.js?v=ca0d48736e";
// Runway 30 and right traffic are the reference frame for CTAF calls.
// runwayPlan mirrors the pattern at Butler County and rotates the spoken
// runway, radio messages and grading criteria together for all four fields.
import {bonanza,cherokee,trafficAt} from "./traffic.js?v=ca0d48736e";

const keyword=(label,...any)=>({label,any,critical:true});
const runway={runway:"28R",runwayCritical:true};
const assignedRoute={...runway,taxiways:["B","M"],taxiCritical:true,
  forbid:["cross","crossing","line up","takeoff","entering the runway"]};
const rightTraffic=keyword("Right closed traffic","right closed traffic","right traffic","right pattern","closed traffic");
const fullStop=keyword("Full stop","full stop","to land");
const fieldRef="AIM 4-1-9 · AC 90-66C";

// Keep a single identity from the first broadcast to the final taxi turn.
// Never pair a student flying Cherokee 412M with another Cherokee 412M.
function visitor(cs) {
  return cs.tail==="N412M" || cs.displayFull===cherokee.call ? bonanza : cherokee;
}
function hear(actor,id,prompt,phrase) {
  return {id,prompt,kind:"listen",freqKey:"ctaf",ref:fieldRef,broadcast:{
    role:actor.role,speaker:actor.call,trafficId:"visitor",
    text:`Squawk Field traffic, ${actor.spoken}, ${phrase}, Squawk Field.`
  }};
}
function announce(cs,id,prompt,phrase,spec) {
  return {id,prompt,kind:"transmit",freqKey:"ctaf",ref:fieldRef,
    hint:`Squawk Field traffic, ${cs.fullSpoken}, ${phrase}, Squawk Field.`,
    evalSpec:{facility:["squawk field"],facilityCritical:true,ctafClosing:true,
      callsign:true,allowAbbrev:false,runway:"30",runwayCritical:true,...spec}};
}
function move(id,prompt,label,path,wrong,lesson) {
  const choices=[{label,correct:true,path}];
  if(wrong)choices.push({label:wrong,correct:false,lesson});
  return {id,prompt,kind:"taxi",routeHint:path,choices};
}
function exchange(cs,freqKey,station,ref) {
  const reply=text=>({role:freqKey,speaker:station,text:cs.fullSpoken+", "+text});
  const call=(id,prompt,phrase,spec,message,first=false)=>{
    const line=first?[station,cs.fullSpoken,phrase]:[phrase,cs.fullSpoken];
    return {id,prompt,freqKey,ref,kind:first?"transmit":"readback",hint:line.join(", ")+".",
      evalSpec:{callsign:true,allowAbbrev:false,...(first && {facility:[station],facilityCritical:true}),...spec},
      ...(message && {atcReply:reply(message)})};
  };
  return {call,reply};
}

// AIM 4-1-9. The pilot makes the go-around decision and flies first.
// The visitor rolls off during the climb and remains clear for the next lap.
function county(cs) {
  const actor=visitor(cs);
  const climb=move("occupied","The airplane ahead is still on the runway. You’re on short final. What comes first?",
    "Start a go-around",["low_30"],"Ask the pilot to hurry off and continue landing",
    "There’s no clear landing path. Start your go-around now and make the call when workload allows.");
  // Keep the turn in one continuous motion, then taxi in while the
  // student rejoins the pattern.
  climb.choices[0].trafficMoves=[{id:"visitor",path:["rwy_30_ex","clear_mid"],durationMs:3800}];
  const rejoin=move("rejoin","You’re climbing and the pattern is clear. Return for a second attempt.",
    "Rejoin right traffic",["upwind_30","cross_30","dw_30"],
    "Turn directly onto downwind over the runway","Climb past the departure end and check for traffic before turning crosswind.");
  rejoin.waitForTraffic=true;
  rejoin.trafficCue="The other airplane taxis to the ramp as you rejoin.";
  rejoin.choices[0].trafficMoves=[{id:"visitor",path:["twy_a_mid","twy_a_w","ramp"],durationMs:4200}];
  return {startNode:"short_fin",startFreq:"122.8",initialTraffic:[trafficAt(actor,"visitor","rwy_30_mid")],steps:[
    hear(actor,"occupied-call","You’ve already announced final for a full stop. Listen to the airplane ahead.","still on Runway 30"),
    climb,
    announce(cs,"go-around","You’ve started climbing. Tell traffic about your change of plan.",
      "going around Runway 30",{ctafGoAround:true,keywords:[keyword("Go around","going around","go around")]}),
    rejoin,
    announce(cs,"second-downwind","You’re back on downwind. Report your position, including the pattern direction.",
      "right downwind Runway 30",{keywords:[keyword("Right downwind","right downwind")],forbid:["taking off","departing","leaving the pattern"]}),
    move("base-turn","The other airplane is on the ramp and final is clear.","Turn right base",["dw_30_ext","base_30"]),
    announce(cs,"second-base","Report your new leg and runway.","right base Runway 30",
      {keywords:[keyword("Right base","right base")]}),
    move("final-turn","Check the approach path and the runway again.","Turn final",["final_30"]),
    announce(cs,"second-final","Announce final and your plan to stop.",
      "final Runway 30, full stop",{keywords:[keyword("Final","final"),fullStop]}),
    move("leave-runway","Wait until the whole airplane is past the hold line before reporting clear.",
      "Land and clear the hold line on A2",["short_fin","rwy_30_td","rwy_30_mid","rwy_30_ex","clear_mid"],
      "As the nose turns onto the taxiway","Wait until the entire aircraft is beyond the runway holding position marking."),
    announce(cs,"clear","Your tail is clear. Report the runway and your exit, Alpha 2.",
      "clear of Runway 30 on Alfa Two",{exitTaxiway:"A2",keywords:[keyword("Clear of the runway","clear","vacated")]})
  ]};
}

// AIM 4-3-3. Wait for the landing aircraft, recheck final and announce
// intentions before entering. On departure, climb straight to pattern
// altitude before leaving to the right at 45 degrees.
function twin(cs) {
  const actor=visitor(cs);
  const wait=move("wait","You can see the arrival approaching the threshold. What will you do?",
    "Wait behind the line",["hs_30"],"Line up and wait on the runway",
    "The arriving airplane needs the runway. Stay behind the hold line and keep scanning.");
  wait.choices[1].incursion=true;
  wait.waitForTraffic=true;
  wait.trafficCue="Watch the arrival clear the runway. Keep listening on CTAF.";
  wait.choices[0].trafficMoves=[{id:"visitor",path:["rwy_30_td","rwy_30_mid","rwy_30_ex","clear_mid"],durationMs:5700}];
  const depart=move("takeoff","You’ve checked both ways again. The departure path is clear.",
    "Take off and climb straight ahead",["rwy_30_lu","rwy_30_mid","upwind_30"]);
  depart.choices[0].trafficMoves=[{id:"visitor",path:["twy_a_mid","twy_a_w","ramp"],durationMs:4100}];
  return {startNode:"hs_30",startFreq:"122.8",altitudeOverride:{upwind_30:1000},
    initialTraffic:[trafficAt(actor,"visitor","short_fin")],steps:[
      hear(actor,"arrival","Run-up complete. You’re holding short for a northbound departure. Listen before entering.","short final Runway 30"),
      announce(cs,"holding","Let the arriving pilot know where you’re waiting.",
        "holding short Runway 30",{runway:null,holdShort:"30",forbid:["departing","rolling","taking"]}),
      wait,
    hear(actor,"clear-call","The airplane has turned off. Listen for its position.","clear of Runway 30 on Alfa Two"),
      move("check-final","Does the last call mean it’s safe to enter?",
        "Check the runway, base and final",["hs_30"],"Enter on the strength of that call",
        "That call only accounts for one airplane. Look for other traffic, including aircraft without radios."),
      announce(cs,"departing","The runway, base and final are clear. Announce your runway and northbound departure before entering.",
        "taking Runway 30, northbound departure",{departureDirection:"north",
          keywords:[keyword("Taking the runway","taking","entering","departing","rolling","takeoff"),keyword("Northbound departure","north","northbound")],
          forbid:["closed traffic","left traffic","right traffic","remaining in the pattern"]}),
      depart,
      move("exit-pattern","You’re past the departure end at pattern altitude. Which turn fits this right-traffic pattern and your planned route?",
        "Leave 45° to the right",["dep_axis","dep_diagonal"],"Leave 45° to the left",
        "The departure follows the pattern side. For right traffic, exit straight ahead or 45° to the right at pattern altitude."),
      announce(cs,"away","Six miles north of the field. Give an update that you’ve left the pattern and are continuing northbound.",
        "six miles north, departing the pattern northbound",
        {runway:null,keywords:[keyword("Position","6 miles north"),keyword("Departure","departing","leaving","outbound","northbound","clear of the pattern")],
          departureDirection:"north",forbid:["inbound","remaining in the pattern","returning"]})
    ]};
}

// JO 7110.65 3-8-1. A request for a short approach is a question.
// Plan a normal pattern instead and wait for Tower to call the base turn.
function liberty(cs) {
  const {call,reply}=exchange(cs,"tower","Liberty Tower","AIM 4-3-3 · JO 7110.65 3-8-1");
  const extend=move("extend","You’ve reached your usual turn point. Tower hasn’t called yet. What now?",
    "Keep flying downwind",["dw_ext","extend_28r"],"Turn base at the usual point",
    "Tower is sequencing an arrival ahead. Keep extending and ask if you need clarification.");
  extend.waitForTraffic=true;
  extend.trafficCue="Watch the other airplane land and clear. Keep extending until Tower calls your base.";
  extend.choices[0].trafficMoves=[{id:"visitor",path:["final_28r","short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_ex","clear_f"],durationMs:7500}];
  extend.arrivalAtc=reply("turn right base now, Runway 28 Right, cleared to land.");
  // Once Foxtrot is clear the next pilot can turn base. The previous
  // arrival continues to parking during our approach.
  const exit=move("exit","The arrival has cleared. Finish the full stop and exit on Foxtrot.",
    "Land and clear on Foxtrot",["wide_base","final_2mi","final_28r","short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_ex","clear_f"]);
  exit.choices[0].trafficMoves=[{id:"visitor",path:["twy_b_f","twy_b_w","ramp_edge","ramp"],durationMs:4500}];
  return {startNode:"hs_28r",startFreq:"118.1",initialTraffic:[],steps:[
    call("request","You’re ready at Mike. Call Liberty Tower for one lap in right closed traffic.",
      "holding short Runway 28 Right at Mike, ready for departure, request right closed traffic",
      {holdShort:"28R",readyAt:"Mike",keywords:[keyword("Ready for departure","ready","departure"),rightTraffic]},
      "Runway 28 Right, cleared for takeoff, make right closed traffic, report midfield.",true),
    call("departure","Read back the takeoff clearance, traffic direction and where you’ll report after departure.",
      "Runway 28 Right, cleared for takeoff, right closed traffic, report midfield",
      {...runway,keywords:[keyword("Takeoff clearance","cleared for takeoff"),rightTraffic,keyword("Report midfield","midfield")],forbid:["not reporting","report base","report final"]}),
    move("fly-lap","The runway and approach are clear. Fly the approved pattern to the first reporting point.",
      "Take off and join right downwind",["rwy_28r_lu","rwy_28r_md","upwind_28r","crosswind","dw_mid"]),
    // The pilot initiates this position report on the established frequency.
    {...call("midfield","You’re midfield on right downwind. Make the requested report for a full stop.",
      "midfield right downwind Runway 28 Right, full stop",{...runway,
        keywords:[keyword("Midfield","midfield"),keyword("Right downwind","right downwind"),fullStop],forbid:["cleared to land"]},
      "can you make short approach?"),kind:"transmit",pilotGoal:"Tower requested a position report. You plan a full stop.",
      stageTraffic:[trafficAt(visitor(cs),"visitor","final_2mi")]},
    call("decline","You’re too high for a stable short approach. Tell Tower you can’t accept it.",
      "unable short approach, request normal pattern",
      {declineShortApproach:true},"extend downwind, I will call your base."),
    call("extension","Read back the extension and who will call the turn.",
      "extending downwind, you will call my base",
      {towerCallsBase:true,keywords:[keyword("Extend downwind","extend","extending"),keyword("Tower calls base","base")],forbid:["turning base","left downwind","cleared to land","unable","cannot","negative","own base","calling my base","calling our base"]}),
    extend,
    call("land","Acknowledge the turn and read back the landing clearance.",
      "turning right base, Runway 28 Right, cleared to land",
      {...runway,keywords:[keyword("Right base","right base"),keyword("Landing clearance","cleared to land")]}),
    exit
  ]};
}

// AIM 4-3-18 and JO 7110.65 3-7-2. The revised taxi limit stays in
// force even after the conflicting aircraft has cleared the intersection.
function regional(cs,w) {
  const {call,reply}=exchange(cs,"ground","Squawk Ground","AIM 4-3-18");
  const join=move("join","Start the taxi. Listen for changes as you join Bravo.",
    "Turn onto Bravo",["ramp_edge","twy_b_w","twy_b_join"]);
  join.stageTraffic=[trafficAt(visitor(cs),"visitor","short_fin")];
  join.choices[0].trafficMoves=[{id:"visitor",path:["rwy_28r_td","rwy_28r_md","rwy_28r_ex","clear_f"],durationMs:5600}];
  join.arrivalAtc=reply("hold short of Foxtrot, traffic exiting the runway.");
  const wait=move("give-way","You can see the other airplane on Foxtrot. Where does your clearance end now?",
    "Stop on Bravo before Foxtrot",["twy_b_join"],"Continue to Mike behind the other plane",
    "Ground changed your taxi limit. Hold before the intersection until you receive a new instruction.");
  wait.waitForTraffic=true;
  wait.trafficCue="Watch the airplane turn onto Bravo. Hold short of Foxtrot.";
  wait.choices[0].trafficMoves=[{id:"visitor",path:["twy_b_f","twy_b_c","twy_b_d","runup"],durationMs:5600}];
  const release=move("resume","The intersection is clear. Can you resume?",
    "Wait for Ground",["twy_b_join"],"Continue on the original route",
    "A gap in traffic doesn’t cancel a hold instruction. Wait for Ground or ask for clarification.");
  release.arrivalAtc=reply("Runway 28 Right, taxi via Bravo, Mike.");
  const taxi=move("taxi","Follow the new instruction. Where do you stop?",
    "Stop at the runway hold line on Mike",["twy_b_f","twy_b_c","twy_b_d","twy_b_m","hs_28r"],
    "Enter the runway at Mike","Taxi instructions stop at the runway holding position. You have no runway entry clearance.");
  taxi.choices[1].incursion=true;
  taxi.arrivalAtc=reply("contact tower one one eight point one.");
  return {startNode:"ramp",startFreq:"121.7",initialTraffic:[],steps:[
    call("request",`You have your VFR departure instructions and information ${w.atisWord}. Call Squawk Ground from the FBO ramp for taxi.`,
      "FBO ramp, with information "+w.atisWord+", request taxi",
      {atis:true,keywords:[keyword("FBO ramp","fbo","f b o","ramp","parking"),keyword("Request taxi","taxi","taxiing")]},
      "Squawk Ground, Runway 28 Right, taxi via Bravo, Mike.",true),
    call("original","Read back the runway and route in order.","Runway 28 Right, taxi via Bravo, Mike",assignedRoute),
    join,
    call("amendment","You’re on Bravo, stopped before the intersection. Read back the new hold-short limit by name.","holding short of Foxtrot",
      {holdTaxiway:"Foxtrot",forbid:["cross","crossing","continuing","resume","entering","cleared"]}),
    wait,release,
    call("revised","Read back the runway and route Ground just issued.","Runway 28 Right, taxi via Bravo, Mike",assignedRoute),
    taxi,
    call("handoff","Acknowledge the new frequency before switching.","Tower one one eight point one",
      {freq:"118.1",freqCritical:true})
  ]};
}

export const localFlights=[
  {id:"county-go-around",airportId:"KSQA",kind:"nontowered",badge:"Left traffic",level:"Runway conflict",
    title:"The runway is still occupied",duration:"3–5 min",
    short:"Announce a go-around, rejoin the pattern and make your calls through a full stop.",
    skills:["Go-around","Pattern calls","Runway exit"],build:county},
  {id:"twin-departure-gap",airportId:"KSQT",kind:"nontowered",badge:"Right traffic",level:"Departure timing",
    title:"A gap after the arrival",duration:"2–3 min",
    short:"Wait for landing traffic, check the approach again and depart to the north.",
    skills:["Holding short","Traffic scan","Pattern exit"],build:twin},
  {id:"liberty-full-stop",airportId:"KSQM",kind:"towered",badge:"Class D",level:"Closed traffic",
    title:"Too high for a short approach",duration:"4–5 min",
    short:"Request one lap, decline a short approach and let Tower call your base turn.",
    skills:["Closed traffic","Unable","Extension"],build:liberty},
  {id:"regional-revision",airportId:"KSQR",kind:"towered",badge:"Class C",level:"Taxi amendment",
    title:"A change on Bravo",duration:"3–4 min",
    short:"Copy a revised taxi limit, give way to an arriving airplane and resume when released.",
    skills:["Amended clearance","Taxi limit","Handoff"],build:regional}
].map(controllerScript);
