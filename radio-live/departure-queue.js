// A departure number describes this runway's current queue. It gives
// neither the runway to an aircraft nor permission to start moving.
import {speakRunway} from "../radio/js/callsign.js?v=ffd57e6a41";
import {draw} from "./random.js?v=ffd57e6a41";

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
    /\bwhen (?:can (?:we|i)|(?:we|i) can) (?:expect )?(?:to )?(?:depart|departure|takeoff|go)\b/.test(s)||
    /\b(?:what(?: s| is)?|any|request|say|expect(?:ing)?|is there|will there be|updates? on|estimate (?:of|for)) (?:an? |the |our |my )?(?:idea (?:on |of )?(?:the )?)?(?:(?:expected|estimated|departure|takeoff|further) )?(?:wait|delay|time (?:for|until|to) (?:takeoff|departure)|departure time)\b/.test(s);
}
const takesTime=/\b(?:give (?:me|us)|need|take|allow|in|another|about|approximately) (?:\w+ ){0,4}(?:minutes?|seconds?|moments?|secs?|mins?)\b/;
const negative=/\b(?:negative|not (?:quite )?ready|unable|can t|cannot|stand ?by|almost ready|nearly ready|will be ready (?:in|after))\b/;
const amount=/\b(?:a|\d+|(?:a )?(?:few|couple)(?: of)?) (?:(?:more|additional) )?(?:seconds?|minutes?|secs?|mins?|moments?)\b/;
const callback=/\b(?:(?:we|i) (?:ll|will|can)|will|going to) (?:call(?: you)?(?: back)?|report|advise|let you know|get back to you)(?= (?:when|once|as soon|later|shortly|in|ready|thanks|thank you)\b|$)/;
const extraTime=/\b(?:need|require|want|could use|can use|give (?:me|us)|allow (?:me|us)|can (?:i|we) (?:get|have)) (?:another |some )?(?:time|more|longer|a little|a bit|a few|a couple)\b/;
const unfinished=/\b(?:(?:need|have|got) to (?:wait|finish|complete|do|run|check)|(?:still|just) (?:finishing|completing|running|doing|checking|working on)|(?:finish|complete|after|pending) (?:our |the |my )?(?:final )?(?:checks?|checklist|run ?up)|ready (?:except for|after|once)|hold on)\b/;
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
  if(/\b(?:are you|can you|will you|would you|do you|are we|am i|can we|can i|want to know)\b/.test(simple))return false;
  if(/\bready (?:to|for) (?:do |start |the |our |a )*(?:run ?up|checks?|checklist)\b/.test(answer))return false;
  if(/\b(?:ready|all set|good to go|right away|immediately)\b/.test(answer))return true;
  return need==="sequenceReady"&&/^(?:(?:affirm(?:ative)?|yes|yep|yeah) )?(?:affirm(?:ative)?|yes|yep|yeah|able|can do|that works|(?:we|i) (?:can|will)(?: do (?:that|it))?)$/.test(answer);
}
const prohibited=/\b(?:cleared|cross(?:ing)?|enter(?:ing)?|rolling|taxi via|line up|turn(?:ing)?|departing|take the runway)\b/;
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
  const delay=explicitlyNeedsTime(words,c.digits)||c.more||negative.test(words);
  const estimate=estimated(words,c.digits)||callback.test(words)||/\bstand ?by\b/.test(words);
  const waiting=need==="listen"&&(w.waiting||w.delayExercise==="waiting")&&!w.standby;
  // “32 right” at Liberty is not a strip. A following “right turnout”
  // or “right away” is a different use of the same word.
  if((waiting||need==="sequenceReady"||need==="timeNeeded")&&!w.field.metro&&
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
  if(!delay&&(askingSequence(words)||askingDelay(words))){
    if(busy||/\b(?:(?:for|4) (?:landing|arrival)|runway length|fuel|weather|wind|runway heading|runway remaining|taxi time|to taxi|how long (?:is )?(?:(?:the|our|this) )?runway)\b/.test(words))
      return deny("Ask about the departure sequence separately from a clearance or movement.");
    // A position in line is never a substitute for a hold-short readback.
    if(need==="hold")return {act:"repeat"};
    if(need==="takeoff"||need==="lineup")return {act:"checkDeparture"};
    if(need==="sequenceQuery"||need==="sequenceReady"||waiting)
      return verified(hasRunway?optional:{},{act:"queue",estimate:askingDelay(words)&&!askingSequence(words),exercise:need!=="listen"||w.delayExercise==="waiting"});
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
  if(need==="sequenceReady"||need==="timeNeeded"){
    if(busy||/\b(?:hold short|cleared|runway heading|if able|ready to copy|ready (?:to|for) taxi|ready for instructions|ready (?:for (?:the |a )?)?radio check)\b/.test(words))
      return deny("Tower only asked about readiness. You’re still holding short.");
    if(/\b(?:don t|do not|never|no|not) (?:want|need|require|stand ?by)\b/.test(words))
      return deny("Tell Tower if you’re ready or need more time.");
    // In “yes, no problem” the pilot agreed. Do not ignore a separate
    // negative, such as “no problem, we won't be ready”.
    const answer=words.replace(/\bno (?:problem|delay)\b/g," ").trim();
    if(delay||/\b(?:no|nope|not|never|don t|wont|won t|cancel|almost|still working|when we (?:finish|complete))\b/.test(answer))
      return verified(timing,{act:need==="sequenceReady"&&!estimate?"askTime":"more"});
    if(readyAnswer(answer,need))return verified(timing,{act:"queueReady"});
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
export function processDepartureQueue(w,p){
  switch(p.act){
    case "hold":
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
    case "queue":{
      const check=p.exercise||w.free&&!w.checkedReady;
      w.departureQuery=true;
      w.waiting=false;
      if(w.delayExercise)w.delayExercise="asked";
      if(check){
        w.checkedReady=true;
        w.order(p.estimate?"queueEstimateReady":"queueFirstReady","sequenceReady");
      }else w.order(p.estimate?"queueEstimate":"queueFirst","listen",{end:()=>waitForGap(w)});
      w.note("Departure sequence","You checked the delay with Tower. Stay behind the hold line until Tower authorizes runway entry.");
      break;
    }
    case "queueReady":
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
export function queueCue(w,{cue,ask,ack}){
  switch(w.need){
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
