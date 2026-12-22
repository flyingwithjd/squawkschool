// Multi-stage hard draws. Use the same recorded exchanges, taxi limits and
// airport frames as the individual drills. Sample only while building the
// script so a retry and a traffic-in-sight branch keep the same surprises.
import {departureInfo,departureHandoff} from "./regional.js?v=d1044e3f4b";
import {internationalFlights} from "./airspace.js?v=d1044e3f4b";
import {arrivals,pickTraffic,trafficAt} from "./traffic.js?v=d1044e3f4b";

const right={runway:"28R",runwayCritical:true};
const keyword=(...any)=>({label:any[0],any,critical:true});
const circuit=["dw_ext","base_28r","final_28r"];
const roll=["short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_ex","clear_f"];
const park=["twy_b_f","twy_b_w","ramp_edge","ramp"];
const departing=(nodeId,label)=>({id:"outbound",nodeId,model:"airliner",role:"traffic2",label});
const launch=(runway)=>({id:"outbound",path:["rwy_"+runway+"_md","upwind_"+runway],durationMs:5400,removeOnDone:true});

function towerHandoff(call){
  call("ground","Read back the handoff before switching to Tower.","Tower one one eight point one",
    {freq:"118.1",freqCritical:true},"contact tower one one eight point one");
}

function taxiSqueeze({part,move,call,watchTower,run,cs,push}){
  // The first obstruction and the next arrival are different actors.
  const stop=Math.random()<.5?"give-way":"yield-foxtrot";
  part(stop,true,pickTraffic(arrivals,[cs.displayFull]));
  move("Ground has changed your taxi limit.","Hold on Bravo",["twy_b_join"]);
  watchTower(stop);
  call("ground","Listen for your release and read back the route in order.","Runway 28R, taxi via Bravo Mike",
    {...right,taxiways:["B","M"],taxiCritical:true},"Runway 28R, taxi via Bravo Mike");
  move("Continue to Mike. Scan final before calling Tower.","Taxi to the hold line",["twy_b_f","twy_b_c","twy_b_d","twy_b_m","hs_28r"]);
  // Introduce the final only at the handoff. A real-time taxi down Bravo
  // can take longer than an airplane needs to fly a two-mile final.
  towerHandoff(call);
  const handoff=run.steps.at(-2);
  const ready=part("short");
  const arrival=ready.initialTraffic[0];
  delete ready.steps[0].stageTraffic;
  handoff.stageTraffic=[{...arrival,nodeId:"final_2mi"}];
  move("Monitor final and hold your position.","Stay behind the line",["hs_28r"]);
  watchTower("short");
  run.steps.at(-1).choices[0].trafficMoves[0].path.unshift("final_28r");
  const lineup=Math.random()<.5;
  if(lineup){
    part("lineup");
    move("Check the runway and wait for the next clearance.","Line up and wait",["rwy_28r_lu"]);
  }
  part("straight").steps[0].prompt="You requested a right turn after departure. Listen for any restriction.";
  move("Check the departure path and follow Tower’s clearance.","Depart on runway heading",
    [...(lineup?[]:["rwy_28r_lu"]),"rwy_28r_md","upwind_28r"],null,null,
    [{id:arrival.id,path:park,durationMs:4400,removeOnDone:true}]);
  push(...departureHandoff(cs));
}

function departureGap({part,move,call,cs,push,run}){
  // The landing aircraft passes our crossing. A second departure may
  // start on the parallel while we taxi to Mike on the other side.
  part("crossing",true,pickTraffic(arrivals,[cs.displayFull]));
  move("Check both directions before entering Foxtrot.","Cross to the far hold line",["cross_28r","clear_f_s"]);
  push(...departureInfo(cs));
  call("ground","Read back the runway and the remaining route.","Runway 28L, taxi via Alfa Mike",
    {runway:"28L",runwayCritical:true,taxiways:["A","M"],taxiCritical:true},"Runway 28L, taxi via Alfa Mike");
  move("Stay on Alpha until Mike. Check for departing traffic.","Hold short at Mike",["twy_a_f","twy_a_c","twy_a_d","twy_a_m","hs_28l"]);
  const taxi=run.steps.at(-1);
  const runway=Math.random()<.5?"28l":"28r";
  taxi.stageTraffic=[departing("rwy_"+runway+"_lu","Express 741")];
  taxi.choices[0].trafficMoves=[launch(runway)];
  taxi.waitForTraffic=true;
  taxi.trafficCue="Watch the jet depart. Check the sign for your own runway as you reach Mike.";
  towerHandoff(call);
  call("tower","Call Tower at Mike with your runway, holding point and readiness for departure.",
    "holding short Runway 28L at Mike, ready for departure",
    {holdShort:"28L",readyAt:"Mike",keywords:[keyword("ready","departure")]});
  run.steps.at(-1).pilotGoal="Ready for departure from Mike on the far parallel.";
  const lineup=runway==="28l";
  const cleared=keyword("cleared for takeoff","cleared takeoff");
  if(lineup){
    call("tower","Confirm precisely what Tower has authorized.","Runway 28L, line up and wait",
      {runway:"28L",runwayCritical:true,keywords:[keyword("line up and wait","line up wait","lining up and waiting")],
        forbid:["takeoff","take off","departing"]},"Squawk Tower, Runway 28L, line up and wait");
    move("Scan final and the runway. Wait for a separate clearance.","Line up and wait",["rwy_28l_lu"]);
    call("tower","Read back the clearance and the initial heading.","Fly runway heading, Runway 28L, cleared for takeoff",
      {runway:"28L",runwayCritical:true,straightOut:true,keywords:[cleared,keyword("runway heading")]},
      "fly runway heading, Runway 28L, cleared for takeoff");
  }else{
    call("tower","Read back your takeoff clearance.","Runway 28L, cleared for takeoff",
      {runway:"28L",runwayCritical:true,keywords:[cleared]},"Runway 28L, cleared for takeoff");
  }
  move("Verify the runway is clear and follow the departure clearance.","Depart the far parallel",
    [...(lineup?[]:["rwy_28l_lu"]),"rwy_28l_md","upwind_28l"]);
  push(...departureHandoff(cs));
}

function patternChange({part,move,call,cs,run,parking}){
  part("touch",true);
  const slow=Math.random()<.5;
  const pilot=pickTraffic(arrivals,[cs.displayFull]);
  run.initialTraffic=[trafficAt(pilot,"ahead","short_fin")];
  move("Monitor the runway as you turn base and final.","Turn right base and final",circuit,null,null,
    [{id:"ahead",path:["rwy_28r_td","rwy_28r_md",...(slow?[]:["rwy_28r_ex","clear_f"])],durationMs:5800}]);
  Object.assign(run.steps.at(-1),{waitForTraffic:true,trafficCue:"Watch "+pilot.call+" land ahead. Check the runway before continuing."});
  if(slow){
    move("Check whether the airplane ahead has cleared.","Continue to short final",["short_fin"]);
    part("around").steps[0].prompt="Tower calls again on short final. Listen for a change.";
    move("Follow the new climb instruction.","Climb on runway heading",["go_around","upwind_28r"],null,null,
      [{id:"ahead",path:["rwy_28r_ex","clear_f",...park],durationMs:6500,removeOnDone:true}]);
    call("tower","Acknowledge the pattern direction.","making right traffic",
      {keywords:[keyword("right traffic","right closed traffic")]},"make right traffic");
    move("When safe, rejoin the circuit.","Rejoin right downwind",["crosswind","dw_mid"]);
  }else{
    move("The runway is clear. Fly your planned touch-and-go.","Touch and go",["short_fin","rwy_28r_td","rwy_28r_rot","upwind_28r","crosswind","dw_mid"],null,null,
      [{id:"ahead",path:park,durationMs:4300,removeOnDone:true}]);
    run.steps.at(-1).tng=true;
  }
  part("finish").steps[0].prompt="You’re back on midfield right downwind. Tell Tower this lap will be a full stop.";
  move("Check the runway and follow your clearance.","Land and exit at Foxtrot",[...circuit,...roll]);
  parking();
}

function parallelCheck({part,move,call,watchTower,run,options,parking}){
  // Choose the outcome independently of whether the pilot sees the target.
  const slow=Math.random()<.5;
  const start=part("searching",true);
  const sighted=options?.contact==="sighted";
  run.initialTraffic.push(departing("rwy_28l_lu","Express 318"));
  start.steps[0].prompt="You’re midfield right downwind for a full stop. Monitor both parallels.";
  move("Keep the arrival in sight or follow the extension Tower assigned.",
    sighted?"Follow number one":"Extend downwind",sighted?circuit:["dw_ext","extend_28r"]);
  watchTower("searching",slow);
  run.steps.at(-1).choices[0].trafficMoves.push(launch("28l"));
  if(!sighted){
    call("tower","Read back the turn, runway and clearance.","turning right base, Runway 28R, cleared to land",
      {...right,keywords:[keyword("right base"),keyword("cleared to land","cleared land")]},"turn right base, Runway 28R, cleared to land");
    move("Scan the runway as you turn.","Fly right base and final",["wide_base","final_2mi","final_28r"]);
  }
  if(slow){
    move("Check the runway as you descend.","Continue to short final",["short_fin"]);
    part("go-pattern").steps[0].prompt="Tower has another instruction for you on short final.";
    move("Climb and follow Tower’s pattern instruction.","Rejoin the circuit",["go_around","upwind_28r","crosswind","dw_mid"],null,null,
      [{id:"on-final",path:["rwy_28r_ex","clear_f",...park],durationMs:6900,removeOnDone:true}]);
    part("finish").steps[0].prompt="You’re back on midfield right downwind. Report your position and full-stop plan.";
  }
  move("Verify the runway is clear.","Land and clear on Foxtrot",[...(slow?circuit:[]),...roll],null,null,
    slow?undefined:[{id:"on-final",path:park,durationMs:4200,removeOnDone:true}]);
  if(slow)parking();
  else{
    part("transfer");
    part("parking").steps[0].prompt="Switch to Ground. Report clear on Foxtrot and request taxi to the FBO.";
    move("Follow the assigned taxi route.","Taxi to parking",park);
  }
}

// Insert a real wait at one of the two holding points on the cargo route.
// Retain the original radio clearance, issuing it only after the jet passes.
function cargoDiversion({run,cs,weather}){
  const cargo=internationalFlights.find(f=>f.id==="international-cargo").build(cs,weather);
  const center=Math.random()<.5;
  const step=cargo.steps.find(s=>s.id===(center?"hold-center":"hold-left"));
  const runway=center?"28c":"28l";
  step.stageTraffic=[departing("rwy_"+runway+"_lu","Express 901")];
  const wait={id:"traffic-at-limit",kind:"taxi",prompt:"Stay behind the line until Ground clears you across.",
    waitForTraffic:true,trafficCue:"Watch the jet depart. Listen for the crossing point and the new taxi limit.",
    choices:[{label:"Hold for departing traffic",correct:true,path:[step.choices[0].path.at(-1)],trafficMoves:[launch(runway)]}],
    arrivalAtc:step.arrivalAtc};
  delete step.arrivalAtc;
  cargo.steps.splice(cargo.steps.indexOf(step)+1,0,wait);
  Object.assign(run,cargo);
}

export const towerChallenges={
  "taxi-squeeze":{title:"A queue at Mike",airportId:"KSQR",family:"taxi",build:taxiSqueeze},
  "departure-gap":{title:"The far parallel",airportId:"KSQR",family:"hold",build:departureGap},
  "pattern-change":{title:"One more circuit",airportId:"KSQR",family:"circuit",build:patternChange},
  "parallel-check":{title:"Two active parallels",airportId:"KSQI",family:"sequence",build:parallelCheck},
  "cargo-diversion":{title:"Across the departure stream",airportId:"KSQI",family:"taxi",build:cargoDiversion}
};
