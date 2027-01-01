// A student can tell Tower "we'll put it away" or change from a full
// stop to a touch and go. Only interpret their landing *request*. Preserve
// the entire identity, leg, runway, pattern side and station for validation.
// This routine cannot accept a clearance, turn the airplane or start a roll.
import {requestWords as trim,requestIds,pendingChoice} from "./request-parts.js?v=54a36a9c61";
import {uncertainPlan} from "./current-speaker.js?v=54a36a9c61";
import {supportedRequest} from "./suggest.js?v=54a36a9c61";
const digit="(?:zero|oh|one|two|three|four|five|six|seven|eight|nine|niner)";
const number="(?:[0-3]?\\d|(?:(?:zero|oh|one|two|three) )?"+digit+")";
const runway=new RegExp("\\brunway "+number+"(?: ?(?:left|right|center|[lrc]))?\\b");
const leg={report:"downwind",base:"base",final:"final"};
const point=/\b(?:touch|touchdown|touching|land|landing|full stop|option|low approach|stop and go|roll out|rolling out|last|final one|stop and taxi in|done|park|parking|pumps?|fuel|shut ?down|ramp|hangar|tie ?downs?|all the way|call(?:ing)? (?:it|this)|taking (?:it|this)|take (?:it|this)|finish\w*|quit|wrap|put .*away|on the ground|will be it|do it for|be it for|it for (?:us|me)|to a stop|enough)\b/;
const excluded=/\b(?:clear(?:ed|ance)?|go(?:ing)? around|missed approach|break off|balked|emergency|priority|mayday|pan pan|say again|repeat|stand by|unable|abort|extend(?:ing)?|sequenc\w*|sight|short approach|follow(?:ing)?|hold|cross(?:ing)?|cancel|line up)\b/;
const protectedTerm=/\b(?:[a-z]*\d\w*|runway|taxiway|zero|oh|two|three|four|five|six|seven|eight|nine|niner|ten|hundred|thousand|miles?|feet|altitude|heading|left|right|center|north\w*|east\w*|west\w*|south\w*|straight|depart\w*|frequency|contact|report|takeoff|rolling now|climb|turn|base|downwind|upwind|crosswind|final|approach|alpha|bravo|charlie|delta|echo|foxtrot|golf|hotel|india|juliett?|kilo|lima|mike|november|oscar|papa|quebec|romeo|sierra|tango|uniform|victor|whiskey|xray|yankee|zulu)\b/;
const others=/\b(?:there (?:full stop|touch and go|option|stop and go)|he|she|him|they|their|another (?:plane|aircraft|pilot)|(?:traffic|pilot|guy|aircraft|one|plane) (?:ahead|behind|in front)|other (?:pilot|one|plane|guy|traffic|aircraft)|cherokee|skyhawk|bonanza|mooney|piper|cessna|cirrus|warrior|archer|diamond|airplane|someone|somebody|did (?:we|you)|they re|was that|are you|heard|whether|do you|is that|said|asked about)\b/;
const tentative=/\b(?:maybe|may(?! (?:we|i) )|might|considering|perhaps|probably|possibl[ye]|whichever|guess|something about|unsure|not sure|discuss\w*|was|used to|almost|thought|haven t|wasn t|weren t|won t|cannot|can t|don t|never|or|could be|thinking|if (?!possible\b|you can\b)|unless|we ll see|let you know|advise on|we ll call you back|in case|talked about|one more (?:lap|circuit) and then|after another|correction$)\b/;
const deferred=/\b(?:next (?:one|trip|approach|landing|time|pass|circuit|lap)|another (?:lap|circuit|trip) (?:and |then )|later|eventually|last (?:time|lap|pass|circuit) (?:we|i)|(?:we|i) did|(?:we|i) (?:had|were)|after this one|on the next)\b/;
const change=/\b(?:correction|scratch that|instead of|rather than|switch(?:ing)?|chang(?:e|ing)|actually (?:let|make|we|i)|but now|but (?:we|i) (?:will|ll|want to) make|but (?:we|i) (?:would|d) like|(?:no|not) (?:a |the )?(?:full stop|touch and go)|(?:no|but) make (?:it|that)|negative on)\b/;
const touchBase=/\b(?:touch(?:ing)? base|keep in touch|(?:get|stay|be|put) in touch)\b/;
const standard=/^(?:(?:we (?:are|re|will|ll be)|request(?:ing)?|for|a|the|making|doing|it ll be|would like|we d like) )*(?:full stop(?: landing)?|touch and go|low approach|option|stop and go)(?: (?:this (?:one|time)|please|thanks|for us))?$/;
function reject(w){
  return {issue:true,reply:w.field.tower?"downwindPlan":null,
    hint:"Say what you plan to do on this landing, such as “full stop” or “touch and go.”"};
}
function splitCall(w,text,peer){
  let phrase=trim(text),before="",after="";
  if(!w.field.tower){
    const tail=phrase.match(/ (?:twin star|butler(?: county)?)(?: traffic)?$/);
    if(!tail)return;
    after=tail[0];phrase=phrase.slice(0,-after.length);
  }
  const ids=requestIds(w.cs);
  const id=ids.find(s=>phrase.endsWith(" "+s));
  if(id){after=" "+id+after;phrase=phrase.slice(0,-id.length).trim();}
  if(w.need==="intend"||peer&&!runway.test(phrase)){
    const opening=peer?/^(?:butler(?: county)?|twin star) traffic /:/^(?:(?:liberty|summit(?: metro)?) )?tower /;
    const lead=phrase.match(opening)?.[0]||"";
    phrase=phrase.slice(lead.length);
    const front=ids.find(s=>phrase.startsWith(s+" "));
    if(!!id===!!front)return;
    before=lead+(front?front+" ":"");
    if(front)phrase=phrase.slice(front.length).trim();
  }else{
    const rw=runway.exec(phrase);
    if(!rw)return;
    before=phrase.slice(0,rw.index+rw[0].length)+" ";
    if(!new RegExp("\\b"+(peer?"downwind":leg[w.need])+"\\b").test(before)||
       /\b(?:correction|instead|was|asking|reported|said|heard|maybe|might|will report|tell|last|ahead|behind|their|they|he|not|no|negative|unable|if|full stop|touch and go|option|request|planning|extend)\b/.test(before))return;
    phrase=phrase.slice(before.length).trim();
  }
  return {before,phrase,after};
}
function evidence(words){
  const full=/\b(?:full stop|last|final (?:lap|one)|stop and taxi in|day|park\w*|ramp|fuel|pumps?|tie ?downs?|hangar|shut ?down|stay down|done|quit\w*|call it|all the way|finish\w*|to a stop|on the ground|it for|will be it|wrap|put .+away|tak(?:e|ing) .+ \bin|head in|taxi in|land(?:ing)? (?:and|then|here)|do it for)\b/.test(words);
  const touch=/\b(?:touch|touching|touchdown|take off again|immediately take off)\b/.test(words);
  return {full,touch};
}
// A model may recognize both maneuvers but reverse which one the
// pilot withdrew. Read the order independently. With two goals the
// spoken connector and the model have to pick the same one.
function currentPlan(phrase){
  const named=[...phrase.matchAll(/\b(?:full stop|touch(?: and go)?|call (?:it|this) a day|go to (?:the )?(?:ramp|hangar)|park(?:ing)?)\b/g)];
  if(named.length!==2)return;
  const [a,b]=named;
  const first=a[0].startsWith("touch")?"tng":"full";
  const second=b[0].startsWith("touch")?"tng":"full";
  if(first===second)return;
  const lead=phrase.slice(0,a.index),join=phrase.slice(a.index+a[0].length,b.index),tail=phrase.slice(b.index+b[0].length);
  if(/\b(?:was that|that was|no longer|not sure|if|unless|maybe|whichever|might|or|later|thinking)\b/.test(phrase)||
     /\b(?:not|correction|scratch|negative|disregard|instead of|rather than)\b/.test(tail))return;
  const away=/\b(?:instead of|rather than|not|negative on|from)\b/;
  const revision=/\b(?:correction|scratch that|actually|but now|but (?:we|i) (?:will|ll|want to) make|but (?:we|i) (?:would|d) like|no make|but make)\b/;
  const before=away.test(lead),between=away.test(join),revised=revision.test(join);
  if(before&&between||revised&&between)return;
  if(before||revised)return second;
  if(between)return first;
  if(/\b(?:change|changing|switch|switching)\b/.test(lead)&&/\bto\b/.test(join))return second;
}
export function landingRequest(world,text,p,parse,model,local){
  const w=world.air.atKey||world;
  const peer=w.station==="ctaf"&&w.need==="listen"&&w.question?.kind==="intent"&&w.own.phase==="downwind";
  if(!w.free||w.pending||w.done||!w.com?.onChannel||w.incursion||w.question&&!peer||
     !["tower","ctaf"].includes(w.station)||!["downwind","base","final"].includes(w.own.phase)||
     !peer&&!["intend","report","base","final","land"].includes(w.need)||!text||text.length>430||
     p.incursion||p.explainID||p.reply==="sayFull"||p.declinesGo||
     (!p.issue&&!["plan","report","base","final","answer"].includes(p.act)))return;
  if(w.need==="intend"){
    const q=w.air.lastOwn;
    if(!q||q.station!==w.station||q.cut||q.offset||q===w.air.missed||q===world.air.active||
       q.visit!=null&&q.visit!==w.com.visit||!/\.(?:downwindPlan|sayApproach)(?:_v?\d+)?$/.test(q.key))return;
  }
  if(w.need==="land"){
    // A current clearance has its own readback and amendment rules. A
    // question about the other pilot cannot replace that clearance.
    if(p.act==="plan"&&(pendingChoice(trim(text))||others.test(trim(text).replace(trim(w.cs.abbrevSpoken),"").replace(trim(w.cs.fullSpoken),""))||tentative.test(trim(text))||deferred.test(trim(text))))
      return {issue:true,hint:"Read back the current clearance or request a change for your aircraft."};
    return;
  }
  const part=splitCall(w,text,peer);
  if(!part)return;
  const {phrase,before,after}=part;
  function clarify(){
    const again=reject(w);
    if(w.need!=="report"||w.own.phase!=="downwind")return again;
    // Independently verify the first clause with the very same rules
    // used for a standalone position report. Keep any original errors.
    const position=parse((before+after).trim());
    if(w.station==="tower"&&position.act==="report"&&!position.plan&&!position.sight)
      return {...position,checkPlan:true,tip:"Tower has your downwind report. Tell them your plan for this landing."};
    if(!w.field.tower&&position.downwindOnly)again.downwindOnly=true;
    if(position.issue&&!position.downwindOnly)return position;
    return again;
  }
  if(touchBase.test(phrase))return reject(w);
  // Recalling an earlier approach does not request the same one.
  // A direct change to a new plan is resolved below, in spoken order.
  if(/\b(?:we were|i was|(?:we|i) (?:had|have|ve) been) (?:doing|making|practicing|working on|flying)\b/.test(phrase)&&!change.test(phrase))
    return clarify();
  if(point.test(phrase)&&!change.test(phrase)&&uncertainPlan(phrase))return clarify();
  // "May we do a touch and go?" is a request when talking to Tower.
  // "We may do a touch and go" is tentative. On CTAF a question to
  // another pilot cannot substitute for an intentions report.
  if(!w.field.tower&&/\b(?:can|could|may|should) (?:we|i)\b/.test(phrase))return clarify();
  if(!phrase||phrase.length>235||!point.test(phrase)||standard.test(phrase))return;
  // "One low approach" is a count, not a runway number. Only in
  // response to the landing question, with no other digits or instructions.
  if(w.need==="intend"&&/^(?:request(?:ing)? )?one (?:low approach|stop and go|touch and go)(?: please)?$/.test(phrase))
    return parse(before+phrase.replace(/\bone\b/,"a")+after);
  if(/\b(?:full stop|touch and go) traffic\b/.test(phrase)&&p.plan)return reject(w);
  // The sequencing parser checks every referenced airplane and leg.
  if(excluded.test(phrase)||/\b(?:number (?:two|three|four|\d+)|behind (?:a|the|that))\b/.test(phrase))return;
  if(pendingChoice(phrase))return clarify();
  const {full,touch}=evidence(phrase);
  const switchPlan=change.test(phrase)&&full&&touch;
  const thisTouch=/\b(?:touch and go|one more touch)\b.*\b(?:full stop\b.*\bnext|next (?:lap|one|circuit|pass|time)\b.*\bfull stop|(?:then )?we (?:ll|will) stop (?:on (?:the )?)?next (?:lap|one|circuit|pass|time))\b/.test(phrase);
  const negated=/\b(?:no|not|negative|no longer|isn t|aren t|didn t|haven t|hasn t|disregard|scratch)\b/.test(phrase);
  if(others.test(phrase)||/\b(?:might|maybe|probably|unsure|or|if we|we don t|never|not sure)\b/.test(phrase)||
     (!switchPlan&&(negated||tentative.test(phrase)))||
     (!switchPlan&&!thisTouch&&deferred.test(phrase)&&!/\b(?:park\w*|done|ramp|hangar|call(?:ing)? it a day)\b.*after this one\b/.test(phrase))||
     /\b(?:was that|are we|what|who|how|confirm|verify|tell us|did|decid(?:e|ing) later)\b/.test(phrase)||
     (text.includes("?")&&!(w.station==="tower"&&/\b(?:can|could|may) (?:we|i)\b/.test(phrase))))return clarify();
  // Keep ordinary position reports and instructions on the rule path.
  // "One" as a count or pronoun belongs to the plan, all route digits
  // and non-maneuver clauses must survive intact.
  const check=phrase.replace(/\b(?:this|the|last|another|first|final|next) one\b|\bone (?=(?:more |last )?(?:touch|low approach|stop and go|full stop)\b)/g," ")
    .replace(/\b(?:left|right) (?:closed )?traffic\b/g," ")
    .replace(/\bstraight (?=to (?:the |my |our )?(?:ramp|hangar|fuel pumps?|parking)\b)/g,"")
    .replace(/\btouch (?:it )?down and take ?off again\b/g,"touch and go")
    .replace(/\bheading (?:in )?(?:for|to) (?:the )?(?:hangar|ramp|parking|tie ?downs?|fuel pumps?|pumps?)\b/g," ");
  if(protectedTerm.test(check)||/\b(?:one|cross|short|taxi (?!in\b|to\b|back\b))\b/.test(check))return;
  if(!full&&!touch)return;
  const revision=switchPlan||thisTouch;
  const selected=thisTouch?"tng":switchPlan?currentPlan(phrase):null;
  if(revision&&!selected)return clarify();
  if(full&&touch&&!revision)return;
  if(!p.issue&&p.plan&&!switchPlan&&!thisTouch)return;
  if(model?.inspect)model.inspect(phrase,true);
  const choice=model?.sentence===phrase?model.result?.landing:null;
  // In the absence of a model result, a complete rule-based request
  // still works. Never keep an earlier goal when a revision is uncertain.
  const wait=revision?clarify():p;
  const reinforced=!model?.result&&!revision&&full!==touch&&
    supportedRequest("landing",phrase,full?"full":"tng",choice);
  if(!choice&&!reinforced)return revision?(p.plan===selected?p:wait):local();
  if(!reinforced&&(!Number.isFinite(choice.score)||!Number.isFinite(choice.margin)||
     choice.score<.80||choice.score>1||choice.margin<.55||choice.margin>1))return wait;
  const plan=reinforced?(full?"full":"tng"):choice.best;
  if(!(plan==="full"&&full||plan==="tng"&&touch)||revision&&plan!==selected)return wait;
  if(/\b(?:left|right) (?:closed )?traffic\b/.test(phrase)&&
     !new RegExp("\\b"+w.field.side+" (?:closed )?traffic\\b").test(phrase))return p;
  const q=parse(before+(plan==="full"?"full stop":"touch and go")+after);
  if(q.issue||q.plan!==plan||q.act!==(peer?"answer":w.need==="intend"?"plan":w.need))return wait;
  return {...q,tip:"I heard a "+(plan==="full"?"full stop":"touch and go")+" for this landing. Say that directly to keep the call short."};
}
