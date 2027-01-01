// Controller-initiated questions are separate turns, never movement
// authority. A plan can change while a runway is still unavailable.
import {extendForTraffic} from "./traffic-delays.js?v=9c1dee524a";
import {directions,intention,turnSide} from "../radio/js/frequency-pilot.js?v=9c1dee524a";
import {namedTraffic} from "../radio/js/pilot-meaning.js?v=9c1dee524a";
import {namesExitRunway} from "../radio/js/frequency-position.js?v=9c1dee524a";
import {clearAtExit} from "./taxi-readback.js?v=9c1dee524a";
import {planExitCrossing,withBravoRequest,useBravoRequest} from "./exit-crossing.js?v=9c1dee524a";
import {runwayBlock} from "../radio/js/frequency-traffic.js?v=9c1dee524a";
import {point} from "../radio/js/frequency-motion.js?v=9c1dee524a";
import {sector} from "./routes.js?v=9c1dee524a";
import {trackHeading} from "./radar.js?v=9c1dee524a";
import {draw} from "./channel.js?v=9c1dee524a";
import {checkDepartureWait} from "./departure-queue.js?v=9c1dee524a";

const yes=/\b(?:affirm(?:ative)?|yes|yep|yeah|able|ready|we can|can do|that works|wilco|correct|sure|accept|we will|we ll take it|i can|we are)\b/;
const no=/\b(?:negative|no|nope|unable|cannot|can t|won t|not ready|not able|need (?:more|a minute|another)|stand by)\b/;
const remain=/\b(?:stay(?:ing)?|remain(?:ing)?|closed traffic|in the pattern|(?:left|right) traffic|another (?:one|lap|circuit)|pattern work)\b/;
const hold=/\bhold(?:ing)? short\b/;
const promise=/\b(?:report(?:ing)?|call(?:ing)?|advise|let you know|wilco)\b/;
const abeam=/\b(?:abeam|a beam|abea?m)\b/;
const endWords=/\b(?:numbers|approach end|threshold|runway|touchdown zone)\b/;
const parking=/\b(?:ramp|park(?:ing)?|tie ?down|fbo|f b o|hangar)\b/;
const back=/\b(?:taxi(?:ing)? back|another (?:trip|circuit|lap|departure)|back (?:out|to (?:the )?runway)|go again)\b/;
const outsideTurn=w=>w.field.side==="right"?"left":"right";
const label=(w,direction)=>direction==="straight"?"straight out":direction==="closed"?w.field.side+" closed traffic":direction+"bound";
const rollingUp=p=>["climb","crosswind","joiningDownwind","downwind"].includes(p);

// A sequence acknowledgment can carry a new request. Keep the original
// runway and aircraft in the graded call, and require an explicit boundary
// between the readback and the new request. Neither clause authorizes taxi.
function landingChange(w,c){
  const follow=c.need==="follow";
  if(!w.free||!c.ask||(!follow&&c.need!=="land")||!["downwind","base","final"].includes(c.phase))return;
  const call=c.digits.replace(/\b(?:aircraftid|please|uh|um|thanks|thank you)\b/g," ").replace(/ +/g," ").trim();
  const parts=call.split(/\s+(?:(?:and|but) )?(?:actually )?request(?:ing)? (?:for )?(?:a |the )?/);
  if(parts.length<2||!/\b(?:full stop|touch and go)\b/.test(parts[1]))return;
  const retry=()=>c.deny("Read back the current instruction. Ask for one change and wait for Tower’s new clearance.");
  if(parts.length!==2||c.conflict||c.wrongSide||c.rolling||w.short||w.callBase||
     w.accepted||!["full","tng"].includes(w.plan)||w.air.lastOwn?.station!=="tower"||
     w.air.lastOwn===w.air.missed||w.air.lastOwn.cut||w.air.lastOwn.offset)return retry();
  const full=/^full stop(?: (?:(?:and|with) )?(?:a )?taxi ?back(?: for departure)?)?(?: instead(?: of (?:a )?touch and go)?)?$/.test(parts[1]);
  const touch=/^touch and go(?: instead(?: of (?:landing|(?:a )?full stop))?)?$/.test(parts[1]);
  if(!full&&!touch||full===(w.plan==="full"))return retry();
  const plan=full?"full":"tng",back=full&&/\btaxi ?back\b/.test(parts[1]);
  const station=w.field.short.toLowerCase()+" tower ";
  const read=parts[0].startsWith(station)?parts[0].slice(station.length):parts[0].replace(/^tower /,"");
  const rwy=/(?:^| )(?:runway )?\d{1,2}(?: ?(?:left|right|center|[lrc]))?(?= |$)/;
  if(follow){
    const target=read.match(/^number 2 (.+)$/)?.[1];
    if(!w.lead||c.phase!=="downwind"||!target||
       !/^(?:behind|following|follow) (?:the )?[a-z]+(?: (?:star|jet))?(?: continuing)?$/.test(target.replace(rwy,"").trim())||
       !namedTraffic(read,w.lead.actor.short,false))return retry();
    return c.verified(c.optional,{act:"amendFollow",plan,back});
  }
  const cleared=full?/^cleared (?:for )?(?:(?:the|a) )?touch and go$/:/^cleared (?:to )?land$/;
  if(w.slot!=="own"||!cleared.test(read.replace(rwy,"").trim()))return retry();
  return c.verified(c.runway,{act:"amendLanding",plan,back});
}

export function readTower(w,c){
  const {words,phase,need,depart,pattern,leaving,direction,wrongSide,rolling,plan,ask,ready,unsafe,
    conflict,deny,verified,runway,optional,tower,traffic}=c;
  if(w.station!=="tower"&&!traffic)return;
  if(w.station==="tower"){
    // A correct runway and clearance do not validate an extra vector or
    // altitude. A radar departure has its own heading/altitude checks.
    if(["lineup","takeoff","land"].includes(need)&&unsafe){
      const extra=words.replace(/\brunway heading\b/g," ");
      if(/\b(?:heading|vector|(?:climb|descend)(?:ing)?|maintain|at or (?:above|below)|turn (?:left|right) (?:to )?(?:zero|one|two|three|\d+))\b/.test(extra))
        return deny("That clearance didn’t include a vector or altitude. Ask Tower to confirm the instruction.");
      if(need!=="takeoff"&&/\brunway heading\b/.test(words))
        return deny("Tower didn’t assign runway heading. Check the runway instruction.");
      if(need==="takeoff"&&w.depart==="closed"&&!w.askDeparture&&
        (wrongSide||new RegExp("\\b(?:"+outsideTurn(w)+" (?:turn|turnout|on course)|turn(?:ing)? "+outsideTurn(w)+")\\b").test(words)))
        return deny("Tower approved "+w.field.side+" closed traffic. Check the direction before departing.");
      if(need==="takeoff"&&/\b(?:request(?:ing)?|(?:would |d )?like) (?:to be )?(?:cleared|clearance)\b/.test(words))
        return deny("Ask Tower to confirm if you’re unsure. Read back the clearance before moving.");
    }
    const change=landingChange(w,c);
    if(change)return change;
  }
  // A correction may replace an assumption ("negative, we'd like to
  // leave downwind"). Keep it a request, even with an approval pending.
  const departureRequest=w.free&&tower&&phase==="downwind"&&ask&&
    /\b(?:depart|leave|exit)(?:ing)? (?:the )?(?:right |left )?downwind\b/.test(words);
  if(departureRequest){
    const corrected=words.replace(/^negative (?=(?:we|i) (?:would |d )?like to |request )/,"");
    const negative=/\b(?:not|negative|never|no|unable|cannot|don t|wont|won t|cancel|can t)\b/.test(corrected);
    // Some live transcripts duplicate the last syllable of a compound
    // compass point. "Northwest OR west" remains ambiguous.
    const echo=c.voice&&direction.length===2&&/^(?:north|south)(?:east|west)$/.test(direction[0])&&
      /^(?:east|west)$/.test(direction[1])&&direction[0].endsWith(direction[1])&&
      words.endsWith(direction[0]+" "+direction[1]);
    if(negative||wrongSide||plan||pattern||c.straight||!leaving||new Set(direction).size>1&&!echo||
       unsafe||rolling||/\b(?:crossing|line up|turning|without|instead of)\b/.test(words))
      return deny("Ask Tower for one departure direction. Continue on downwind while you wait.");
    if(need==="amendRoute"&&leaving===w.changeTo)return verified(optional,{act:"repeat"});
    if(!w.radar&&["listen","report","reportNext"].includes(need)&&!w.accepted&&!w.extending&&!w.following&&!w.continuing&&!w.delayTurn)
      return verified(optional,{act:"reroute",depart:leaving});
    return deny("Finish the current Tower instruction before changing the departure.");
  }
  const either=pattern&&leaving&&plan!=="tng"||new Set(direction).size>1||wrongSide;
  const declined=no.test(words);
  const bad=unsafe||rolling||/\b(?:line up|crossing|cleared)\b/.test(words);
  if(need==="immediate"){
    if(bad||hold.test(words)||!declined&&!yes.test(words))
      return deny("Tell Tower if you can go right away. This question isn’t a takeoff clearance.");
    const reply={act:"immediate",can:!declined};
    return /\brunway\b|\b\d{1,2}\b/.test(c.digits)?verified(optional,reply):reply;
  }
  if(tower&&phase==="hold"&&["listen","takeoff"].includes(need)&&ask&&depart&&
      (w.waiting||need==="takeoff")&&!bad&&!hold.test(words)&&!conflict){
    if(either)return deny("Choose one direction or request "+w.field.side+" closed traffic.");
    return verified(optional,{act:"changeDeparture",depart});
  }
  if(need==="takeoff"&&w.delayTurn&&!c.more){
    if(!/\bcleared (?:for )?takeoff\b/.test(words)||!/\brunway heading\b/.test(words)||conflict||
       /\b(?:hold short|line up|turnout|turning|(?:left|right|closed) traffic|verify|confirm|cross|landing)\b/.test(words))
      return deny("Read back runway heading and the takeoff clearance. Tower will call your turn.");
    return verified(runway,{act:"takeoff"});
  }
  if(need==="turnOnCourse"||need==="afterRoute"||need==="amendRoute"){
    const d=need==="afterRoute"?w.newAfter:need==="amendRoute"?w.changeTo:w.depart;
    const side=need==="amendRoute"?w.changeSide:turnSide(w,d);
    const mismatch=side&&new RegExp("\\b"+(side==="right"?"left":"right")+"\\b").test(words);
    const closed=d==="closed",turn=side&&new RegExp("\\b"+side+" (?:turn ?out|turn)\\b|\\bturn(?:ing)? "+side+"\\b").test(words);
    if(conflict||unsafe||mismatch||wrongSide||leaving&&leaving!==d&&!(leaving==="straight"&&!side)||
        (closed?!remain.test(words):!turn&&leaving!==d&&(side||!c.straight)))
      return deny("Acknowledge the approved "+(closed?w.field.side+" closed traffic":side?side+" turnout":"straight-out departure")+".");
    return verified(optional,{act:need});
  }
  if(need==="afterTouch"){
    const closed=remain.test(words)&&!declined;
    if(bad||either||closed&&leaving||!leaving&&!closed&&!yes.test(words))return deny("Say what you’ll do after the touch and go. Stay in the pattern or give a direction.");
    return verified(optional,{act:"afterTouch",depart:leaving||"closed"});
  }
  if(need==="outboundRead"){
    if(bad||conflict||!promise.test(words)||!/\b(?:clear|leav(?:e|ing)|exiting|outside)\b/.test(words))
      return deny("Tell Tower you’ll report leaving the Delta.");
    return {act:"willLeave"};
  }
  if(need==="clearDelta"){
    if(bad||conflict||!/\b(?:clear of|outside|leaving|exiting|out of (?:the |your )?(?:class )?delta)\b/.test(words)||/\b(?:will|we ll|when)\b/.test(words))
      return deny("Report that you’re leaving the Delta now.");
    // A direction of flight and a radial from the airport can be
    // different during a turn. An optional heading must be plausible.
    if(direction.some(d=>d!==w.depart&&d!==sector(w)&&
        Math.abs((directions[d]-w.own.hdg+540)%360-180)>30))
      return deny("Check your direction of flight. You’re leaving the Delta "+label(w,w.depart)+".","position");
    return {act:"atBoundary"};
  }
  if(need==="shortQuestion"||need==="fullQuestion"||need==="orbitQuestion"){
    const full=need==="fullQuestion",short=need==="shortQuestion";
    if(bad||wrongSide||!declined&&!yes.test(words)&&!(full&&plan==="full")&&!(short&&/\bshort approach\b/.test(words)))
      return deny("Say “affirmative” if you can accept, or tell Tower “unable.”");
    const reply={act:need,can:!declined};
    return /\brunway\b/.test(words)?verified(optional,reply):reply;
  }
  if(need==="orbitRead"){
    // The circle is outside the circuit, away from the runway.
    const outside=w.field.side==="right"?"left":"right";
    if(bad||conflict||!new RegExp("\\b"+outside+"\\b").test(words)||!/\b(?:360|three sixty|three six zero|orbit|circle)\b/.test(words)||
       new RegExp("\\b"+w.field.side+" (?:three|360|turn|circle|orbit)\\b").test(words))
      return deny("Acknowledge one "+outside+" 360 for spacing. You’ll report back on downwind.");
    // “One left three sixty” carries a count and an angle, never a runway.
    return /\brunway\b/.test(words)?verified(optional,{act:"orbitRead"}):{act:"orbitRead"};
  }
  if(need==="reportPoint"){
    const mark=w.reportPoint==="base"?/\bbase\b/.test(words):abeam.test(words)&&endWords.test(words);
    if(conflict||unsafe||wrongSide||!promise.test(words)||!mark)return deny("Acknowledge the reporting point Tower requested. The position call will come later.");
    return verified(optional,{act:"reportPoint"});
  }
  if(["markAbeam","markBase","backDownwind"].includes(need)){
    const exact=need==="markAbeam"?abeam.test(words):need==="markBase"?/\bbase\b/.test(words):/\bdownwind\b/.test(words);
    if(!exact||wrongSide||unsafe||conflict||/\b(?:will|we ll|when|to report|plan to)\b/.test(words))
      return deny("Report your present position. Listen for a separate landing clearance.","repeatLeg");
    return verified(optional,{act:"atPoint",plan:c.stated?plan:null});
  }
  const {exit,ops}=w.field;
  const off=()=>new RegExp("\\b(?:"+exit.toLowerCase()+"|"+ops.off.toLowerCase()+")\\b").test(words);
  // An exit or handoff gives no onward route. A pilot may confirm
  // they will hold short or turn off without crossing another runway.
  if(["exit","exitOnly","clearTower","parkWithTower"].includes(need)){
    if(/\b(?:(?:not|negative|never) (?:yet |quite |completely |fully )?(?:clear|off|vacated)|still (?:on|crossing) (?:the )?runway|unable (?:to )?(?:contact|switch|exit|turn))\b/.test(words))
      return deny("Check your position and Tower’s instruction. Confirm the exit and the frequency only when you can comply.");
    const movement=words.replace(/\bwithout (?:crossing|entering)\b/g," ");
    if(/\b(?:continue|continuing|resume|resuming|start|starting) (?:our |to )?taxi(?:ing)?\b/.test(movement))
      return deny("This handoff gives no onward taxi route. Wait for taxi instructions.");
    if(/\b(?:cross(?:ing)?|across|(?:re ?)?enter(?:ing)?|line up|cleared|back ?taxi|taxi(?:ing)? (?:via|on|onto))\b/.test(movement))
      return deny("Stay clear after exiting. Wait for Ground to issue a taxi route or crossing clearance.");
  }
  const reportedClear=()=>phase==="clear"&&clearAtExit(w,c.digits.replace(/\b(?:(?:liberty|summit(?: metro)?) )?tower\b/g," "));
  if(need==="exitOnly"){
    if(conflict||!off()||/\b(?:ground|switching|one two one)\b/.test(words)||
       (ops.hand==="left"?/\bright\b/:/\bleft\b/).test(words))
      return deny("Read back the "+ops.hand+" exit at "+exit+". Stay on Tower.");
    return withBravoRequest(w,c,namesExitRunway(c.digits)?runway:{},{act:"stayTower",reportedClear:reportedClear()});
  }
  if(need==="parkWithTower"){
    if(bad||conflict||!parking.test(words)&&!back.test(words))return deny("Tell Tower if you’re going to the ramp or taxiing back.","parkQuery");
    return verified(optional,{act:"parkWithTower",back:back.test(words)&&!parking.test(words)});
  }
  if(need==="clearTower"){
    if(conflict||!reportedClear()||/\b(?:ground|switching|one two one)\b/.test(words))
      return deny("Report clear at "+exit+" and stay with Tower until the handoff.");
    return withBravoRequest(w,c,namesExitRunway(c.digits)?runway:{},{act:"clearTower"});
  }
  if(need==="listen"&&w.plan==="tng"&&["base","downwind"].includes(phase)&&!bad&&!conflict&&
      (leaving||remain.test(words))&&/\b(?:after|following|then|depart|turnout|stay(?:ing)?|remain(?:ing)?)\b/.test(words)&&
      (w.accepted||traffic&&w.reported)){
    if(either||leaving&&remain.test(words))return deny("Give one direction after the touch and go.");
    return verified(traffic?{...c.facility,...runway}:optional,{act:"afterChange",depart:leaving||"closed"});
  }
  if(!w.radar&&rollingUp(phase)&&w.free&&!w.pending&&!bad&&!conflict&&
     (need==="listen"||need==="reportNext"||need==="crosswind"||need==="report")&&
     !w.accepted&&!w.extending&&!w.following&&!w.continuing&&!w.delayTurn){
    const leave=leaving&&/\b(?:depart(?:ure|ing)?|exit(?:ing)?|leave|leaving|outbound|on course|request|practice area|change)\b/.test(words);
    const local=!leaving&&remain.test(words)&&phase==="climb"&&w.depart!=="closed";
    if(!plan&&(leave||local)&&(traffic||ask)&&!wrongSide&&!either)
      return verified(traffic?{...c.facility,...runway}:optional,{act:"reroute",depart:local?"closed":leaving});
  }
}

export function beforeTakeoff(w){
  if(w.own.phase!=="hold"||w.askDeparture||w.departingLead&&w.now<w.departureUntil||w.immediateAsked||w.radar||w.blocked||w.arrivalSoon())return false;
  const traffic=[...w.planes.values()].some(a=>a.phase==="downwind"&&a.remaining>16);
  if(draw(w,"immediate",w.legs)>=(traffic?.63:w.free?.24:.12))return false;
  w.immediateAsked=true;
  w.waiting=false;
  w.order(traffic?"trafficReady":"immediate","immediate",{valid:()=>!w.blocked,expired:()=>w.departureInstruction()});
  return true;
}
export function rollClearance(w,key){
  w.delayTurn=!!(turnSide(w,w.depart)&&!w.askDeparture&&!w.radar&&w.code==="1200"&&
    draw(w,"turnout",w.legs)<(w.free?.58:.3));
  if(w.delayTurn)return "holdHeading";
  return key;
}

function offerAfter(w,d){
  const side=turnSide(w,d);
  w.newAfter=d;
  w.order(d==="closed"?"afterClosed":side==="left"?"afterLeft":side?"afterRight":"afterStraight","afterRoute");
}
function amendedDeparture(w,d){
  w.note("Departure changed","You asked for "+label(w,d)+".");
  w.depart=d;w.askDeparture=false;
  if(w.radar&&d!=="closed")w.radar.direction=d;
  w.immediateAsked=true;
  if(w.need==="takeoff"){
    w.release();
    w.waiting=false;
    w.departureInstruction();
  }else w.aside("roger");
}

function extraCircuit(w){
  const f=w.frame,p=w.own,downAt=w.downAt;
  const radius=.44*f.nm,route=[];
  for(let i=1;i<=64;i++){
    const a=i*Math.PI/32;
    route.push(point(p.p.u+radius*Math.sin(a),p.p.v+f.side*radius*(1-Math.cos(a)),1000));
  }
  w.expect("listen");
  w.sequenced=false;
  w.release();
  p.move("orbit",route,67,()=>{
    const end=Math.max(f.turnAt,p.p.u+.45*f.nm);
    // Rejoin the same lap. A delayed clearance keeps the airplane
    // on downwind, just like any other approach.
    w.expect("backDownwind");
    w.flyDownwind(end,38);
    // This was a spacing turn, not a new lap. Someone who reached
    // midfield during the turn is still following this aircraft.
    w.downAt=downAt;
  });
  w.note("Extra spacing","Fly one "+outsideTurn(w)+" 360 outside the "+w.field.side+"-hand pattern. Report back on downwind.");
}

export function processTower(w,p){
  if(p.act==="plan"&&p.plan!=="full")w.requestedBack=false;
  switch(p.act){
    case "amendLanding":case "amendFollow":
      w.plan=p.plan;
      w.requestedBack=p.back;
      w.afterTouch=w.newAfter=null;
      w.accepted=false;
      w.note("Change requested","Wait for a new "+intention(p.plan)+" clearance."+(p.back?" Request taxi back once clear.":""));
      if(p.act==="amendFollow")return false;
      w.release();
      w.offerLanding(true);
      break;
    case "changeDeparture":amendedDeparture(w,p.depart);break;
    case "immediate":
      if(p.can)w.departureInstruction();
      else{
        w.standby=true;w.waiting=false;
        w.order("unableNow","hold");
        w.note("Unable immediate","You stayed short for more time. Make a fresh readiness call when ready.");
      }
      break;
    case "reroute":{
      if(!w.field.tower){w.turnAway(p.depart);break;}
      const a=w.own;
      w.changeTo=p.depart;
      // A northbound departure from a right downwind can require the
      // opposite turn from the same request made on the runway. Keep
      // the course and the requested turn paired through the exchange.
      const course=directions[p.depart]??a.hdg;
      const delta=(course-a.hdg+540)%360-180;
      const s=w.changeSide=Math.abs(delta)<4?null:delta<0?"left":"right";
      if(a.phase!=="climb"||a.p.u<=w.frame.climbOut.u+1)
        trackHeading(w,a.phase,a.hdg,1000,{speed:7,rate:26});
      w.order(p.depart==="closed"?"changeClosed":s==="left"?"departLeft":s?"departRight":"departStraight","amendRoute");
      break;
    }
    case "turnOnCourse":
      w.delayTurn=false;
      w.turnAway(w.depart);
      break;
    case "amendRoute":{
      const d=w.changeTo;
      w.changeTo=w.changeSide=null;
      w.turnAway(d);break;
    }
    case "willLeave":
      w.expect("listen");w.leavingAsked=true;break;
    case "atBoundary":
      w.leavingAsked=false;
      w.order("released","released");break;
    case "shortQuestion":
      if(p.can&&!w.blocked&&w.own.p.u<w.frame.end-42){
        w.short=true;
        w.note("Short approach","You accepted a shorter pattern. Wait for the landing clearance.");
      }
      w.offerLanding(true);break;
    case "fullQuestion":
      if(p.can){w.plan="full";w.afterTouch=null;w.offerLanding(true);}
      else w.extendDownwind(25);
      break;
    case "orbitQuestion":
      if(p.can)w.order("leftOrbit","orbitRead");
      else w.extendDownwind(16);
      break;
    case "orbitRead":extraCircuit(w);break;
    case "afterTouch":offerAfter(w,p.depart);break;
    case "afterChange":
      w.afterTouch=p.depart;
      if(w.field.tower)offerAfter(w,p.depart);
      else w.traffic.hear(w.own.phase);
      break;
    case "afterRoute":
      w.afterTouch=w.newAfter;w.newAfter=null;
      w.note("After the touch and go","Next you’ll fly "+label(w,w.afterTouch)+".");
      if(w.accepted)w.expect("listen");else w.sequence();
      break;
    case "reportPoint":
      w.awaitReport=true;w.expect("listen");break;
    case "atPoint":
      w.awaitReport=false;
      w.reportPoint=null;
      if(p.plan)w.plan=p.plan;
      w.reported=true;
      if(w.own.phase==="downwind")w.sequence();
      else w.offerLanding(true);
      break;
    case "stayTower":
      w.exitAck=true;
      if(p.reportedClear)w.reportClear=false;
      if(w.own.phase==="clear")whenClear(w);
      else w.expect("listen");
      break;
    case "clearTower":
      w.order("parkQuery","parkWithTower");break;
    case "parkWithTower":
      w.requestedBack=p.back;
      w.exitTurn=false;
      w.order(p.back?"backGround":"parkGround","exit");
      break;
    default:return false;
  }
  return true;
}


// Offer at most one optional exercise on a normal downwind. Aircraft
// ahead and a pilot's own request take precedence over a random question.
export function onSequence(w,sight){
  if(w.own.phase!=="downwind"||w.lapQuestion||w.sequenced||w.accepted||w.short)return false;
  const t=w.own;
  const even=draw(w,"sequence",w.laps),room=t.p.u<w.frame.end-134;
  const other=[...w.planes.values()];
  const holding=other.some(a=>a.phase==="hold");
  const spacing=!!w.ahead||w.downwindAhead||!!w.runway;
  // A touch-and-go already on base can be back on downwind before
  // the student finishes a 360. Reserve the rejoin point for that lap.
  const freeOutside=!other.some(a=>["arriving","joiningDownwind","downwind","orbit","crosswind","around"].includes(a.phase)||
    a.closed&&["ready","entering","rolling","climb"].includes(a.phase)||["base","final"].includes(a.phase)&&(a.touch||a.balk));
  if(w.newAfter&&room&&w.plan==="tng"){
    w.lapQuestion=true;offerAfter(w,w.newAfter);return true;
  }
  if(sight||!room)return false;
  if(extendForTraffic(w))return true;
  if(w.free&&spacing&&even<.27&&freeOutside&&w.own.p.u<110&&!w.lead){
    w.lapQuestion=true;
    w.order("circleCheck","orbitQuestion");return true;
  }
  if(w.plan==="tng"&&!w.afterTouch){
    if(w.free&&holding&&even<.15){
      w.lapQuestion=true;
      w.order("askOption","fullQuestion");return true;
    }
    if(even<(w.free?.77:.39)){
      w.lapQuestion=true;
      w.order("askAfter","afterTouch");return true;
    }
  }
  if(spacing||w.slot)return false;
  w.lapQuestion=true;
  if(w.plan==="full"&&holding&&even<.53){
    w.order("askShort","shortQuestion");return true;
  }
  if(even<(w.free?.60:.36)){
    w.reportPoint=draw(w,"mark",w.laps)<.52?"base":"abeam";
    w.order(w.reportPoint==="base"?"reportBase":"reportAbeam","reportPoint");return true;
  }
  return false;
}

export function beforeExit(w){
  if(planExitCrossing(w))return;
  const variant=draw(w,"rollout",w.laps);
  w.stayWithTower=!!w.field.tower&&w.finishPlan==="full"&&variant<(w.free?.66:.26);
  w.reportClear=w.stayWithTower&&variant<.17;
}
function whenClear(w){
  if(w.need==="parkWithTower"||w.need==="clearTower"||w.pending)return;
  w.stayWithTower=false;w.exitTurn=false;
  if(w.reportClear)w.expect("clearTower");
  else if(!useBravoRequest(w))w.order("parkQuery","parkWithTower");
}

export function turnAway(w,d){
  const phase=w.own.phase;
  w.depart=d;
  w.crossReadyAt=null;w.upwind=false;
  w.expect("listen");
  w.release();
  w.reportPoint=null;w.awaitReport=false;
  w.accepted=w.sequenced=w.continuing=w.following=w.extending=false;
  if(phase==="climb"&&w.own.p.u>w.frame.climbOut.u+1){
    w.afterClimb=d;
    return;
  }
  if(d==="closed"){
    w.note("Staying local","You changed the departure to a circuit.");
    if(phase==="climb")w.crosswind(true);
    else if(phase==="downwind")w.expect("report");
    return;
  }
  w.outbound=true;
  if(!w.field.tower){
    w.leftCall=true;
    w.traffic.hear("outbound");
  }
  w.note("On course","The airplane turned "+label(w,d)+".");
  let course=directions[d]??w.frame.hdg;
  if(d==="straight"&&phase!=="climb")course=w.own.hdg;
  const seconds=55+Math.round(Math.abs((w.own.hdg-course+540)%360-180)/4);
  trackHeading(w,"outbound",course,w.frame.localDepartureFt,{seconds,rate:32,speed:12,end:()=>{
    if(w.field.tower)w.order("released","released");
    else w.finish("Clear of the pattern");
  }});
}
export function delayDepartureTurn(w){
  if(!w.delayTurn||!w.field.tower)return false;
  const side=turnSide(w,w.depart);
  trackHeading(w,"climb",w.frame.hdg,1500,{rate:32,speed:7});
  w.order(side==="left"?"leftNow":"rightNow","turnOnCourse",{delay:2.3});
  return true;
}

export function towerMonitor(w){
  const a=w.own;
  if(a.phase==="around")w.requestedBack=false;
  if(!w.field.tower||w.station!=="tower"||w.air.keyed||w.pending)return;
  if(a.phase==="hold"){checkDepartureWait(w);return;}
  // A late readback can span the boundary. Ask for the position now
  // instead of promising a future call or repeating the expired request.
  if(a.phase==="outbound"&&w.need==="outboundRead"&&w.frame.outside(a.p)){
    w.leavingAsked=true;
    w.expect("clearDelta");
    return;
  }
  // A long exchange can use the entire window. Give Tower the actual
  // position on downwind instead of teaching a late "abeam" report.
  if(a.phase==="downwind"&&w.reportPoint==="abeam"&&
      (w.need==="markAbeam"||w.need==="reportPoint"||w.awaitReport&&w.need==="listen")&&
      a.p.u>w.frame.end&&!w.frame.abeam(a.p)){
    w.awaitReport=false;
    if(w.need==="markAbeam")w.missed("abeam");
    w.expect("backDownwind");return;
  }
  // Update that cue even while receiving. The next chance to key the
  // mic can be the very frame in which another airplane stops talking.
  if(w.air.busy)return;
  // Follow up once if the pilot has had a real chance to answer. The
  // lead may have landed while we waited. Issue a current clearance if
  // the runway has opened, or restate the still-applicable instruction.
  const last=w.air.lastOwn;
  if(a.phase==="downwind"&&last&&last!==w.promptedOrder&&w.air.tuned==="tower"&&
      w.replyTime>=14&&w.hadOpening&&!w.repair&&
      ["traffic","follow","continue","extend","land"].includes(w.need)){
    w.promptedOrder=last;
    w.resetResponseTime();
    if(w.need==="continue"&&!runwayBlock(w,a)||
       ["traffic","follow"].includes(w.need)&&w.lead?.phase==="final"&&w.lead.remaining<10)
      w.offerLanding(true);
    else w.repeat(false,true);
    return;
  }
  if(a.phase==="downwind"&&w.reportPoint==="abeam"&&w.need==="reportPoint"&&a.p.u>=w.frame.end-18){
    // If the pilot gets a gap at the reporting point, let the position
    // report itself acknowledge Tower's request.
    w.expect("markAbeam");return;
  }
  if(a.phase==="clear"&&w.stayWithTower&&w.exitAck){whenClear(w);return;}
  if(w.awaitReport&&a.phase==="downwind"&&w.need==="listen"){
    if(w.reportPoint==="abeam"&&a.p.u>=w.frame.end-18){
      w.awaitReport=false;w.expect("markAbeam");
    }
    if(w.reportPoint==="base"&&a.p.u>=w.frame.end+13){
      w.awaitReport=false;
      if(w.downwindAhead||w.ahead?.phase==="base")w.extendDownwind(14);
      else {w.base();w.expect("markBase");}
    }
  }
  if(a.phase==="final"&&w.need==="markBase"){
    w.missed("base");
    w.offerLanding(true);
  }
  if(a.phase==="outbound"&&w.leavingAsked&&w.need==="listen"&&w.frame.outside(a.p)){
    w.expect("clearDelta");
  }
}
export function towerCue(w,{cue,ack,ask,rw}){
  const n=w.need,{exit,ops,side:pattern}=w.field;
  if(w.stayWithTower&&n==="listen"&&w.own.phase==="rollout")return cue("Exit "+ops.hand+" at "+exit,"Stay on Tower. Report only once clear if requested.");
  if(w.awaitReport&&n==="listen")return cue(w.reportPoint==="base"?"Report turning "+pattern+" base":"Report abeam the numbers","Keep listening. Make the position report when you reach the reporting point.");
  if(w.own.phase==="orbit"&&n==="listen")return cue("Making one "+outsideTurn(w)+" 360","Report when you’re back on the "+pattern+" downwind.");
  switch(n){
    case "immediate":return cue("Ready to go immediately?","Answer honestly and hold short. You still need a separate takeoff clearance.",ask("affirmative, ready for immediate departure"),ask("unable, we need another minute"));
    case "takeoff":if(w.delayTurn)return cue("Fly runway heading","Repeat the heading instruction and takeoff clearance. Tower will call your turn.",ack("fly runway heading, "+rw+", cleared for takeoff"));return;
    case "turnOnCourse":case "afterRoute":case "amendRoute":{
      const d=n==="afterRoute"?w.newAfter:n==="amendRoute"?w.changeTo:w.depart;
      const side=n==="amendRoute"?w.changeSide:turnSide(w,d);
      const route=d==="closed"?pattern+" closed traffic":side?side+" turnout":"straight out";
      return cue("Confirm the route",n==="afterRoute"?"This is the plan after the touch and go. Listen for your landing clearance.":"Confirm the new route before turning.",ack(route+(n==="afterRoute"?" after the touch and go":d==="closed"?", will report midfield downwind":"")));
    }
    case "afterTouch":return cue("After the touch and go","Stay for another circuit or tell Tower where you want to depart.",ask("staying in the pattern"),ask("northbound after the touch and go"));
    case "outboundRead":return cue("Confirm the reporting point","Stay on Tower. Acknowledge that you’ll call again when leaving the Delta.",ack("will report leaving the Delta"));
    case "clearDelta":{
      const d=w.frame.range(w.own.p);
      const position=d>w.field.delta.radius+.6?
        "clear of the Delta, "+Math.round(d)+" miles "+sector(w):"leaving the Delta "+label(w,w.depart);
      return cue("Report clear of the Delta","Give your position now and listen for a frequency change.",ask(position));
    }
    case "shortQuestion":return cue("Can you make a short approach?","If you can, say so. If you need the regular pattern, tell Tower.",ask("affirmative, we can make a short approach"),ask("unable short approach"));
    case "fullQuestion":return cue("Can you make a full stop?","A full stop changes this flight. Say unable if you’d like to wait for another opportunity.",ask("affirmative, full stop"),ask("unable, request touch and go"));
    case "orbitQuestion":return cue("Can you make a 360?","Tower wants extra spacing. Say whether you can accept and wait for instructions.",ask("affirmative, able"),ask("unable"));
    case "orbitRead":return cue("Acknowledge the 360","Include the direction. Wait until you’ve completed the turn to report downwind.",ack("one "+outsideTurn(w)+" three sixty, will report back on downwind"));
    case "reportPoint":return cue("Acknowledge the reporting point","You’ll make the position report later. Listen for landing clearance.",ack("will report "+(w.reportPoint==="base"?"turning "+pattern+" base":"abeam the numbers")+", "+rw));
    case "markAbeam":return cue("Abeam the numbers","You’re alongside the approach end. Give Tower your position.",ask("abeam the numbers, "+rw));
    case "markBase":return cue("Report "+pattern+" base","Give your position and listen for a separate landing clearance.",
      ask((w.frame.turningOntoLeg(w.own)?"turning ":"")+pattern+" base "+rw));
    case "backDownwind":return w.reportPoint==="abeam"?
      cue("Report your current position","You’ve passed the numbers. Tell Tower where you are now.",ask(pattern+" downwind past the numbers, "+rw)):
      cue("Back on downwind","The turn is complete. Recheck the sequence and tell Tower you’re back.",ask("back on "+pattern+" downwind "+rw));
    case "exitOnly":return w.own.phase==="clear"?
      cue("Stay on Tower","Report clear at "+exit+" and wait for Tower’s handoff.",ack("clear of "+rw+" at "+exit+", staying with you")):
      cue("Stay on Tower","Read back the exit. Wait for a handoff before switching to Ground.",ack(ops.hand+" at "+exit+", "+(w.reportClear?"will report clear":"staying with you")));
    case "clearTower":return cue("Report clear to Tower","Your airplane is clear at "+exit+". You’re still on Tower.",ask("clear of "+rw+" at "+exit));
    case "parkWithTower":{
      const ramp=ask(w.field.metro?"north ramp":"FBO ramp"),again=ask("request taxi back for departure");
      return w.requestedBack?cue("Confirm taxi back","Tell Tower you want another departure. Wait for taxi instructions.",again,ramp):
        cue("Where are you parking?","Tell Tower your parking destination or request another departure.",ramp,again);
    }
  }
}
