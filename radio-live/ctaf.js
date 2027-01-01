// Voluntary CTAF reports. Neither a position update nor a statement
// about spacing moves an airplane or grants priority over another.
import {spellString} from "../radio/js/callsign.js?v=3f6b64518b";
import {localRunway} from "../radio/data/frequency-calls.js?v=3f6b64518b";
import {directions,intention,positionQuery} from "../radio/js/frequency-pilot.js?v=3f6b64518b";
import {finalReport,ownReport} from "../radio/js/frequency-position.js?v=3f6b64518b";
import {positions,namedTraffic,patternHeights,patternEntry} from "../radio/js/pilot-meaning.js?v=3f6b64518b";
import {crossingClear,radial,sector} from "./routes.js?v=3f6b64518b";

const miles=["zero","one","two","three","four","five","six"];
const announce=(w,body)=>w.field.short+" traffic, "+w.cs.fullSpoken+", "+body+", "+w.field.short+".";
const spacing=/\b(?:follow(?:ing)?|behind|landing traffic in sight|number (?:two|three|four|\d+) to)\b/;
const changedPlan=/\b(?:change (?:of|our|my) plans?|changing (?:to|our plan|my plan)|make (?:that|this|it)|making (?:that|this|it)|instead|this time)\b/;
const extending=/\b(?:extend(?:ing)?|widen(?:ing)?|make room|go long|continue downwind)\b/;
function leadReference(s){
  // A trailing “extending downwind” is our leg, not the lead’s.
  if(spacing.test(s))return s.slice(s.search(spacing)).split(extending)[0].trim();
  const forTraffic=extending.test(s)&&s.match(/\bfor (.+)$/)?.[1];
  return forTraffic&&namedTraffic(forTraffic,"",true)===false?"behind "+forTraffic:"";
}
const hasSpacing=c=>!!leadReference(c.words)||/\bnumber \d+\b/.test(c.digits);
const wrongAction=c=>c.unsafe||c.rolling||c.ready||/\b(?:hold(?:ing)? short|takeoff|go around|line up|taxi(?:ing)?)\b/.test(c.words);
function approaching(w){
  return !w.field.tower&&w.need==="listen"&&w.own.phase==="approaching"&&w.entry&&
    !w.entry.direct&&!w.merge&&!w.question&&
    // After a teardrop the last segment to the 45 also uses this phase.
    !(w.entry.overhead&&(w.own.p.v-w.frame.center)*w.frame.side>0);
}
export function canUpdatePosition(w){
  if(!approaching(w)||w.entry.closerReported||w.own.remaining<15)return false;
  // A quiet field can still have a pilot waiting to depart or another
  // arrival converging on the pattern. No need to prompt an empty CTAF.
  if(w.density!=="busy"&&!(w.free&&[...w.planes.values()].some(a=>
    ["arriving","hold","ready","downwind","base","final","crosswind","around"].includes(a.phase))))return false;
  const d=Math.round(w.frame.range(w.own.p));
  return d>=3&&d<=6;
}
export function ctafUpdate(w){
  if(!canUpdatePosition(w))return;
  return positionCall(w);
}
export function positionCall(w){
  const d=Math.round(w.frame.range(w.own.p));
  const join=w.entry.overhead?"inbound to overfly midfield":"inbound for "+w.field.side+" downwind";
  return announce(w,miles[d]+" miles "+sector(w)+", "+join+", "+localRunway(w.field)+", "+intention(w.plan));
}
function currentReport(w,{digits}){
  const ranges=digits.replace(/\b(\d+) and (?:a |1 )?half(?= miles?\b)/g,(_,n)=>String(+n+.5));
  const d=w.frame.range(w.own.p),bearing=radial(w),reports=positions(ranges);
  return reports.length>0&&reports.every(([,n,b])=>
    (w.need==="inbound"?b===w.entry.sector:Math.abs((directions[b]-bearing+540)%360-180)<=40)&&
    Math.abs(+n-d)<=(n.includes(".")?.31:.6));
}
const positionHint="Check the distance and direction shown by your callsign. Give your position when you start the call.";
const wantsDirect=/\b(?:direct(?:ly)? (?:to )?(?:a )?midfield|midfield (?:entry|direct)|(?:entering|joining) (?:the )?(?:(?:left|right) )?downwind (?:direct(?:ly)? )?at midfield)\b/;
function directReport(w,c){
  const {words,digits,plan,deny,verified,facility,runway}=c;
  if(!w.entry?.overhead||(w.own.p.v-w.frame.center)*w.frame.side>=0)
    return deny("You’re on the pattern side. Announce a 45° entry to "+w.field.side+" downwind.");
  if(!currentReport(w,c))return deny(positionHint);
  if(!patternEntry(words,"direct")||c.conflict||wrongAction(c)||hasSpacing(c)||
    !["full","tng","stopgo","low"].includes(plan)||
    /\b(?:request(?:ing)?|confirm|verify|established|on (?:the )?(?:(?:left|right) )?downwind|crossing (?:the )?(?:field|midfield)|overhead|base|crosswind|final|straight in)\b/.test(words))
    return deny("Announce the direct midfield entry you intend to make, the downwind leg, runway and landing plan.");
  // The first altitude is where you are now. A second, if given,
  // describes the level crossing. A descent over the field is unsafe.
  const reports=patternHeights(digits,w.airport.tpa);
  const [now,...later]=[...reports.matchAll(/\b(\d{3,5}|\d\.\d)\b(?! miles?\b)/g)]
    .map(([,n])=>+n*(n.includes(".")?1000:1));
  const before=reports.split(wantsDirect)[0];
  if(!now||!/\b(?:\d{3,5}|\d\.\d)\b(?! miles?\b)/.test(before)||
    Math.abs(now-w.own.p.ft)>(c.need==="inbound"?0:180)||later.length>1||later.some(ft=>ft!==1000))
    return deny("Give your current altitude and plan to cross level at 1,000 feet.");
  if(!crossingClear(w))return deny("Traffic has priority. Keep the higher overflight and return on the 45°.");
  if(w.frame.range(w.own.p)<3.4)return deny("Too close to change the entry. Stay high and return on the 45°.");
  const leg=w.field.side+" downwind";
  return verified({...facility,...runway,keywords:[{label:leg,any:[leg],critical:true}]},
    {act:c.need==="inbound"?"inbound":"inboundUpdate",plan,direct:true});
}
function inboundUpdate(w,c){
  const {words,digits,plan,deny,verified,facility,runway}=c;
  if(!currentReport(w,c))return deny(positionHint);
  const change=plan&&plan!==w.plan;
  if(change&&!(w.free&&changedPlan.test(words)&&["full","tng","stopgo","low"].includes(plan)))
    return deny(w.free?"Say “change of plans” and announce one new landing intention.":"Keep the landing plan you announced.");
  if(c.conflict||wrongAction(c)||hasSpacing(c)||
    /\b(?:request(?:ing)?|(?:can|could) (?:we|i)|confirm|verify)\b/.test(words)||
    !/\b(?:inbound|overfly|overflying|entry|full stop|touch and go|to land)\b/.test(words)||
    /\bdownwind\b/.test(words)&&!/\b(?:to|for|join|enter|entry)\b.*\bdownwind\b/.test(words)||
    /\b(?:straight in|base|final|crosswind|direct midfield|crossing (?:over )?midfield|established|(?:now |currently )overhead|(?:on|turning|entering|joining) (?:the |a )?(?:45|forty five|(?:left |right )?downwind))\b/.test(words))
    return deny("Give your present position and planned arrival. You haven’t entered the pattern yet.");
  const crossing=/\b(?:overfly(?:ing)?|cross (?:over|above|midfield|the field)|over (?:the field|midfield)|overhead|teardrop)\b/.test(words);
  if(w.entry.overhead&&!crossing)return deny("Include the plan to cross above midfield before joining the pattern.");
  if(!w.entry.overhead&&crossing)return deny("You’re on the pattern side. Announce the 45° entry to "+w.field.side+" downwind.");
  const reportsFt=patternHeights(digits,w.airport.tpa);
  for(const height of reportsFt.matchAll(/\b(\d{3,5}|\d\.\d)\b(?! miles?\b)/g)){
    const future=crossing&&/\b(?:overfly|overflying|cross|overhead|over (?:the )?(?:field|midfield))\b/.test(reportsFt.slice(0,height.index));
    const ft=+height[1]*(height[1].includes(".")?1000:1);
    if(future?ft!==1500:Math.abs(ft-w.own.p.ft)>200)
      return deny(future?"Plan the midfield crossing at 1,500 feet.":"Check your current altitude before announcing it.");
  }
  return verified({...facility,...runway},{act:"inboundUpdate",...change?{plan}:{}});
}

const legs=["downwind","base","final"];
// Compare legs and distance along the same leg at key-up. Ignore the
// ramp, departures, transits, aircraft behind us and completed landings.
function ahead(w){
  const along=a=>a.phase==="downwind"?a.p.u:a.phase==="base"?-Math.abs(a.p.v-w.frame.center):-a.p.u;
  const leg=a=>legs.indexOf(a.phase);
  const planes=[...(w.addressees||w.planes).values()];
  return planes.filter(a=>leg(a)>leg(w.own)||leg(a)===leg(w.own)&&along(a)>along(w.own))
    .sort((a,b)=>leg(a)-leg(b)||along(a)-along(b));
}
// “Diamond” and “diameter” are frequent competing microphone
// readings. Model an equally valid address by registration on CTAF,
// while accepting the correct aircraft type when a pilot uses it.
export function trafficName(a){
  return a.actor.short==="Diamond"?"November "+spellString(a.actor.tail):a.actor.short;
}
export function ctafSpacing(w){
  if(w.field.tower||w.question||!["report","base","final"].includes(w.need)||!legs.includes(w.own.phase))return;
  const [lead,other]=ahead(w);
  if(!lead||other||lead.remaining<9)return;
  const leg=w.own.phase==="final"?"final":w.field.side+" "+w.own.phase;
  const name=trafficName(lead);
  const following=name===lead.actor.short?"behind the "+name:"following "+name;
  return announce(w,leg+" "+localRunway(w.field)+", "+intention(w.plan)+", number two "+following+" on "+lead.phase);
}

function wrongFinalRange(w,lead,description){
  if(lead.phase!=="final")return false;
  const range=w.frame.finalMiles(lead.p);
  if(/\bshort final\b/.test(description)&&range>.75||/\blong final\b/.test(description)&&range<1)return true;
  return [...description.matchAll(/\b(\d+(?:\.\d+)?) miles? (?:on )?final\b/g)]
    .some(([,n])=>Math.abs(+n-range)>(n.includes(".")?.31:.58));
}
const staying=/\b(?:(?:stay|remain)(?:ing)? in the pattern|(?:left|right) (?:closed )?traffic|closed traffic)\b/;
function afterTouch(words){
  const after=words.split(/\btouch and go\b/)[1];
  return after&&(staying.test(after)||/\b(?:depart(?:ing|ure)?|leaving|outbound|straight out|\w+bound)\b/.test(after));
}

// A free-flight pilot may amend an earlier intention while still on
// the same leg or include a spacing decision with the first report.
// Never skip the scheduled leg report, change sides or enter a runway.
function freePatternCall(w,c){
  if(!w.free||w.question)return;
  const {words,phase,need,plan,leaving,direction,straight,deny,verified,facility,runway}=c;
  const onLeg=need===(phase==="downwind"?"report":phase);
  if(!onLeg&&need!=="listen")return;
  const extend=phase==="downwind"&&extending.test(words);
  const departure=plan==="tng"&&afterTouch(words);
  const revise=need==="listen"&&plan&&plan!==w.plan;
  if(phase==="final"&&plan&&(plan==="low"||w.plan==="low")&&plan!==w.plan)
    return deny("The low approach must be planned before final. Go around if you can’t continue.");
  if(!departure&&!revise&&!(extend&&(onLeg||plan)))return;
  if(c.unsafe||c.conflict||c.ready||c.rolling&&!departure||!["full","tng","stopgo","low"].includes(plan)||
      /\b(?:request|cleared|reporting later|will report|inbound|holding short|taking off|rolling|taxiing|entering|joining|already departed|can we|may i)\b/.test(words)||
      !ownReport(w,words).includes(phase))
    return deny("Report your current leg, runway and one landing intention.");
  if(departure&&(new Set(direction).size>1||straight&&direction.length&&!c.staged||staying.test(words)===!!leaving))
    return deny("After the touch and go, stay in the pattern or give one departure direction.");
  const act=onLeg?need:"answer";
  return verified({...facility,...runway},{act,plan,...departure?{after:leaving||"closed"}:{},...extend?{extend:true}:{}});
}

// Separate the decision to come home from reporting an arrival. On CTAF
// the pilot can announce these in different transmissions. Never grant
// priority, infer a midfield crossing or speak for a controller.
function returnReport(w,c){
  if(!w.free||w.field.tower||w.question||w.pending)return;
  const {phase,need,words,digits,plan,verified,deny,facility,runway,optional}=c;
  const outside=need==="listen"&&(phase==="returning"||phase==="outbound"&&w.leftCall);
  const arrival=need==="inbound"&&w.entry?.returning;
  if(!outside&&!arrival)return;
  const home=/\b(?:turn(?:ing)? (?:back )?(?:to (?:the )?(?:airport|field|land)|inbound)|return(?:ing)? (?:to |for )?(?:the )?(?:airport|field|land|full stop)|inbound|headed back)\b/;
  if(!home.test(words)||c.unsafe||c.conflict||c.rolling||c.wrongSide||plan&&plan!=="full"||
     /\b(?:go around|depart(?:ure|ing)?|cleared|straight in|direct|joining|entering|overhead|overfly|teardrop|cross(?:ing)?|downwind|base|final|pattern|midfield|traffic in sight|you|which|what|if|will report|heading)\b/.test(words))return;
  const hasRange=/\bmiles?\b/.test(digits);
  if(hasRange&&!currentReport(w,c))return deny("You’re "+Math.round(w.frame.range(w.own.p))+" NM "+sector(w)+". Check the distance and direction in the aircraft strip.");
  const heights=[...digits.matchAll(/\b(\d{3,5}|\d\.\d)\b(?! miles?\b)/g)].map(([,n])=>+n*(n.includes(".")?1000:1));
  if(heights.some(ft=>Math.abs(w.own.p.ft-ft)>180))return deny("Check the altitude in the aircraft strip before reporting your return.");
  if(outside)return verified({...facility,...optional},{act:"returnHome",plan});
  if(!hasRange&&plan==="full")return verified({...facility,...optional},{act:"returnHome",plan});
  if(!hasRange||!/\binbound\b/.test(words))return;
  if(!plan&&!w.returnPlan)return deny("Include your landing plan, such as “inbound full stop.”");
  if(w.entry.overhead)return deny("You’re across the field from the pattern. Include your plan to overfly midfield and join on the 45°.");
  // A position and runway on a routine return can complete an earlier
  // “turning to land”. Coach an omitted altitude without blocking flight.
  return verified({...facility,...runway},{act:"inbound",plan:plan||w.returnPlan,
    tip:heights.length?"":"Include your altitude so other pilots know where to look."});
}

// “On the go” describes a touch-and-go that reached the runway.
// “Off six, left closed traffic” is an airborne position report. It
// cannot mark a runway clear on rollout or start a takeoff from a hold.
export function climbReportWindow(w){
  return w.free&&!w.field.tower&&w.station==="ctaf"&&w.own.phase==="climb"&&
    w.own.p.ft>0&&!!w.depart&&!w.pending&&!w.question&&!w.done&&w.need==="listen";
}
function onTheGo(w,c){
  const {words,digits,conflict,unsafe,verified,facility,optional,deny,leaving}=c;
  if(!w.free||w.field.tower)return;
  const off=!/\bon the go\b/.test(words);
  if(off){
    if(!climbReportWindow(w)||!/\boff (?:of )?(?:runway )?\d{1,2}\b/.test(digits))return;
  }else if(!onGoWindow(w))return deny("“On the go” reports a touch-and-go in progress. Check your current leg before transmitting.");
  const check=()=>deny("Report your own "+(off?"departure":"touch-and-go")+". Give one plan, either staying in the pattern or departing in one direction.");
  if(unsafe||conflict||c.ask||c.wrongSide||c.plan&&c.plan!=="tng")return check();
  const name=w.field.short.toLowerCase();
  const clause=digits.replace(/\b(?:aircraftid|uh|um|ah)\b/g," ").replace(/ +/g," ").trim()
    .replace(new RegExp("^"+name+" (?:airport )?traffic "), "")
    .replace(new RegExp(" "+name+"(?: airport| traffic)?$"),"");
  const body=clause.replace(/^(?:(?:we (?:re|are)|i (?:m|am)|is) )?(?:(?:just|now) )?/,"");
  const match=off?body.match(/^off (?:of )?(?:runway )?(\d{1,2}) (.+)$/):
    body.match(/^on the go\b(.*)$/);
  if(!match)return check();
  if(off&&Number(match[1])!==Number(w.field.rw))return deny("Check the runway you just departed. You’re off Runway "+w.field.rw+".");
  const message=off?match[2]:match[1].trim();
  if(off&&/\d/.test(message))return check();
  // Strip exactly one runway reference here. The grader sees the whole
  // original transmission, including the runway and both field names.
  const intent=message.replace(/\b(?:(?:off|for|on) )?(?:runway )?\d{1,2}\b/," ").replace(/ +/g," ").trim()
    .replace(/^(?:and )?(?:(?:we|i) (?:will|ll|re|am|are|m) )?(?:for )?/,"");
  if(!intent&&message&&!/\d/.test(message))return check();
  const closed=/^(?:(?:remaining|staying|continuing|making|flying|keeping|back) (?:in )?)?(?:the )?(?:(?:(?:left|right) (?:hand )?)?(?:closed(?: traffic| pattern)?|traffic pattern|pattern|circuit)|(?:left|right) (?:hand )?traffic)$/;
  const departing=/^(?:(?:depart(?:ing)?|leaving|exiting) (?:(?:the )?(?:area|pattern) )?)?(?:(?:going|heading|headed|outbound|departure|out) )?(?:a )?(?:to )?(?:the )?(?:straight ?(?:out|ahead)|(?:north|south)(?: ?(?:east|west))?(?: ?bound)?|(?:east|west)(?: ?bound)?)(?: departure)?$/;
  let depart=null;
  if(intent){
    if(closed.test(intent)){
      if(/\b(?:left|right)\b/.test(intent)&&!intent.includes(w.field.side))
        return deny("This runway uses "+w.field.side+" traffic. Check the direction before reporting your circuit.");
      depart="closed";
    }else if(leaving&&departing.test(intent))depart=leaving;
    else return check();
  }
  if(off&&!depart)return check();
  return verified({...facility,...optional},{act:off?"climbReport":"onGo",depart});
}

export function onGoWindow(w){
  return !!w.onGo&&w.onGo===w.touches&&w.free&&!w.field.tower&&w.station==="ctaf"&&
    !w.pending&&!w.question&&!w.done&&w.need==="listen"&&["rolling","climb"].includes(w.own.phase);
}

export function readCtaf(w,c){
  const go=onTheGo(w,c);
  if(go)return go;
  const {words,digits,need,phase,plan,deny,verified,facility,runway}=c;
  const home=returnReport(w,c);
  if(home)return home;
  if(w.free&&wantsDirect.test(words)&&(need==="inbound"||approaching(w)))return directReport(w,c);
  if(need==="reviseEntry"||approaching(w))return inboundUpdate(w,c);
  if(!legs.includes(phase))return;
  if(!hasSpacing(c))return freePatternCall(w,c);
  if(wrongAction(c)&&!(w.free&&plan==="tng"&&afterTouch(words)))return deny("Report your present leg and the traffic you’re following. You’re on "+phase+".");
  const aheadNow=ahead(w),lead=aheadNow[0];
  if(!lead)return deny("No aircraft is ahead of you in the pattern. Give your position and intentions.");
  if(/\b(?:not|negative|unable to be) number\b/.test(words)||[...digits.matchAll(/\bnumber (\d+)\b/g)].some(([,n])=>+n!==aheadNow.length+1))
    return deny("Check the traffic ahead. You can give your position and intentions without a sequence number.");
  const description=leadReference(digits);
  const target=positionQuery(leadReference(words),description,w.field);
  const described=target.called.match(/\b(?:follow(?:ing)?|behind|number (?:two|three|four|\d+) to) (?:(?:the|a|an|that) )?(.+)/)?.[1];
  const generic=/^(?:traffic|aircraft|airplane|plane|number|one|landing|him|her|you|them|on|in|for|to|runway|full stop|touch and go)\b/;
  if(target.leg&&target.leg!==lead.phase||namedTraffic(target.called,lead.actor.short,false)===false||
    /\b(?:behind|following) (?:the|a|an|that) (?:on|in|for|at)\b/.test(description)||
    target.tail&&!lead.actor.tail.endsWith(target.tail)||described&&!target.type&&!target.tail&&!generic.test(described)||
    wrongFinalRange(w,lead,description)||
    /\b(?:not (?:following|behind)|unable to follow|cannot follow|no traffic)\b/.test(words))
    return deny("Check the airplane ahead. "+lead.actor.call+" is on "+(lead.phase==="final"?finalReport(w.frame,lead.p):lead.phase)+".");
  const combined=freePatternCall(w,c);
  if(combined)return combined;
  // Keep the normal runway, leg, intent and timing requirements for
  // every scheduled call, including answers and voluntary extensions.
  if(need!=="listen"||w.question||!w.reported||extending.test(words))return;
  if(!ownReport(w,words).includes(phase)||c.conflict||c.rolling||c.ask||plan==="option"||plan==="conflict")
    return deny("Announce your current leg and runway along with the traffic you’re following.");
  return verified({...facility,...runway},{act:"answer",plan});
}
