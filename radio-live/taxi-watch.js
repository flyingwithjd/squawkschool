// Copying, accepting a taxi route and actually moving are separate events.
// The check itself never replaces an order or authorizes motion.
import {wantsProgressive,declinesProgressive,runwayMovement} from "./taxi-readback.js?v=9c1dee524a";

const routes=new Set(["taxiLimit","via","limit","proceed","bay","bayExit","first","second","last",
  "park","taxiBack","backFirst"]);
function awaitingRoute(w){
  const order=w.air.lastOwn;
  if(order?.station!=="ground"||w.repair||w.readbackTurn||w.air.missed===order)return false;
  if(w.need!=="taxiRead")return routes.has(w.need);
  // Summit already checks the copy of a long clearance. Wait for that
  // exchange and never talk over a crossing, runway change or traffic hold.
  const r=w.surfaceRoute,i=r?.issued;
  return i&&r.prompted===i&&r.checkedVisit===w.com.visit&&!r.moving&&!i.wait&&
    !i.cross&&!i.runwayChange&&r.holdDue!==i&&r.copying!==i&&i.route.length>1&&!w.progressive;
}

function canBreakUp(w){
  if(w.progressive)return false;
  if(w.need==="taxiRead")return true;
  if(w.own.phase==="ramp")return w.need==="via"||w.need==="taxiLimit";
  return w.need==="park"&&!w.field.metro&&w.own.phase==="clear"&&!w.returnTaxi||
    w.need==="bayExit"&&w.own.phase==="runup";
}

function eligible(g){
  const w=g.w;
  return w.free&&w.field.tower&&g.available&&w.station==="ground"&&w.com.onChannel&&
    !w.pending&&!w.groundStop&&!g.offRoute&&
    !w.runwayConflict&&!w.taxiQueue&&!w.receivingWeather&&!w.own.track&&
    !g.motion&&!g.alert&&!g.trafficHold&&!g.inside&&!g.forced&&!g.onRunway&&
    !g.paused?.entry&&(!g.instruction?.waiting||g.instruction.heard)&&
    (g.permit?g.permit.station==="ground"&&w.need==="listen":awaitingRoute(w));
}

function current(g,s){
  return s&&s===g.taxiWatch&&s.permit===g.permit&&s.visit===g.w.com.visit&&
    (!s.order||s.order===g.w.air.lastOwn&&s.need===g.w.need)&&
    s.instruction===g.instruction&&s.waiting===g.instruction?.waiting&&eligible(g);
}

function firstQuestion(g){
  if(!g.permit||g.instruction?.waiting)return "pilotTaxiCopy";
  if(g.permit.crossing&&!g.permit.used)return "pilotTaxiCross";
  return !g.paused&&["ramp","runup"].includes(g.w.own.phase)?"pilotTaxiStart":"pilotTaxiContinue";
}
function offer(g){
  const p=g.permit;
  if(!p)return "pilotTaxiOffer";
  if(p.crossing&&!p.used)return "pilotTaxiCrossRepeat";
  if(g.progressive||g.w.progressive&&p.steps.length===1)return "pilotTaxiRepeat";
  return "pilotTaxiOffer";
}

function ask(g,s,key,answer=false){
  const {w}=g;
  const q=w.air.put("ground."+key,{tag:"taxi-check",delay:answer?.55:.2,
    priority:answer?7:6,life:answer?18:5,
    valid:()=>current(g,s)&&!w.air.keyed&&!w.air.pendingCorrection()&&s.pending===q,
    begin:()=>{s.pending=null;s.asked=null;},
    end:()=>{
      if(!current(g,s))return;
      s.asked=key;
      // One offer per stop. Silence never cancels a runway restriction,
      // starts the airplane, or manufactures a deviation.
      s.due=key===firstQuestion(g)&&!s.waiting&&(!s.order||canBreakUp(w))?w.now+22:Infinity;
      g.change();
    }});
  s.pending=q;
}

export function monitorTaxiMovement(g){
  if(!eligible(g)){g.taxiWatch=null;return;}
  const w=g.w,air=w.air;
  let s=g.taxiWatch;
  if(!current(g,s)){
    // Allow extra time for a pilot who explicitly stopped to study a
    // diagram. Use the real radio clock, including other transmissions.
    const delay=(g.paused?26:20)+(air.studentPilot?4:0);
    s=g.taxiWatch={permit:g.permit,visit:w.com.visit,instruction:g.instruction,need:w.need,
      order:g.permit?null:air.lastOwn,asked:w.need==="taxiRead"?"copyRoute":null,
      waiting:g.instruction?.waiting,delay,due:w.now+delay};
  }
  if(s.pending&&!air.queue.includes(s.pending))s.pending=null;
  if(air.keyed||air.active?.own){
    if(Number.isFinite(s.due))s.due=Math.max(s.due,w.now+s.delay);
    return;
  }
  if(!Number.isFinite(s.due)||s.pending)return;
  if(!air.busy&&s.due>w.now&&s.due-w.now<3)air.reserve(s.due-w.now+.25);
  if(w.now<s.due||air.busy||w.quiet<.7||air.pendingCorrection()||
    air.reply?.station==="ground"&&air.reply.until>w.now||
    air.queue.some(q=>q.station==="ground"&&q.priority>=6&&q.at<=w.now+1))return;
  ask(g,s,!s.waiting&&(s.asked||s.delayed)&&(!s.order||canBreakUp(w))?offer(g):firstQuestion(g));
}

export function taxiQuestion(g){
  const s=g?.taxiWatch;
  return current(g,s)?s.asked:null;
}

export function taxiReportDue(g){
  const s=g?.taxiWatch;
  return !!(s?.needsTime&&!s.asked&&s.permit&&!s.waiting&&current(g,s));
}

const yes=/^(?:affirm(?:ative)?|yes|yeah|yep|sure|absolutely)(?: sir| ma am| we are| i am| sure| thing| do| we can| i can)?$/;
const accepting=/^(?:that (?:works|sounds good)|that (?:would|d) (?:help|be (?:great|nice|helpful))|(?:we|i) (?:(?:would|d) (?:like|appreciate)|(?:can|could) use|(?:will|ll) take) (?:that|it|the help)|(?:can|could) you (?:do that|give us that)|if you (?:can|could|don t mind))$/;
const declinesHelp=/^(?:(?:no need|no|negative) )?(?:not (?:needed|necessary)|no need|(?:we re|we are|i m|i am|we ll be|i ll be) (?:not lost|(?:good|fine|okay|all set)(?: (?:on|without) (?:the )?(?:help|progressive(?: taxi)?))?))$/;
const no=/^(?:negative|no|no sir|nope)$/;
const decline=/^(?:(?:negative|no) )?(?:(?:(?:we|i)(?: ve| have)? )?(?:have|got) (?:the route|it)|(?:we |i )?(?:don t|do not) (?:need|want) (?:any )?(?:help|assistance|progressive(?: taxi)?)|no (?:help|assistance|progressive(?: taxi)?)(?: needed|required)?|(?:negative|no) (?:on )?(?:the )?progressive(?: taxi)?)$/;
const delay=/^(?:(?:negative|no|unable) )?(?:stand ?by|(?:(?:(?:could|can) you )?give (?:me|us) |hold on |stand ?by |(?:we |i )?(?:just )?(?:need|request|requesting) )?(?:(?:some|a|one|another|a little|a bit|a few|two|a couple of) )?(?:more |extra )?(?:time|minutes?|moments?|seconds?)(?: (?:to|for) (?:check|copy|review|look at) (?:my |our |the )?(?:route|chart|diagram|instructions))?|unable(?: (?:right now|to (?:continue|taxi|cross|move)))?)$/;
// A negative readiness report must not fall through to the normal
// "ready to continue" handler merely because it contains those words.
const notReady=/\b(?:not (?:quite |yet )?ready|(?:unable|not able) to (?:continue|move|taxi|cross)|(?:can t|cannot) (?:continue|move|taxi|cross)|need to (?:stop|hold)|holding (?:here |position )?for (?:a |one )?(?:minutes?|moment|second))\b/;
const reviewing=/\b(?:checking|reviewing|looking at|pulling up|working on|finishing(?: up)?|(?:need to |stop and )(?:check|review|look at)) (?:my |our |the )?(?:airport |taxi |before taxi )?(?:diagram|map|chart|instructions|route|checklist|checks|run ?up)\b/;
const takingTime=/^(?:(?:negative|no|unable) )?(?:stand ?by (?:one|1)|hold on|(?:(?:we|i) (?:will|ll) )?(?:be moving|get going|start taxiing) in (?:a|one) (?:minutes?|moment|second)|(?:(?:we re|we are|i m|i am) )?(?:still )?(?:doing|in the middle of) (?:our |my |the )?(?:run ?up|checklist))$/;
const ableToCross=/^(?:(?:affirmative|yes) )?(?:(?:we|i) can|(?:we re|we are|i m|i am) (?:able|ready) to|(?:able|ready) to) cross$/;
const givingWay=/\b(?:waiting (?:on|for)|holding (?:on|for)|giving way to|yielding to) (?:the |that |a )?(?:traffic|jet|aircraft|plane|cessna|skyhawk|bonanza|airliner|cherokee)\b/;
const ready=/^(?:(?:affirmative|yes|negative|no|roger) )?(?:(?:we re|i m|we are|i am|we ll be|i ll be) )?(?:ready(?: (?:to (?:continue(?: taxiing)?|move|taxi|go|start taxiing|resume taxi)|for (?:taxi|departure)))?|starting (?:to )?taxi|moving|taxiing|rolling|continuing (?:to )?taxi|resuming taxi)(?: (?:right )?now| shortly)?$/;
const assistance=/\b(?:lost|need (?:some |your |a little |a bit of )?(?:help|assistance|directions)|(?:could|can) use (?:some |your |a little |a bit of )?(?:help|assistance|directions)|(?:can|could|would) you (?:help (?:me|us)|show (?:me|us) how to get there)|not sure (?:where|which)|what(?: s| is) (?:the |my |our )?next (?:turn|step))\b/;
const unsure=/\b(?:unfamiliar|not (?:very )?familiar|not sure (?:where|which)|don t know where|do not know where|no idea where|can t find|trying to find|unsure (?:of |about )?(?:my |our |the )?(?:position|route))\b/;
const sayAgain=/^(?:say (?:that )?again|repeat(?: that| the question)?|missed (?:it|that)|(?:we |i )?(?:did not|didn t) (?:hear|catch|copy) (?:it|that))$/;
const repeatRoute=/\b(?:negative copy|no copy|(?:say again|repeat) (?:the |my |our |those |that )?(?:last |taxi )?(?:taxi instructions?|instructions?|clearance|route|turn|crossing)|(?:missed|didn t (?:get|copy|catch)) (?:the |my |our )?(?:route|turn|taxi instructions?|clearance))\b/;

// Interpret a short answer only in the context of a question that
// finished playing on this COM visit. In particular "affirmative" cannot
// be a route readback, a hold-short readback or a crossing clearance.
export function taxiCheckReply(g,grade,words){
  const key=taxiQuestion(g);
  const s=g.taxiWatch;
  if(!key&&!current(g,s))return;
  // The identity parser keeps an aircraft type after “that” for traffic
  // reports. In “we could use that, Skyhawk ...” it belongs to this ID.
  const type=g.w.cs.typeLower;
  if(grade.spoken?.endsWith("that "+type+" aircraftid")&&words.endsWith("that "+type))
    words=words.slice(0,-type.length);
  const body=words.replace(/\b(?:please|thanks|thank you|uh|um|ah|actually|sorry)\b/g," ").replace(/\s+/g," ").trim();
  // "Negative, request progressive" answers the readiness question.
  // "Negative on the progressive" turns down the offer.
  const request=body.replace(/^(?:no|negative|unable) (?=(?:request|could|can|we (?:need|would|are|re)|i (?:need|would|am|m)|need|lost)\b)/,"");
  const positive=yes.test(body)||accepting.test(body.replace(/^(?:affirmative|yes|yeah|sure) /,""));
  const negative=no.test(body);
  const waiting=g.instruction?.waiting;
  const crossing=key==="pilotTaxiCross"||!key&&s.needsTime&&g.permit?.crossing&&!g.permit.used;
  const willing=ready.test(body)||crossing&&ableToCross.test(body)||
    /^(?:okay |roger |affirmative )?(?:we|i) (?:will|ll) (?:get moving|start taxiing|start moving|continue taxiing)(?: now)?$/.test(body);
  const help=(wantsProgressive(request)||assistance.test(request))&&!declinesProgressive(request);
  const lost=unsure.test(body);
  const denied=decline.test(body)||declinesHelp.test(body);
  const time=notReady.test(body)||delay.test(body.replace(/\bsec(s?)\b/g,"second$1"))||takingTime.test(body)||
    reviewing.test(body)||givingWay.test(body);
  // A pilot may ask for a moment before Ground calls, or report ready
  // before the next check. A bare yes/no needs an actual question.
  if(!key&&(!g.permit||waiting||!time&&!help&&!lost&&!(willing&&s.delayed)))return;
  if(!positive&&!negative&&!denied&&!willing&&!time&&!help&&!lost&&!sayAgain.test(body)&&
     !repeatRoute.test(body)&&!/^(?:roger|copy|copied|wilco)$/.test(body))return;
  if(!grade.passed||grade.earlyAbbrev||!grade.spoken?.includes("aircraftid"))
    return {issue:true,reply:grade.earlyAbbrev?"sayFull":"again",
      hint:"Answer Ground with your call sign, “"+(g.w.air.short?g.w.cs.abbrevSpoken:g.w.cs.fullSpoken)+".”"};
  if(s.order){
    // A student who hasn't read back the route can ask for help, but
    // a mixed movement/readback still belongs to the clearance grader.
    if(runwayMovement(body)||/\b(?:runway|hold(?:ing)? short|via|taxiing|take ?off|rolling)\b/.test(body))return;
    if(time)return {act:"taxiMoreTime"};
    const guidance=g.w.need==="taxiRead"?"taxiHelp":"progressive";
    if(key==="pilotTaxiOffer"){
      if(negative||denied)return {act:"taxiUnderstood"};
      if(positive||lost||help)return {act:guidance};
      if(sayAgain.test(body))return {act:"taxiAskAgain"};
    }
    if(help&&canBreakUp(g.w)&&!denied)return {act:guidance};
    if(negative||repeatRoute.test(body)||sayAgain.test(body))return {act:"repeat",slow:false};
    // The regular grader still requires the clearance and hold limit.
    return;
  }
  if(sayAgain.test(body))return {act:waiting?"movementRepeat":"taxiAskAgain"};
  if(repeatRoute.test(body))return {act:"movementRepeat"};
  if(waiting){
    if(negative||help||lost)return {act:"movementRepeat"};
    if(time)return {act:"taxiMoreTime"};
    return {issue:true,reply:g.instruction.key,hint:"Read back the next taxi instruction and your call sign before moving."};
  }
  if(denied)return {act:"taxiUnderstood"};
  if(willing)return {act:key&&key!==firstQuestion(g)?"taxiUnderstood":"taxiReady"};
  if(help||lost&&key==="pilotTaxiOffer")return {act:"movementGuide"};
  if(lost)return {act:key&&key!==firstQuestion(g)?"movementRepeat":"taxiOfferHelp"};
  if(time)return {act:"taxiMoreTime"};
  if(key===firstQuestion(g)){
    if(positive)return {act:"taxiReady"};
    if(negative)return {act:"taxiOfferHelp"};
  }else{
    if(positive)return {act:key==="pilotTaxiOffer"?"movementGuide":"movementRepeat"};
    if(negative)return {act:"taxiUnderstood"};
  }
  return {issue:true,reply:key,hint:"Tell Ground yes or no with your call sign, or ask for progressive taxi."};
}

export function handleTaxiCheck(g,p){
  const s=g.taxiWatch;
  if(!current(g,s))return false;
  const w=g.w;
  switch(p.act){
    case "taxiAskAgain":ask(g,s,s.asked,true);break;
    case "taxiOfferHelp":ask(g,s,offer(g),true);break;
    case "taxiMoreTime":
      g.call("pilotTaxiTime",{tag:"taxi-check",priority:6,delay:.45,valid:()=>current(g,s)&&s.needsTime});
      s.delayed=true;s.needsTime=true;s.pending=null;s.asked=null;s.due=w.now+70;break;
    case "taxiReady":
    case "taxiUnderstood":
      if(p.act==="taxiReady"&&s.needsTime&&s.permit){
        if(s.permit.crossing&&!s.permit.used)g.repeatPermit();
        else g.call("pilotProceed",{valid:()=>current(g,s)&&!s.needsTime,delay:.55});
      }
      s.pending=null;s.asked=null;s.delayed=true;s.needsTime=false;
      s.due=p.act==="taxiReady"?w.now+45:Infinity;break;
    case "movementResume":
    case "movementRepeat":
    case "movementGuide":
      g.taxiWatch=null;return false;
    default:return false;
  }
  w.resetResponseTime();g.change();return true;
}
