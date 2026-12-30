// Voluntary CTAF reports. Neither a position update nor a statement
// about spacing moves an airplane or grants priority over another.
import {spellString} from "../radio/js/callsign.js?v=ffd57e6a41";
import {localRunway} from "../radio/data/frequency-calls.js?v=ffd57e6a41";
import {directions,intention,positionQuery} from "../radio/js/frequency-pilot.js?v=ffd57e6a41";
import {finalReport,ownReport} from "../radio/js/frequency-position.js?v=ffd57e6a41";
import {positions,namedTraffic,patternHeights} from "../radio/js/pilot-meaning.js?v=ffd57e6a41";
import {radial,sector} from "./routes.js?v=ffd57e6a41";

const miles=["zero","one","two","three","four","five","six"];
const announce=(w,body)=>w.field.short+" traffic, "+w.cs.fullSpoken+", "+body+", "+w.field.short+".";
const spacing=/\b(?:following|behind|landing traffic in sight)\b/;
const hasSpacing=c=>spacing.test(c.words)||/\bnumber \d+\b/.test(c.digits);
const wrongAction=c=>c.unsafe||c.rolling||c.ready||/\b(?:hold(?:ing)? short|takeoff|go around|line up|taxi(?:ing)?)\b/.test(c.words);
function approaching(w){
  return !w.field.tower&&w.need==="listen"&&w.own.phase==="approaching"&&w.entry&&
    !w.entry.direct&&!w.merge&&!w.question&&
    // After a teardrop the last segment to the 45 also uses this phase.
    !(w.entry.overhead&&(w.own.p.v-w.frame.center)*w.frame.side>0);
}
export function canUpdatePosition(w){
  if(!approaching(w)||w.entry.closerReported||w.density!=="busy"||w.own.remaining<15)return false;
  const d=Math.round(w.frame.range(w.own.p));
  return d>=3&&d<=6;
}
export function ctafUpdate(w){
  if(!canUpdatePosition(w))return;
  const d=Math.round(w.frame.range(w.own.p));
  const join=w.entry.overhead?"inbound to overfly midfield":"inbound for "+w.field.side+" downwind";
  return announce(w,miles[d]+" miles "+sector(w)+", "+join+", "+localRunway(w.field)+", "+intention(w.plan));
}
function inboundUpdate(w,c){
  const {words,digits,plan,deny,verified,facility,runway}=c;
  const d=w.frame.range(w.own.p),bearing=radial(w),reports=positions(digits);
  if(!reports.length||reports.some(([,n,b])=>Math.abs((directions[b]-bearing+540)%360-180)>40||Math.abs(+n-d)>(n.includes(".")?.31:.6)))
    return deny("Check the distance and direction shown by your callsign. Give your position when you start the call.");
  if(c.conflict||wrongAction(c)||hasSpacing(c)||plan&&plan!==w.plan||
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
  return verified({...facility,...runway},{act:"inboundUpdate"});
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
export function readCtaf(w,c){
  const {words,digits,need,phase,plan,deny,verified,facility,runway}=c;
  if(approaching(w))return inboundUpdate(w,c);
  if(!legs.includes(phase)||!hasSpacing(c))return;
  if(wrongAction(c))return deny("Report your present leg and the traffic you’re following. You’re on "+phase+".");
  const aheadNow=ahead(w),lead=aheadNow[0];
  if(!lead)return deny("No aircraft is ahead of you in the pattern. Give your position and intentions.");
  if([...digits.matchAll(/\bnumber (\d+)\b/g)].some(([,n])=>+n!==aheadNow.length+1))
    return deny("Check the traffic ahead. You can give your position and intentions without a sequence number.");
  const description=spacing.test(digits)?digits.slice(digits.search(spacing)):"";
  const target=positionQuery(spacing.test(words)?words.slice(words.search(spacing)):"",description,w.field);
  const described=target.called.match(/\b(?:following|behind) (?:(?:the|a|an|that) )?(.+)/)?.[1];
  const generic=/^(?:traffic|aircraft|airplane|plane|number|one|landing|him|her|you|them|on|in|for|to|runway|full stop|touch and go)\b/;
  if(target.leg&&target.leg!==lead.phase||namedTraffic(target.called,lead.actor.short,false)===false||
    /\b(?:behind|following) (?:the|a|an|that) (?:on|in|for|at)\b/.test(description)||
    target.tail&&!lead.actor.tail.endsWith(target.tail)||described&&!target.type&&!target.tail&&!generic.test(described)||
    wrongFinalRange(w,lead,description)||
    /\b(?:not (?:following|behind)|unable to follow|cannot follow|no traffic)\b/.test(words))
    return deny("Check the airplane ahead. "+lead.actor.call+" is on "+(lead.phase==="final"?finalReport(w.frame,lead.p):lead.phase)+".");
  // Keep the normal runway, leg, intent and timing requirements for
  // every scheduled call, including answers and voluntary extensions.
  if(need!=="listen"||w.question||!w.reported||/\b(?:extend|extending|widen|widening|make room|go long|continue downwind)\b/.test(words))return;
  if(!ownReport(w,words).includes(phase)||c.conflict||c.rolling||c.ask||plan==="option"||plan==="conflict")
    return deny("Announce your current leg and runway along with the traffic you’re following.");
  return verified({...facility,...runway},{act:"answer",plan});
}
