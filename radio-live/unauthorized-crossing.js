import {evaluateTransmission} from "../radio/js/evaluator.js?v=3f6b64518b";
import {pilotPhrases} from "../radio/js/pilot-meaning.js?v=3f6b64518b";
import {runwayHolds} from "./fields.js?v=3f6b64518b";
import {lastInstruction} from "./guidance.js?v=3f6b64518b";
import {taxiName} from "./runways.js?v=3f6b64518b";
import {stopForViolation} from "./safety-stop.js?v=3f6b64518b";

// Use the next actual stop, not the departure runway or a subsequent
// crossing elsewhere on the route. A crossing clearance reserves its
// runway before the first syllable, through the entire crossing.
function boundary(w){
  const r=w.surfaceRoute,a=w.own,x=w.exitCrossing;
  // At a departure end the aircraft is stopped on the entry taxiway.
  // Ground is still handling the handoff. Only a fully identified report
  // naming the actual runway can turn that exchange into an incursion.
  if(w.station==="ground"&&a.phase==="hold"&&!a.track&&["switch","groundHold"].includes(w.need)){
    const {hold}=w.frame;
    if(Math.hypot(hold.u-a.p.u,hold.v-a.p.v)<.5)
      return {handoff:true,runway:w.field.rw,letter:w.field.ops.entry};
    return;
  }
  if(!w.field.metro||!r||!w.northRamp||r.reserved||w.need==="exitCross")return;
  const at=r.at,leg=r.legs[at],tower=w.station==="tower";
  if(!leg||tower&&(!x||x.crossed))return;
  let stop,cross,direct=false;
  if(a.phase==="junction"&&leg.cross&&!r.moving){
    direct=!tower&&w.need==="taxiRead"&&r.issued?.wait&&r.issued.hold===leg.cross;
    const waiting=w.need==="listen"&&(tower?x.waiting:r.waiting===leg.cross);
    if(!direct&&!waiting)return;
    stop=r.legs[at-1];cross=leg;
  }else{
    // The exit onto Bravo comes with a separate hold instruction from
    // Tower. While taxiing, only the current final leg may overrun its
    // stop. Never skip a turn, an earlier crossing, or a ramp readback.
    direct=tower&&a.phase==="clear"&&w.need==="exitHold"&&at===0;
    const approaching=a.phase==="taxi"&&w.need==="listen"&&r.moving&&r.until===at+1;
    if(!direct&&!approaching)return;
    stop=leg;cross=r.legs[at+1];
  }
  const runway=cross?.cross,letter=cross?.letter;
  if(!runway||runway!==stop?.hold||letter!==stop.letter||tower&&x.runway!==runway)return;
  const bar=w.frame.toChart(stop.stop);
  const marking=runwayHolds.find(m=>m.twy===letter&&[m.strip.id,m.strip.opposite].includes(runway)&&
    Math.hypot(m.u-bar.u,m.v-bar.v)<16);
  if(!marking)return;
  return {marking,runway,letter,direct};
}

function declaresCrossing(w,text,voice,{runway,letter,direct,handoff}){
  if(typeof text!=="string"||/[?？]|\b(?:aircraftid|correction|disregard|not|no|negative|unable|request|confirm|verify|hold|holding)\b/i.test(text))return false;
  const grade=evaluateTransmission(text,{callsign:true},{
    callsign:w.cs,airport:w.airport,weather:w.weather,liveID:true,voice,
    includeBody:true,abbrevAllowed:w.air.short
  });
  let line=pilotPhrases(grade.digits||"");
  // A direct response can omit the ID. Between turns the pilot must
  // positively identify this aircraft. Preserve other pilots' words.
  if(!grade.passed||!line.includes("aircraftid")){
    if(!direct||line.includes("aircraftid")||grade.missingCritical.length!==1)return false;
  }
  const station=w.station+" ",prefix=w.field.short.toLowerCase()+" "+station;
  if(line.startsWith(prefix))line=line.slice(prefix.length);
  else if(line.startsWith(station))line=line.slice(station.length);
  line=line.replace(/^(?:roger|affirmative) /,"").replace(/ (?:over|sir)$/,"");
  if(line.startsWith("aircraftid "))line=line.replace(/^aircraftid (?:is )?/,"");
  else line=line.replace(/ aircraftid$/,"");
  line=line.replace(/^(?:roger|affirmative) /,"");
  const via=line.match(/\b(?:at|on|via) (?:taxiway )?([a-z]+)\b/);
  if(via){
    if(![letter.toLowerCase(),taxiName[letter].toLowerCase()].includes(via[1]))return false;
    line=line.replace(via[0],"").replace(/ +/g," ").trim();
  }
  line=line.replace(/^(?:we (?:re|are|will|ll)|i (?:am|m|will|ll)) /,"");
  const named=line.match(/\b(?:the )?(?:runway )?(\d{1,2}) ?(left|right|center|[lrc])?\b/);
  if(handoff&&!named)return false;
  if(named){
    const number=String(+named[1])+(named[2]?.[0].toUpperCase()||"");
    if(number!==runway)return false;
    line=line.replace(named[0],"runway");
  }
  line=line.replace(/^now /,"").replace(/ (?:now|anyway)$/,"")
    .replace(/\bthe (?:active )?runway\b/,"runway");
  // Extra words deliberately fail, including conditional permission,
  // other traffic, questions, and mixed or attempted route readbacks.
  return /^(?:cross(?:ing)?|cleared to cross|enter(?:ing)?|taking|taxi(?:ing)? (?:onto|across)|going across) runway$/.test(line)||
    direct&&line==="crossing";
}

export function crossingViolation(w,text,voice=false){
  if(!w.free||!w.field.tower||w.incursion||w.done||w.pending||w.receivingWeather||w.air.active||
      !w.com.onChannel||w.air.tuned!==w.station||!["tower","ground"].includes(w.station))return;
  // A long transmission can span a turn, or even the arrival of the
  // crossing reservation. Never move on the strength of a stale report.
  const key=w.air.atKey;
  if(key&&(key.need!==w.need||key.own.phase!==w.own.phase||
      key.surfaceRoute?.at!==w.surfaceRoute?.at))return;
  const limit=boundary(w);
  if(!limit||!lastInstruction(w)||!declaresCrossing(w,text,voice,limit))return;
  const {letter,runway}=limit;
  return {issue:true,incursion:"crossing",letter,runway,
    hint:"Hold short of Runway "+runway+" at "+taxiName[letter]+". Wait for explicit clearance to cross."};
}

export function startUnauthorizedCrossing(w,parsed){
  const {incursion:event,own,frame,surfaceRoute:r}=w;
  const {marking,handoff}=boundary(w),{runway,letter}=parsed;
  const via=taxiName[letter],name="Runway "+runway;
  event.runway=runway;
  event.title="Runway incursion";
  event.cue="Crossing without clearance";
  event.position="Crossing hold line";
  event.reason="You crossed the hold line for "+name+" at "+via+" without a crossing clearance.";
  event.advice="Stop before the two solid yellow lines. Wait for explicit clearance to cross "+name+" at "+via+". If unsure, ask the controller to confirm.";
  // Stop just beyond the painted bar. The centerline and all other
  // aircraft's runway reservations stay intact, even on a busy strip.
  let stop;
  if(handoff){
    // In runway-relative coordinates either side can face the runway.
    const side=Math.sign(own.p.v-frame.center);
    stop={u:frame.hold.u,v:frame.center+side*18,ft:0};
  }else{
    const {axis,at}=marking.strip;
    const end={u:marking.u,v:marking.v,ft:0};
    end[axis]=at+marking.side*(marking.dist-6);
    stop=frame.fromChart(end);
  }
  const track=own.track;
  const path=track?track.path.points.filter(p=>p.d>track.distance):[];
  path.push(stop);
  let distance=0,previous=own.p;
  for(const p of path){
    distance+=Math.hypot(p.u-previous.u,p.v-previous.v);
    previous=p;
  }
  // Cancel Ground's polling at the stop. Tower's equivalent captures
  // the exit object by reference, so detach that timer as well.
  if(r){r.waiting=null;r.moving=false;}
  if(w.exitCrossing?.waiting)w.exitCrossing={...w.exitCrossing,waiting:false};
  const duration=Math.max(3.2,distance/8.1);
  own.move("incursion",path,duration,()=>{event.stopped=w.now;w.changed();},track?"brake":"align");
  stopForViolation(w,Math.max(.3,duration-2));
}
