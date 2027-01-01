import {evaluateTransmission} from "../radio/js/evaluator.js?v=54a36a9c61";

// These holds already stop the simulated aircraft. A report of inability
// cannot start a taxi leg, grant a crossing or replace a runway readback.
const holds=new Set(["yieldGround","groundHold","surfaceHold","bayHold"]);
const prompts={
  stopReason:"hold position. Say reason unable.",
  stopConfirm:"hold position. Acknowledge with your call sign.",
  stopHelp:"hold position. Advise when ready for further taxi."
};

export function groundStop(w,text,voice){
  const {air,need,com,cs}=w,order=air.lastOwn;
  if(!holds.has(need)||w.pending||w.station!=="ground"||!w.field.tower||!com.onChannel||
     order?.station!=="ground"||air.missed===order||air.active===order||w.own.track)return;
  const stop=w.groundStop;
  const grade=evaluateTransmission(text,{callsign:true,requestRepeat:true},{
    callsign:cs,airport:w.airport,weather:w.weather,liveID:true,voice,includeBody:true,abbrevAllowed:air.short
  });
  const words=(grade.spoken||"").replace(/\baircraftid\b/g," ").replace(/\s+/g," ").trim();
  const station=w.field.short.toLowerCase()+" ground ";
  const reply=(words.startsWith(station)?words.slice(station.length):words.replace(/^ground /,"")).trim();
  const last=air.received.at(-1);
  const direct=!!stop&&stop.visit===com.visit&&last?.visit===com.visit&&!last.cut&&!last.offset&&
    last.serial===order.serial&&order.instruction==="ground."+stop.prompt&&w.now-last.time<30;
  // Only a refusal immediately answering the controller in an established
  // exchange may omit the ID. Never use this exception for an acknowledgment.
  const refusal=/^(?:negative|no|(?:i|we) (?:refuse|will not) (?:to )?(?:hold|stop))$/.test(reply);
  if(refusal&&(grade.passed||direct&&/^(?:no|negative)[.! ,]*$/i.test(text.trim()))){
    if(stop?.prompt==="stopHelp")return {act:"groundStopped"};
    return {act:"groundRefusal",consecutive:direct};
  }
  const identified=grade.passed||grade.spoken?.includes("aircraftid")&&
    grade.missingCritical?.length===1&&grade.missingCritical[0]==="Clarify conflicting instructions";
  if(!identified)return;
  if(/^(?:(?:we(?: re| are)?|i(?: m| am)?) )?(?:unable|can t comply|cannot comply|brake failure|lost (?:our |my )?brakes)\b/.test(reply)){
    return {act:"groundUnable",reason:/\b(?:brake|brakes|mechanical|traffic|lost|unsure|blocked|obstruction|confused|problem|failure)\b/.test(reply)};
  }
  if(!stop||!grade.passed)return;
  if(/^(?:(?:we re|we are|i am|i m|roger|affirmative) )?(?:stopped|holding|hold(?:ing)? (?:our |my |present |this )?position|holding here|staying put)$/.test(reply)||
     /^(?:brake failure|lost (?:our |my )?brakes|mechanical (?:issue|problem)|unsure of (?:our |my )?position|(?:we re |i m )?lost)$/.test(reply))
    return {act:"groundStopped"};
  if(/^(?:hold(?:ing)? position )?(?:request |need |would like )?(?:progressive(?: taxi)?(?: instructions)?|ready (?:for (?:further )?taxi|to (?:continue|taxi)|to continue taxi))$/.test(reply)){
    return {act:"groundResume",progressive:reply.includes("progressive")};
  }
}

export function handleGroundStop(w,p){
  if(!["groundUnable","groundStopped","groundRefusal","groundResume"].includes(p.act))return false;
  const need=w.need;
  const original=w.groundStop?.original||w.air.lastOwn.instruction;
  const count=p.act==="groundRefusal"?(p.consecutive?w.groundStop.count:0)+1:0;
  if(p.act==="groundResume"){
    w.groundStop=null;
    if(p.progressive)w.progressive=true;
    if(need==="yieldGround"){
      // Recheck actual traffic. Never reuse an old "give way to" target.
      w.expect("listen");
      w.taxiWait=true;
    }else w.order(original.slice("ground.".length),need);
    return true;
  }
  // A simulator stop criterion, not a claim that ATC counts refusals or
  // that an aircraft crossed a line. "Unable" never counts as a refusal.
  if(count>=3){
    w.finish("Ground hold not confirmed",true);
    w.done.deviation={station:"ground",
      reason:"Ground told you to hold position. You repeatedly declined the stop instruction without confirming you were stopped or reporting a problem.",
      advice:"Stay stopped. Read back the hold limit with your call sign. If you can’t comply, say “unable,” explain the problem and ask for help."};
    return true;
  }
  const prompt=count?"stopConfirm":p.act==="groundStopped"||p.reason?"stopHelp":"stopReason";
  const key="ground."+prompt;
  w.air.book.set(key,{...w.air.book.get("ground.again"),key,take:undefined,text:prompts[prompt]});
  w.order(prompt,need,{priority:9,delay:.3});
  w.groundStop={original,prompt,count,visit:w.com.visit};
  return true;
}
