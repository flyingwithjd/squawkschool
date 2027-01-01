import {departureCheck} from "../radio/js/frequency-pilot.js?v=3cd1d0f8c5";
import {taxiQuestion,taxiReportDue} from "./taxi-watch.js?v=3cd1d0f8c5";
import {readbackCue} from "./readback-turn.js?v=3cd1d0f8c5";
import {canUpdatePosition} from "./ctaf.js?v=3cd1d0f8c5";
import {remainingTaxiPart} from "./taxi-readback.js?v=3cd1d0f8c5";
import {speakRunway} from "../radio/js/callsign.js?v=3cd1d0f8c5";

// The short cue stays separate from examples and from the full Help page.
// Nothing here sends a call, moves the airplane or grades it.
const prompts={
  parkExit:"Read back the exit and stop",parkHandoff:"Confirm the Ground frequency",
  parkTurn:"Read back the turn and stop",parkRequest:"Ask Ground for taxi to parking",parkRead:"Read back your route to parking",
  sequenceQuery:"Ask where you are in line",sequenceReady:"Can you be ready when called?",timeNeeded:"Give Tower a time estimate",
  exitReport:"Tell Tower where you exited",exitHold:"Read back the hold point",
  exitCross:"Read back the crossing",exitGround:"Call Ground with your position",
  atis:"Confirm the ATIS letter",spot:"Give your position",bayQuery:"Do you need a run-up?",
  bayConfirm:"Confirm your run-up plan",groundPlan:"Give your departure plan",
  bay:"Read back the route",via:"Read back the route",proceed:"Read back the route",
  first:"Confirm the first turn",second:"Read back the route and hold point",last:"Read back the hold",
  bayExit:"Read back the hold",taxiLimit:"Read back the hold",limit:"Read back the hold",
  parkingChoice:"Choose parking or taxi back",taxiBack:"Read back the route",backFirst:"Read back the turn and hold point",
  runupReady:"Report when ready",switch:"Confirm the handoff",direction:"Give your departure plan",
  hold:"Read back the hold",lineup:"Confirm line up and wait",inPosition:"Confirm you’ll wait",
  takeoff:"Read back the clearance",land:"Read back the clearance",go:"Report the go-around",
  traffic:"Report whether you see traffic",intend:"Say what you plan to do",
  follow:"Confirm who you’ll follow",extend:"Confirm the extension",
  vector:"Read back the assignment",radarTraffic:"Report whether you see traffic",
  crosswind:"Announce crosswind",base:"Announce base",final:"Announce final",
  groundHold:"Read back the runway hold",surfaceHold:"Confirm the hold",bayHold:"Confirm the hold",exit:"Read back the exit",
  released:"Acknowledge the release",reportNext:"Confirm where to report"
};
// Asking Ground for the expected runway, a radio check or the wind
// does not mean the student has heard ATIS. Once a route is issued,
// only suggest retuning if the controller expects a weather check.
export function offerWeather(w){
  if(w.observation.received||w.pending||w.done||w.receivingWeather||!w.com.onChannel||
      w.air.pendingCorrection()?.answer||w.air.active?.answer)return false;
  return w.gettingWeather||w.need==="ramp"&&!w.air.lastOwn&&(!w.calls||w.station==="ground"&&!w.repair);
}

export function nextStep(flight){
  const w=flight.world,{field,need,air}=w;
  if(flight.monitoring||w.done||w.receivingWeather||need==="tune"||w.canChoose)return;
  if(w.runwayConflict)return ["Traffic","Runway "+field.rw+" occupied"];
  if(w.canRecoverLanding)return ["Go around",w.incursion.instruction?"Traffic on the runway":"No landing clearance"];
  if(w.incursion)return [w.incursion.kind==="ctaf"?"Stop":"Listen",w.incursion.cue||w.incursion.title];
  if(!flight.canSteer&&!flight.com.onChannel)return ["Check COM","Return to "+flight.com.find(flight.com.expected).name];
  if(air.active?.own)return ["Listen",w.label+" is calling you"];
  if(air.active)return ["Listen","Wait for a gap"];
  const correction=air.pendingCorrection();
  if(!flight.goAroundDue&&correction?.answer)return ["Listen","Wait for "+w.label];
  if(!flight.goAroundDue&&correction)return ["Listen",correction.repeat?"Wait for the repeat":"Wait for the correction"];
  if(air.missed&&air.missed===air.lastOwn)return ["Your turn","Ask for the call again"];
  if(w.pending)return ["Listen","Wait for "+w.label];
  if(w.groundStop)return w.groundStop.prompt==="stopHelp"?["Hold","Tell Ground when ready to taxi"]:["Hold","Confirm you’re stopped or explain why you’re unable"];
  // Keep the weather shortcut in Help after a partial listen. The pilot
  // is back on frequency and can make a call without waiting for a loop.
  if(!w.observation.leftEarly&&offerWeather(w))return ["Weather",field.tower?"Listen to ATIS for the letter":"Check the wind on AWOS"];
  // A CTAF final call or a late landing clearance can coincide with
  // the requested go-around. Match the call currently shown in Help.
  if(flight.goAroundDue)return ["Your turn","Report the go-around"];
  const check=w.departureWatch,ground=w.pilot?.ground;
  if(taxiReportDue(ground))return ["Paused","Tell Ground when you’re ready"];
  const taxi=taxiQuestion(ground);
  if(taxi){
    if(taxi==="pilotTaxiOffer")return ["Your turn","Tell Ground if you’d like progressive taxi"];
    if(taxi==="pilotTaxiRepeat"||taxi==="pilotTaxiCrossRepeat")return ["Your turn","Tell Ground if you need a repeat"];
    if(taxi==="pilotTaxiCross")return ["Your turn","Tell Ground if you can cross"];
    if(taxi!=="pilotTaxiCopy"&&taxi!=="copyRoute")return ["Your turn","Tell Ground if you’re ready to taxi"];
  }
  if(ground?.instruction?.waiting&&ground.instruction.heard&&w.station==="ground")
    return ["Your turn","Read back the next taxi instruction"];
  if(need==="listen"&&check?.asked&&check.token===ground?.permission&&
      check.visit===w.com.visit&&!ground.motion&&w.station==="tower"){
    if(check.asked==="holdOnRunway")return ["Your turn","Confirm you’ll hold position"];
    if(check.asked==="readAssistance")return ["Your turn","Tell Tower if you need assistance"];
    if(check.asked==="pilotLineReady")return ["Your turn","Tell Tower if you’re ready to line up"];
    if(check.asked==="pilotMoving")return ["Your turn","Tell Tower if you’re ready to depart"];
  }
  const itemDue=readbackCue(w);
  if(itemDue)return ["Your turn",itemDue];
  // A controller and the pilot just addressed still share the same
  // exchange. Keep PTT available, but don’t invite a student to step
  // into the fraction of a second before the other pilot’s readback.
  if(w.now<air.gapUntil&&air.queue.some(q=>q.station===w.station&&!q.own&&q.priority>=7&&q.at<=air.gapUntil&&(!q.valid||q.valid())))
    return ["Listen","Wait for a gap"];
  if(canUpdatePosition(w))return ["Optional","Update your position"];
  if(need==="listen"&&!w.question&&flight.canSteer){
    if(w.navigation.mode==="home"||w.navigation.mode==="exit")return ["Returning","Report your position once inbound"];
    if(w.navigation.mode==="boundary")return ["Outside","Choose Return to start an inbound call"];
    if(w.navigation.mode==="manual")return ["Flying","Change heading or return when ready"];
    return ["Your choice","Keep flying or turn to cancel auto return"];
  }
  if(need==="listen"&&!w.question&&w.own.phase==="taxi")return ["Taxiing","Wait for the next stop"];
  if(need==="listen"&&!w.question)return ["Listen",field.tower?"Monitor "+w.label:"Monitor traffic"];
  let action=prompts[need];
  if(need==="taxiRead"){
    const r=w.surfaceRoute,item=r?.issued;
    if(item?.runwayChange)action="Read back the new departure runway";
    else if(item&&(item.wait||r.holdDue===item))action="Read back the hold point";
    else action=(item?.cross?"Read back the crossing":"Read back the route")+(item?.hold?" and hold point":"");
  }
  if(["bayExit","taxiLimit","limit"].includes(need)){
    const due=remainingTaxiPart(w);
    action=due==="route"?"Confirm the taxi route":due==="hold"?"Confirm the hold limit":"Read back route and hold point";
  }
  if(need==="entryWeather")action="Confirm the ATIS letter";
  if(need==="runupReady"&&!field.tower)action="Announce taxi from run-up";
  if(need==="switch")action=w.squawkAssigned?"Read back code and frequency":"Read back Tower’s frequency";
  if(need==="exit")action=w.exitTurn?"Read back exit and frequency":"Read back Ground’s frequency";
  if(need==="exitOnly")action=w.own.phase==="clear"?"Report clear to Tower":"Read back the exit";
  if(need==="toDeparture")action="Read back Departure’s frequency";
  if(need==="radarContact")action="Check in with Departure";
  if(need==="spot"&&w.northRamp)action="Confirm the north ramp by Alpha";
  if(need==="continue")action="Acknowledge and wait for landing clearance";
  if(need==="takeoff"&&w.askDeparture)action="Read back and give direction";
  if(need==="ramp")action=field.tower?"Request taxi":"Announce your taxi";
  if(need==="clear")action=field.tower?"Call Ground for taxi":"Report clear of the runway";
  if(need==="inbound")action=field.tower?"Call Tower with your position":"Announce your arrival";
  if(need==="departure"){
    if(!field.tower&&(w.ahead||w.blocked))return ["Listen","Check runway traffic"];
    const check=departureCheck(w);
    if(check?.ask==="askLocal")action="Staying in the pattern or departing?";
    else if(check?.ask==="readHoldPosition")action="Confirm the runway you’re holding short of";
    else if(check?.ask==="checkReady")action="Confirm readiness or ask for time";
    else action=field.tower?"Call Tower when ready":"Announce your departure";
  }
  if(!action){
    const h=flight.help();
    if(!h.example)return ["Listen",field.tower?"Monitor "+w.label:"Monitor traffic"];
    action=h.title;
  }
  return [w.repair?"Try again":"Your turn",action];
}

// A follow-up such as “Did you copy?” is not the clearance. Surface
// only a transmission actually received on this visit to this station.
export function lastInstruction(w){
  if(!w.field.tower||!w.com.onChannel||w.receivingWeather)return;
  const relevant=q=>q.own&&q.visit===w.com.visit&&q.station===w.tuned&&!q.cut&&!q.offset;
  const current=w.air.lastOwn;
  if(current){
    if(w.air.missed===current)return;
    // Prefer the latest complete repeat, including a changed traffic
    // report or a newly shortened address. A reminder has no such link.
    return w.air.received.findLast(q=>relevant(q)&&(q.serial===current.serial||
      q.repeatOf===current.serial&&q.serial!==w.air.active?.serial));
  }
  return w.air.received.findLast(relevant);
}

// Only offer a recovery the current controller will understand.
// In particular, “stand by” on a takeoff clearance can give up the
// departure slot. Never advertise that as extra copying time.
export function recoveryCalls(w,h){
  if(!w.field.tower||!w.com.onChannel||w.receivingWeather||!w.air.lastOwn||
      w.pending||w.done||["listen","tune"].includes(w.need))return [];
  if(w.air.missed===w.air.lastOwn)return [];
  const id=w.air.short?w.cs.abbrevSpoken:w.cs.fullSpoken;
  const choices=[];
  function suggest(title,words,act){
    const text=id+", "+words+".";
    if(text===h.example||text===h.alternative)return;
    const answer=w.preview(text);
    if(!answer.issue&&answer.act===act)choices.push({title,text});
  }
  suggest("Ask for a slower repeat","say again slowly","repeat");
  const item=w.surfaceRoute?.issued;
  if(w.need==="taxiRead"&&item&&!item.wait&&w.surfaceRoute.holdDue!==item){
    suggest("Ask for time to write","stand by","copyTime");
  }else if(w.need==="vector")suggest("Ask for time to copy","stand by","copyLater");
  // Give an uncertain pilot one way to verify the *current* limit.
  // The full readback is still due once the controller replies.
  const limit=w.need==="exitHold"?w.exitCrossing?.runway:["hold","groundHold"].includes(w.need)?w.field.rw:
    w.need==="backFirst"?w.field.ops.entry:w.need==="taxiRead"&&!item?.cross?item?.hold:null;
  if(limit){
    const check=/^\d/.test(limit)?"confirm hold short of Runway "+speakRunway(limit):"verify hold short instructions";
    suggest("Check the hold point",check,w.need==="hold"?"checkDeparture":"repeat");
  }
  if(w.field.parallel&&["via","proceed","taxiLimit","bayExit","last"].includes(w.need)&&
      /\brunway\b/i.test(w.air.lastOwn.text))
    suggest("Check the assigned runway","say again the runway","repeat");
  if(w.need==="exitCross"||w.need==="taxiRead"&&item?.cross)
    suggest("Check the crossing","verify the runway crossing","repeat");
  if(w.need==="takeoff")suggest("Check the clearance","verify takeoff clearance","checkDeparture");
  if(w.need==="lineup")suggest("Check the line-up instruction","verify line up and wait","checkDeparture");
  if(w.need==="land")suggest("Check the clearance","verify landing clearance","repeat");
  return choices;
}

// A partial call can open a conversation on the live radio. In
// rehearsal explain the follow-up, so "accepted" never implies that
// Ground has all it needs for a taxi clearance.
export function incompleteCheckIn(w,p){
  if(!w.field.tower||p.issue)return;
  if(p.act==="groundStart"&&!p.atRamp)
    return "Ground will ask where you are. Say “at the "+(w.northRamp?"north":"FBO")+" ramp.”";
  if(p.atis===false&&(["inbound","groundStart","taxiRequest"].includes(p.act)||
      p.act==="spot"&&!w.taxiPlan?.atis)){
    const name=p.act==="inbound"?"Tower":"Ground";
    return name+" will ask which ATIS you have. "+
      (w.observation.received?"Add “information "+w.weather.atisWord+".”":"Listen to ATIS and give the letter you hear.");
  }
}

export function firstCallTip(w){
  if(w.air.lastOwn||w.pending||w.receivingWeather||!w.com.onChannel)return "";
  if(w.calls){
    if(w.need!=="ramp"||w.repair||lastInstruction(w)?.key!=="ground.active")return "";
    const atis=w.observation.received||w.observation.leftEarly?"":"Listen to ATIS for the letter. ";
    return atis+"Ground told you which runway to expect. Wait for a taxi clearance before moving.";
  }
  if(!w.field.tower)return w.need==="ramp"?
    "You’re talking to nearby pilots on CTAF. Name the airport at both ends of the call.":
    "Give your callsign and say the airport name at the start and end.";
  if(w.need==="ramp"&&w.observation.leftEarly)return "You can call Ground now. Only give the ATIS letter if you have the current report.";
  if(w.need==="ramp")return w.observation.received?
    "“Information "+w.weather.atisWord+"” tells Ground which weather report you heard.":
    "Listen to ATIS for the weather and runways in use. Tell Ground the letter you heard.";
  if(w.need==="exitReport")return "Stay with Tower. Give your full callsign, runway exit and parking destination.";
  if(w.need==="clear"||w.need==="exitGround")return "Start with Ground and your full callsign. Include the runway and exit taxiway.";
  if(["departure","inbound","report"].includes(w.need))return "Start with Tower and your full callsign.";
  return "";
}

// Keep the reason for a correction visible at the mic, even with captions
// off. Never let a stale error outlive the turn or speak on behalf of ATC.
export function practiceHint(flight){
  const w=flight.world;
  if(flight.monitoring||w.done||w.incursion||w.runwayConflict||w.receivingWeather||!flight.com.onChannel||w.pending)return;
  if(w.need==="hold"&&w.air.lastOwn?.key==="tower.correctShort")
    return "Tower heard runway entry. Stay stopped. Read back “hold short” and Runway "+w.field.rw+".";
  if(w.northRamp&&w.own.phase==="ramp"&&w.need==="spot")
    return "You’re on the north ramp by Alpha. The FBO is across the field.";
  if(w.need==="departure"&&(w.blocked||w.ahead)&&!w.field.tower)return;
  const last=previousAttempt(w);
  if(last){
    const due=remainingTaxiPart(w);
    if(due==="route")return "Ground copied your hold at "+w.field.rw+".";
    if(due==="hold")return "Ground copied your route. Hold short of "+w.field.rw+".";
    return last.hint;
  }
  if(w.northRamp&&w.own.phase==="ramp"&&w.need==="ramp")
    return "Start at the north ramp by Alpha. You can request progressive taxi.";
  if(w.need==="released")return "No handoff to Departure. Acknowledge Tower, then choose your course.";
  if(w.need==="toDeparture")return "After the readback, tune Departure and report your altitude.";
  if(w.need==="inbound"&&w.entry?.returning){
    const where=Math.round(w.frame.range(w.own.p))+" NM "+w.entry.sector;
    return (w.returnPlan?"Full stop · ":"")+where+" · 2,500 ft MSL · "+(w.field.tower?"Give ATIS and intentions":w.entry.overhead?"Plan to overfly midfield":"Plan a 45° entry");
  }
}

// Compare only the student's last transmission on this visit. An old
// error must not follow a student through a handoff or a later clearance.
export function previousAttempt(w){
  if(!w.com.onChannel||w.done||w.receivingWeather)return;
  const q=w.air.received.findLast(q=>q.key==="pilot");
  if(!q?.hint||q.changed||q.visit!==w.com.visit||q.station!==w.tuned)return;
  const last=w.air.lastOwn;
  if(w.repair===q.hint||last?.key==="tower.correctShort"&&q.serial<last.serial&&w.need==="hold")return q;
}
