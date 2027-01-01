import {controllerCalls} from "./controller-calls.js?v=9c1dee524a";
import {towerChallenges} from "./tower-challenges.js?v=9c1dee524a";
import {busyPattern,fieldChallenges} from "./field-challenges.js?v=9c1dee524a";
// Each random draw keeps its original teaching objective, but places it in a
// longer sequence. The flight seed fixes the choices for Restart lesson.
import {AIRPORTS} from "./airports.js?v=9c1dee524a";
import {arrivals,pickTraffic,spacingArrival,trafficAt,visitors} from "./traffic.js?v=9c1dee524a";
const pick=list=>list[Math.floor(Math.random()*list.length)];
const check=(...keys)=>keys.map(k=>({label:k.split("|")[0],any:k.split("|"),critical:true}));
const right={runway:"28R",runwayCritical:true};
const field={runway:"30",runwayCritical:true};
const landing={...right,keywords:check("cleared to land|cleared land")};

// The same traffic appears in a single exchange and its longer encounter.
// The exchange moves it on readback, the encounter on the next flying leg.
export function towerTraffic(key,slowExit=false) {
  const track=(id,nodeId,path,durationMs,trafficCue,removeOnDone=false)=>({
    nodeId,trafficCue,trafficMoves:[{id,path,durationMs,removeOnDone}]
  });
  const rollout=["rwy_28r_td","rwy_28r_md"];
  const exit=["rwy_28r_ex","clear_f"];
  switch(key){
    case "crossing":
      return track("landing","short_fin",[...rollout,"rwy_28r_w","twy_b_whiskey"],6800,
        "Watch the arrival pass Foxtrot and turn off at Whiskey. Wait for the crossing clearance.");
    case "short":
      return track("arrival","final_28r",["short_fin",...rollout,...exit],6200,
        "Hold short. Watch the arrival land and clear the runway at Foxtrot.");
    case "continue":
      return track("departure","rwy_28r_lu",["rwy_28r_md","upwind_28r","dep_west"],5100,
        "Watch the departure lift off. Wait for a separate landing clearance.",true);
    case "blocked":
      return track("departure","rwy_28r_lu",["rwy_28r_md","upwind_28r","dep_west"],6400,
        "Remain behind the hold line as the airplane ahead takes off.",true);
    case "give-way":
    case "yield-foxtrot":
      return track(key==="give-way"?"fuel-truck":"exiting","clear_f",["twy_b_f","twy_b_c","twy_b_d","runup"],5400,
        key==="give-way"?"Hold position as the fuel truck turns onto Bravo. Wait for Ground.":
          "Watch the airplane turn from Foxtrot onto Bravo. Wait for Ground.");
    case "yield-mike":
      return track("departure","runup",["twy_b_m","hs_28r","rwy_28r_lu","rwy_28r_md","upwind_28r"],8200,
        "Stay on Bravo. Watch the other aircraft turn onto Mike and depart.",true);
    case "base":
    case "sighted":
    case "searching":
      return track("on-final","final_2mi",["final_28r","short_fin",...rollout,...(slowExit?[]:exit)],slowExit?5800:6900,
        slowExit?"Check whether the arrival clears the runway.":"Watch the arrival land and turn off while you follow Tower’s instructions.");
    case "go-pattern":
    case "around":
      return track("on-final","rwy_28r_md",[...exit,"twy_b_f","twy_b_w","ramp_edge","ramp"],6200,
        "The aircraft ahead is slow to exit. Keep climbing.",true);
  }
}

export function buildEncounter(anchor,cases,cs,weather,options) {
  const airport=AIRPORTS[anchor.airportId], key=anchor.id.slice(6);
  const run={steps:[],initialTraffic:[],altitudeOverride:{}};
  const who=cs.fullSpoken;
  const easy=options?.level==="easy",hard=options?.level==="hard";
  let position;
  const push=(...steps)=>run.steps.push(...steps);
  const seenTraffic=[cs.displayFull];
  function part(name,start=false,visitor) {
    const meta=cases.find(m=>m.id==="radio-"+name);
    if(options?.variedTraffic && ["short","sighted","searching"].includes(name)){
      visitor=pickTraffic(arrivals,seenTraffic);
    }
    const scene=meta.build(cs,weather,undefined,{...options,visitor,excludeTraffic:seenTraffic,sequence:true});
    for(const a of scene.initialTraffic)seenTraffic.push(a.label);
    if(start) {
      run.startNode=position=scene.startNode;
      run.startFreq=scene.startFreq;
      run.initialTraffic=scene.initialTraffic;
    } else if(scene.initialTraffic.length && !(airport.id==="KSQF" && visitor)) {
      // An explicitly continued CTAF pilot is already at the reported
      // position. Replacing that aircraft would reset its live track.
      scene.steps[0].stageTraffic=scene.initialTraffic;
    }
    Object.assign(run.altitudeOverride,scene.altitudeOverride);
    push(...scene.steps);
    return scene;
  }
  function move(prompt,label,path,wrong,lesson,trafficMoves) {
    const choices=[{label,path,correct:true,trafficMoves}];
    if(wrong) choices.push({label:wrong,lesson,correct:false,incursion:true});
    push({id:"move-"+run.steps.length,kind:"taxi",prompt,choices,routeHint:path.length===1&&path[0]===position?[]:[position,...path]});
    position=path.at(-1);
  }
  function call(freqKey,prompt,phrase,spec,instruction) {
    const station=airport.freqs[freqKey].label;
    const ctaf=freqKey==="ctaf";
    const initial=!instruction;
    const chunks=initial?[ctaf?"Squawk Field traffic":station,who,phrase,...(ctaf?["Squawk Field"]:[])]:[phrase,who];
    const id="exchange-"+run.steps.length;
    if(instruction)push({kind:"listen",freqKey,id:id+"-listen",prompt:"Listen for the next instruction from "+station+".",
      broadcast:{role:freqKey,speaker:station,text:who+", "+instruction+"."}});
    push({id,kind:initial?"transmit":"readback",freqKey,prompt,hint:chunks.join(", ")+".",
      evalSpec:{callsign:true,allowAbbrev:false,...(initial&&{facility:[ctaf?"Squawk Field":station],facilityCritical:true}),ctafClosing:ctaf,...spec}});
  }
  function report(leg,extra="") {
    call("ctaf","Announce "+leg+" Runway 30"+extra+".",leg+" Runway 30"+extra,
      {...field,keywords:check(leg,...(extra?["full stop"]:[]))});
  }
  function watchField(trafficCue) {
    Object.assign(run.steps.at(-1),{waitForTraffic:true,trafficCue});
  }
  const busy=hard && airport.id==="KSQF" && busyPattern({
    key,run,seenTraffic,move,call,report,watchField,part,push,check,missedExit:options.missedExit,
    start(node){
      run.startNode=position=node;
      run.startFreq=airport.freqs.ctaf.freq;
    }
  });
  function departField() {
    const local=key!=="depart" && !(easy && key==="ramp" && Math.random()<.5);
    const ramp=key==="ramp";
    if(ramp){
      part("ramp",true);
      move("Taxi via Alfa and complete the run-up.","Stop behind the hold line",["twy_a_w","twy_a_mid","twy_a_a3","twy_a_e","hs_30"],
        "Turn onto the runway","Check final and base before entering. A taxi announcement does not reserve the runway.",
        [{id:"visitor",path:["dw_30_ext","base_30","final_30","short_fin"],durationMs:5600}]);
      watchField("Watch the arrival turn final as you taxi. Stop behind the hold line.");
    }
    if(key!=="local"){
      part("wait",!ramp,visitors.find(a=>a.call===run.initialTraffic[0]?.label));
      move("A landing aircraft is crossing the threshold. What will you do?","Wait until it clears",[position],
        "Line up behind it","Stay behind the line until the landing traffic is clear.",
        [{id:"visitor",path:["rwy_30_td","rwy_30_mid","rwy_30_ex","clear_mid"],durationMs:5700}]);
      watchField("Stay behind the line. Watch the arrival land and clear the runway.");
    }
    part(local?"local":"depart",key==="local",visitors.find(a=>a.call===run.initialTraffic[0]?.label));
    if(key==="local"){
      // Join the action just before this visitor's clear call. Keep the
      // student on the safe side of the line until the tail is off.
      run.initialTraffic[0].nodeId="rwy_30_mid";
      run.steps.unshift({id:"local-rollout",kind:"taxi",prompt:"An aircraft is rolling out. Stay behind the line.",
        waitForTraffic:true,trafficCue:"Watch the other airplane turn off and clear the hold line.",
        choices:[{label:"Wait for the runway to clear",correct:true,path:["hs_30"],
          trafficMoves:[{id:"visitor",path:["rwy_30_ex","clear_mid"],durationMs:3800}]}]});
    }
    move("You have checked the approach and runway again.","Depart Runway 30",["rwy_30_lu","rwy_30_mid","upwind_30"],null,null,
      [{id:"visitor",path:["twy_a_mid","twy_a_w","ramp"],durationMs:4100}]);
    if(local) {
      move("Check for other aircraft in the pattern.","Join right downwind",["cross_30","dw_30"]);
      if(hard && key==="local")return fieldCircuit(true);
      if(hard || (!easy && key==="wait"))return sequenceField(false);
      report("right downwind");
      fieldFinish(easy?"land":"distance");
    }else{
      move("Climb beyond the departure end to pattern altitude. Scan before turning.",
        "Leave on the right 45°",["dep_axis","dep_diagonal"]);
      call("ctaf","You’ve left the pattern. Give inbound traffic a position update six miles north and say which way you’re going.",
        "six miles north, outbound to the north",
        {runway:null,travel:"north",keywords:check("6 miles north","departing|leaving|outbound|northbound"),
          forbid:["returning","inbound","remaining in the pattern"]});
      run.steps.at(-1).pilotGoal="Six miles north. Continuing northbound.";
    }
  }
  // Variation is selected when building the sortie, so a restart can
  // reproduce the same conflict with the same aircraft and callsign.
  function fieldFinish(outcome,trafficMoves) {
    move("Check the final approach path.","Fly right base",["dw_30_ext","base_30"],null,null,trafficMoves);
    if(trafficMoves)watchField("Watch the aircraft ahead land and turn off as you fly base.");
    report("right base");
    move("Check for traffic on the runway.","Turn final",["final_30"]);
    if(outcome==="distance")part("distance");
    else report("final",", full stop");
    move("The runway is clear.","Land and exit at A3",["short_fin","rwy_30_td","rwy_30_a3","clear_a3"]);
    call("ctaf","Your tail is clear. Report the runway and your exit, Alpha 3.","clear of Runway 30 on Alfa Three",
      {...field,exitTaxiway:"A3",keywords:check("clear|cleared|vacated")});
  }
  function fieldCircuit(airborne=false){
    if(key==="unstable"){
      part("unstable",true);
      move("You’ve discontinued the approach.","Climb and rejoin",["low_30","upwind_30","cross_30","dw_30"],
        "Continue to land","The approach was unstable.");
      report("right downwind");
      if(busy)return busy.circuit();
      return fieldFinish("distance");
    }
    const lap=key==="circuit"||airborne;
    if(lap){
      part("circuit",!airborne);
      move("Maintain spacing behind the departing aircraft.","Turn base",["dw_30_ext","base_30"],null,null,
        [{id:"visitor",path:["cross_30","dep_ne"],removeOnDone:true}]);
      report("right base");
      move("Check the runway.","Turn final",["final_30"]);
      call("ctaf","Announce your position and planned touch-and-go.","final Runway 30, touch and go",
        {...field,keywords:check("final","touch and go")});
      move("Runway clear. Continue the planned circuit.","Touch and go",["short_fin","rwy_30_td","rwy_30_rot","upwind_30"]);
      run.steps.at(-1).tng=true;
    }
    const ahead=part("crosswind",!lap).initialTraffic[0];
    joinBehind(ahead);
    if(hard && key!=="distance"){
      call("ctaf",ahead.label+" is on short final. Report right downwind Runway 30, extending to follow.",
        "right downwind Runway 30, extending to follow",{...field,keywords:check("right downwind","extend|extending|follow|following")});
      run.steps.at(-1).pilotGoal="You see "+ahead.label+" on short final. You’ll extend to follow.";
      return followTraffic();
    }
    report("right downwind");
    if(busy)return busy.circuit({ahead});
    fieldFinish(key==="distance" || (!easy && lap && Math.random()<.5)?"distance":"land",
      [{id:"visitor",path:["rwy_30_td","rwy_30_mid","rwy_30_ex","clear_mid"],durationMs:5700}]);
  }
  // The pilot we heard on downwind calls again only after turning final.
  // Keep the same aircraft through the call, touchdown and runway exit.
  function joinBehind(ahead) {
    const pilot=visitors.find(a=>a.call===ahead.label);
    move("You have visually confirmed adequate spacing.","Join right downwind",["cross_30","dw_30"],null,null,
      [{id:ahead.id,path:["dw_30_ext","base_30","final_30","short_fin"],durationMs:5500}]);
    watchField("Watch "+ahead.label+" turn base and final as you join downwind.");
    push({id:"traffic-final",kind:"listen",freqKey:"ctaf",
      prompt:"You’re on right downwind. Listen for "+ahead.label+" ahead.",
      broadcast:{trafficId:ahead.id,role:ahead.role,speaker:ahead.label,
        text:`Squawk Field traffic, ${pilot.spoken}, short final Runway 30, Squawk Field.`,
        cue:ahead.label+" is on short final. Keep it in sight as you follow."}});
  }
  function arriveField() {
    if(easy && key==="clear"){
      // Start close to the field for the runway-exit exercise.
      run.startNode=position="dw_30";
      run.startFreq=airport.freqs.ctaf.freq;
      report("right downwind");
      move("Check final before turning.","Fly right base",["dw_30_ext","base_30"]);
      report("right base");
      move("Check the runway.","Turn final",["final_30"]);
      report("final",", full stop");
      move("Your tail must pass the hold line.","Land and exit at A2",["short_fin","rwy_30_td","rwy_30_mid","rwy_30_ex","clear_mid"]);
      part("clear");
      return;
    }
    if(key==="spacing" && !hard)return sequenceField(false,true);
    if(key==="merge")return sequenceField(true,true);
    const far=key==="overfly" || (key==="occupied" && Math.random()<.5);
    part(far?"overfly":"inbound",true);
    const rollout=["short_fin","rwy_30_td","rwy_30_mid","rwy_30_ex","clear_mid"];
    if(far){
      move("The pattern is at 1,000 ft. You have checked for higher traffic.","Cross midfield at 1,500 ft",["midfield_over"],
        "Descend into downwind","Keep above the traffic pattern until well clear of it.",
        [{id:"visitor",path:["dw_30_ext","base_30","final_30"],durationMs:5300}]);
      watchField("Watch the traffic below turn base and final as you cross midfield.");
      call("ctaf","You’re now over midfield at 1,500 ft. Report the crossing and your planned teardrop to the 45° entry for right downwind Runway 30.",
        "overflying midfield, 1,500, teardrop for right downwind Runway 30",{...field,altitude:1500,patternEntry:"overhead",keywords:check("right downwind")});
      run.steps.at(-1).pilotGoal="Crossing midfield at 1,500 ft. Plan a teardrop to right downwind.";
      move("Clear the pattern before descending. Level off at 1,000 feet before turning back.","Teardrop to the 45",["beyond_pattern","tear_level","tear_return","entry_45"],null,null,
        [{id:"visitor",path:rollout,durationMs:5700}]);
    }else move("Approach the 45 at pattern altitude.","Descend to the entry",["entry_45"],null,null,
      [{id:"visitor",path:["final_30",...rollout],durationMs:6500}]);
    watchField("Watch the arrival land and clear the runway as you approach the entry.");
    if(easy || (key==="overfly" && !hard)){
      move("Check for traffic and join the pattern.","Join right downwind",["dw_30"]);
      report("right downwind");
      fieldFinish(easy?"land":"distance");
      return;
    }
    sequenceField(key==="inbound" || key==="overfly");
  }
  function sequenceField(merge,start=false) {
    if(merge){
      const ahead=part("merge",start).initialTraffic[0];
      // The 45 entry is much shorter than the climb through crosswind.
      // The airplane we follow is turning base when we reach midfield.
      move("You have visually confirmed adequate spacing.","Join right downwind",["dw_30"],null,null,
        [{id:ahead.id,path:["dw_30_ext","base_30"],durationMs:3800}]);
      watchField("Watch "+ahead.label+" turn base as you join downwind.");
      report("right downwind");
    }else{
      if(!start && position!=="dw_30")move("Check for traffic and join the pattern.","Join right downwind",["dw_30"]);
      part("spacing",start);
    }
    followTraffic(merge?"base":"straight");
  }
  function followTraffic(from="short"){
    if(busy)return busy.follow(from);
    // Only the occupied-runway exercise needs a stop on the pavement.
    // Keep the arrival on one track through the turn and past the hold line.
    const occupied=key==="occupied";
    const rollout=occupied?["rwy_30_mid"]:["rwy_30_mid","rwy_30_ex","clear_mid"];
    const arrival=from==="straight" ? spacingArrival("visitor",...rollout) :
      {id:"visitor",path:[...(from==="base"?["final_30","short_fin"]:[]),"rwy_30_td",...rollout],durationMs:from==="base"?5400:3800};
    move("Allow space for the traffic ahead before turning.","Extend downwind",["extend_30"],
      "Cut in ahead","Keep the arriving aircraft in sight and sequence behind it.",
      [arrival]);
    watchField(occupied?"Fly past the usual base turn as the arrival lands ahead.":
      "Extend downwind and watch the aircraft ahead land and clear the runway.");
    move("Check final and start your descent.","Fly right base",["wide_base_30"]);
    report("right base");
    move("Scan final and check the runway.","Turn onto a two-mile final",["final_30_2mi"]);
    report("final",", full stop");
    if(occupied){
      move("Check whether the aircraft ahead has cleared.","Continue to short final",["final_30","short_fin"]);
      const prior=run.steps.findLast(s=>s.stageTraffic).stageTraffic[0];
      part("occupied",false,visitors.find(a=>a.call===prior.label));
      move("Continue the go-around and rejoin when safe.","Climb and rejoin right traffic",["low_30","upwind_30","cross_30","dw_30"],
        "Land behind the traffic","The runway is occupied.",
        [{id:"visitor",path:["rwy_30_ex","clear_mid","twy_a_mid","twy_a_w","ramp"],durationMs:5600}]);
      watchField("The other airplane turns off while you climb back into the pattern.");
      report("right downwind");
    } else {
      move("The aircraft ahead is clear. Check the runway once more.","Land and exit at A2",["final_30","short_fin","rwy_30_td","rwy_30_mid","rwy_30_ex","clear_mid"],null,null,
        [{id:"visitor",path:["twy_a_mid","twy_a_w","ramp"],durationMs:3700}]);
      part("clear");
    }
  }
  function watchTower(name,slowExit=false) {
    const step=run.steps.at(-1);
    const {trafficCue,trafficMoves}=towerTraffic(name,slowExit);
    step.waitForTraffic=true;
    step.trafficCue=trafficCue;
    step.choices[0].trafficMoves=trafficMoves;
  }
  function blockedCall(start=false){
    part("blocked",start);
    move("Tower told you to hold short. What happens next?","Stay behind the hold line",[position],
      "Follow the other aircraft onto the runway","A hold-short instruction remains in force until Tower clears you to enter.");
    watchTower("blocked");
  }
  function departTower() {
    function readyAtMike(runway) {
      call("tower",`You’re holding short of Runway ${runway} at Mike. Switch to Tower, give your position and report ready.`,
        `holding short Runway ${runway} at Mike, ready for departure`,
        {holdShort:runway,readyAt:"Mike",keywords:check("Ready for departure|ready|departure")});
    }
    if(key==="crossing"){
      part("crossing",true);
      move("You have a crossing instruction at Foxtrot. Where does it end?","Cross and clear at Foxtrot",["cross_28r","clear_f_s"],
        "Continue onto the far runway","The crossing instruction covers only the near runway.");
      call("ground","Read back the route and the far runway.","Runway 28L, taxi via Alfa Mike",
        {runway:"28L",runwayCritical:true,taxiways:["A","M"],taxiCritical:true},"Runway 28L, taxi via Alfa Mike");
      move("Follow the route you copied.","Taxi and hold short",["twy_a_f","twy_a_c","twy_a_d","twy_a_m","hs_28l"]);
      readyAtMike("28L");
      call("tower","Read back your clearance.","Runway 28L, cleared for takeoff",
        {runway:"28L",runwayCritical:true,keywords:check("cleared for takeoff|cleared takeoff")},"Runway 28L, cleared for takeoff");
      move("Final and runway checked.","Depart on the far runway",["rwy_28l_lu","rwy_28l_md","upwind_28l"]);
      return;
    }
    // Start at the relevant checkpoint. Don't force a ramp call and the
    // entire Bravo taxi before every hold-short or departure exercise.
    const atHold=["short","closed","blocked","lineup"].includes(key);
    if(key==="taxi"||key==="straight"){
      part("taxi",true);
      move("Check the diagram before moving.","Join Bravo",["ramp_edge","twy_b_w","twy_b_join"]);
    }else if(key==="unfamiliar"){
      // The progressive instructions already bring the pilot to Mike.
      position=part(key,true).steps.at(-1).replyPath.at(-1);
    }else if(!atHold){
      part(key,true);
      if(key.startsWith("yield-")||key==="give-way"){
        move("Ground has amended your taxi clearance.","Stop on Bravo",[position],"Continue through the intersection",
          "Stay short of the intersection until Ground clears you to proceed.");
        watchTower(key);
      }
      call("ground","Read back Ground’s revised taxi instruction.","Runway 28R, taxi via Bravo Mike",
        {...right,taxiways:["B","M"],taxiCritical:true},"Runway 28R, taxi via Bravo Mike");
    }
    if(!atHold && key!=="unfamiliar")move("Continue on Bravo and turn onto Mike.","Hold short at Mike",[...(position==="twy_b_join"?["twy_b_f"]:[]),...(position==="twy_b_d"?[]:["twy_b_c","twy_b_d"]),"twy_b_m","hs_28r"],
      "Enter the runway","Taxi instructions stop at the hold line.");
    if(key==="taxi" && easy){
      // On the first towered taxi, an arrival passes Mike and turns off
      // behind us at Whiskey before we contact Tower for departure.
      const taxi=run.steps.at(-1);
      taxi.waitForTraffic=true;
      taxi.trafficCue="Watch the arrival land and turn off at Whiskey as you taxi to Mike.";
      taxi.stageTraffic=[trafficAt(pickTraffic(arrivals,seenTraffic),"arrival","final_28r")];
      taxi.choices[0].trafficMoves=[{id:"arrival",path:["short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_w","twy_b_whiskey"],durationMs:6800}];
    }
    if(key==="closed" || (!atHold && !easy && key!=="straight" && Math.random()<.3)){
      part("closed",atHold);
      move("The runway is clear.","Depart and join the circuit",["rwy_28r_lu","rwy_28r_md","upwind_28r","crosswind","dw_mid"]);
      return towerCircuit(true);
    }
    if(key==="blocked"){
      blockedCall(true);
    }else if(!atHold && (easy || Math.random()<.35)){
      readyAtMike("28R");
      if(!easy)blockedCall();
    }else {
      part("short",atHold);
      move("An arrival is landing on your runway.","Stay behind the line",[position],"Enter the runway",
        "Remain short until Tower issues a new instruction.");
      watchTower("short");
    }
    const lineup=key==="lineup" || (!easy && (hard||key!=="straight") && Math.random()<.45);
    if(lineup){
      part("lineup");
      move("You’re at the hold line. What has Tower authorized?","Line up and wait",["rwy_28r_lu"],
        "Begin the takeoff roll","Wait for a separate takeoff clearance.");
    }
    if(easy && key!=="straight"){
      call("tower","Read back your takeoff clearance.","Runway 28R, cleared for takeoff",
        {...right,keywords:check("cleared for takeoff|cleared takeoff")},"Runway 28R, cleared for takeoff");
      move("Verify the runway and departure path.","Depart on runway heading",[...(lineup?[]:["rwy_28r_lu"]),"rwy_28r_md","upwind_28r"]);
      return;
    }
    part("straight").steps[0].prompt="Listen for a restriction on your departure turn.";
    move("Depart on the assigned heading.","Maintain runway heading",[...(lineup?[]:["rwy_28r_lu"]),"rwy_28r_md","upwind_28r"],"Turn immediately","Wait for Tower to issue the turn.");
  }
  function parking(){
    if(key==="combined"||(easy && key==="finish" && Math.random()<.5)||(!easy && !["transfer","parking"].includes(key)&&Math.random()<.35))part("combined");
    else {part("transfer");part("parking").steps[0].prompt="Switch to Ground. Report clear of Runway 28R on Foxtrot and request taxi to the FBO.";}
    move("Follow the assigned route to parking.","Taxi via Bravo",["twy_b_f","twy_b_w","ramp_edge","ramp"]);
  }
  function towerCircuit(airborne=false) {
    const touch=key==="touch"||((airborne||key==="go-pattern") && Math.random()<.42);
    const reportBase=key==="base-report"||key==="transfer"||(!easy && !touch && key!=="finish" && Math.random()<.5);
    const final=["dw_ext","base_28r","final_28r"];
    if(touch){
      const pattern=part("touch",!airborne);
      if(airborne)pattern.steps[0].prompt="Midfield right downwind. Request a touch-and-go for another circuit.";
      move("Verify the runway is clear.","Touch and go",[...final,"short_fin","rwy_28r_td","rwy_28r_rot","upwind_28r","crosswind","dw_mid"]);
      run.steps.at(-1).tng=true;
    }
    if(reportBase){
      part("base-report",!airborne&&!touch);
      move("Check for traffic on final.","Turn right base",["dw_ext","base_28r"]);
      call("tower","You’re now established on right base. Report your position, runway and plan for a full stop.","right base Runway 28R, full stop",
        {...right,keywords:check("right base","full stop|to land")});
      call("tower","Acknowledge the landing clearance.","Runway 28R, cleared to land",landing,"Runway 28R, cleared to land");
      move("Check the runway.","Turn final",["final_28r"]);
    }else{
      const last=part("finish",!airborne&&!touch);
      if(airborne||touch)last.steps[0].prompt="You’re midfield right downwind. Advise Tower this will be a full stop.";
      move("Check for traffic.","Turn base and final",final);
    }
    if(key==="go-pattern"){
      const turn=run.steps.at(-1);
      turn.waitForTraffic=true;
      turn.trafficCue="Watch the Skyhawk land ahead. Check whether it clears the runway.";
      turn.stageTraffic=[{id:"on-final",nodeId:"short_fin",model:"c172",role:"traffic1",label:"Skyhawk 94K"}];
      turn.choices[0].trafficMoves=[{id:"on-final",path:["rwy_28r_td","rwy_28r_md"],durationMs:5200}];
      part("go-pattern");
      move("Continue the climb.","Rejoin right traffic",["go_around","upwind_28r","crosswind","dw_mid"],
        "Land as originally cleared","Tower canceled the landing with the go-around.",towerTraffic("go-pattern").trafficMoves);
      return;
    }
    move("Verify the runway is clear.","Land and exit on Foxtrot",["short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_ex","clear_f"]);
    parking();
  }
  function arriveTower() {
    const start=key==="around"?pick(["base","searching","sighted"]):key;
    const first=part(start,true);
    const following=["sighted","searching"].includes(start) && (options?.contact || start)==="sighted";
    if(start==="continue"){
      // Only the delayed-clearance exercise waits until one-mile final.
      position="final_28r";
    }else if(!following && start!=="option"){
      move("Keep extending until Tower calls your base.","Keep extending",["dw_ext","extend_28r"],"Turn base now","Tower said it would call the turn.");
      if(first.initialTraffic.length)watchTower(start,key==="around");
      call("tower","Read back the turn, runway and landing clearance.","turning right base, Runway 28R, cleared to land",
        {...right,keywords:check("right base","cleared to land|cleared land")},"turn right base, Runway 28R, cleared to land");
      move("Check final before turning.","Fly right base to final",["wide_base","final_2mi","final_28r"]);
    }else{
      if(start==="option"){
        move("Fly past the numbers on downwind.","Continue downwind",["dw_ext"]);
        call("tower","You’ve decided on a full stop. Advise Tower before turning base.","right downwind Runway 28R, full stop",
          {...right,keywords:check("full stop")});
      }
      move("Check final before turning.","Fly right base to final",[...(position==="dw_ext"?[]:["dw_ext"]),"base_28r","final_28r"]);
      if(following)watchTower(start,key==="around");
    }
    if(key==="around"){
      move("Monitor the runway as you descend.","Continue to short final",["short_fin"]);
      part("around").steps[0].prompt="Tower has a new instruction on short final. Listen before continuing.";
      move("Fly the go-around before changing frequency.","Climb on runway heading",["go_around","upwind_28r"],"Continue to land","The go-around supersedes the landing clearance.",towerTraffic("around").trafficMoves);
      call("tower","Acknowledge the new pattern instruction.","making right traffic",{keywords:check("right traffic|right closed traffic")},"make right traffic");
      move("When safe, return to the assigned pattern.","Rejoin right downwind",["crosswind","dw_mid"]);
    }else{
      move("You have landing clearance and verify the runway is clear.","Land and clear on Foxtrot",["short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_ex","clear_f"],null,null,
        first.initialTraffic.some(t=>t.id==="on-final")?[{id:"on-final",path:["twy_b_f","twy_b_w","ramp_edge","ramp"],durationMs:4400,removeOnDone:true}]:null);
      parking();
    }
  }
  function arrivalBoundary() {
    part(key,true);
    if(key==="vector"){
      const vector=run.steps.splice(0);
      call("approach","You’re receiving flight following and can’t find the reported traffic. Respond accurately.",
        "negative contact",{trafficReport:"unseen"},"traffic twelve o’clock two miles same altitude");
      push(...vector);
      call("approach","Traffic is no longer a factor. Acknowledge the end of vectors.",
        "resuming own navigation",{keywords:check("own navigation|own nav")},"traffic no factor, resume own navigation");
      call("approach","Acknowledge both the transponder and frequency instructions.",
        "squawk VFR, frequency change approved",{keywords:check("vfr|1200","frequency change|change approved")},
        "radar service terminated, squawk VFR, frequency change approved");
      return;
    }
    if(key!=="entry-ksqm"){
      const bravo=airport.id==="KSQI";
      move("Turn away and remain outside the airspace while Approach sequences you.","Remain outside",["outside_turn","outside_hold"],
        "Enter the airspace","The restriction applies even when ATC uses your callsign.");
      const direct="proceed direct "+airport.name;
      call("approach","Read back the new route"+(bravo?" and Bravo clearance":"")+".",
        (bravo?"cleared into Bravo airspace, ":"")+direct,
        {directTo:airport.name,keywords:check("direct",...(bravo?["cleared into bravo|cleared into the bravo|cleared into class bravo|cleared to enter bravo|cleared to enter class bravo"]:[]))},
        (bravo?"cleared to enter Bravo airspace, ":"")+direct);
      move("Proceed direct "+airport.name+". Stay on Approach until the handoff.","Continue inbound",["inbound_5mi"]);
      call("approach","Copy the handoff and read back the frequency.","tower one one eight point one",
        {freq:"118.1"},"contact "+(bravo?"International ":"")+"tower one one eight point one");
      call("tower","Switch to Tower and check in for a full stop.","inbound full stop",
        {keywords:check("full stop|to land|landing")});
      call("tower","You’re still inbound. Read back the assigned entry and where you’ll report.","right downwind Runway 28R, report midfield",
        {...right,keywords:check("right downwind","midfield")},"enter right downwind Runway 28R, report midfield");
    }
    move("Join the assigned pattern at 1,000 feet.","Join right downwind",["dw_entry","dw_mid"]);
    call("tower","You’re now midfield on right downwind. Report your position and runway to Tower.","midfield right downwind Runway 28R",{...right,keywords:check("midfield","right downwind")});
    call("tower","Read back the landing clearance.","Runway 28R, cleared to land",landing,"Runway 28R, cleared to land");
    move("Follow the clearance and verify the runway is clear.","Land and exit",["dw_ext","base_28r","final_28r","short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_ex","clear_f"]);
  }
  if(towerChallenges[key])towerChallenges[key].build({part,move,call,watchTower,run,cs,weather,options,airport,parking,push});
  else if(fieldChallenges[key])busy.challenge();
  else if(["distance","crosswind","circuit","unstable"].includes(key))fieldCircuit();
  else if(key==="combined" || key==="parking"){
    run.startFreq=airport.freqs.tower.freq;
    run.startNode=position="base_28r";
    call("tower","You’re on right base. Make the position report Tower requested and include your full-stop plan.","right base Runway 28R, full stop",
      {...right,keywords:check("right base","full stop|to land")});
    call("tower","Read back your landing clearance.","Runway 28R, cleared to land",landing,"Runway 28R, cleared to land");
    move("You’ve verified the runway is clear.","Land and exit on Foxtrot",["final_28r","short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_ex","clear_f"]);
    parking();
  }
  else if(["touch","go-pattern","base-report","finish","transfer"].includes(key))towerCircuit();
  else if(key.startsWith("yield-")||key==="closed")departTower();
  else if(airport.id==="KSQF") (["ramp","wait","local","depart"].includes(key)?departField:arriveField)();
  else if(key.startsWith("entry-")||key==="vector")arrivalBoundary();
  else if(["taxi","unfamiliar","give-way","intersection","crossing","short","blocked","lineup","straight"].includes(key))departTower();
  else arriveTower();
  return airport.type==="towered"?controllerCalls(run,cs):run;
}
