// A departure number describes this runway's current queue. It gives
// neither the runway to an aircraft nor permission to start moving.
import {speakRunway} from "../radio/js/callsign.js?v=0a1d61a406";
import {directionName} from "./plans.js?v=0a1d61a406";
import {departureCheck} from "../radio/js/frequency-pilot.js?v=0a1d61a406";
import {draw} from "./random.js?v=0a1d61a406";

const answers={
  queueFirst:"you’re number one for departure. I’ll call you.",
  queueSecond:"you’re number two for departure. I’ll call you.",
  queueLanding:"you’re number one for departure. Waiting on landing traffic.",
  queueSpacing:"you’re number one for departure. Waiting for spacing.",
  queueFirstReady:"you’re number one for departure. Will you be ready when I call?",
  queueSecondReady:"you’re number two for departure. Will you be ready when I call?",
  queueEstimateReady:"no estimate yet. Will you be ready when I call?",
  queueEstimate:"no estimate yet. I’ll call you.",
  queueTime:"how much time will you need before you’re ready?",
  queueCheck:"will you be ready when I call?",
  queueNotReady:"advise when ready. I’ll get you in the sequence.",
  queueStandby:"roger, I’ll call you."
};
export function addQueueLines(f,book){
  if(!f.tower)return;
  const add=(name,text,group="queue")=>{
    const key="tower."+name;
    book.set(key,{...book.get("tower.immediate"),key,alternateFor:null,text,take:group+"/"+key});
  };
  for(const [name,text] of Object.entries(answers))add(name,text);
  add("queueHold","hold short of Runway "+speakRunway(f.rw)+". Expect a short delay.",f.rw);
}

export function queuedAhead(w){
  const a=w.planes.get(w.runway||w.slot);
  return !!a&&!a.circuits&&["ready","entering","lined","rolling"].includes(a.phase);
}
export function sequenceLine(w,key){
  // Evaluate at key-up, including a repeat. A takeoff roll can finish
  // between the student's question and Tower getting the frequency.
  if(/^tower\.queue(?:First|Second)Ready$/.test(key)){
    return queuedAhead(w)?"tower.queueSecondReady":"tower.queueFirstReady";
  }
  if(!/^tower\.queue(?:First|Second|Landing|Spacing)$/.test(key))return;
  if(queuedAhead(w))return "tower.queueSecond";
  const onRunway=w.planes.get(w.runway);
  if(onRunway?.phase==="rollout"||["final","base","straightIn"].includes(w.ahead?.phase))
    return "tower.queueLanding";
  if(w.blocked||w.arrivalSoon()||w.now<w.departureUntil)return "tower.queueSpacing";
  return "tower.queueFirst";
}

// Recognize a question before the more general "are we cleared?"
// parser. Never treat a guess about sequence as a readback of a number.
function askingSequence(s){
  return /\b(?:what(?: s| is)?|check(?:ing)?|confirm|request|say|verify|advise) (?:our |my |the )?(?:departure )?(?:number|sequence|(?:place|spot|position) in (?:the )?(?:line|queue|sequence))\b/.test(s)||
    /\bwhere (?:are we|am i|we are|i am|do (?:we|i) (?:stand|fall)) (?:at |in |for |on )?(?:the )?(?:line|queue|sequence|departure|takeoff)\b/.test(s)||
    /\b(?:are we|am i) (?:still )?(?:next|number)\b|\bwhat position (?:are we|am i) in\b/.test(s)||
    /\bhow many (?:more )?(?:aircraft |airplanes |planes |departures? )?(?:are |in line )?(?:ahead|(?:in front of|before) (?:us|me))\b/.test(s);
}
function askingDelay(s){
  return /\bhow (?:much )?long(?:er)?\b|\bhow much of a (?:wait|delay)\b/.test(s)||
    /\b(?:how(?: s| is) (?:the )?(?:delay|wait) looking|what (?:are we|am i) looking at for (?:a )?(?:delay|wait)|(?:departure|delay) estimate|(?:a )?ballpark (?:on|for) (?:the )?delay)\b/.test(s)||
    /\bwhen (?:can (?:we|i)|(?:we|i) can) (?:expect )?(?:to )?(?:depart|departure|takeoff|go)\b/.test(s)||
    /\b(?:what(?: s| is)?|any|request|say|expect(?:ing)?|is there|will there be|updates? on|estimate (?:of|for)) (?:an? |the |our |my )?(?:idea (?:on |of )?(?:the )?)?(?:(?:expected|estimated|departure|takeoff|further) )?(?:wait|delay|time (?:for|until|to) (?:takeoff|departure)|departure time)\b/.test(s);
}
export function inquiry(words){
  if(askingSequence(words))return {estimate:false};
  if(askingDelay(words))return {estimate:true};
}
const takesTime=/\b(?:give (?:me|us)|need|take|allow|in|another|about|approximately) (?:\w+ ){0,4}(?:minutes?|seconds?|moments?|secs?|mins?)\b/;
const negative=/\b(?:negative|not (?:quite )?ready|unable|can t|cannot|stand ?by|almost ready|nearly ready|will be ready (?:in|after))\b/;
const amount=/\b(?:a|\d+|(?:a )?(?:few|couple)(?: of)?) (?:(?:more|additional) )?(?:seconds?|minutes?|secs?|mins?|moments?)\b/;
const callback=/\b(?:(?:we|i) (?:ll|will|can)|will|going to) (?:call(?: you)?(?: back)?|report|advise|let you know|get back to you)(?= (?:when|once|as soon|later|shortly|in|ready|thanks|thank you)\b|$)/;
const extraTime=/\b(?:need|require|want|could use|can use|give (?:me|us)|allow (?:me|us)|can (?:i|we) (?:get|have)) (?:another |some )?(?:time|extra time|more|longer|a little|a bit|a few|a couple)\b/;
const unfinished=/\b(?:(?:need|have|got) to (?:wait|finish|complete|do|run|check)|(?:still|just) (?:finishing|completing|running|doing|checking|working on)|(?:finish|complete|after|pending|still going) (?:our |the |my )?(?:final )?(?:checks?|checklist|run ?up)|ready (?:except for|after|once)|hold on)\b/;
const estimated=(words,digits)=>takesTime.test(words)||amount.test(digits);

// A pilot asking for time has not accepted a runway clearance, even
// if the same transmission contains an otherwise complete readback.
export function explicitlyNeedsTime(words,digits){
  return estimated(words,digits)||extraTime.test(words)||unfinished.test(words)||callback.test(words);
}
// “We will” answers Tower's yes/no question. “We will ...” followed
// by another verb might mean the pilot will wait or call back instead.
function readyAnswer(words,need){
  const answer=words.replace(/\b(?:liberty|summit|metro|tower|thanks|thank you|uh|um)\b/g," ").replace(/ +/g," ").trim();
  const simple=answer.replace(/\b(?:if|when) (?:you (?:are|can|call|need us|get a chance|have a chance)|called)\b/g,"");
  if(/\b(?:if|when|unless|might|may|maybe|probably|except|until|after|pending|should|as long as|to be ready)\b/.test(simple))return false;
  if(/\b(?:are you|can you|will you|would you|do you|are we|am i|can we|can i|want to know|let (?:me|us) know|didn ?t|did not)\b/.test(simple))return false;
  if(/\b(?:wasn ?t|weren ?t|ready as soon as|ready (?:to|for) (?:do |start |the |our |a |further )*(?:instructions|cross|run ?up|checks?|checklist))\b/.test(answer))return false;
  if(/\b(?:ready|all set|good to go|right away|immediately)\b/.test(answer))return true;
  if(need!=="sequenceReady"&&need!=="immediate")return false;
  const reply=answer.replace(/^(?:affirm(?:ative)?|yes|yep|yeah) /,"");
  if(/^(?:affirm(?:ative)?|yes|yep|yeah|able|can do|that works|(?:we|i) (?:can|will)(?: do (?:that|it))?)$/.test(reply))return true;
  return /^(?:(?:we (?:are|re)|i (?:am|m)) able|(?:we|i) can|able)(?: (?:to )?(?:go|depart|take it|(?:make|take|accept) (?:an )?immediate departure))?(?: now)?$/.test(reply);
}
const prohibited=/\b(?:cleared|cross(?:ing)?|enter(?:ing)?|rolling|taxi via|line up|turn(?:ing)?|departing|take the runway)\b/;
function readyReply(w,c,timing){
  const {depart,pattern,leaving,direction,straight,wrongSide,deny,verified}=c;
  const reply=c.need==="immediate"?{act:"immediate",can:true}:{act:"queueReady"};
  if(wrongSide||pattern&&leaving||new Set(direction).size>1||straight&&direction.length)
    return deny("Tell Tower one plan for departure and check the pattern direction.");
  if(depart&&depart!==w.depart){
    if(!w.free||w.radar)return deny("Ask Tower to change the departure separately from the readiness check.");
    reply.depart=depart;
  }
  return verified(timing,reply);
}
export function readDepartureQueue(w,c){
  if(w.station!=="tower")return;
  if(c.phase!=="hold"&&!(c.phase==="lined"&&c.need==="takeoff"))return;
  const {need,words,ready,unsafe,rolling,conflict,verified,optional,initial,deny}=c;
  const busy=unsafe||rolling||prohibited.test(words);
  // A callsign correction from Tower can reset contact while a pilot
  // is still answering a question. Do not turn that answer into a new
  // initial call, or the "one" in "stand by one" into a runway.
  const hasRunway=/\b(?:runway|hold(?:ing)? short|(?:at|for|on|ready|takeoff|departure) \d{1,2}[lrc]?)\b/.test(c.digits);
  const timing={...need==="departure"?initial:{},...hasRunway?optional:{},departureTime:true};
  const declined=departureCheck(w)?.ask==="checkReady"&&/\b(?:no|nope|not yet|can wait|will wait|ll wait|but wait)\b/.test(words);
  const delay=explicitlyNeedsTime(words,c.digits)||c.more||negative.test(words)||declined;
  const estimate=estimated(words,c.digits)||callback.test(words)||/\bstand ?by\b/.test(words);
  const waiting=need==="listen"&&(w.waiting||w.delayExercise==="waiting")&&!w.standby;
  // On a single strip, reject invented sides without confusing
  // a subsequent “right turnout” or “right away” with a designator.
  if((waiting||need==="sequenceReady"||need==="timeNeeded"||w.free&&need==="departure")&&!/[LR]$/i.test(w.field.rw)&&
      /\b\d{1,2} ?(?:left|right|center|[lrc])(?:$| (?:at|aircraftid|holding|ready)\b)/.test(c.digits))
    return deny("Check the runway. You’re holding short of Runway "+w.field.rw+".","wrongRunway");
  if(waiting&&!busy&&!conflict){
    // "Roger" is optional here. It cannot satisfy a new instruction,
    // restart the delay, or authorize movement past the hold line.
    const note=c.digits.replace(/\b(?:aircraftid|liberty|summit|metro|tower|thanks|thank you)\b/g," ").replace(/ +/g," ").trim();
    if(/^(?:roger|wilco|copy|copied|understood|standing by|we (?:will|ll) (?:wait|stand by))(?: (?:that|standing by|we (?:will|ll) (?:wait|stand by)))?$/.test(note))
      return {act:"queueAck"};
    const ack=note.match(/^(?:(?:roger|wilco|copy) )?(?:we (?:will|ll|are|re) (?:be )?)?hold(?:ing)? short(?: of)?(?: (?:runway )?\d{1,2}(?: ?(?:left|right|l|r))?)?(?: at (\w+))?$/);
    if(ack){
      if(ack[1]&&ack[1]!==w.field.hold.toLowerCase()&&ack[1]!==w.field.ops?.entry.toLowerCase())return deny("You’re holding short at "+w.field.hold+".");
      return verified(optional,{act:"queueAck"});
    }
  }
  // A request for extra time takes precedence over “how long is the
  // delay?” in the same call. Never keep a slot after “we need a minute”.
  const question=!delay&&inquiry(words);
  const readsHold=w.free&&need==="hold"&&!w.standby&&w.depart&&!busy&&
    /\bhold(?:ing)? short\b/.test(words)&&!/\b(?:through|past|beyond|enter|should|shall|do (?:we|i)|want us to)\b/.test(words);
  const checkHold=response=>verified({...timing,holdShort:w.field.rw,departurePoint:w.field.ops.entry},response,"repeatShort");
  if(readsHold&&delay){
    // A delay report without a valid hold readback still gets a hold
    // instruction. Never treat “not holding short” as compliance.
    if(/\b(?:not|never|won t|don t|unable|cannot|can t) (?:to |be )?hold(?:ing)? short\b/.test(words))
      return deny("Stay short of the runway and confirm the hold instruction.","repeatShort");
    return checkHold(estimate?{act:"more",held:true}:{act:"askTime"});
  }
  if(question){
    if(busy||/\b(?:(?:for|4) (?:landing|arrival)|runway length|fuel|weather|wind|runway heading|runway remaining|taxi time|to taxi|how long (?:is )?(?:(?:the|our|this) )?runway)\b/.test(words))
      return deny("Ask about the departure sequence separately from a clearance or movement.");
    // “Holding short of 32, how long is the wait?” can do both jobs.
    // A question alone still needs a complete hold-short readback.
    if(need==="hold"){
      if(readsHold&&!conflict)return checkHold({act:"hold",inquiry:question});
      return {act:"repeat"};
    }
    if(need==="takeoff"||need==="lineup")return {act:"checkDeparture"};
    if(need==="sequenceQuery"||need==="sequenceReady"||waiting)
      return verified(hasRunway?optional:{},{act:"queue",...question,exercise:need!=="listen"||w.delayExercise==="waiting"});
    if(need==="departure"){
      // A ready pilot asking about a delay still gets the normal
      // departure or hold instruction. Validate the entire ready call.
      if(ready&&!conflict)return;
      return verified(timing,{act:"queueNotReady"});
    }
    return deny("Finish the current exchange before asking about the delay.");
  }
  if(need==="sequenceQuery"){
    if(busy)return deny("Remain short. Ask Tower where you are in the departure sequence.");
    if(!delay)return deny("Ask Tower about your place in line or the expected delay.");
  }
  // A waiting pilot can volunteer an update without a prompt. They
  // still need Tower to issue a separate runway clearance.
  const update=w.free&&waiting&&w.depart&&!delay&&(ready||/\b(?:good to go|all set)\b/.test(words));
  const immediate=w.free&&need==="immediate";
  if(need==="sequenceReady"||need==="timeNeeded"||update||immediate){
    if(busy||/\b(?:hold short|cleared|runway heading|if able|ready to copy|ready (?:to|for) taxi|ready for instructions|ready (?:for (?:the |a )?)?radio check)\b/.test(words))
      return deny("Tower only asked about readiness. You’re still holding short.");
    if(/\b(?:don t|do not|never|no|not) (?:want|need|require|stand ?by)\b/.test(words))
      return deny("Tell Tower if you’re ready or need more time.");
    // In “yes, no problem” the pilot agreed. Do not ignore a separate
    // negative, such as “no problem, we won't be ready”.
    const answer=words.replace(/\bno (?:problem|delay)\b/g," ").trim();
    const declined=delay||/\b(?:no|nope|not|never|don t|wont|won t|cancel|almost|still working|when we (?:finish|complete))\b/.test(answer);
    if(immediate&&(declined||/\b(?:can|will|ll|prefer to) (?:hold|wait)\b/.test(answer)))
      return verified(timing,{act:"immediate",can:false});
    if(declined)
      return verified(timing,{act:need==="sequenceReady"&&!estimate?"askTime":"more"});
    if(readyAnswer(answer,need))return readyReply(w,c,timing);
    if(immediate)return deny("Tell Tower if you can go right away. Keep holding short.");
    return deny(need==="timeNeeded"?"Give Tower a time estimate, or say you’ll advise when ready.":"Tell Tower whether you can be ready or need time.");
  }
  if(delay&&["departure","direction","immediate","sequenceQuery","listen","takeoff","lineup","hold"].includes(need)){
    if(/\b(?:don t|do not|never|no|not) (?:want|need|require|stand ?by)\b/.test(words))
      return deny("Tell Tower if you’re ready or need more time.");
    if(busy||need==="hold"&&w.standby||need==="listen"&&!waiting)return;
    if(need==="immediate")return verified(timing,{act:"immediate",can:false});
    if((need==="sequenceQuery"||w.free&&w.waiting)&&!estimate)
      return verified(timing,{act:"askTime"});
    return verified(timing,{act:"more"});
  }
  if(w.free&&need==="departure"&&ready&&/\bready\b/.test(words)&&!readyAnswer(words,need))
    return deny("Tell Tower if you’re ready to depart now or need more time.");
}

export function startDelay(w){
  if(w.delayExercise!=="start"||w.own.phase!=="hold")return false;
  w.waiting=w.standby=false;
  w.delayExercise="holding";
  w.order("queueHold","hold");
  return true;
}
function waitForGap(w){
  w.waiting=true;
  w.standby=false;
  w.departureReplyAt=w.now;
  w.waitUntil=Math.max(w.waitUntil||0,w.now+2.8);
}
function answerInquiry(w,request,check){
  w.departureQuery=true;
  w.waiting=false;
  if(w.delayExercise)w.delayExercise="asked";
  if(check){
    w.checkedReady=true;
    w.order(request.estimate?"queueEstimateReady":"queueFirstReady","sequenceReady");
  }else w.order(request.estimate?"queueEstimate":"queueFirst","listen",{end:()=>waitForGap(w)});
  w.note("Departure sequence","You checked the delay with Tower. Stay behind the hold line until Tower authorizes runway entry.");
}

// Check in occasionally during a real, extended wait. A parallel jet,
// a transient conflict, or a clear runway is not a departure queue.
function stillWaitingOnTraffic(w){
  if(!w.blocked&&!w.arrivalSoon())return false;
  if(w.ahead)return true;
  const lead=w.planes.get(w.runway||w.slot);
  return !!lead&&(queuedAhead(w)||lead.phase==="rollout"&&lead.remaining>8);
}
export function checkDepartureWait(w){
  if(!w.free||!w.waiting||w.standby||!w.depart||w.checkedReady||w.need!=="listen"||
     w.own.phase!=="hold"||w.tuned!=="tower"||w.air.busy||w.air.pendingCorrection())return;
  const since=Math.max(w.waitUntil||0,w.departureReplyAt||0);
  if(w.now-since<14+draw(w,"queue-check",w.legs)*9||
     draw(w,"sequence",w.legs)>=(w.density==="busy"?.55:.32)||!stillWaitingOnTraffic(w))return;
  // Let exchanges already underway and runway-critical calls finish.
  if(w.air.queue.some(q=>q.station==="tower"&&q.priority>=6&&q.at<=w.now+1))return;
  w.waiting=false;
  let transmitted=false;
  w.order("queueFirstReady","sequenceReady",{
    priority:4,life:4,
    valid:()=>transmitted||w.tuned==="tower"&&stillWaitingOnTraffic(w),
    begin:()=>{transmitted=w.checkedReady=true;},
    expired:()=>{w.waiting=true;}
  });
}
export function processDepartureQueue(w,p,text=""){
  if(w.free&&w.station==="tower"&&w.own.phase==="hold"){
    const waitFor=p.act==="more"?"moreTime":p.act==="queueNotReady"?"queueNotReady":null;
    if(p.act==="departureCheck"||waitFor&&p.position){
      w.departureCheck={ask:waitFor||p.ask,position:p.position,ready:!waitFor&&p.ready,depart:p.depart,choice:p.choice,
        visit:w.com.visit,leg:w.legs,field:w.field.id,rw:w.field.rw,entry:w.field.ops.entry,tail:w.cs.body};
      if(!waitFor){
        w.order(p.ask,"departure");
        return true;
      }
    }else if(w.departureCheck){
      const d=departureCheck(w);
      if(waitFor){
        w.departureCheck=d?.position?{...d,ask:waitFor,ready:false}:null;
      }else if(!d||p.act==="depart"||p.act==="requestRadar")w.departureCheck=null;
    }
    // The normal departure parser has already verified identity, intent,
    // position and runway. Respond to an appended question only if a
    // hold is actually issued and acknowledged before the clearance.
    if(p.act==="depart"&&w.need==="departure")
      w.readyInquiry=inquiry(text.toLowerCase().replace(/[^a-z0-9]+/g," "));
    if(["more","askTime","lineup","takeoff"].includes(p.act)||p.act==="immediate"&&!p.can)
      w.readyInquiry=null;
    if(p.depart&&(p.act==="queueReady"||p.act==="immediate"&&p.can)){
      w.depart=p.depart;
      w.askDeparture=false;
      w.note("Departure changed",p.depart==="closed"?"You asked to stay in the pattern.":"You changed your departure direction.");
    }
  }
  switch(p.act){
    case "more":
      if(!p.held)return false;
      // This pilot already read back the hold and supplied an estimate.
      // Do not ask for either again. A new ready report is still required.
      w.waiting=false;
      w.depart=null;
      w.askDeparture=false;
      w.order("moreTime","departure");
      break;
    case "hold":
      if(w.free&&!w.standby&&w.depart&&(p.inquiry||w.readyInquiry)){
        answerInquiry(w,p.inquiry||w.readyInquiry,false);
        w.readyInquiry=null;
        break;
      }
      if(w.delayExercise!=="holding"||w.standby)return false;
      w.expect("listen");
      w.delayExercise="waiting";
      w.after(5+draw(w,"hold-pause")*4,()=>{
        if(w.own.phase==="hold"&&w.need==="listen"&&!w.waiting&&!w.pending&&w.delayExercise==="waiting")
          w.expect("sequenceQuery");
      });
      break;
    case "confirmHold":
      // Tower has not released this pilot. Ask for a fresh hold
      // readback, rather than replaying an obsolete departure slot.
      w.waiting=false;
      if(w.delayExercise==="waiting")w.delayExercise="holding";
      w.order("correctShort","hold");
      break;
    case "queueAck":break;
    case "queueNotReady":
      w.order("queueNotReady","departure");
      break;
    case "queue":
      answerInquiry(w,p,p.exercise||w.free&&!w.checkedReady);
      break;
    case "queueReady":
      w.checkedReady=true;
      w.waiting=false;
      w.immediateAsked=true;
      w.order("queueStandby","listen",{end:()=>waitForGap(w)});
      break;
    case "askTime":
      w.waiting=false;
      w.order("queueTime","timeNeeded");
      break;
    default:return false;
  }
  return true;
}
export function queueCue(w,{cue,ask,ack,rw}){
  switch(w.need){
    case "departure":{
      const check=departureCheck(w);
      if(!check)return;
      if(check.ask==="askLocal"){
        if(!check.choice)return cue("Your departure plan",
          "Tower has your position. Use your call sign and say whether you want to stay in the pattern or leave in a particular direction.",
          ack("request "+w.field.side+" closed traffic"),ack("northbound departure"));
        const leaving=directionName(check.choice);
        return cue("Staying or departing?",
          "Tower heard both “"+leaving+"” and “staying in the pattern.” Your position is already confirmed. Give one plan with your call sign.",
          ack(leaving),ack("request "+w.field.side+" closed traffic"));
      }
      if(check.ask==="readHoldPosition")return cue("Which runway?",
        "Tower heard where you stopped. Give the runway number and side with your call sign. Stay behind the hold line.",ack(rw));
      if(check.ask==="position")return cue("Give your position",
        "Tower heard you’re ready. Report the runway you’re holding short of.",ack("holding short of "+rw));
      if(check.ask==="checkReady")return cue("Ready for departure?",
        "Tower has your position. Confirm readiness or ask for time. Keep holding short.",
        ack("affirmative, ready when you are"),ask("negative, we need a little more time"));
      return cue("Report when ready",
        "Keep holding short. Tell Tower when you’re ready to depart.",ask("ready now"));
    }
    case "listen":
      if(w.station!=="tower"||w.own.phase!=="hold"||w.standby)return;
      if(w.delayExercise==="waiting")return cue("Holding short of Runway "+w.field.rw,
        "Stay behind the hold line. Listen for a gap before asking Tower about the delay.");
      if(w.waiting)return cue("Holding short of Runway "+w.field.rw,
        "Stay behind the hold line. Tower will call when there’s room.");
      return;
    case "sequenceQuery":return cue("Check the delay","Wait for a gap. Ask once about your place in line. Keep holding short.",ask("what number are we for departure").replace(/\.$/,"?"),ask("how long is the delay").replace(/\.$/,"?"));
    case "sequenceReady":return cue("Can you be ready?","Tell Tower whether you’ll be ready when called. Keep holding short until you get runway instructions.",ack("affirmative, ready when you are"),ask("negative, we need a little more time"));
    case "timeNeeded":return cue("Give a time estimate","You’ll still need a fresh ready call before Tower can release you.",ack("about two minutes, we’ll advise when ready"),ask("ready now"));
  }
}
