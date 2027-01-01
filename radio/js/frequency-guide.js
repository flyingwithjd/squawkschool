import {entryCue} from "./frequency-arrivals.js?v=6e8716c287";
import {intention,clearedWords,turnSide} from "./frequency-pilot.js?v=6e8716c287";
import {finalReport} from "./frequency-position.js?v=6e8716c287";
import {localRunway} from "../data/frequency-calls.js?v=6e8716c287";

export const phaseLabels={
  entering:"Lining up",lined:"Stopped on runway",stopped:"Stopped on runway",braking:"Landing roll",low:"Low approach",
  inbound:"Inbound",straightIn:"Straight in",approaching:"Approaching",crossing:"Over midfield",
  teardrop:"Teardrop",entry:"45° entry",outside:"Outside the pattern",
  hold:"Holding short",ramp:"FBO ramp",ready:"Holding short",joining:"Taxiing",runup:"Run-up",
  taxi:"Taxiing",foxtrot:"Short of Foxtrot",mike:"Short of Mike",approach:"Approach",
  rolling:"Takeoff roll",climb:"Upwind",around:"Going around",outbound:"Departing",
  crosswind:"Crosswind",joiningDownwind:"Turning downwind",arriving:"45° entry",downwind:"Downwind",
  base:"Base",final:"Final",rollout:"Landing roll",clear:"Clear of runway",parking:"Taxi to ramp",
  parked:"Parked",request:"South of field",transit:"Inbound overhead",overhead:"Northbound"
};

export function objective(w){
  const f=w.field,p=w.own,ap=f.short,side=f.side,rw=localRunway(f);
  const full=w.cs.fullSpoken,call=w.air.short?w.cs.abbrevSpoken:full;
  const ctaf=words=>`${ap} traffic, ${full}, ${words}, ${ap}.`;
  const ack=words=>`${words}, ${call}.`;
  const tw=words=>`${call}, ${words}.`;
  const first=words=>`${ap} ${w.label}, ${full}, ${words}.`;
  const stage=(title,detail,example,alternative)=>({title,detail,example,alternative});
  const hold=`hold short of ${rw}`,lead=w.lead?.actor?.short||"traffic";
  const pattern=side+" downwind",intent=intention(w.plan);
  const straight=w.depart==="straight"?"straight out":w.depart+"bound";
  const ready=`holding short of ${rw} at ${f.hold}, ready for departure`;
  const report=`${w.frame.midfield(p.p)?"midfield ":""}${pattern} ${rw}`;
  const self=words=>f.tower?first(words):ctaf(words);
  const delayed=!!w.ahead||!!w.blocked;
  if(w.done)return stage(w.done.title,"Flight review");
  if(w.pending)return stage("Listen for "+w.label,"Keep the frequency clear for a reply to your aircraft.");
  if(w.gettingWeather)return stage("Check the ATIS","Use the letter on the briefing strip and call "+w.label+" back.",
    first("we have information "+w.weather.atisWord));
  const arrival=entryCue(w,{stage,first,ack,tw,ctaf,rw,pattern});
  if(arrival)return arrival;
  switch(w.need){
    case "ramp":return f.tower?
      stage("Call Ground for taxi","Give your location and ATIS. Ask for progressive taxi if you want one turn at a time.",
        first("at the FBO ramp with information "+w.weather.atisWord+", request taxi for departure"),
        first("at the FBO ramp with "+w.weather.atisWord+", request progressive taxi")):
      stage("Announce your taxi","Tell traffic where you’re starting, the runway and route.",
        ctaf("taxiing from the ramp to "+rw+" via Alpha"));
    case "atis":return stage("Confirm the ATIS","Check the current information letter on your briefing strip.",tw("we have information "+w.weather.atisWord));
    case "via":case "proceed":return stage("Read back the taxi route","Repeat the assigned runway and each taxiway in order.",
      ack(rw+", taxi via "+(f.taxiway||"Bravo")+", "+f.hold),tw("request progressive taxi"));
    case "limit":return stage("Read back the taxi limit","Give the runway, route and the point where you’ll stop.",
      ack(rw+", via "+(f.taxiway||"Bravo")+", hold short of "+f.exit),tw("request progressive taxi"));
    case "first":return stage("Acknowledge the first turn","Include where you’ll stop.",ack((f.apronHand||"left")+" on "+(f.taxiway||"Bravo")+", hold short of "+f.exit));
    case "yieldGround":return stage("Give way at "+f.exit,"Repeat the hold limit and remain stopped for the arrival.",ack("hold short of "+f.exit));
    case "second":return stage("Read back the next segment","Repeat your taxiway and the new limit.",ack("continue on "+(f.taxiway||"Bravo")+", hold short of "+f.hold));
    case "last":return stage("Read back the runway hold","Repeat the turn, hold instruction and runway.",ack((f.entryHand||"right")+" on "+f.hold+", "+hold));
    case "groundHold":return stage("Read back the runway hold","Stay behind the two solid lines. Ground will give you Tower’s frequency again.",ack(hold));
    case "switch":return w.squawkAssigned?
      stage("Read back code and frequency","Ground assigned a discrete code before the handoff.",ack("squawk four two six three, Tower one one eight point "+(f.metro?"three":"one"))):stage("Read back Tower’s frequency","Acknowledge the handoff before tuning.",ack("Tower one one eight point "+(f.metro?"three":"one")));
    case "tune":return stage("Switch to "+w.nextChannel,"Use the frequency switch, then check in with your full callsign.");
    case "departure":{
      if(f.tower)return stage("Call Tower when ready","Report where you’re holding. Choose your departure direction or request closed traffic.",
        first(ready+", northbound"),first(ready+", request "+side+" closed traffic"));
      if(delayed){
        const someone=w.ahead;
        return stage("Watch the runway","You’re holding short. You can ask a specific pilot for position, or listen until there’s room.",
          ctaf("holding short of "+rw+" at "+f.hold+" for traffic"),
          someone?ctaf(someone.actor.short+" on "+someone.phase+", say your position"):null);
      }
      return stage("Announce your departure","Scan for traffic first. Choose straight out or another circuit.",
        ctaf("departing "+rw+", straight out"),ctaf("departing "+rw+", staying in "+side+" traffic"));
    }
    case "direction":return stage("Give your departure plan","You can leave the area or stay in the pattern.",tw("we’ll be northbound"),tw("request "+side+" closed traffic"));
    case "hold":return stage("Read back the hold","Repeat “hold short” with the runway. Wait for a separate takeoff clearance.",ack(hold));
    case "lineup":return stage("Read back line up and wait","Enter the assigned runway, line up on the centerline and stop. Wait for separate takeoff clearance.",ack(rw+", line up and wait"),tw("unable, need a minute"));
    case "inPosition":return stage("Hold position","Stay stopped on the centerline and acknowledge Tower.",ack("holding position"));
    case "readyAgain":return stage("Advise when ready","Report ready from your position on the runway.",tw("in position "+rw+", ready for departure"));
    case "vfr":return stage("Acknowledge the code change","Tower is returning you to 1200. Stay on this frequency.",ack("squawk VFR"));
    case "takeoff":{
      if(w.askDeparture)return stage("Read back and give direction","Tower also asked which way you’ll depart.",ack(rw+", cleared for takeoff, we’ll be northbound"));
      const turn=turnSide(w,w.depart);
      const route=w.depart==="closed"?side+" closed traffic, ":turn?turn+" turnout, ":"";
      return stage("Read back takeoff clearance","Include the runway and any assigned turn. If you need time, tell Tower.",ack(route+rw+", cleared for takeoff"),tw("not ready, need a minute"));
    }
    case "extendUp":return stage("Acknowledge the extension","Stay on upwind until Tower calls your turn.",ack("extending upwind, you’ll call my crosswind"));
    case "cross":return stage("Acknowledge the turn","Repeat the turn and the next reporting point.",ack(side+" crosswind, will report midfield downwind"));
    case "reportNext":return stage("Confirm where to report","Listen for the requested position. Your next report comes later.",ack("will report midfield "+pattern));
    case "pattern":return stage("Acknowledge "+side+" traffic","Confirm the pattern and the next reporting point.",ack(side+" traffic, will report midfield downwind"));
    case "released":return stage("Acknowledge the change","Sign off with Tower.",ack("frequency change approved, good day"));
    case "crosswind":return stage("Announce crosswind","Tell other pilots where to look.",ctaf((w.frame.turningOntoLeg(p)?"turning ":"")+side+" crosswind "+rw));
    case "leaving":return stage("Announce leaving the pattern","Include your direction of flight.",ctaf("departing the pattern "+straight+", "+rw));
    case "report":return stage("Report "+pattern,f.tower?"You’re in the pattern. Request a full stop, touch and go, or the option.":"You’re established in the pattern. Choose a full stop or a touch and go.",
      self(report+", "+intent),self(report+(intent==="full stop"?", touch and go":", full stop")));
    case "intend":return stage("State your intentions","Tell Tower how you want to finish this approach.",tw("full stop"),tw("request touch and go"));
    case "traffic":return stage("Do you see the "+lead+"?","Report visual contact only if you see the aircraft. You can say you’re still looking.",
      tw("traffic in sight"),tw("negative contact"));
    case "follow":return stage("Read back the sequence","Acknowledge who you’re following. Listen for a landing clearance.",ack("number two, following the "+lead+", continuing "+rw),tw("lost sight of the traffic"));
    case "extend":return stage("Acknowledge the extension","Confirm who will call the base turn.",ack("extending "+pattern+", you’ll call my base"));
    case "continue":return stage("Acknowledge “continue”","You still need a landing clearance.",ack(rw+", continuing"));
    case "land":return stage("Read back your clearance","Include any turn, the runway and the kind of landing Tower authorized.",
      ack((w.short?"make short approach, ":w.callBase?"turning "+side+" base, ":"")+rw+", "+clearedWords(w.plan)),tw("going around"));
    case "base":case "final":{
      const leg=w.need==="base"?(w.frame.turningOntoLeg(p)?"turning ":"")+side+" base":"final";
      return stage("Announce "+(w.need==="base"?side+" base":"final"),"Include your runway and landing intentions. Go around if the approach isn’t working.",
        ctaf(leg+" "+rw+", "+intent),ctaf("going around "+rw+", staying in the pattern"));
    }
    case "go":return stage("Report the go-around","Fly the airplane first. Let the frequency know you’re going around.",
      f.tower?tw("going around, "+side+" traffic"):ctaf("going around "+rw+", staying in the pattern"));
    case "exit":return p.phase==="clear"&&w.exitTurn?
      stage("Read back the handoff","You’re clear at "+f.exit+". Confirm the Ground frequency before switching.",
        ack("clear at "+f.exit+", Ground one two one point "+(f.metro?"niner":"seven"))):
      stage("Read back the handoff","Repeat the exit if assigned, then the Ground frequency. Switch once clear.",
        ack((w.exitTurn?(f.ops?.hand||"right")+" at "+f.exit+", ":"")+"Ground one two one point "+(f.metro?"niner":"seven")));
    case "clear":return f.tower?
      stage("Call Ground for parking","Give your position clear of the runway and where you want to go.",first("clear of "+rw+" at "+f.exit+", taxi to the "+(f.metro?"north":"FBO")+" ramp")):
      stage("Report clear of the runway","You’re past the hold line. Tell traffic where you exited.",ctaf("clear of "+rw+" on "+f.exit));
    case "park":{
      const turns=f.ops&&w.air.lastOwn?.key.startsWith("ground.parkFirst");
      const lane=f.taxiway||"Bravo";
      return stage("Read back the route to parking",turns?"Repeat the turn onto "+lane+" and your destination.":"Include the assigned taxiway.",
        ack(turns?f.apronHand+" on "+lane+" to the FBO ramp":"to the FBO ramp via "+lane),f.ops&&!turns?tw("request progressive taxi"):undefined);
    }
  }
  if(w.question && p.phase===w.question.phase)return stage("Answer "+w.question.speaker,"Give your current position so the other pilot can plan.",
    ctaf(p.phase==="final"?finalReport(w.frame,p.p)+" "+rw:report));
  if(w.canChoose)return stage("Cleared for the option","Choose your maneuver now. Let Tower know early if you’ll need extra time on the runway.",tw("we’ll make this a "+intention(w.optionPlan)),tw("going around"));
  if(p.phase==="stopped"||p.phase==="braking")return stage("Stop and go","Stop on the runway before taking off again. Advise Tower or traffic of any delay.");
  if(p.phase==="low")return stage("Low approach","Stay airborne and continue in the pattern.");
  if(w.taxiWait||w.taxiQueue)return stage("Wait for traffic","Remain stopped until the way ahead is open.");
  if(p.phase==="entering"&&w.takingOff)return stage("Departing "+rw,f.tower?
    "Tower cleared you for takeoff. Listen for your next instruction.":
    "You announced your departure. Keep watching and listening for other traffic.");
  if(p.phase==="entering")return stage("Line up and wait","Stop on the runway centerline and wait for a separate takeoff clearance.");
  if(p.phase==="lined")return stage("Wait on the centerline","You’re stopped on the runway. Listen for takeoff clearance. Verify with Tower if unsure.",tw("in position "+rw+", verify takeoff clearance"));
  if(w.waiting)return stage("Hold short","Tower will call when there’s room. Stay behind the line.");
  if(p.phase==="taxi"||p.phase==="parking")return stage("Monitor "+w.label,"Follow the taxi route and watch for traffic.");
  if(w.extending)return stage("Stay on downwind","Tower will call your base. Keep watching the traffic ahead.");
  if(w.following)return stage("Follow the "+lead,"Keep the airplane in sight and listen for Tower.",tw("lost sight of the traffic"));
  if(w.continuing&&!w.accepted)return stage("Listen for landing clearance","“Continue” alone doesn’t authorize a landing.",tw("say again"));
  if(["downwind","base","final"].includes(p.phase)){
    if(f.tower){
      const change=w.plan==="full"?"touch and go":"full stop";
      return stage("Monitor Tower",w.accepted?"You have a "+intent+" clearance. You can request a change or go around.":"Listen for your callsign.",
        tw("request "+change),tw("going around"));
    }
    return stage("Scan for traffic",p.phase==="downwind"?"Announce the next leg as you turn. You can extend for spacing.":"Watch the runway. Go around if needed.",
      ctaf(p.phase==="downwind"?"extending "+pattern+" "+rw+" for traffic":"going around "+rw));
  }
  return stage("Monitor "+w.label,"The airplane is moving. Listen for traffic and your next call.");
}
