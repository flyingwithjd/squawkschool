// A clearance, its readback and the physical movement are three separate
// events. A check-in must never replace the instruction, start a roll, or
// survive the aircraft moving, a different clearance or a frequency change.
import {evaluateTransmission} from "../radio/js/evaluator.js?v=6e8716c287";
import {readPilot} from "../radio/js/frequency-pilot.js?v=6e8716c287";

const affirmative=/^(?:affirmative|affirm|yes|yes sir|roger|copy|copied|we copied|i copied|we got it|got it|wilco|ready|ready to (?:go|line up)|ready for departure)$/;
const negative=/^(?:negative|no|no sir|nope|negative copy|didn t copy|did not copy|no copy|we missed it|i missed it)$/;
const delay=/^(?:(?:negative|no|unable) )?(?:stand ?by|unable(?: (?:right )?now| to (?:line up|depart|move|comply))?|(?:(?:we re|i m|we are|i am) )?not (?:quite )?ready(?: yet| to (?:go|line up)| for departure)?|(?:we |i )?(?:need|request|requesting)(?: a| another| some| one| a little| a bit)? (?:time|more time|moment|minute|second|delay)|(?:give (?:me|us)|hold on) (?:a|one) (?:moment|minute|second))$/;
const assistance=/^(?:(?:affirmative|yes) )?(?:(?:i |we )?(?:need|request|requesting|could use) (?:some |your |a little )?(?:help|assistance)|help|can you help (?:me|us)|(?:can|could) (?:i|we) get (?:some )?(?:help|assistance)|(?:we re|i m|we are|i am) having (?:trouble|a problem))$/;
const decline=/^(?:negative |no )?(?:no (?:help|assistance)(?: needed|required)?|no thanks|we re (?:good|fine|okay)|i m (?:good|fine|okay)|(?:we |i )?(?:don t|do not) need (?:any )?(?:help|assistance))$/;
const ready=/^(?:(?:yes|affirmative|negative|no) )?(?:(?:we re|i m|we are|i am) )?ready(?: to (?:go|line up)| for departure)?$/;
const query=/\b(?:confirm|verify|are we|am i|may i|may we|can we|can i|could we|could i|do (?:we|i) have|did you|did we|have (?:we|i) been|do you (?:still )?want (?:us|me) to|waiting (?:on|for) (?:us|me)|checking (?:our |my )?(?:status|clearance))\b/;
const roll=/\b(?:take ?off|go|roll|depart|departure clearance)\b/;
const clarify=/^(?:say (?:that )?again|repeat|negative copy|no copy|(?:we |i )?(?:didn t|did not) (?:copy|get|catch|hear)(?: (?:that|it|the clearance))?|(?:we |i )?missed (?:it|that|the clearance))$/;

function target(w){
  const g=w.pilot?.ground;
  const stoppedOnEntry=w.own.phase==="entering"&&g?.paused?.entry&&g.inside&&w.runway==="own";
  if(!w.free||!w.field.tower||w.done||w.incursion||w.pending||w.station!=="tower"||
    !w.com?.onChannel||w.own.track||!stoppedOnEntry&&!["hold","lined"].includes(w.own.phase))return;
  if(g?.motion||g?.alert||g?.paused&&!g.paused.entry||g?.forced)return;
  if(["takeoff","lineup","hold","inPosition"].includes(w.need)){
    const q=w.air.lastOwn;
    // Tuning back after a clipped clearance is precisely when a copy
    // check helps. The question doesn't restore the missing words.
    if(q?.station!=="tower")return;
    if((w.need==="takeoff"||w.need==="lineup")&&w.slot!=="own")return;
    return q;
  }
  if(g?.permission&&w.need==="listen"&&g.entryAllowed()&&!w.standby&&!w.waiting)
    return g.permission;
}
function current(w,s){
  return s&&s.token===target(w)&&s.visit===w.com.visit&&s.phase===w.own.phase&&s.need===w.need;
}
function suspend(w){
  const g=w.pilot?.ground;
  const takeoff=w.need==="takeoff"||g?.permission?.kind==="takeoff";
  if(g){g.permission=null;g.clearSelection();}
  w.waiting=false;
  w.standby=true;
  w.askDeparture=false;
  w.readyAt=Infinity;
  const occupied=w.own.phase==="lined"||w.own.phase==="entering"&&g?.inside;
  if(occupied){
    // This aircraft is occupying the runway until it actually vacates.
    if(g?.paused?.entry){g.paused.held=true;g.paused.roll=false;}
    w.order(takeoff?"cancelInPosition":"notReady","inPosition",{priority:9,delay:.3});
  }else{
    if(g?.paused?.entry)g.paused=null;
    w.release();
    w.depart=null;
    w.order(takeoff?"cancel":"cancelLineUp","hold",{priority:9,delay:.3});
  }
  w.note("Departure on hold",occupied?
    "Hold position on the runway. Tell Tower when ready and wait for a new clearance.":
    "Remain behind the hold line. Read back the hold, then make a fresh readiness call.");
  w.departureWatch=null;
}

export function monitorDeparture(w){
  const token=target(w);
  if(!token){w.departureWatch=null;return;}
  const air=w.air,phase=w.own.phase,need=w.need;
  let s=w.departureWatch;
  if(!current(w,s))s=w.departureWatch={token,phase,need,visit:w.com.visit,start:w.now,stage:0};
  // Give the student a genuine gap after each transmission. Simulation
  // pacing here is a training choice, not an operational time limit.
  if(air.keyed||air.active?.own){s.start=w.now;return;}
  if(s.pending){
    if(!air.queue.includes(s.pending))s.pending=null;
    else return;
  }
  const movement=need==="listen",inPosition=phase==="lined"&&movement&&token.kind==="lineup";
  const wait=s.stage===0?15+(air.studentPilot?4:0):inPosition?50:s.stage===1?21:28;
  // If a complete exchange has just ended near the check-in time, use
  // that gap. An aircraft still answering Tower always gets to finish.
  if(!s.stage&&!air.busy&&w.now-s.start>=wait-3&&w.now-s.start<wait)
    air.reserve(s.start+wait+.2-w.now);
  if(w.now-s.start<wait||air.busy||w.quiet<.65||air.pendingCorrection()||
    air.reply?.station==="tower"&&w.now<air.reply.until||
    air.queue.some(q=>q.station==="tower"&&q.priority>=6&&q.at<=w.now+.9))return;
  if(s.stage>=2&&!inPosition){
    // Never cancel another instruction, penalize a pilot waiting for
    // Tower, or create new authority because a timer expired.
    if(s.stage===2&&!["hold","inPosition"].includes(need))suspend(w);
    return;
  }
  let key;
  if(inPosition){
    key="waitInPosition";
  }else if(need==="hold"||need==="inPosition"){
    if(s.stage)return;
    key=need==="hold"?"repeatShort":"notReady";
  }else if(s.stage||movement&&phase==="entering")key="readAssistance";
  else if(movement)key=token.kind==="lineup"?"pilotLineReady":"pilotMoving";
  else key=need==="takeoff"?"readCopyTakeoff":"readCopyLine";
  const visit=w.com.visit;
  const q=air.put("tower."+key,{tag:"departure-check",delay:.2,priority:6,life:5,
    valid:()=>s===w.departureWatch&&current(w,s)&&w.com.visit===visit&&!air.keyed&&!air.pendingCorrection(),
    begin:()=>{s.pending=null;s.start=w.now;s.asked=null;},
    end:()=>{
      if(s!==w.departureWatch||!current(w,s))return;
      s.asked=inPosition?"holdOnRunway":key;s.start=w.now;
      s.stage=key==="readAssistance"?2:s.stage+1;
      w.changed();
    }});
  s.pending=q;
}

export function departureReply(w,text,voice){
  const s=w.departureWatch;
  if(!current(w,s)||w.pending||!text||text.length>220)return;
  const permission=w.need==="listen"&&w.pilot?.ground.permission;
  if(!s.asked&&!permission)return;
  const id=evaluateTransmission(text,{callsign:true,requestRepeat:true},{
    airport:w.airport,callsign:w.cs,weather:w.weather,voice,abbrevAllowed:w.air.short,liveID:true,includeBody:true});
  // The evaluation helper expects a repeat request. A clearance
  // question can differ from that request but still identify the caller.
  const body=(id.spoken||"").replace(/\b(?:aircraftid|please|uh|um)\b/g," ").replace(/\s+/g," ").trim()
    .replace(/^(?:(?:liberty|summit(?: metro)?) )?tower /,"");
  const assist=s.asked==="readAssistance";
  const ack=affirmative.test(body),no=negative.test(body);
  const suspended=delay.test(body.replace(/\bjust (?=need)/,"").replace(/\bminutes$/,"minute"))||
    assistance.test(body)||assist&&/^(?:affirmative|affirm|yes|yes sir)$/.test(body);
  if(id.earlyAbbrev||!/\baircraftid\b/.test(id.spoken||"")){
    if(!id.earlyAbbrev&&s.asked&&(ack||no||suspended||clarify.test(body)||ready.test(body)))
      return {issue:true,reply:"again",retryDeparture:true,
        hint:"Answer Tower with your call sign, “"+(w.air.short?w.cs.abbrevSpoken:w.cs.fullSpoken)+".”"};
    return;
  }
  // A pilot can read the clearance back and still be uncertain a few
  // seconds later. Answer from the actual grant while it is current.
  // A question cannot turn "line up and wait" into a takeoff clearance.
  const confirm=query.test(body)&&/\b(?:clear(?:ance|ed)?|take ?off|line ?up|roll|enter|runway|go|depart|waiting (?:on|for) (?:us|me)|status)\b/.test(body)&&
    !/\b(?:emergency|mayday|traffic|other|they|he|she|unable|help|assistance|cross|cancel|turn|change|instead|request|heading|altitude|wrong|backtrack)\b/.test(body);
  if(confirm||clarify.test(body)){
    if(permission)return {act:"movementRepeat",lineUpOnly:confirm&&permission.kind==="lineup"&&roll.test(body)};
    if(w.need==="lineup"&&confirm&&roll.test(body))return {act:"checkDeparture",lineUpOnly:true};
    if(w.need==="lineup"||w.need==="takeoff")return {act:"repeat",slow:false};
  }
  if(permission&&!text.includes("?")&&!/\b(?:unable|cancel|instead|request|negative|cross|not|help)\b/.test(body)){
    if(/\b(?:line up and wait|cleared (?:for )?take ?off)\b/.test(body)){
      // Repeating a previously accepted readback after "are you ready?"
      // must not be mistaken for a pilot inventing a new clearance.
      // Run the same checks as the first time, without re-arming or
      // changing the flight plan. Contradictions get the actual limit.
      const repeat=readPilot({...(w.air.atKey||w),need:permission.kind},text,voice,w.interpret);
      if(repeat.act===permission.kind)return {act:"departureReady"};
      return {act:"movementRepeat",lineUpOnly:permission.kind==="lineup"&&roll.test(body)};
    }
    const position=/^(?:(?:we re|i m|we are|i am) )?(?:still )?(holding short|(?:holding )?in position|holding position|waiting)(?: (?:of |on |at )?runway [a-z0-9 ]+?)?(?: (?:awaiting|waiting for) (?:take ?off )?clearance)?$/;
    const report=body.match(position);
    if(report){
      const lined=w.own.phase==="lined";
      if(lined&&report[1]==="holding short"||!lined&&report[1].includes("position"))
        return {issue:true,reply:"position",hint:lined?"You’re on the runway centerline. Report in position.":"You’re still holding short. Report your position before moving."};
      if(s.asked==="holdOnRunway"&&lined&&!body.includes("runway"))return {act:"departureReady"};
      return {act:"movementRepeat"};
    }
  }
  if(!id.passed||text.includes("?"))return;
  if((permission||w.need==="lineup"||w.need==="takeoff")&&suspended)return {act:"departurePause"};
  if(!s.asked||!["listen","takeoff","lineup"].includes(w.need))return;
  if(permission){
    if(no&&!assist)return {act:"departurePause"};
    if(ack||ready.test(body)||assist&&(no||decline.test(body)||body==="no thank you"))return {act:"departureReady"};
  }else{
    if(no&&!assist)return {act:"repeat",slow:false};
    if(ack||ready.test(body)||assist&&(no||decline.test(body)))
      return {issue:true,reply:w.need==="lineup"?"readbackLineup":"readTakeoff",
        hint:"Tower still needs your clearance readback. Include the runway and your call sign."};
  }
}
export function handleDepartureReply(w,p){
  const g=w.pilot?.ground;
  // The student stopped between the hold bars and the centerline.
  // Re-authorize only the remainder of the entry. A cancelled takeoff
  // must never resume automatically when the pilot reports ready.
  if(g?.paused?.held&&w.own.phase==="entering"&&w.runway==="own"&&w.station==="tower"){
    if(p.act==="readyAgain"&&w.need==="readyAgain"){
      w.standby=false;
      w.order("lineup","lineup",{priority:7});return true;
    }
    if(p.act==="lineup"&&w.need==="lineup"&&w.slot==="own"){
      g.paused.held=false;g.arm("lineup");return true;
    }
  }
  if((p.act==="departurePause"||p.act==="more"&&w.need==="listen"&&w.pilot?.ground.permission)&&current(w,w.departureWatch)){
    suspend(w);return true;
  }
  if(p.act==="departureReady"&&current(w,w.departureWatch)){
    if(w.departureWatch.asked==="holdOnRunway"){
      w.departureWatch.asked=null;
      w.departureWatch.start=w.now;
    }else w.departureWatch=null;
    w.resetResponseTime();
    g.change();
    return true;
  }
  return false;
}
