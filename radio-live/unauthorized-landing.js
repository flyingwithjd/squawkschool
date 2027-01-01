import {evaluateTransmission} from "../radio/js/evaluator.js?v=3f6b64518b";
import {pilotPhrases} from "../radio/js/pilot-meaning.js?v=3f6b64518b";
import {point} from "../radio/js/frequency-motion.js?v=3f6b64518b";
import {lastInstruction} from "./guidance.js?v=3f6b64518b";

// Keep the detector separate from grading. A false readback, a request,
// a report on final and "landing clearance not issued" aren't movement.
// Only accept a complete declaration by this pilot for this runway.
export function landingReport(w,text,voice,go){
  if(typeof text!=="string"||!text.trim()||
    /[?？]|\b(?:aircraftid|correction|disregard|request|confirm|verify|unable|mayday|emergency)\b/i.test(text))return false;
  const grade=evaluateTransmission(text,{callsign:true},{
    callsign:w.cs,airport:w.airport,weather:w.weather,liveID:true,voice,
    includeBody:true,abbrevAllowed:w.air.short
  });
  // Some explicit refusals contain two incompatible instructions by
  // definition. Do not relax the ID requirement for that exception.
  const refusal=go&&grade.missingCritical?.length===1&&grade.missingCritical[0]==="Clarify conflicting instructions";
  if(!grade.passed&&!refusal)return false;
  let line=pilotPhrases(grade.digits||"");
  const prefix=w.field.short.toLowerCase()+" tower ";
  line=(line.startsWith(prefix)?line.slice(prefix.length):line.replace(/^tower /,"")).trim();
  if(line.startsWith("aircraftid "))line=line.replace(/^aircraftid (?:is )?/,"");
  else if(line.endsWith(" aircraftid"))line=line.replace(/ aircraftid$/,"");
  else return false;
  // Voice normalization may turn “won't” into “1 t” and “refuse to”
  // into “refuse 2”. Resolve these only as part of an explicit refusal.
  if(go){
    if(/\bwon['’]t\b/i.test(text))line=line.replace(/\b1 t go around\b/,"won t go around");
    if(/\brefus(?:e|ing) to\b/i.test(text))line=line.replace(/\brefus(?:e|ing) 2 go around\b/,"will not go around");
  }
  const named=line.match(/\b(?:runway )?(\d{1,2}) ?(left|right|center|[lrc])?\b/);
  if(named){
    if(String(+named[1])+(named[2]?.[0].toUpperCase()||"")!==w.field.rw)return false;
    line=line.replace(named[0],"runway");
  }
  if(go){
    // “Negative, going around” acknowledges the go-around. Only an
    // affirmative report of landing can turn "negative" into a refusal.
    line=line.replace(/^negative (?=we |i |not go around)/,"");
    const refused=line.match(/^(?:(?:we|i) (?:will not|won t|are not|am not|re not|m not) |not )go around(?: |$)/);
    if(refused){
      line=line.slice(refused[0].length);
      if(!line)return true;
    }
  }
  const self=/^(?:we (?:are|re)|i (?:am|m)) /;
  const firstPerson=self.test(line);
  line=line.replace(self,"");
  const present=/\b(?:anyway|regardless|now|without (?:a |the )?(?:landing )?clearance)\b/.test(line);
  // Adverbs can precede or follow the named runway. Keep all other
  // words so that a request or a conditional cannot trigger a failure.
  line=line.replace(/^now /,"").replace(/ (?:anyway|regardless|now|without (?:a |the )?(?:landing )?clearance)$/,"")
    .replace(/ (?:on )?(?:the )?runway$/,"")
    .replace(/ (?:anyway|regardless|now)$/,"");
  if(/^(?:touching down|landing)$/.test(line))return !!named||present||go||firstPerson||line==="touching down";
  return (present||go)&&/^(?:(?:we|i) (?:will|ll) land|going to land|continuing to land)$/.test(line);
}

export function landingViolation(w,text,voice=false){
  if(!w.free||!w.field.tower||w.station!=="tower"||w.air.tuned!=="tower"||!w.com?.onChannel||
     w.incursion||w.done||w.receivingWeather||w.pending||w.air.active||w.accepted||w.need==="land"||
     w.slot==="own"||w.runway==="own")return;
  const {own,air}=w;
  const go=own.phase==="around"&&w.need==="go"&&!w.goReported;
  if(go){
    // The simulator already starts climbing as it issues this instruction.
    // Never count a cut call, a voluntary go-around or a missed readback.
    if(!["tower.go","tower.goSpacing"].includes(air.lastOwn?.instruction)||!lastInstruction(w))return;
  }else{
    if(own.phase!=="final"||!["oneFinal","continue","listen"].includes(w.need)||
       w.frame.finalMiles(own.p)>1.01||own.p.u<=w.frame.touch)return;
  }
  if(!landingReport(w,text,voice,go))return;
  return {issue:true,incursion:"landing",hint:go?
    "Tower instructed a go-around. Continue the climb and acknowledge the instruction.":
    "Tower hasn’t cleared you to land on Runway "+w.field.rw+". Go around if you don’t have clearance."};
}

export function startUnauthorizedLanding(w){
  const {incursion:e,own,frame}=w;
  const go=own.phase==="around";
  e.cue=go?"Go-around instruction declined":"Landing without clearance";
  e.title=e.cue;
  e.advice=go?"Go around promptly when instructed. Fly the airplane first, then acknowledge Tower and follow any assigned pattern instructions.":
    "Wait for explicit landing clearance from Tower. Ask Tower to confirm if you’re unsure. Go around if you have no clearance or Tower directs you to.";
  const stopped=()=>{e.stopped=w.now;w.changed();};
  if(go){
    // This is an explicit refusal of a received instruction. Keep the
    // climb continuous instead of diving back to a passed threshold.
    w.expect("listen");
    e.position="Going around";
    e.reason="You declined Tower’s go-around instruction. The trainer kept the aircraft climbing.";
    e.warning=w.now;
    w.after(2,stopped);
    return;
  }
  function avoidConflict(){
    // Never take another aircraft’s runway or reservation. The normal
    // go-around gives this pilot a chance to acknowledge and rejoin.
    w.incursion=null;
    w.goAround("conflict");
  }
  if(w.runway||w.slot){avoidConflict();return;}
  w.order("goSpacing","listen",{priority:10,delay:.3,end:()=>{e.warning=w.now;}});
  e.position="Short final";
  e.reason="You landed on Runway "+e.runway+" without clearance from Tower.";
  // Leave time to hear the full instruction and transmit the go-around
  // even when the original call ended near the threshold.
  const seconds=Math.max(14,(own.p.u-frame.touch)/frame.nm*13);
  // Fly the remaining glide path and brake on the pavement. Bypass the
  // normal touchdown callback, which assumes a cleared landing or option.
  own.move("final",frame.finalFrom(own.p),seconds,()=>{
    if(w.runway||w.slot){avoidConflict();return;}
    w.runway=own.id;
    e.position="Slowing";
    own.move("incursion",[point(frame.touch-115,frame.center)],4.5,()=>{
      e.position="Stopped";
      stopped();
    },"brake");
  });
}
