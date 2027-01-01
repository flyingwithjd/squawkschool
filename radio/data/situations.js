import {controllerCalls} from "./controller-calls.js?v=90d7710226";
import {buildEncounter,towerTraffic} from "./encounters.js?v=90d7710226";
import {towerChallenges} from "./tower-challenges.js?v=90d7710226";
import {fieldChallenges} from "./field-challenges.js?v=90d7710226";
// Short radio exchanges, in teaching order. All distances, positions and runway
// references use the same airport frame as the full flights (runwayPlan).
import {AIRPORTS} from "./airports.js?v=90d7710226";
import {bonanza,cherokee,arrivals,patternTraffic,pickTraffic,spacingArrival,trafficAt} from "./traffic.js?v=90d7710226";
const pick=list=>list[Math.floor(Math.random()*list.length)];
const kw=(...items)=>items.map(item=>{
  const any=item.split("|");
  return {label:any[0],any,critical:true};
});
const rampPosition={
  label:"Starting position (FBO ramp)",any:["ramp","fbo","f b o","parking"],critical:true,
  hint:"Say where you’re parked after your callsign. In this exercise, you’re at the FBO ramp."
};
const rwy={runway:"28R",runwayCritical:true};
const takeoff="cleared for takeoff|cleared takeoff";
const go="going around|go around";
const wait="hold position|holding position|holding here";
const remain="remain outside|remaining outside|stay outside|staying outside|will remain outside";
const fuelTruck={call:"Fuel truck",model:"fuelTruck",role:"vehicle"};
const cases=[];

// Single-call drills finish with the consequence of the student's call.
// Longer encounters supply these movements on their next decision instead.
function fieldFinish(id) {
  const rollout=["rwy_30_td","rwy_30_mid","rwy_30_ex","clear_mid"];
  const land=["short_fin",...rollout];
  const ramp=["twy_a_mid","twy_a_w","ramp"];
  const takeoff=["rwy_30_lu","rwy_30_mid","upwind_30"];
  const watch=(trafficCue,path,durationMs,replyPath)=>({
    trafficCue,trafficMoves:[{id:"visitor",path,durationMs}],...(replyPath && {replyPath})
  });
  switch(id){
    case "ramp":return watch("Watch the arrival turn base and final as you taxi to the hold line.",
      ["dw_30_ext","base_30","final_30"],5300,["twy_a_w","twy_a_mid","twy_a_a3","twy_a_e","hs_30"]);
    case "wait":return watch("Stay behind the hold line. Watch the arrival land and clear the runway.",rollout,5700);
    case "local":return watch("The other pilot taxis toward the ramp as you depart.",ramp,4100,takeoff);
    case "depart":return watch("Climb to pattern altitude past the departure end, then leave on a right 45°.",ramp,4100,[...takeoff,"dep_axis","dep_diagonal"]);
    case "inbound":return watch("Watch the aircraft on base turn final and land as you approach the entry.",
      ["final_30",...land],6500,["entry_45"]);
    case "overfly":return watch("Keep the pattern traffic in sight below as you cross midfield.",
      ["dw_30_ext","base_30","final_30"],5300,["midfield_over"]);
    case "spacing":return {
      trafficCue:"Fly past your usual base turn. Keep the arrival in sight through landing and turnoff.",
      trafficMoves:[spacingArrival("visitor","rwy_30_mid","rwy_30_ex","clear_mid")],
      replyPath:["extend_30"],waitForTraffic:true
    };
    case "merge":return watch("Stay outside until the aircraft on downwind has passed.",
      ["dw_30_ext","base_30"],3900);
    case "occupied":return watch("Climb away while the other pilot turns off the runway.",
      ["rwy_30_ex","clear_mid"],4200,["low_30","upwind_30"]);
    case "clear":return watch("Taxi toward the ramp as the next arrival lands.",
      ["final_30",...land],6500,ramp);
    case "crosswind":return watch("Watch the pilot ahead turn base as you join downwind.",
      ["dw_30_ext","base_30","final_30"],4900,["cross_30","dw_30"]);
    case "circuit":return watch("Track the departing airplane as you extend toward the base turn.",
      ["cross_30","dep_ne"],4400,["dw_30_ext"]);
    // The pilot at the hold line stays there while the student lands.
    case "distance":return {replyPath:land};
    case "unstable":return {replyPath:["low_30","upwind_30"]};
  }
}

// Let single-call students see the action authorized by the readback.
// Never start a roll on a lineup clearance or cross on a hold instruction.
function towerFinish(id,contact){
  const circuit=["dw_ext","base_28r","final_28r"];
  const land=["short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_ex","clear_f"];
  const takeoff=["rwy_28r_lu","rwy_28r_md","upwind_28r"];
  const lap=["crosswind","dw_mid"];
  switch(id){
    case "taxi":return {replyPath:["ramp_edge","twy_b_w","twy_b_f","twy_b_c","twy_b_d","twy_b_m","hs_28r"]};
    case "crossing":return {replyPath:["cross_28r","clear_f_s"]};
    case "lineup":return {replyPath:["rwy_28r_lu"]};
    case "straight":return {replyPath:takeoff};
    case "closed":return {replyPath:[...takeoff,...lap]};
    case "touch":return {replyPath:[...circuit,"short_fin","rwy_28r_td","rwy_28r_rot","upwind_28r",...lap]};
    case "finish":return {replyPath:[...circuit,...land]};
    case "continue":return {replyPath:land};
    case "entry-ksqr":
    case "entry-ksqi":return {replyPath:["outside_turn","outside_hold"]};
    case "entry-ksqm":return {replyPath:["dw_entry","dw_mid"]};
    case "option":return {replyPath:circuit};
    case "base-report":return {replyPath:["dw_ext","base_28r"]};
    case "sighted":
    case "searching":return {waitForTraffic:true,replyPath:(contact||id)==="sighted"?circuit:["extend_28r"]};
    case "base":return {waitForTraffic:true,replyPath:["extend_28r"]};
    case "around":return {replyPath:["go_around","upwind_28r"]};
    case "go-pattern":return {replyPath:["go_around","upwind_28r",...lap]};
    case "parking":
    case "combined":return {replyPath:["twy_b_f","twy_b_w","ramp_edge","ramp"]};
  }
}

function situation(id,title,airportId,startNode,freqKey,script) {
  cases.push({id:"radio-"+id,title,airportId,situation:true,order:cases.length+1,
    badge:AIRPORTS[airportId].freqs[freqKey].short,build(cs,w,realism,{contact,visitor,excludeTraffic=[],sequence=false}={}) {
      const ap=AIRPORTS[airportId], freq=ap.freqs[freqKey], field=freqKey==="ctaf";
      const call=cs.fullSpoken;
      const steps=[],initialTraffic=[],altitudeOverride={};
      function listen(prompt,text,actor) {
        const role=actor?.role||freqKey;
        const broadcast={role,speaker:actor?.call||freq.label,text:actor?text:call+", "+text+"."};
        if(actor) broadcast.trafficId="visitor";
        steps.push({kind:"listen",freqKey,prompt,broadcast});
        return broadcast;
      }
      function hear(node,phrase,prompt) {
        const actor=visitor||pickTraffic(node==="final_3mi"?arrivals:patternTraffic,[cs.displayFull,...excludeTraffic]);
        initialTraffic.push(trafficAt(actor,"visitor",node));
        listen(prompt,`Squawk Field traffic, ${actor.spoken}, ${phrase}, Squawk Field.`,actor);
      }
      function say(prompt,phrase,spec={},reply) {
        const readback=!field && steps.length>0;
        const chunks=field?["Squawk Field traffic",call,phrase,"Squawk Field"]:
          readback?[phrase,call]:[freq.label,call,phrase];
        const step={kind:readback?"readback":"transmit",freqKey,prompt,hint:chunks.join(", ")+".",
          evalSpec:{callsign:true,allowAbbrev:false,...(!readback && {facility:[field?"Squawk Field":freq.label],facilityCritical:true}),
            ...(field && {ctafClosing:true,runway:"30",runwayCritical:true}),...spec}};
        if(reply) step.atcReply={role:freqKey,speaker:freq.label,text:call+", "+reply+"."};
        steps.push(step);
        return step;
      }
      function level(values) {
        const ft=pick(values);
        altitudeOverride[startNode]=ft;
        return {ft,alt:ft.toLocaleString("en-US")};
      }
      const arrival=visitor||(id==="sighted"?bonanza:cherokee);
      script({hear,listen,say,level,info:w.atisWord,contact,arrival,sequence});
      // In a longer go-around the same aircraft has already landed ahead.
      if(!field && !(sequence && (id==="around" || id==="go-pattern"))){
        const track=towerTraffic(id);
        if(track){
          const {nodeId,trafficCue,trafficMoves}=track;
          initialTraffic.push(trafficAt(id==="give-way"?fuelTruck:arrival,trafficMoves[0].id,nodeId));
          // The hold readback precedes Ground’s release, even within a sequence.
          if(!sequence || id==="crossing" || id==="continue"){
            Object.assign(id==="crossing" || id==="continue"?steps[1]:steps.at(-1),{trafficCue,trafficMoves});
          }
        }
        if(!sequence){
          const ack=steps.at(-1);
          Object.assign(ack,towerFinish(id,contact));
          // In a full encounter the longer flight script supplies the
          // follow-up. In a short drill, let the learner reach the reporting
          // point and make the report instead of ending on the acknowledgment.
          const clearance="Runway 28R, cleared to land";
          if(id==="base-report" || id==="entry-ksqm"){
            const base=id==="base-report";
            const leg=base?"right base":"midfield right downwind";
            const report=say(`You’ve reached ${leg}. Tower already knows you’re landing full stop. Make the requested position report.`,
              leg,{
                ...rwy,runwayOptional:true,positionNow:true,keywords:base?kw("base"):kw("midfield"),
                forbid:["will report","will call","ll report","ll call","touch and go","going around","the option","cleared to land",
                  "approaching","negative","not","unable","left traffic","crosswind","on final","short final",
                  ...(base?["left base","downwind","report base","report right base"]:["left downwind","base","report midfield"])]
              },clearance);
            report.kind="transmit";
            report.pilotGoal="Full stop. Report "+leg+".";
            report.coach=base?"Tower asked for your position. A brief “right base” with your callsign is enough.":
              "Tower assigned the pattern. “Midfield” with your callsign also works here.";
            const read=say("Read back the runway and landing clearance.",clearance,
              {...rwy,keywords:kw("cleared to land|cleared land")});
            read.replyPath=base?["final_28r"]:["dw_ext","base_28r","final_28r"];
          }else if(id==="base"){
            // The traffic and ownship both finish moving before this call.
            ack.atcReply={role:freqKey,speaker:freq.label,text:call+", turn right base now, "+clearance+"."};
            const turn=say("The arrival has cleared. Read back the turn and landing clearance.",
              "turning right base, "+clearance,{...rwy,keywords:kw("right base|turning base|turn base","cleared to land|cleared land"),
                forbid:["left base","extend","extending"]});
            turn.replyPath=["wide_base","final_2mi","final_28r"];
          }
        }
      }
      if(id==="entry-ksqr" || id==="entry-ksqi"){
        altitudeOverride.outside_turn=altitudeOverride.outside_hold=altitudeOverride.outside;
      }
      if(field && !sequence)Object.assign(steps.at(-1),fieldFinish(id));
      steps.forEach((step,i)=>step.id=id+"-"+i);
      const run={startNode,startFreq:freq.freq,initialTraffic,altitudeOverride,steps};
      if(!sequence && (id==="base-report" || id==="base")){
        run.establishedOn="tower";
        steps[0].planChange="Full stop";
      }
      return field || sequence ? run : controllerCalls(run,cs);
    }});
}
const field=(id,title,node,fn)=>situation(id,title,"KSQF",node,"ctaf",fn);
const tower=(id,title,node,fn)=>situation(id,title,"KSQR",node,"tower",fn);
const ground=(id,title,node,fn)=>situation(id,title,"KSQR",node,"ground",fn);

// AIM 4-1-9, AC 90-66C. CTAF reports describe intentions, never grant permission.
field("ramp","Around a blind hangar","ramp",({hear,say})=>{
  hear("dw_30","right downwind Runway 30","You’re at the FBO. Listen before taxiing.");
  say("You’re on the FBO ramp. Announce your starting point and taxi plan for the runway in use.",
    "FBO ramp, taxiing to Runway 30",{keywords:[rampPosition,...kw("taxiing|taxi")]});
});
field("wait","Traffic on short final","hs_30",({hear,say})=>{
  hear("short_fin","short final Runway 30","You’re ready to depart. Listen before the hold line.");
  say("You’re stopped at the hold line. Tell the pilot on final you’re holding short of Runway 30.",
    "holding short Runway 30",{runway:null,holdShort:"30"});
});
for(const closed of [false,true]) field(closed?"local":"depart",closed?"Staying in the pattern":"Leaving the area","hs_30",({hear,say})=>{
  hear("clear_mid","clear of Runway 30 on Alfa Two","You’re holding short. Listen for the arrival to clear.");
  const intent=closed?"right closed traffic":"departure to the north";
  say("You’ve checked both ways. Final, base and Runway 30 are clear. Announce taking it for "+intent+".",
    "taking Runway 30, "+intent,
    {keywords:kw("taking|departing|entering|rolling",...(closed?["right closed traffic|right traffic|right pattern"]:[])),
      ...(!closed && {outbound:{direction:"north",exitSide:"right"}})});
});
field("inbound","Joining from the pattern side","inbound_ne",({hear,say,level})=>{
  const {ft,alt}=level([2500,3000,3500,4200,4500]);
  hear("base_30","right base Runway 30","Weather checked. Listen for the runway in use.");
  say(`You’re 10 miles northeast at ${alt} ft. Announce your plan to join right downwind Runway 30.`,
    `ten miles northeast, ${alt}, inbound for right downwind Runway 30`,
    {altitude:ft,keywords:kw("10 miles northeast","right downwind")});
});
field("overfly","Arriving from the far side","inbound_sw",({hear,say,level})=>{
  const {ft,alt}=level([3000,3500,4200,4500]);
  hear("dw_30","right downwind Runway 30","You’re on the opposite side of the field. Check the pattern.");
  say(`You’re 8 miles southwest at ${alt} ft. Report your position and altitude, then your plan to overfly midfield above the pattern for right downwind Runway 30.`,
    `eight miles southwest, ${alt}, inbound to overfly midfield for right downwind Runway 30`,
    {altitude:ft,keywords:kw("8 miles southwest","midfield|overhead|overfly","right downwind")});
});
field("spacing","A straight-in arrival","dw_30",({hear,say})=>{
  hear("final_3mi","three mile straight in Runway 30, full stop","You’re midfield on right downwind. Locate the arrival before turning.");
  say("You’re midfield on right downwind Runway 30. The straight-in traffic is in sight. Announce your plan to extend and follow.",
    "right downwind Runway 30, extending to follow",{keywords:kw("right downwind","extend|extending|follow|following")});
});
field("merge","Two joining downwind","entry_45",({hear,say})=>{
  hear("dw_30","right downwind Runway 30","You’re still outside the pattern on the 45. Spot the conflicting traffic.");
  say("You’re still on the 45 and have the traffic in sight. Announce you’ll stay outside the pattern and follow it onto right downwind Runway 30.",
    "staying outside the pattern, will follow on right downwind Runway 30",{keywords:kw("right downwind","outside|remain clear|staying clear","follow|following|behind")});
});
field("occupied","Runway still occupied","final_30",({hear,say})=>{
  hear("rwy_30_mid","still on Runway 30","You’re on final. Listen for the aircraft ahead.");
  say("The runway is occupied and you’re going around on Runway 30. Fly first. When able, announce the go-around and identify yourself.",
    "going around Runway 30",{ctafGoAround:true,keywords:kw(go)});
});
field("clear","Tail past the line","clear_mid",({hear,say})=>{
  hear("final_3mi","three mile straight in Runway 30, full stop","You’ve turned onto Alpha 2. Check where the entire aircraft is.");
  say("Your tail has passed the hold line. Report clear of Runway 30 on Alpha 2.",
    "clear of Runway 30 on Alfa Two",{exitTaxiway:"A2",keywords:kw("clear|cleared|vacated")});
});

// AIM 4-3-18. Give the actual instruction after a request, including amendments.
ground("taxi","Taxi from the FBO","ramp",({say,info})=>{
  say(`You’re on the FBO ramp with information ${info}. Tell Ground where you are and request taxi.`,
    `FBO ramp, with information ${info}, request taxi`,
    {atis:true,keywords:[
      {...rampPosition,hint:"Tell Ground where you’re parked. Add “at the FBO ramp” after your callsign."},
      {label:"Taxi request",any:["taxi"],critical:true,hint:"Tell Ground what you want to do. Ask to taxi from your parking spot."}
    ]},"Runway 28R, taxi via Bravo, Mike");
  say("Read back the assigned runway and taxi route in order.","Runway 28R, taxi via Bravo Mike",
    {...rwy,taxiways:["B","M"],taxiCritical:true});
});
ground("unfamiliar","Lost on the taxi diagram","twy_b_f",({say})=>{
  say("Stopped at Bravo and Foxtrot, uncertain of the route. Tell Ground where you are and ask for progressive taxi.",
    "at Bravo and Foxtrot, request progressive taxi",{keywords:kw("bravo","foxtrot","progressive|directions|taxi instructions"),
      forbid:["crossing","continuing","taxiing now","turning around"]},"hold position");
  say("Confirm you’ll stay put while Ground checks.","holding position",{keywords:kw(wait),
    forbid:["crossing","continuing","taxiing","turning"]},"taxi via Bravo, hold short of Mike");
  const first=say("Read back the taxiway and where to stop. Wait there for Ground.",
    "taxi via Bravo, hold short of Mike",{taxiways:["B"],taxiCritical:true,holdTaxiway:"Mike"},"Runway 28R, taxi via Mike");
  first.progressiveLeg=true;
  first.replyPath=["twy_b_c","twy_b_d","b_before_m"];
  const last=say("You’re stopped on Bravo. Confirm the turn and departure runway. Stay short of the runway.",
    "Runway 28R, taxi via Mike",{...rwy,taxiways:["M"],taxiCritical:true,forbid:["cross","crossing","entering","cleared","taking off"]});
  last.progressiveLeg=true;
  last.replyPath=["twy_b_m","hs_28r"];
});
ground("give-way","An unexpected stop","twy_b_join",({listen,say})=>{
  listen("You’re on Bravo, taxiing for departure. Ground has a change.","hold position, give way to the fuel truck");
  say("Acknowledge the stop and the vehicle you’ll wait for.","holding position, giving way to the fuel truck",{keywords:kw(wait,"truck|vehicle")});
});
ground("crossing","Across the near parallel","hs_28r_f",({listen,say})=>{
  listen("You’re at Foxtrot, short of Runway 28R, headed for Runway 28L. Listen for your taxi limit.","hold short Runway 28R");
  say("Read back the restriction. Stay behind the line.","hold short Runway 28R",{holdShort:"28R"},"cross Runway 28R at Foxtrot");
  say("Ground has now authorized one crossing. Read back the runway and intersection.",
    "cross Runway 28R at Foxtrot",{crossRunway:"28R",crossAt:"F"});
});
ground("intersection","Full length needed","twy_b_f",({listen,say})=>{
  listen("Your performance calculation requires the full runway.","can you accept an intersection departure at Foxtrot");
  say("Decline the intersection and request the full runway.","unable, request full length",{keywords:kw("unable|negative|cannot","full length|full runway")});
});
// Interruptions and amendments can also be flown individually from the library.
for(const [turn,node] of [["Foxtrot","twy_b_join"],["Mike","twy_b_d"]]){
  ground("yield-"+turn.toLowerCase(),"Stop before "+turn,node,({listen,say})=>{
    listen("Taxiing on Bravo. Ground changes your clearance.","hold short of "+turn);
    say("Acknowledge the new taxi limit.","hold short of "+turn,
      {holdTaxiway:turn,forbid:["cross","crossing"]});
  });
}
tower("closed","A lap before departure","hs_28r",({say})=>{
  say("You’re holding short of Runway 28R at Mike. Report ready for departure and request right closed traffic.",
    "holding short Runway 28R at Mike, ready for departure, request right closed traffic",
    {holdShort:"28R",readyAt:"Mike",keywords:kw("ready","closed traffic|right traffic|pattern")},
    "right closed traffic approved, Runway 28R, cleared for takeoff");
  say("Read back the clearance and traffic direction.","right closed traffic, Runway 28R, cleared for takeoff",{...rwy,keywords:kw("right closed traffic|right traffic",takeoff)});
});
tower("touch","One more landing","dw_mid",({say})=>{
  say("Report midfield right downwind and request a touch-and-go for another circuit.",
    "midfield right downwind Runway 28R, touch and go",
    {...rwy,keywords:kw("right downwind","touch and go")},"Runway 28R, cleared touch and go, make right closed traffic");
  say("Acknowledge the clearance and pattern direction.","Runway 28R, cleared touch and go, right closed traffic",{...rwy,keywords:kw("cleared touch and go|cleared for touch and go|cleared for the touch and go","right traffic|right closed traffic")});
});
tower("finish","Last lap of the day","dw_mid",({say})=>{
  say("You’re now midfield on right downwind Runway 28R. Make the requested report and tell Tower you plan a full stop.",
    "midfield right downwind Runway 28R, full stop this time",
    {...rwy,keywords:kw("right downwind","full stop|to land")},"Runway 28R, cleared to land");
  say("Read back your landing clearance.","Runway 28R, cleared to land",
    {...rwy,keywords:kw("cleared to land|cleared land")});
});
tower("base-report","A reporting point on base","dw_mid",({listen,say})=>{
  listen("You’re established on right downwind. Listen for your next report.","report right base");
  say("You’re still on downwind. Acknowledge where you’ll report after the turn.","report right base",
    {pilotReportsBase:true,keywords:[{...kw("base")[0],label:"Report right base",
      hint:"You’ll make the call when you reach base. Acknowledge now with “will report right base.”"}],forbid:["left base","cleared to land"]});
});
tower("go-pattern","A go-around into closed traffic","final_28r",({listen,say})=>{
  listen("You’re on final. Listen for a change of plan.","go around, make right traffic");
  say("Fly first, then acknowledge the go-around and traffic direction.","going around, making right traffic",{keywords:kw(go,"right traffic|right closed traffic"),forbid:["cleared to land"]});
});
field("crosswind","Another pilot joins the circuit","upwind_30",({hear,say})=>{
  hear("dw_30","right downwind Runway 30, full stop","Climbing past the end of the runway. Check for traffic.");
  say("You see the aircraft ahead. Announce your turn to crosswind and your plan to stay in the pattern.",
    "turning right crosswind Runway 30, remaining in the pattern",
    {keywords:[...kw("right crosswind"),{any:["in the pattern","closed traffic"],label:"Remaining in the pattern",stayingInPattern:true,critical:true}]});
});
field("distance","Someone is waiting to depart","final_30",({hear,say})=>{
  hear("hs_30","holding short Runway 30, how far out are you?","One mile from the threshold. A pilot at the hold line calls you.");
  say("You’re on a one-mile final for Runway 30. Give the waiting pilot your distance and full-stop plan.",
    "one mile final Runway 30, for a full stop",
    {keywords:kw("one mile|1 mile","final","full stop")});
});
field("circuit","Another trip around","dw_30",({hear,say})=>{
  hear("upwind_30","on the go Runway 30","You’re abeam midfield. You’re planning a touch-and-go.");
  say("Announce right downwind Runway 30 and your planned touch-and-go.",
    "right downwind Runway 30, for a touch and go",
    {keywords:kw("right downwind","touch and go")});
});
field("unstable","Too high on final","final_30",({say})=>{
  say("On final, your approach is unstable. You’ve started a go-around. Announce it when able.",
    "going around Runway 30",{ctafGoAround:true,keywords:kw(go)});
});
tower("short","Departure delayed","hs_28r",({say,arrival})=>{
  say("At Mike, ready to depart. Call Tower holding short of Runway 28R.",
    "holding short Runway 28R at Mike, ready for departure",{holdShort:"28R",readyAt:"Mike",keywords:kw("Ready for departure|ready|departure")},"hold short Runway 28R, "+arrival.short+" on final");
  say("Read back the hold instruction with the parallel designator.","hold short Runway 28R",{holdShort:"28R"});
});
tower("lineup","One clearance at a time","hs_28r",({listen,say})=>{
  listen("At the full-length hold line. What exactly has Tower authorized?","Runway 28R, line up and wait");
  say("Read back the runway and instruction. You have no takeoff clearance.",
    "Runway 28R, line up and wait",{...rwy,keywords:kw("line up and wait|line up wait"),forbid:["takeoff","take off","departing"]});
});
tower("straight","Your turn is delayed","hs_28r",({listen,say})=>{
  listen("You requested a right turn after departure. Listen for an amendment.","fly runway heading, I’ll call your turn, Runway 28R, cleared for takeoff");
  say("Read back the clearance and initial heading instruction.","Fly runway heading, Runway 28R, cleared for takeoff",
    {...rwy,straightOut:true,keywords:kw(takeoff,"runway heading"),forbid:["turning right","turning left"]});
});
tower("blocked","A blocked transmission","hs_28r",({listen,say})=>{
  const first=listen("You’re stopped at the hold line. Listen for Tower’s instruction.","hold short Runway 28R");
  first.breakup="instruction";
  const request=say("Tower broke up. Hold position and ask for a repeat using your callsign.","say again",
    {requestRepeat:true,keywords:kw("say again|repeat|missed|blocked|did not copy|didn t copy"),
      forbid:["rolling","cleared","crossing","taking off","line up","entering","wilco"]},"hold short Runway 28R");
  request.pilotGoal="You heard the runway but missed the instruction. Stay put and ask Tower to repeat it.";
  request.coach="Say “say again” with your callsign. Wait for the complete clearance before acting.";
  say("Now read back the complete restriction.","hold short Runway 28R",{holdShort:"28R"});
});
tower("option","Requesting the option","dw_mid",({say})=>{
  say("You’re midfield on right downwind Runway 28R. Report your position and request the option.",
    "midfield right downwind Runway 28R, request the option",{...rwy,keywords:kw("right downwind","option")},"Runway 28R, cleared for the option");
  say("Read back the option clearance.","Runway 28R, cleared for the option",
    {...rwy,keywords:kw("cleared for the option|cleared option|cleared for option")});
});
tower("base","Wait for the base call","dw_mid",({listen,say})=>{
  listen("You’re on right downwind. Listen for a sequencing instruction.","extend downwind, I will call your base");
  say("Acknowledge the extension and who will call the turn.","extending downwind, you will call my base",
    {towerCallsBase:true,keywords:kw("extend|extending","base"),forbid:["turning base","cleared to land","left downwind"]});
});
// The example shows one possible report. The pilot's report drives sequencing.
for(const exampleSeen of [false,true]) tower(exampleSeen?"sighted":"searching",exampleSeen?"Bonanza on final":"Cherokee on final","dw_mid",({listen,say,contact,arrival})=>{
  listen("You’re on downwind. Tower points out traffic on final.","traffic, "+arrival.short+" on a two mile final, report in sight");
  const prompt="Look for the aircraft on two-mile final. Report whether you can see it. A map symbol alone doesn’t count.";
  if(contact ? contact==="sighted" : exampleSeen) {
    say(prompt,"traffic in sight",{trafficReport:"sequence",trafficType:arrival.short},
      "number two, follow the "+arrival.short+", Runway 28R, cleared to land");
    say("Read back the sequence, runway and landing clearance.","number two, Runway 28R, cleared to land",
      {...rwy,trafficType:arrival.short,keywords:kw("number two|number 2|following|follow","cleared to land|cleared land")});
  } else {
    say(prompt,"negative contact",{trafficReport:"sequence",trafficType:arrival.short},
      "extend downwind, I will call your base");
    say("Acknowledge the spacing instruction.","extending downwind, you will call my base",{towerCallsBase:true,keywords:kw("extend|extending","base")});
  }
});
tower("continue","Still waiting to land","final_2mi",({listen,say})=>{
  listen("Two-mile final. Listen for what Tower authorizes.","Runway 28R, continue. Traffic departing");
  const continuing=say("Acknowledge the runway and continue the approach. You still need landing clearance.",
    "continuing Runway 28R",{...rwy,keywords:kw("continue|continuing"),forbid:["cleared","landing"]},
    "Runway 28R, cleared to land");
  continuing.replyPath=["final_28r"];
  say("One mile final. Read back the landing clearance.","Runway 28R, cleared to land",{...rwy,keywords:kw("cleared to land|cleared land")});
});
tower("around","A late change on final","final_28r",({listen,say})=>{
  listen("You were cleared to land. An aircraft is slow to exit.","go around, fly runway heading");
  say("Fly first. When able, acknowledge both parts of the instruction.","going around, runway heading",
    {keywords:kw(go,"runway heading"),forbid:["cleared to land","continuing to land"]});
});
tower("transfer","Leaving the runway","clear_f",({listen,say})=>{
  listen("You’ve fully cleared on Foxtrot. Listen for a frequency change.","contact ground one two one point seven");
  say("Read back the frequency before switching.","ground one two one point seven",{freq:"121.7"});
});
tower("combined","Tower is working Ground","clear_f",({listen,say})=>{
  listen("Clear on Foxtrot with the FBO in sight. Listen for the frequency instruction.","taxi to the FBO via Bravo, stay with me");
  say("Confirm the taxi route and that you’ll stay on Tower.","FBO via Bravo, staying with you",
    {taxiways:["B"],taxiCritical:true,keywords:kw("staying|stay|remaining|remain|this frequency"),forbid:["switching","contact ground"]});
});
ground("parking","Back to parking","clear_f",({say})=>{
  say("You’re clear of Runway 28R on Foxtrot. Request taxi to the FBO.",
    "clear of Runway 28R on Foxtrot, request taxi to the FBO",
    {...rwy,keywords:kw("clear|vacated","foxtrot","taxi","fbo|parking")},"taxi to the FBO via Bravo");
  say("Read back the route to parking.","FBO via Bravo",{taxiways:["B"],taxiCritical:true,keywords:kw("fbo|parking")});
});
for(const [id,name,station] of [["KSQM","Delta","tower"],["KSQR","Charlie","approach"],["KSQI","Bravo","approach"]]) {
  const bravo=id==="KSQI";
  situation("entry-"+id.toLowerCase(),name+" arrival",id,"outside",station,({say,info,level})=>{
    const {ft,alt}=level([2500,3000,3500,4500]);
    const airport=AIRPORTS[id].name;
    const request=bravo?"request Bravo clearance, full stop":"inbound full stop";
    say(`Outside Class ${name}, 12 miles east at ${alt} ft with ${info}. Contact ${AIRPORTS[id].freqs[station].label} for a full stop at ${airport}.${bravo?" Request Bravo entry.":""}`,
      `twelve miles east, ${alt}, with information ${info}, ${request}`,
      {atis:true,altitude:ft,keywords:kw("12 miles east","full stop|to land|landing",...(bravo?["bravo|class b"]:[]))},
      bravo?"remain outside Bravo airspace. Expect clearance in two minutes":id==="KSQM"?"enter right downwind Runway 28R, report midfield":"remain outside Charlie airspace. Expect further instructions in two minutes");
    if(id==="KSQM") say("You’re still inbound. Read back the assigned entry and where you’ll report.",
      "right downwind Runway 28R, report midfield",{...rwy,keywords:kw("right downwind","midfield")});
    else say("They used your callsign, but also gave a restriction. Acknowledge it.",
      "remaining outside "+name+" airspace",{keywords:kw(remain,name+"|class "+name[0]),forbid:["cleared","entering"]});
  });
}
situation("vector","A vector for traffic","KSQR","outside","approach",({listen,say,level})=>{
  const {alt,ft}=level([2500,3000,3500,4500]);
  const newAlt=ft+500;
  const height=newAlt.toLocaleString("en-US");
  const heading=pick(["zero niner zero","one eight zero","two seven zero","three six zero"]);
  listen(`You’re at ${alt} ft receiving flight following. Conditions permit the change. Copy both numbers.`,
    `fly heading ${heading}, climb and maintain ${height}`);
  say("Read back the heading and assigned altitude.",`heading ${heading}, climbing to ${height}`,
    {altitude:newAlt,climb:true,heading:{"zero niner zero":"090","one eight zero":"180","two seven zero":"270","three six zero":"360"}[heading]});
});
export const situations=cases;

// A challenge has no standalone one-call version. Keep it out of the
// short-drill library and include it in the Hard shuffle bag only.
const challenges=Object.entries({...fieldChallenges,...towerChallenges}).map(([key,m])=>({
  id:"radio-"+key,title:m.title,airportId:m.airportId||"KSQF",situation:true,
  badge:m.airportId?"ATC":"CTAF",challenge:true,family:m.family
}));
export const randomSituations=[...cases,...challenges];

// Higher levels can use familiar starting points. In encounters.js they
// lead into a second problem (e.g. sequencing behind a straight-in arrival).
// Guidance mode never changes the deck or the seeded build.
const topics={
  easy:"ramp depart local inbound clear crosswind circuit taxi short straight finish transfer parking touch entry-ksqm",
  medium:"ramp local inbound wait crosswind distance circuit overfly spacing merge unstable give-way unfamiliar yield-mike lineup closed touch base-report option sighted base combined entry-ksqm around",
  hard:"ramp local wait inbound overfly crosswind circuit distance spacing merge unstable occupied intersection yield-foxtrot crossing blocked searching continue around go-pattern vector entry-ksqi entry-ksqr"
};
// Several different drills can feel identical when flown end to end. Keep
// the first radio task and the decision the pilot has to make separate.
const families={
  ramp:"ramp taxi straight",
  taxi:"give-way unfamiliar yield-mike yield-foxtrot intersection crossing",
  hold:"short wait local depart lineup closed blocked",
  entry:"inbound overfly merge entry-ksqm entry-ksqi entry-ksqr",
  circuit:"crosswind distance circuit touch finish transfer base-report option go-pattern clear",
  sequence:"spacing occupied sighted searching base continue",
  final:"parking combined around unstable",
  enroute:"vector"
};
const family=new Map(Object.entries(families).flatMap(([name,list])=>list.split(" ").map(k=>["radio-"+k,name])));
for(const m of challenges)family.set(m.id,m.family);
const goAround=new Set(["radio-bounce-go","radio-continue-after-clearance","radio-late-runway-traffic",
  "radio-unstable","radio-occupied","radio-around","radio-go-pattern",
  "radio-missed-exit","radio-pattern-change","radio-parallel-check","radio-occupied-on-final","radio-birds-final","radio-pilot-around"]);
const slowArrival=new Set(["radio-inbound","radio-overfly","radio-spacing","radio-late-merge","radio-late-straight","radio-wait"]);
const trafficReport=m=>m?.id==="radio-sighted" || m?.id==="radio-searching";
// A change of difficulty can give a familiar series of calls a new title.
function exercise(m){
  if(goAround.has(m.id))return "go-around";
  if(trafficReport(m))return "traffic";
  if(m.id==="radio-continue")return "radio-base";
  if(m.id==="radio-transfer")return "radio-base-report";
  if(m.id==="radio-contact-ground" || m.id==="radio-monitor-ground")return "ground-handoff";
  if(m.id==="radio-expedite-unable")return "radio-need-a-minute";
  return m.id;
}
const isField=m=>!!m.runways?.towerClosed||AIRPORTS[m.airportId].type==="nontowered";
const category=m=>family.get(m.id) || m.topic;

function chooseFlight(pool,recent) {
  // Keep the bag intact when there is a choice. Avoid leaving all the
  // go-arounds or all the towered flights for the end of the cycle.
  function prefer(test){
    const candidates=pool.filter(test);
    if(candidates.length)pool=candidates;
  }
  const last=recent.at(-1);
  const conflicts=pool.filter(m=>goAround.has(m.id)).length;
  // Avoid three flights at the same airport type even near the end of
  // a mixed bag, before applying softer preferences about recent events.
  const repeat=last && recent.length>1 && isField(last)===isField(recent.at(-2));
  if(repeat)prefer(m=>isField(m)!==isField(last));
  if(recent.slice(-2).some(m=>goAround.has(m.id)))prefer(m=>!goAround.has(m.id));
  else if(conflicts*3>=pool.length)prefer(m=>goAround.has(m.id));
  else if(recent.some(m=>goAround.has(m.id)))prefer(m=>!goAround.has(m.id));
  const fields=pool.filter(isField).length;
  const towers=pool.length-fields;
  if(last && Math.abs(fields-towers)>1)prefer(m=>isField(m)===(fields>towers));
  else if(last)prefer(m=>isField(m)!==isField(last));
  for(const prev of recent.slice().reverse()){
    prefer(m=>m.id!==prev.id);
    prefer(m=>category(m)!==category(prev));
  }
  return pick(pool);
}

export function drawSituation(store,scope="any",linked=[]) {
  const level=store.level;
  const keys=topics[level]?.split(" ");
  const catalog=[...randomSituations,...linked];
  const byId=new Map(catalog.map(m=>[m.id,m]));
  const deck=catalog.filter(m=>(m.local?m.levels.includes(level):m.challenge?level==="hard":!keys||keys.includes(m.id.slice(6))) &&
    (scope==="any" || (scope==="nontowered")===isField(m)));
  const id=level||"all";
  const bags=store.situationDecks ??= {};
  // Accept saved decks from before per-level tracking was introduced.
  const prior=bags[id]??(Object.keys(bags).length?[]:store.situationHistory);
  const seen=new Set(Array.isArray(prior)?prior.filter(k=>byId.has(k)):[]);
  const history=store.recentFlights?.length?store.recentFlights:[...seen].slice(-1);
  const recent=history.map(k=>byId.get(k)).filter(Boolean).slice(-4);
  let pool=deck.filter(m=>!seen.has(m.id));
  if(!pool.length) {
    pool=deck;
    for(const m of deck)seen.delete(m.id);
  }
  // Switching filters or levels can strand one incompatible card. Fill
  // the gap from the same requested deck, leaving the skipped card due.
  const last=recent.at(-1);
  const lastMiss=last && (goAround.has(last.id) || last.id===store.unexpectedGoAround);
  // A parallel departure changes the picture, but the opening traffic
  // report can still be the same as the previous flight.
  const sequenceTraffic=m=>trafficReport(m) || m.id==="radio-parallel-check";
  const different=m=>!last || (exercise(m)!==exercise(last) && !(lastMiss && goAround.has(m.id)) &&
    !(sequenceTraffic(last) && sequenceTraffic(m)));
  // If one exercise occupies over half the remaining slots, use one
  // now while there's still another exercise available to separate them.
  const counts=new Map();
  for(const m of pool)counts.set(exercise(m),(counts.get(exercise(m))||0)+1);
  const urgent=pool.filter(m=>different(m) && counts.get(exercise(m))*2>pool.length);
  if(urgent.length)pool=urgent;
  pool=(pool.some(different)?pool:deck).filter(different);
  const meta=chooseFlight(pool,recent);
  // Select surprise missed exits with the draw. Remember the outcome
  // across page loads so the next flight cannot force another go-around.
  const missedExit=level==="hard" && !lastMiss && slowArrival.has(meta.id) &&
    (pool.length>4 || !pool.some(m=>goAround.has(m.id))) && Math.random()<.25;
  store.unexpectedGoAround=missedExit?meta.id:null;
  seen.delete(meta.id);
  bags[id]=store.situationHistory=[...seen,meta.id];
  store.recentFlights=[...recent.slice(-3).map(m=>m.id),meta.id];
  const runway=pick(Array.from({length:36},(_,i)=>i+1).filter(n=>n!==store.lastRandomRunway));
  store.lastRandomRunway=runway;
  const title=trafficReport(meta)?"Traffic on final":meta.title;
  return {...meta,title,isRandom:true,randomScope:scope,level,runway,
    build:meta.local?meta.build:(cs,w,realism,opts)=>buildEncounter(meta,cases,cs,w,{...opts,level,variedTraffic:true,missedExit})};
}
