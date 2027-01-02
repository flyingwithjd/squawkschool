import {evaluateTransmission} from "../radio/js/evaluator.js?v=b64da88581";
import {identificationConflict} from "../radio/js/frequency-pilot.js?v=b64da88581";
import {wantsProgressive,declinesProgressive,checkTaxiReadback} from "./taxi-readback.js?v=b64da88581";
import {taxiName} from "./runways.js?v=b64da88581";
import {taxiQuestion,taxiReportDue,taxiCheckReply,handleTaxiCheck} from "./taxi-watch.js?v=b64da88581";
import {pilotLines} from "./pilot-lines.js?v=b64da88581";

const stopped=/\b(?:hold(?:ing)? (?:our |my |present )?position|hold(?:ing)? here|not moving|stopp?ed|stopping|brakes (?:are )?set|holding)\b/;
const again=/\b(?:repeat|say (?:that )?again|read (?:that )?back|missed (?:the |that )?(?:route|taxi|last))\b/;
const wantHelp=words=>wantsProgressive(words)&&!declinesProgressive(words)||
  /\b(?:we re lost|i m lost|lost on the field|need some help|lost here|unsure of (?:our |my )?(?:location|position)|wrong turn|where (?:to|do (?:we|i) go)|missed (?:our |my |the )?turn)\b/.test(words);
// An issued crossing and the next hold are distinct limits. Validate
// both against the live step below, just as for the full route.
const checkID=(w,text,voice,separateLimits)=>evaluateTransmission(text,{callsign:true,requestRepeat:true,separateLimits},{
    callsign:w.cs,airport:w.airport,weather:w.weather,liveID:true,voice,includeBody:true,abbrevAllowed:w.air.short
});
const id=w=>w.air.short?w.cs.abbrevSpoken:w.cs.fullSpoken;

function stepWords(g){
  const key="ground."+g.instruction?.key;
  const s=pilotLines.get(key)||g.w.air.book.get(key)?.text||"continue taxi";
  return s.replace(/\. Advise.*$/,"").replace(" if able","").replace(/\.$/,"");
}

export function movementCall(g,text,voice){
  const w=g.w;
  if(!w.com?.onChannel||!g.available||w.pending||!w.field.tower)return;
  if(w.station==="tower"&&w.need==="listen"&&g.permission&&again.test(text.toLowerCase()))
    return {act:"movementRepeat"};
  if(w.station!=="ground"&&!(w.station==="tower"&&(g.alert||g.forced))||!g.permit&&!g.alert&&!g.trafficHold&&!g.forced&&!taxiQuestion(g))return;
  const active=g.instruction,grade=checkID(w,text,voice,!!(active?.waiting&&active.crossing));
  const words=(grade.spoken||grade.heard||"").replace(/\baircraftid\b/g," ")
    .replace(/\b(?:(?:summit(?: metro)?|liberty) )?ground\b/g," ").replace(/\s+/g," ").trim();
  const check=taxiCheckReply(g,grade,words);
  if(check||!g.permit&&!g.alert&&!g.trafficHold&&!g.forced)return check;
  const deny=(hint,reply)=>({issue:true,hint,reply:reply||active?.key||"pilotVerify"});
  const guide=wantHelp(words),tower=w.station==="tower";
  if(!grade.passed&&!grade.spoken?.includes("aircraftid")){
    if(again.test(words))return {act:"movementRepeat"};
    if(guide||active?.waiting||g.alert)return deny("Give your call sign so "+w.label+" knows which aircraft needs help.","sayFull");
    return;
  }
  if(g.trafficHold&&stopped.test(words))return {act:"movementHold"};
  if(g.alert){
    if(g.motion)return stopped.test(words)?{act:"movementStop"}:deny("Stop the airplane, then report your position.","pilotStop");
    if(guide||stopped.test(words)||/\b(?:on|at|unsure|verify|affirmative|position|lost|ready to continue)\b/.test(words))
      return {act:"movementRecover"};
    return deny("Tell "+w.label+" you’ve stopped. Give your position if you know it.","pilotLost");
  }
  if(g.forced?.rewind){
    if(again.test(words))return {act:"movementBack"};
    if(grade.passed&&/\b(?:return|returning|back|one eighty|180|turn|turning|wilco|roger)\b/.test(words))return {act:"movementHold"};
    if(tower)return;
  }
  if(again.test(words))return {act:"movementRepeat"};
  if(guide&&!g.trafficHold)return {act:"movementGuide"};
  if(active?.waiting){
    if(!active.heard)return deny("Wait for Ground to finish the next instruction.");
    // A progressive turn or crossing is a clearance too. Continue
    // honoring urgent stops and requests for assistance above.
    const mixedID=identificationConflict(w,grade.digits?.split(/\bcorrection\b/).at(-1).trim());
    if(mixedID)return mixedID;
    if(!grade.passed||/\b(?:not|unable|negative|except|cancel|take ?off|line up|roll(?:ing)?|instead)\b/.test(words)||
       !active.crossing&&/\bcross(?:ing)?\b/.test(words))
      return deny("Stay stopped. Read back just the assigned movement or ask for clarification.");
    const leg=active.leg,key=active.key;
    if(key==="pilotProceed"){
      if(!/^(?:wilco|roger|continu(?:e|ing)(?: (?:to )?taxi)?(?: as (?:previously )?instructed)?)$/.test(words))
        return deny("Acknowledge the instruction to continue taxiing.");
    }else if(leg.reverse&&leg.call){
      const turn=/\b(?:one (?:eighty|eight zero)|180|one hundred (?:and )?eighty|turn(?:ing)? around)\b/.test(words);
      const hold=leg.call==="pilotReverseRamp"?/\bhold(?:ing)? short (?:of |at )?(?:the )?ramp(?: entrance)?$/.test(words):
        /\bhold(?:ing)? (?:position|at (?:the )?(?:last )?intersection)\b/.test(words);
      if(!turn||!hold)return deny("Read back the turn and where you’ll hold position.");
    }else if(leg.reverse){
      const rx=/^(?:make |making |turn |turning |do |doing |a |the )*(?:one e[iy]ghty|one eight zero|180|turn around|turning around|one hundred (?:and )?eighty)(?: if able)?(?: and| then)? hold(?:ing)? short (?:of |at )?(?:taxiway )?(\w+)$/;
      const match=words.match(rx);
      if(!match||![leg.hold.toLowerCase(),taxiName[leg.hold]?.toLowerCase()].includes(match[1]))
        return deny("Confirm the turn back and the taxiway where you’ll hold.");
    }else{
      const short=/^pilot(?:Hold|Short)/.test(key);
      const order=active.crossing||{route:short?"":leg.lane,via:leg.lane,hold:leg.hold,turns:[active.hand||""],bay:!!leg.bay,parking:!!leg.ramp};
      const checked=checkTaxiReadback(order,{words,deny});
      if(checked.issue)return checked;
    }
    return {act:"movementRead",key};
  }
  if(g.permit&&!g.trafficHold&&!/\b(?:not|negative|unable|cannot|can t)\b/.test(words)&&
     /\b(?:ready to (?:continue|taxi)|holding (?:here|position)|stopped (?:here|at|on)|continue taxi)\b/.test(words))
    return {act:"movementResume"};
}
export function movementReadback(g,p){
  const w=g.w;
  if(handleTaxiCheck(g,p))return true;
  switch(p.act){
    case "movementRead":
      if(g.instruction?.key===p.key)g.instruction.waiting=false;
      if(g.picks.length&&g.recovery)g.clearSelection();
      g.change();return true;
    case "movementGuide":g.guide();return true;
    case "movementStop":g.stop();g.recover();return true;
    case "movementRecover":g.recover();return true;
    case "movementHold":return true;
    case "movementBack":g.call(g.forced?.origin==="ramp"?"pilotRamp":"pilotReturn");return true;
    case "movementResume":g.call("pilotProceed");return true;
    case "movementRepeat":
      if(g.permission&&w.station==="tower"&&g.permission.key){
        const grant=g.permission;
        const key=grant.kind==="lineup"&&p.lineUpOnly?"readLineupOnly":
          grant.kind==="lineup"&&g.atLine?"waitInPosition":grant.key;
        const visit=w.com.visit;
        g.call(key,{priority:7,repeat:key===grant.key,valid:()=>w.com.visit===visit&&
          g.permission===grant&&w.need==="listen"&&g.entryAllowed()&&!g.motion});
      }
      else g.repeatPermit();
      return true;
    case "movementAlert":
      w.note("Check the runway",p.hint);
      if(w.field.tower){
        const key=w.station==="ground"?"pilotCrossWait":g.atLine?"holdOnRunway":"correctShort";
        g.call(key,{valid:()=>!w.incursion&&!g.permission&&!g.atLine||g.atLine&&g.permission?.kind!=="takeoff"});
      }else w.traffic.hear(w.own.phase);
      g.feedback(p.hint);return true;
    default:return false;
  }
}
export function movementHelp(g){
  const w=g.w;
  if(!g.available||w.pending)return;
  const call=id(w);
  if(g.alert&&w.station==="tower")return g.alert.stopped?
    {title:"Report your stop",detail:"Tell Tower you have stopped and remain clear of the runway.",
      example:call+", stopped"+(taxiName[g.alert.lane]?" on "+taxiName[g.alert.lane]:"")+", clear of the runway."}:
    {title:"Stop now",detail:"Stop first, then confirm your position with Tower."};
  if(g.alert)return g.alert.stopped?
    {title:"Report your stop",detail:"Give Ground your position and ask for a route back. Wait for instructions before moving.",
     example:call+", stopped"+(taxiName[g.alert.lane]?" on "+taxiName[g.alert.lane]:"")+", request progressive taxi."}:
    {title:"Stop now",detail:"Press Stop to halt the airplane, then report your position to Ground."};
  if(g.trafficHold)return {title:"Give way",detail:g.trafficHold.call+" is ahead of you. Wait for space before resuming.",
    example:w.field.tower?"Holding position, "+call+".":undefined};
  if(g.instruction?.waiting){
    if(!g.instruction.heard)return {title:"Listen to Ground",detail:"Wait for your next turn or hold point."};
    return {title:"Confirm the next step",detail:"Read back this instruction, then choose the stop on the map.",
      example:stepWords(g)+", "+call+"."};
  }
  if(taxiReportDue(g))return {title:"Ready to continue?",
    detail:"Take the time you need. When ready, tell Ground or ask for directions. Your last hold limit still applies.",
    example:"Ready to continue, "+call+".",alternative:call+", request progressive taxi."};
  const question=taxiQuestion(g);
  if(question&&(!g.taxiWatch.order||question==="pilotTaxiOffer")){
    const again=question==="pilotTaxiRepeat"||question==="pilotTaxiCrossRepeat";
    const offered=question==="pilotTaxiOffer";
    const crossing=question==="pilotTaxiCross"||question==="pilotTaxiCrossRepeat";
    const title=offered?"Would you like progressive taxi?":again?"Need the instruction again?":
      crossing?"Can you cross?":"Are you ready to taxi?";
    const detail=offered?"Ask Ground for one step at a time. Read back the new instruction before taxiing.":
      again?"Answer Ground. If you’re unsure, ask to hear the instruction again.":
      crossing?"Check the runway and your crossing clearance. Ask for a repeat if you’re unsure.":
      "Tell Ground if you’re ready or need help. You still control the airplane on the map.";
    return {title,detail,example:"Affirmative, "+call+".",
      alternative:offered||again?"Negative, "+call+".":crossing?"Say again the crossing instructions, "+call+".":
        call+", request progressive taxi."};
  }
  if(g.forced)return {title:g.forced.label,detail:"Use the movement control to make the turn. Stop again before the next instruction."};
  if(g.paused?.held&&w.need==="readyAgain")
    return {title:"Ready to finish lining up?",detail:"Report when ready. Stay stopped until Tower gives a new instruction.",
      example:"Ready to continue, "+call+"."};
  if(g.paused?.held&&w.need==="inPosition")
    return {title:"Hold position",detail:"You’ve passed the hold line. Stay stopped and acknowledge Tower’s instruction.",
      example:"Holding position, "+call+"."};
  if((g.permission||g.atLine)&&w.need==="listen"){
    const asked=w.departureWatch?.asked;
    if(g.permission&&w.departureWatch?.token===g.permission&&!g.motion&&
      ["readAssistance","pilotMoving","pilotLineReady"].includes(asked)){
      const assist=asked==="readAssistance",line=g.permission.kind==="lineup";
      return {title:assist?"Tower is checking on you":line?"Ready to line up?":"Ready for departure?",
        detail:(assist?"If you need help, say so and hold position. ":"If you need time, say “unable” with your call sign. ")+
          (g.paused?.entry?"If you’re ready, reply and use Resume to finish the cleared movement.":
          line?"If ready, answer Tower, then choose Line up and wait on the centerline.":
          "If ready, answer Tower and use Take off when the runway is clear."),
        example:(assist?"Negative":line?"Affirmative":"Ready for departure")+", "+call+".",
        alternative:"We need more time, "+call+"."};
    }
    if(g.paused?.entry&&g.permission)return {title:"Stopped during runway entry",
      detail:"Use Resume to finish your cleared movement, or tell Tower you need time.",
      example:"We need more time, "+call+"."};
    if(g.atLine&&g.permission?.kind==="lineup"&&asked==="holdOnRunway")
      return {title:"Hold position",detail:"Acknowledge and stay on the centerline. You still need takeoff clearance.",
        example:"Holding position, "+call+"."};
    if(w.field.tower&&g.atLine&&!g.permission)return {title:"Hold position",detail:"Stay on the centerline and wait for a new takeoff clearance."};
    if(g.permission?.kind==="lineup")return {title:g.atLine?"Wait for Tower":"Line up and wait",
      detail:g.atLine?"Stay stopped on the centerline. Wait for an explicit takeoff clearance.":"Select Line up. Stop on the runway centerline and wait for a takeoff clearance."};
    return {title:"Ready for the roll",detail:w.field.tower?
      "Check final and the runway. Use Take off to enter and start the roll when ready.":"Check final and the runway again. At a non-towered field, an announcement doesn’t reserve the runway."};
  }
  if(!g.permit)return;
  const step=g.recovery||g.step;
  const hint=g.progressive?stepWords(g):g.permit.original?.text;
  return {title:g.motion?"Monitor the taxi route":"Choose your next stop",
    detail:(hint?hint+" ":"")+(g.motion?"Use Stop if you’re unsure.":"Tap a taxiway or hold point. Add junctions in order, then select Taxi. The airplane stops at your last point.")+
      (g.permit.crossing?" Only cross at the assigned taxiway.":""),
    alternative:w.station==="ground"&&!g.progressive?call+", request progressive taxi.":undefined};
}
