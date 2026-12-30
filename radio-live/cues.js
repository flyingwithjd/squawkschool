import {transitionCue,transitionRequest} from "./transition.js?v=352907c997";
import {localRunway} from "../radio/data/frequency-calls.js?v=352907c997";
import {radarCue} from "./radar.js?v=352907c997";
import {trafficCue} from "./advisory.js?v=352907c997";
import {ctafUpdate,ctafSpacing,trafficName} from "./ctaf.js?v=352907c997";
import {queueCue} from "./departure-queue.js?v=352907c997";
import {towerCue} from "./tower.js?v=352907c997";
import {radarName} from "./radar-lines.js?v=352907c997";

// Only Help displays an example. The radio evaluator knows the
// current clearance, never the example or the original goal.
export function liveCue(flight){
  const w=flight.world,f=w.field,n=w.need;
  if(w.pending||w.gettingWeather||w.done)return;
  const rw=localRunway(f),full=w.cs.fullSpoken,call=w.air.short?w.cs.abbrevSpoken:full;
  const name=w.station==="departure"?radarName:f.short+" "+w.label;
  const first=s=>f.tower?`${name}, ${full}, ${s}.`:`${f.short} traffic, ${full}, ${s}, ${f.short}.`;
  const ack=s=>`${s}, ${call}.`;
  const ask=s=>`${call}, ${s}.`;
  const cue=(title,detail,example,alternative)=>({title,detail,example,alternative});
  const helpers={cue,first,ask,ack,rw};
  if(w.own.phase==="returning"&&n==="listen")return cue("Turning back to "+f.short,w.returnHandoff?"You’re heading home. Keep monitoring Departure for your handoff.":"You’re outside the pattern. Wait until you’re inbound, then report your position, altitude and plans.");
  if(w.outsideUntil)return cue("Remain outside","Keep monitoring Tower. You’ll hear from the controller when there’s an opening.");
  const radar=radarCue(w,helpers)||transitionCue(flight,helpers);
  if(radar)return radar;
  const position=ctafUpdate(w);
  if(position)return cue("Optional position update",
    "If it helps other pilots, give your distance and direction again. Wait for a gap. You can also keep listening until the next report.",position);
  const tw=queueCue(w,helpers)||trafficCue(w,helpers)||towerCue(w,helpers);
  if(tw)return tw;
  const taxi=rw+", taxi via "+f.taxiway+", "+f.hold;
  switch(n){
    case "outsideAck":return cue("Stay outside the Delta","Read back the restriction. Tower will call you for entry.",ack("remaining outside the Delta"));
    case "spot":return cue("Give your position","Tell Ground which ramp you’re on.",ask("on the FBO ramp"));
    case "bayQuery":case "bayConfirm":return cue("Need a run-up?","Request the bay to stop and do your checks. If they’re already complete, say so.",
      ask("affirmative, we need a run-up"),ask("negative, run-up complete, ready to go"));
    case "groundPlan":{
      const stay="staying in the pattern",dir=(flight.mission.away?flight.config.direction:"north");
      const leave=dir==="straight"?"straight out":dir+"bound";
      const detail=w.taxiOnly&&!f.metro?"Tell Ground where you plan to fly. This exercise ends at the hold line.":
        "Ground is planning the sequence. Tower will still need your departure request.";
      return cue("Give your departure plan",detail,
        ask(flight.mission.away?leave:stay),ask(flight.mission.away?stay:leave));
    }
    case "bay":return cue("Taxi to the run-up area","Read back the route. Stop in the bay and check in before moving on.",ack(f.taxiway+" to the run-up area"));
    case "runupReady":return f.tower?cue("Report when ready","You’re stopped in the run-up area. Tell Ground when you’re done, or ask for more time.",
      ask("run-up complete, ready to taxi"),ask("we need another minute")):
      cue("Leave the run-up area","Announce the route to the runway and check for other aircraft.",first("taxiing from the run-up area via Alpha to "+rw));
    case "bayExit":case "taxiLimit":return cue("Read back the hold limit","Include both taxiways and the runway you’ll hold short of.",
      ack(taxi+", hold short of "+rw),ask("request progressive taxi"));
    case "bayHold":case "surfaceHold":{
      const where=w.own.phase==="ramp"?"on the ramp":w.own.phase==="runup"?"in the run-up area":"on "+f.exit;
      return cue("Hold position","Stay "+where+". Ground will call you back when traffic is clear.",ack("holding position "+where));
    }
    case "parkingChoice":return cue("Park or go again?","Let Ground know which way to send you.",ask(f.metro?"to the north ramp":"to the FBO ramp"),ask("request taxi back for departure"));
    case "taxiBack":return cue("Taxi back to the runway","Repeat both taxiways and the runway. You’ll stop at the hold line for a fresh clearance.",
      ack(rw+", taxi back via "+f.taxiway+", "+f.hold),w.free&&f.id==="KSQM"?ask("request progressive taxi"):undefined);
    case "backFirst":return cue("Read back the first turn","Stop on "+f.taxiway+" before "+f.hold+". Wait for Ground to give you the next turn.",
      ack(f.entryHand+" on "+f.taxiway+", hold short of "+f.hold));
  }
}

// A small, optional discovery list. Build it only when Help opens. Hide
// examples that no longer make sense for this pilot, channel or traffic.
export function moreCalls(flight,current,offered=[]){
  const w=flight.world,f=w.field,n=w.need,p=w.own.phase;
  if(!w.com.onChannel||w.air.missed&&w.air.missed===w.air.lastOwn)return [];
  if(!w.free&&!flight.mission.radar||w.pending||w.receivingWeather||w.gettingWeather||w.done||n==="tune")return [];
  const name=w.station==="departure"?radarName:f.short+" "+w.label;
  const id=w.air.short?w.cs.abbrevSpoken:w.cs.fullSpoken;
  const first=s=>f.tower?`${name}, ${w.cs.fullSpoken}, ${s}.`:`${f.short} traffic, ${w.cs.fullSpoken}, ${s}, ${f.short}.`;
  const ask=s=>id+", "+s+".";
  const examples=[];
  if(w.station==="departure"){
    if(n==="vector")examples.push(ask("stand by"),ask("unable due to clouds, request three thousand"));
    if(n==="listen"&&w.radar?.started&&!w.returning&&!w.radar.resuming&&!w.radar.past){
      examples.push(ask("request heading "+(w.radar.heading===340?"zero one zero":"three four zero")),
        ask(w.radar.altitude<4000?"request higher":"request lower"),ask("request resume own navigation"));
    }
    if(n==="radarLevel"||n==="altitudeCheck")examples.push(ask("request return to "+f.short+" for landing"));
  }else if(f.tower){
    const askRunway=use=>{
      const heard=w.air.received.some(q=>q.key===w.station+".active"&&q.own&&!q.cut&&!q.offset&&q.time>w.now-120);
      if(!heard)examples.push(first("which runway should I expect for "+use).replace(/\.$/,"?"));
    };
    if(n==="ramp"){
      const at="at the "+(w.northRamp?"north":"FBO")+" ramp with "+w.weather.atisWord+", ";
      examples.push(first(at+"request taxi to the run-up area"),first(at+"request progressive taxi"));
      askRunway("departure");
      examples.push(first("radio check"));
    }
    if(n==="inbound"){
      examples.push(transitionRequest(w,first));
      if(!w.observation.received)askRunway("landing");
    }
    if(p==="hold"&&n==="listen"&&w.waiting&&!w.standby&&
        (w.departureReplyAt==null||w.now-w.departureReplyAt>=35))
      examples.push(ask("what number are we for departure").replace(/\.$/,"?"),ask("how long is the delay").replace(/\.$/,"?"));
    if(n==="departure")examples.push(first("holding short of "+localRunway(f)+" at "+f.hold+", ready to go, westbound"),first("radio check"));
    if(n==="report")examples.push(first(f.side+" downwind "+localRunway(f)+", request the option"));
    if(n==="listen"&&w.plan==="tng"&&w.accepted)examples.push(ask("request eastbound departure after the touch and go"));
    if(["climb","crosswind","joiningDownwind"].includes(p)&&!w.radar)examples.push(ask("request westbound departure"));
    if(["departure","inbound","ramp","report"].includes(n)||n==="listen"&&w.accepted)
      examples.push(first("wind check"),first("say altimeter"));
  }else{
    const spacing=ctafSpacing(w);
    if(spacing)examples.push(spacing);
    const a=[...w.planes.values()].find(t=>["base","final","downwind"].includes(t.phase));
    if(a){
      const target=trafficName(a)+" on "+a.phase+", ";
      // Ask a specific pilot if we haven't heard their runway. Skip
      // the suggestion when they just broadcast that information.
      const heard=w.air.received.some(q=>q.actor===a.id&&q.time>w.now-30&&!q.cut&&/\brunway\b/i.test(q.text));
      if(!heard&&["ramp","inbound","departure"].includes(n))
        examples.push(first(target+"which runway are you landing on").replace(" on,"," on?"));
      examples.push(first(target+"say intentions"),first(target+"say position"));
    }
    if(n==="ramp")examples.push(first("radio check"));
    if(p==="downwind"&&w.reported)examples.push(first("extending "+f.side+" downwind "+localRunway(f)+" for spacing"));
    if(n==="report")examples.push(first(f.side+" downwind "+localRunway(f)+", touch and go, then departing eastbound"));
  }
  if(f.tower&&w.air.lastOwn)examples.push(ask("say again slowly"));
  // Don’t list a duplicate of a recovery already in Help. A shortened
  // weather acknowledgement can express the same request as the example.
  const exclude=new Set([current.example,current.alternative,...offered].filter(Boolean)
    .map(t=>t.replace(/ with information /i," with ")));
  return examples.filter(t=>!exclude.has(t.replace(/ with information /i," with "))&&!w.preview(t).issue).slice(0,3);
}
