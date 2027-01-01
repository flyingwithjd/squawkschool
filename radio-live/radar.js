import {initialHeading} from "./runways.js?v=3cd1d0f8c5";
// Optional terminal radar advisories at the simulated Liberty field.
// AIM 4-1-18 and 4-2. JO 7110.65 5-6, 5-8, 7-6 and 7-7.
// Readbacks are checked against the instruction received on this frequency.
// Flight director targets change only after the pilot accepts that instruction.
import {point,TrackedAircraft} from "../radio/js/frequency-motion.js?v=3cd1d0f8c5";
import {trafficStatus} from "../radio/js/pilot-meaning.js?v=3cd1d0f8c5";
import {directions} from "../radio/js/frequency-pilot.js?v=3cd1d0f8c5";
import {altitudeWords} from "../radio/js/altitude-coach.js?v=3cd1d0f8c5";
import {draw} from "./channel.js?v=3cd1d0f8c5";
import {radarCodes,radarFrequency,radarName,vectorHeights,levels,turnAmounts,firstHeadings,headingText,headingWords,numberWords,departingTraffic} from "./radar-lines.js?v=3cd1d0f8c5";

const vfr=/\bv ?f ?r\b/;
const service=/\b(?:flight follow(?:ing)?|(?:traffic|radar|flight) (?:advisory|advisories|following|service|information)|(?:radar )?vectors?(?: for| to| please|$)|request (?:squawk|a code))\b/;
// During a combined request, "negative run-up, request flight following"
// declines only the run-up. Keep the negative attached to its object.
const declinesService=/\b(?:without|no|negative|no need for|skip|pass on|remain clear of|(?:don t|do not|won t|not going to|not) (?:need|want|like)|not (?:requesting|ready for|interested in)) (?:flight following|(?:radar|traffic) (?:service|advisories))\b|\b(?:flight following|(?:radar|traffic) advisories) (?:is )?not (?:needed|required|requested)\b/;
const unable=/\b(?:negative|no|nope|unable|can t|cannot|not able|decline|no thanks|don t need|do not need)\b/;
const able=/\b(?:affirm(?:ative)?|yes|sure|please|we would|we do|i do|we can|will take|would like|able|correct)\b/;
const future=/\b(?:will|we ll|report|advise|when|reaching|call you)\b/;
const request=/\b(?:request(?:ing)?|can (?:we|i)|could (?:we|i)|would like|like to|looking for|how about|able to get)\b/;
const returning=/\b(?:return(?:ing)?|back|inbound|go back|turn back|direct) (?:to |for )?(?:the )?(?:liberty|summit|field|airport|pattern|land(?:ing)?|full stop)\b/;
const toHundred=ft=>Math.round(ft/100)*100;
const choice=(w,key,array)=>array[Math.floor(draw(w,"radar-"+key,w.legs)*array.length)];
const deltaHeading=(from,to)=>(to-from+540)%360-180;
const sideTo=(from,to)=>deltaHeading(from,to)>0?"right":"left";
const times=(str,re)=>[...str.matchAll(re)].map(m=>Number(m[1]));
const canAmend=w=>w.radar?.identified&&!w.returning&&!w.returnHandoff&&["listen","vector","radarLevel","radarHeading","vectorReady","altitudeCheck","radarVerify","reportReaching"].includes(w.need);
const hasRadar=p=>p&&p!=="closed";
const readyToCopy=/\b(?:ready (?:to copy|for the vector)|go ahead|can copy|ready|back with you)\b/;
const standBy=/\b(?:stand ?by|hold on|one (?:moment|second)|wait (?:a )?(?:moment|second)|not ready(?: to copy)?|need (?:a |another )?(?:moment|minute))\b/;
const higher=/\b(?:higher|climb|up to|increase (?:our )?altitude)\b/;
const lower=/\b(?:lower|descend|descent|down to|decrease (?:our )?altitude)\b/;

// Parse only numbers the pilot actually supplied. In particular a heading
// in a request must not be filled from the vector the student just heard.
function changeRequest(w,words,digits){
  const turns=times(digits,/\b(?:heading|vector|turn to|left|right)(?: of| to)? (\d{3})\b/g);
  const heights=times(digits,/\b(\d{4})\b/g);
  const values=times(digits,/\b(\d{1,5}(?:\.\d+)?)\b/g);
  const up=higher.test(words),down=lower.test(words);
  if(values.length>1||up&&down)return {act:"unavailable"};
  if(turns.length===1&&turns[0]>=10&&turns[0]<=360&&turns[0]%10===0&&!up&&!down)
    return {act:"newHeading",heading:turns[0]};
  if(/\b(?:heading|turn|degrees?|vector)\b/.test(words))return {act:"unavailable"};
  let altitude=heights[0];
  if(!values.length){
    if(up||down){
      const ft=w.radar.altitude;
      altitude=up?levels.find(n=>n>ft):levels.findLast(n=>n<ft);
    }else if(/\b(?:own nav(?:igation)?|on course|direct|resume|normal navigation)\b/.test(words))return {act:"ownNav"};
  }
  if(levels.includes(altitude)&&!(down&&altitude>w.own.p.ft+50||up&&altitude<w.own.p.ft-50))
    return {act:"newHeight",altitude};
  return {act:"unavailable"};
}

export function readRadar(w,c){
  if(!w.field.tower)return;
  const {words,digits,initial,phase,need,verified,grade,deny,unsafe,rolling,conflict,ready,
    wrongSide,depart,leaving,direction,pattern,optional,runway}=c;
  const r=w.radar,decline=unable.test(words),ok=able.test(words);
  const asking=service.test(words)&&!decline;
  const oneDirection=!wrongSide&&new Set(direction).size<2&&!(leaving&&pattern);
  const radio=w.station==="departure";
  const bad=unsafe||rolling||/\b(?:crossing|line up|cleared)\b/.test(words);
  if(!radio){
    if(need==="radarOffer"){
      const pass=decline||declinesService.test(words)||/\b(?:rather (?:pass|not)|prefer not|(?:will|ll) pass|(?:won t|not|aren t going to) (?:need|want|like))\b/.test(words);
      if(bad||!ok&&!pass&&!asking)return deny("Tell the controller if you’d like radar advisories. You can decline.");
      return {act:"radarReply",yes:!pass};
    }
    if(need==="radarDirection"){
      if(bad||!oneDirection||!leaving||conflict)return deny("Give one direction of flight for Departure.","radarDirection");
      return verified(optional,{act:"setDirection",depart:leaving});
    }
    if(need==="radarCode"){
      if(bad||conflict||/\b(?:ground|tower|approach|monitor|heading|turn|climb|descend|taxi|runway|ident|off|standby|vfr)\b/.test(words))return deny("Copy the Departure frequency and squawk. Stay on this frequency for now.","repeatCode");
      const code=r.assigned;
      const codes=times(digits,/\b(\d{4})\b/g);
      if(codes.some(n=>n!==+code))return deny("Check all four digits of the squawk code.","repeatCode");
      return verified({freq:radarFrequency,keywords:[{label:"Squawk "+code,any:["squawk "+code,code],critical:true}]},{act:"setCode"},"repeatCode");
    }
    if(phase==="hold"&&["departure","direction"].includes(need)&&asking&&!bad){
      if(!oneDirection||depart==="closed")return deny("For flight following, give a direction out of the area. For pattern work request closed traffic.");
      if(need==="departure"&&(!ready||!c.atHold))
        return verified({...initial,...optional},{act:"requestRadar",depart:leaving,waiting:true});
      return verified(need==="direction"?optional:{...initial,...runway},{act:"requestRadar",depart:leaving});
    }
    if(need==="takeoff"&&w.radarClearance){
      if(!unsafe&&c.more)return;
      // A new request while holding is a change of plan. Never launch
      // from it or mistake it for a readback of the old instruction.
      if(phase==="hold"&&c.ask&&depart&&!bad&&!conflict&&oneDirection)return;
      if(!/\bcleared (?:for )?takeoff\b/.test(words)||conflict||wrongSide||/\b(?:hold(?:ing)? short|line up|land|verify|confirm|cross(?:ing)?|(?:left|right) turn(?: ?out)?)\b/.test(words))
        return deny("Read back the runway, takeoff clearance and the departure instructions.");
      if(w.radarClearance==="pattern"){
        if(!new RegExp("\\b"+w.field.side+" (?:closed )?traffic\\b").test(words)||!/\bsquawk(?:ing)? (?:v ?f ?r|1200)\b/.test(digits))
          return deny("Include "+w.field.side+" closed traffic and the change to squawk VFR.");
        return verified(runway,{act:"takeoff"});
      }
      if(!/\brunway heading\b/.test(words)||/\b(?:turn|turnout|closed traffic|left|right|above|at least|higher|squawk|descend)\b/.test(words)||
          /\b(?:heading|fly) (?:of )?\d{3}\b/.test(digits)||
          !/\b(?:at or below|at or under|no higher than|not above)\b/.test(words)||!vfr.test(words))
        return deny("Include runway heading and the VFR upper limit. Keep “at or below” in the readback.");
      return verified({...runway,altitude:2000},{act:"takeoff"});
    }
    if(need==="toDeparture"){
      if(bad||conflict||/\b(?:monitor|ground|approach|tower|squawk \d|heading)\b/.test(digits))return deny("Acknowledge the handoff to Departure.","verifyDeparture");
      return verified({freq:radarFrequency},{act:"tuneRadar"},"verifyDeparture");
    }
    return;
  }
  if(bad||/\b(?:landing clearance|ready for departure)\b/.test(words))return deny("You’re with Departure. Check the active instruction.");
  const pausing=c.copyPause||standBy.test(words);
  const alt=toHundred(w.own.p.ft),hdg=headingText(Math.round(w.own.hdg)%360);
  if(need==="radarContact"){
    if(/^(?:(?:squawk )?departure|good (?:morning|afternoon|evening)|hello|with you| )+$/.test(words)&&!/\d/.test(digits))
      return verified(initial,{act:"service",line:"goAhead"});
    if(conflict||/\b(?:descending|descend|altimeter|heading|squawk \d)\b/.test(digits))return deny("Check in with Departure and report your current altitude.","altitude");
    // A climb continues while the student keys the mic. Compare to the
    // observed altitude at key-down, with a small window for rounding.
    const alts=times(digits,/\b(\d{3,5}|\d\.\d)\b/g).map(n=>n<10?Math.round(n*1000):n);
    if(alts.length===2&&/\b(?:target|for|climbing to) \d+(?:\.\d+)? (?:from|passing|leaving|out of)\b/.test(digits))alts.reverse();
    if(!alts.length||Math.abs(alt-alts[0])>200||alts.length>2||alts[1]!=null&&alts[1]!==2000||
       (alt<1950&&(/\b(?:level|maintaining)\b/.test(words)||alts.length===1&&/\b(?:climbing to|for) \d/.test(digits))))
      return deny("Report the altitude you’re passing, then your planned level-off at 2,000 ft.","altitude");
    return verified(initial,{act:"checkInRadar"});
  }
  if(need==="fromRadar"){
    if(conflict||/\b(?:monitor|ground|approach)\b/.test(words))return deny("Read back Tower’s frequency.");
    return verified({freq:w.field.freq},{act:"tuneBack"});
  }
  if(need==="radarEnd"){
    if(conflict||!/\b(?:squawk(?:ing)? )?(?:v ?f ?r|1200)\b/.test(digits)||times(digits,/\b(\d{4})\b/g).some(n=>n!==1200))
      return deny("Read back squawk VFR or one two zero zero and acknowledge the frequency change.");
    return {act:"endRadar"};
  }
  if(need==="ident"){
    if(conflict||!/\bident(?:ifying)?\b/.test(words))return deny("Acknowledge IDENT. The trainer will send the pulse for you.");
    return {act:"ident"};
  }
  if(need==="resumeCopy"){
    if(pausing)return {act:"copyLater"};
    if(!readyToCopy.test(words)||conflict)return deny("Tell Departure when you’re ready to copy the instruction.");
    return {act:"readyToCopy"};
  }
  if(need==="altitudeRequest"){
    if(pausing)return {act:"copyLater"};
    if(/\b(?:no preference|your choice|whatever works|no request)\b/.test(words))return {act:"noPreference"};
    const wanted=changeRequest(w,words,digits);
    if(conflict||wanted.act!=="newHeight")return deny("Give one requested altitude in 500-foot steps from 2,000 to 4,500 ft. Wait for the assignment.");
    return wanted;
  }
  if(canAmend(w)){
    if(/\b(?:cancel|terminate|discontinue|drop|stop|end|go off|no longer need)\b/.test(words)&&service.test(words))
      return {act:"cancelRadar"};
    if(!conflict&&returning.test(words))return {act:"returnRadar"};
    if(need==="listen"&&r.past&&w.now<r.past&&r.watching&&trafficStatus(words)==="sighted")
      return {act:"radarSight",sight:"sighted"};
    if(need==="listen"&&request.test(words)&&!conflict)return changeRequest(w,words,digits);
  }
  if(need==="vectorReady"){
    if(!ok&&!decline)return deny("Say whether you can accept a vector.");
    return {act:"vectorReady",yes:!decline};
  }
  if(need==="vector"){
    const {side,heading,altitude,change,degrees}=r.order;
    if(pausing)return {act:"copyLater"};
    if(/\b(?:taxi|hold(?:ing)? short|runway|line up|negative contact|no joy)\b/.test(words))
      return deny("You’re with Departure. Acknowledge the vector, ask for a repeat or say “unable.”");
    if(decline){
      const counter=request.test(words)&&changeRequest(w,words.split(request).at(-1),digits.split(request).at(-1));
      return {act:"declineVector",counter:counter&&counter.act!=="unavailable"?counter:null};
    }
    if(conflict||/\b(?:above|below|instead|verify|confirm|request|discretion|cancel|own navigation)\b/.test(words))return deny("Read back the assigned numbers. Say “unable” if you can’t accept them.");
    if(side&&new RegExp("\\b"+(side==="right"?"left":"right")+"\\b").test(words))
      return deny("Check which way Departure asked you to turn.","repeatHeading");
    if(degrees){
      const turns=times(digits,/\b(\d{1,2})\b/g);
      const headings=times(digits,/\b(\d{3})\b/g);
      if(turns.length!==1||turns[0]!==degrees||!new RegExp("\\b"+side+"\\b").test(words)||
         /\b(?:climb|descend|maintain|altitude|runway)\b/.test(words)||/\b\d{4,}\b/.test(digits)||
         /\bheading \d{1,2}\b/.test(digits)||headings.some(n=>n!==heading))
        return deny("This turn is relative. Read back the number of degrees and the direction of the turn.");
      return {act:"vector"};
    }
    if(!heading&&/\b(?:heading|turn|right|left)\b/.test(words))return deny("Keep the current heading. Read back the altitude change.");
    if(!altitude&&(/\b(?:climb|descend|maintain|altitude)\b/.test(words.replace(/\bmaintain v ?f ?r\b/g,""))||/\b\d{4}\b/.test(digits)))
      return deny("That was a heading change only. Keep your assigned altitude.");
    if(change==="hold"&&/\b(?:climb|climbing|descend|descending)\b/.test(words))return deny("Read back the altitude with “maintain.”");
    if(change==="down"&&/\b(?:climb(?:ing)?|up to)\b/.test(words)||change==="up"&&/\b(?:descend(?:ing)?|down to)\b/.test(words))
      return deny("Check the direction of the altitude change.","repeatAltitude");
    const spec={...(heading?{heading:headingText(heading)}:{}),...(altitude?{altitude,climb:change==="up"}:{})};
    return verified(spec,{act:"vector"},heading&&altitude?"incorrect":heading?"repeatHeading":"repeatAltitude");
  }
  if(need==="flyPresent"){
    if(!/\b(?:heading|present|maintain|v ?f ?r|roger|wilco)\b/.test(words)||conflict||/\b(?:turn|climb|descend|\d{3,4})\b/.test(digits))return deny("Acknowledge the new instruction. You can ask for a repeat.");
    return {act:"present"};
  }
  if(need==="reportReaching"){
    if(pausing)return {act:"copyLater"};
    if(!future.test(words)||conflict)return deny("Acknowledge the report you’ll make at your assigned altitude.");
    if(/\b\d{4}\b/.test(digits))return verified({altitude:r.altitude},{act:"willReport"});
    return {act:"willReport"};
  }
  if(need==="radarHeading"){
    if(conflict)return deny("Report your current heading.");
    return verified({heading:hdg},{act:"checkRadar"},"repeatHeading");
  }
  if(["radarLevel","altitudeCheck","radarVerify"].includes(need)){
    if(conflict||future.test(words))return deny("Give the altitude now, including your aircraft ID.");
    return verified({altitude:need==="radarVerify"?r.altitude:alt},{act:"checkRadar"},"repeatAltitude");
  }
  if(need==="radarTraffic"){
    const sight=trafficStatus(words);
    if(!sight)return deny("Say “traffic in sight” if you see it or “negative contact” if you don’t.","see");
    return {act:"radarSight",sight};
  }
  if(need==="resumeNav"){
    if(conflict||!/\b(?:own nav(?:igation)?|resum(?:e|ing)|on course|proceed(?:ing)?|direct)\b/.test(words))
      return deny("Confirm the end of the vector and resume your own navigation.");
    return {act:"resumeRadar"};
  }
  if(need==="directHome"){
    if(conflict||!/\b(?:direct|returning|proceed(?:ing)? to)\b/.test(words)||!words.split(" ").includes(w.field.short.toLowerCase()))
      return deny("Read back direct "+w.field.short+" and maintain VFR.");
    return {act:"directHome"};
  }
  return deny("Maintain the last assignment. You can request an altitude, a heading, a return to "+w.field.short+" or cancellation of flight following.");
}

export function markRadarRequest(w,p,words){
  if(w.field.tower&&["groundStart","groundPlan","spot","atis"].includes(p.act)&&service.test(words)){
    p.radar=!declinesService.test(words);
  }
  return p;
}

// Keep moving on the *previous* clearance as long as the frequency is
// occupied. Turn at a bounded rate through north along the shorter arc.
// The exercise's airport and surrounding terrain are at simulated sea level.
const rad=Math.PI/180;
export const vectorSpeed=4.2;
export function trackHeading(w,phase,heading,height,{seconds=180,end,rate=19,speed=vectorSpeed}={}){
  const a=w.own,f=w.frame,route=[];
  let {u,v,ft}=a.p,h=a.hdg;
  const delta=deltaHeading(h,heading);
  for(let t=1;t<=seconds;t++){
    const q=a.hdg+Math.sign(delta)*Math.min(Math.abs(delta),t*3.7);
    const angle=((h+q)*.5-f.angle)*rad,step=f.nm*speed/90;
    u+=Math.sin(angle)*step;
    v-=Math.cos(angle)*step;
    ft+=Math.sign(height-ft)*Math.min(Math.abs(height-ft),rate);
    if(t===seconds||t<Math.abs(delta)/3.7+2||Math.abs(height-ft)<rate&&Math.abs(height-ft)>0||
        route.length===0||t%5===0)route.push(point(u,v,ft));
    h=q;
  }
  a.move(phase,route,seconds,end||(()=>trackHeading(w,phase,heading,height,{seconds,rate,speed})));
}
export function setRadar(w,{waiting=false,direction=null}={}){
  const assigned=choice(w,"code",radarCodes);
  const r=w.radar={assigned,waiting,requested:true,direction,heading:w.frame.hdg,altitude:2000};
  if(!hasRadar(direction))w.order("radarDirection","radarDirection");
  else w.order("radar"+r.assigned,"radarCode");
}
export function onRadarTaxi(w){
  const plan=w.taxiPlan;
  if(!plan||w.radar||w.own.phase!=="ramp")return false;
  if(plan.radar){setRadar(w,{direction:plan.advised});return true;}
  if(plan.radar===false){w.radarOffered=true;return false;}
  if(w.free&&!w.radarOffered&&hasRadar(plan.advised)&&draw(w,"ground-offer",w.legs)<.38){
    w.radarOffered=true;
    w.order("radarOffer","radarOffer");return true;
  }
  return false;
}
export function beforeDeparture(w){
  if(!w.field.tower||w.own.phase!=="hold"||!hasRadar(w.depart)||w.askDeparture||w.waiting||w.radarOffered||w.radar)return false;
  if(w.free&&draw(w,"radar-offer",w.legs)<.53){
    w.radarOffered=true;
    w.order("radarOffer","radarOffer");
    return true;
  }
  return false;
}
export function startRadarClimb(w){
  w.takingOff=false;w.release();
  const f=w.frame;
  w.own.move("climb",[f.climbOut],13,()=>{
    w.outbound=true;
    trackHeading(w,"initialClimb",f.hdg,2000,{rate:29,speed:5.2});
    w.order("radarRelease","toDeparture",{delay:1.6,priority:7});
  });
}
function schedule(w,seconds=5){
  w.expect("listen");
  w.radar.due=w.now+seconds;
}
function contact(w){
  const r=w.radar;
  r.identified=true;
  w.order("contact","listen",{end:()=>schedule(w,1.3)});
  w.note("Radar contact","You checked in with Departure. Continue the last assignment until it changes.");
}
function assign(w,key,order){
  w.radar.order=order;
  w.radar.due=null;
  w.order(key,"vector");
}
function heightChange(w,altitude){
  const change=altitude>w.own.p.ft+20?"up":altitude<w.own.p.ft-20?"down":"hold";
  assign(w,change+altitude,{change,altitude});
}
function turn(w,heading){
  const from=w.own.hdg;
  // While the previous turn continues, the nose may pass through the
  // requested heading before the pilot can read back a direction.
  // A definite heading still requires acceptance, even if straight ahead.
  const change=Math.abs(deltaHeading(from,heading));
  if(change<3||change>177||Math.abs(deltaHeading(from,w.radar.heading))>1.5){
    assign(w,"fly"+heading,{heading});
    return;
  }
  const side=sideTo(from,heading);
  assign(w,side+heading,{side,heading});
}
function buildSequence(w){
  const r=w.radar;
  r.started=true;
  r.agenda=[];
  const chance=(name,p)=>draw(w,"leg-"+name,w.legs)<p;
  if(chance("report",.46))r.agenda.push("report");
  if(chance("verify",.58))r.agenda.push(choice(w,"confirm",["heading","verify","altitude"]));
  if(chance("advisory",.74))r.agenda.push("traffic");
  r.agenda.push("turn");
  if(chance("alt",.78))r.agenda.push("height");
  if(chance("second",.33))r.agenda.push("turn");
  if(chance("desired",.36))r.agenda.splice(r.agenda.indexOf("turn")+1,1,"request");
}
function firstVector(w){
  const key=choice(w,"heading",firstHeadings),h=initialHeading(w.field,key),altitude=choice(w,"height",vectorHeights);
  buildSequence(w);
  assign(w,"initial"+key+"-"+altitude,{side:sideTo(w.frame.hdg,h),heading:h,altitude,change:"up"});
}
function targetChanged(w){
  const r=w.radar;
  r.awaitLevel=false;
  trackHeading(w,"vectors",r.heading,r.altitude);
}
function readback(w){
  const r=w.radar,o=r.order;
  if(o.heading)r.heading=o.heading;
  if(o.altitude)r.altitude=o.altitude;
  if(!r.started)buildSequence(w);
  r.order=null;
  r.hasVector=true;
  targetChanged(w);
  w.note(o.altitude&&o.heading?"Vector and altitude":o.altitude?"Altitude assignment":"New heading",
    "Heading "+headingText(r.heading)+"° • "+r.altitude.toLocaleString("en-US")+" ft MSL. Maintain VFR.");
  schedule(w,r.agenda?.[0]==="report"?3:7);
}
// A handoff to Departure can happen in the climb. Ending service
// altogether waits until the flight clears the simulated surface area.
function endService(w){
  if(!w.frame.outside(w.own.p)){schedule(w,1.5);return;}
  w.order(w.radar.cancel?"cancelRadar":"terminate","radarEnd",{
    valid:()=>w.frame.outside(w.own.p),
    expired:()=>schedule(w,1.5)
  });
}
function release(w,cancel=false,manual=false){
  const r=w.radar;
  r.cancel=cancel;
  r.returnRequested=false;
  r.awaitLevel=false;
  r.order=null;
  r.due=null;
  if(r.resuming)endService(w);
  else w.order(manual?"pilotUnable":"resume","resumeNav");
}
function ackResume(w){
  const r=w.radar;
  r.resuming=true;
  r.heading=directions[w.depart]??w.frame.hdg;
  // The simulated terrain is at sea level. After the restriction ends
  // keep a compatible altitude. Above 3,000 AGL use the VFR cruising
  // altitude for the planned magnetic course (14 CFR 91.159).
  if(r.altitude>3000)r.altitude=r.heading%360<180?3500:4500;
  trackHeading(w,"outbound",r.heading,r.altitude);
  if(r.cancel)endService(w);
  else schedule(w,Math.max(12,Math.abs(deltaHeading(w.own.hdg,r.heading))/3.5+3));
}
function advisory(w){
  const r=w.radar;
  if(w.own.p.ft>3550||w.own.p.ft<1900)return false;
  const idx=choice(w,"target",[0,1,2,3]),t=departingTraffic[idx];
  // Locate the crossing relative to the actual track at transmission,
  // after any outstanding calls and receiver gap. A cancelled traffic
  // call must not create a phantom target or a "no factor" follow-up.
  r.due=null;
  w.order("traffic"+idx,"radarTraffic",{delay:.1,priority:6,life:5,
    valid:()=>w.radar===r&&!r.resuming&&!w.returning,
    begin:()=>crossing(w,r,t),expired:()=>schedule(w,1)});
  return true;
}
function crossing(w,r,t){
  const h=(w.own.hdg-w.frame.angle)*rad;
  const origin=w.own.p;
  const offset=3*w.frame.nm,speed=w.frame.nm*6.4/90;
  const dx=offset*Math.sin(t.delta*rad),dy=offset*Math.cos(t.delta*rad);
  const pt=(right,forward)=>point(origin.u+right*Math.cos(h)+forward*Math.sin(h),
    origin.v+right*Math.sin(h)-forward*Math.cos(h),t.alt);
  const actor={call:"Traffic",id:"radar-target",short:"Traffic",model:"c172",tail:""};
  const a=new TrackedAircraft(w,actor,pt(dx,dy),"radarCrossing");
  const life=92;
  a.move("radarCrossing",[pt(dx-Math.sign(dx)*life*speed,dy)],life,()=>{
    w.traffic.leave(a,false);
  });
  w.traffic.offFrequency.delete(a.id);
  w.planes.set(a.id,a);
  r.target=a;
  r.watching=r.followUp=false;
  r.past=w.now+Math.abs(dx)/speed+12;
}
function sequence(w){
  const r=w.radar,atLevel=Math.abs(w.own.p.ft-r.altitude)<12;
  if(r.resuming)return endService(w);
  if(!r.started){
    if(!r.offered&&draw(w,"radar-ready",w.legs)<.35){
      r.offered=true;w.order("able","vectorReady");return;
    }
    firstVector(w);return;
  }
  if(!atLevel&&r.agenda[0]!=="report"||Math.abs(deltaHeading(w.own.hdg,r.heading))>2)return;
  switch(r.agenda.shift()){
    case "report":if(!atLevel){w.order("level","reportReaching");return;}return sequence(w);
    case "verify":w.order("confirm","radarVerify");return;
    case "heading":w.order("heading","radarHeading");return;
    case "altitude":w.order("altitude","altitudeCheck");return;
    case "traffic":if(!advisory(w))return sequence(w);return;
    case "turn":{
      const desired=directions[w.depart]??w.frame.hdg;
      const diff=deltaHeading(r.heading,desired);
      const by=choice(w,"change-"+r.heading,[20,30,40,50]);
      const next=Math.abs(diff)<15?by*(draw(w,"route",w.legs)<.5?-1:1):
        Math.sign(diff)*Math.min(by,Math.round(Math.abs(diff)/10)*10);
      const heading=(Math.round((r.heading+next)/10)*10+360)%360||360;
      const degrees=Math.abs(next),side=next<0?"left":"right";
      if(r.heading%10===0&&turnAmounts[degrees]&&draw(w,"relative-"+r.heading,w.legs)<.37)
        assign(w,"by"+side+degrees,{degrees,side,heading});
      else turn(w,heading);
      return;
    }
    case "request":w.order("desired","altitudeRequest");return;
    case "height":heightChange(w,choice(w,"second-alt",[2000,...vectorHeights].filter(a=>a!==r.altitude)));return;
    default:release(w);
  }
}

// A turn back immediately after departure can put the pilot over
// Liberty before the handoff. Allow room for the turn, the descent to
// the exercise's inbound altitude and a holding turn outside the Delta.
function readyToReturn(w){
  const descent=Math.abs(w.own.p.ft-2500)/24;
  const room=1.1+Math.max(50,descent+1)*3.2/90;
  return w.frame.range(w.own.p)>w.field.delta.radius+room;
}
function requestReturn(w){
  const r=w.radar;
  r.order=null;r.due=null;r.past=null;r.awaitLevel=false;
  if(readyToReturn(w)){
    r.returnRequested=false;
    w.order("direct","directHome");
    return;
  }
  r.returnRequested=true;
  const {x,z}=w.frame.relative(w.own.p);
  const outward=(Math.atan2(x,-z)/rad+360)%360;
  // Give an actual vector if the current assignment leads back over
  // the field. Otherwise keep the acknowledged assignment in effect.
  if(Math.abs(deltaHeading(w.own.hdg,outward))>65)
    turn(w,Math.round(outward/10)*10||360);
  else w.order("unableVector","flyPresent");
}

export function radarMonitor(w){
  const r=w.radar;
  if(!r||w.returning||w.returnHandoff||w.station!=="departure"||w.pending||w.done||w.air.busy||!r.identified)return;
  // If a pilot waits through the assigned altitude, the last climb
  // or descent is no longer possible. Amend it on the next open mic.
  if(w.need==="vector"&&r.order?.altitude&&!r.order.heading){
    const {altitude,change}=r.order,diff=altitude-w.own.p.ft;
    if(change==="up"&&diff< -25||change==="down"&&diff>25||change==="hold"&&Math.abs(diff)>125){
      heightChange(w,altitude);return;
    }
  }
  // The climb or descent continues during the acknowledgement.
  // Once level the actual report takes the place of a promise to report.
  if(w.need==="reportReaching"&&Math.abs(w.own.p.ft-r.altitude)<12){
    w.expect("radarLevel");return;
  }
  if(r.returnRequested&&w.need==="listen"){
    if(readyToReturn(w))requestReturn(w);
    return;
  }
  if(r.past&&w.now>=r.past&&["listen","radarTraffic"].includes(w.need)){
    r.past=null;
    r.watching=false;
    w.order("noFactor","listen",{end:()=>schedule(w,2)});
    return;
  }
  if(r.watching&&r.past-w.now<19&&r.past-w.now>13&&w.need==="listen"&&!r.followUp&&draw(w,"still-looking",w.legs)<.36){
    r.followUp=true;
    w.order("trafficQuery","radarTraffic",{life:4,valid:()=>w.now<r.past-9});
    return;
  }
  if(w.need!=="listen"||r.past)return;
  if(r.awaitLevel&&Math.abs(w.own.p.ft-r.altitude)<12){
    r.awaitLevel=false;
    w.expect("radarLevel");return;
  }
  // Don't start describing a moving target behind a queued readback.
  if(r.due!=null&&w.now>=r.due&&!w.air.queue.some(q=>q.station==="departure"&&q.priority>4))sequence(w);
}

export function processRadar(w,p){
  const r=w.radar;
  const next=()=>w.station==="ground"?w.taxiClearance():w.departureInstruction();
  switch(p.act){
    case "radarReply":
      if(p.yes)setRadar(w,{direction:w.station==="ground"?w.taxiPlan.advised:w.depart});
      else next();
      break;
    case "requestRadar":
      if(p.depart)w.depart=p.depart;
      if(!r||!r.set)setRadar(w,{waiting:p.waiting,direction:p.depart||w.taxiPlan?.advised});
      else if(p.waiting)w.order("checkReady","departure");
      else w.departureInstruction();
      break;
    case "setDirection":
      r.direction=p.depart;
      if(w.station==="ground")w.taxiPlan.advised=p.depart;
      else w.depart=p.depart;
      w.order("radar"+r.assigned,"radarCode");break;
    case "setCode":
      w.code=r.assigned;
      w.squawkAssigned=false;
      r.set=true;
      w.note("Radar advisories","Set code "+w.code+". Departure "+radarFrequency+" is for later. Stay on "+w.label+".");
      if(r.waiting&&w.station==="tower")w.order("checkReady","departure");
      else next();
      break;
    case "tuneRadar":w.expect("tune");break;
    case "checkInRadar":
      if(draw(w,"ident",w.legs)<.22)w.order("ident","ident");
      else contact(w);
      break;
    case "ident":
      w.identUntil=w.now+9;
      w.note("IDENT","You acknowledged Departure’s request. The trainer sent an IDENT pulse.");
      contact(w);break;
    case "vectorReady":
      if(p.yes)firstVector(w);
      else release(w);
      break;
    case "vector":readback(w);break;
    case "copyLater":
      if(w.need!=="resumeCopy")r.deferred={key:w.air.lastOwn.key.slice("departure.".length),need:w.need};
      w.order("ready","resumeCopy");
      break;
    case "readyToCopy":{
      const {key,need}=r.deferred;
      r.deferred=null;
      if(need==="reportReaching"&&Math.abs(w.own.p.ft-r.altitude)<12)w.order("altitude","altitudeCheck");
      else w.order(key,need);
      break;
    }
    case "noPreference":heightChange(w,choice(w,"replacement",vectorHeights.filter(n=>n!==r.altitude)));break;
    case "declineVector":
      if(p.counter){
        w.note("Amended request","The previous instruction is on hold. Listen for the reply before changing course or altitude.");
        processRadar(w,p.counter);
        break;
      }
      r.order=null;r.awaitLevel=false;r.past=null;
      w.note("Unable","You told Departure you couldn’t comply. Listen for the amended instruction.");
      w.order("unableVector","flyPresent");break;
    case "present":
      r.order=null;
      r.heading=Math.round(w.own.hdg)%360||360;
      targetChanged(w);
      r.agenda=["height","turn"];
      schedule(w,6);
      break;
    case "willReport":
      w.expect("listen");r.awaitLevel=true;r.due=null;break;
    case "checkRadar":schedule(w,4);break;
    case "radarSight":{
      w.note("Traffic advisory",p.sight==="sighted"?"You reported traffic in sight.":"You reported negative contact.");
      r.watching=p.sight!=="sighted";
      // A readback can span the end of a crossing. Leave enough time to
      // finish "keep looking" before the traffic is no longer a factor.
      // If that window closes, radarMonitor gives the current status.
      const target=r.target;
      w.order(r.watching?"look":"thanks","listen",{
        valid:()=>w.planes.get(target.id)===target&&w.now<r.past-(r.watching?4:0)
      });
      break;
    }
    case "newHeading":if(r.resuming||r.past)w.aside("unable");else turn(w,p.heading);break;
    case "newHeight":if(r.resuming||r.past)w.aside("unable");else heightChange(w,p.altitude);break;
    case "unavailable":w.aside("unable");break;
    case "ownNav":release(w,false,p.manual);break;
    case "cancelRadar":release(w,true);break;
    case "resumeRadar":ackResume(w);break;
    case "endRadar":
      w.code="1200";w.radar=null;w.radarClearance=null;
      w.note("Radar service ended","You returned to 1200 and acknowledged the frequency change.");
      w.finish("Radar departure complete");break;
    case "returnRadar":requestReturn(w);break;
    case "directHome":w.beginReturn(true);break;
    case "tuneBack":w.expect("tune");break;
    default:return false;
  }
  return true;
}

// An optional example is tied to the live altimeter at key-down.
export function radarCue(w,words){
  const {cue,first,ask,ack,rw}=words;
  const r=w.radar,ft=toHundred(w.own.p.ft);
  const departure="Departure one two five point two";
  const request="request flight following";
  switch(w.need){
    case "radarOffer":return cue("Want radar advisories?","Choose a radar departure with heading and altitude assignments, or continue on your own.",ask("affirmative, "+request),ask("negative, thanks"));
    case "radarDirection":return cue("Give your direction of flight","Departure needs to know where you’re headed.",ask("northbound"),ask("westbound"));
    case "radarCode":return cue("Copy the code and frequency","Read back both. The transponder is set for you. Stay with "+w.label+" until you’re told to switch.",
      ack(departure+", squawk "+numberWords(r.assigned)),ask("say again the squawk"));
    case "takeoff":
      if(w.radarClearance==="pattern")return cue("Change to pattern work","Confirm the change to VFR code, the circuit and takeoff clearance.",ack(w.field.side+" closed traffic, squawk VFR, "+rw+", cleared for takeoff"));
      if(w.radarClearance)return cue("Read back the departure","Keep the VFR ceiling and runway heading in the readback. The trainer will level at 2,000 ft if there’s no new altitude.",
        ack("fly runway heading, maintain VFR at or below two thousand, "+rw+", cleared for takeoff"),ask("unable, need more time"));
      return;
    case "toDeparture":return cue("Read back Departure’s frequency","Then switch and check in with your full callsign.",ack(departure));
    case "radarContact":return cue("Check in with Departure","Give your current altitude and, if still climbing, your planned level-off. Watch the altimeter as you key the mic.",
      first(ft<2000?"leaving "+altitudeWords(ft)+", climbing to two thousand":"level two thousand"));
    case "ident":return cue("Acknowledge IDENT","The trainer will send the IDENT pulse when you acknowledge the request. Keep your assigned code.",ask("ident"));
    case "altitudeRequest":{
      const altitude=r.altitude<3500?3500:2500;
      return cue("Choose an altitude","Tell Departure what you’d like. Wait for an assignment before changing altitude. This practice area supports 2,000–4,500 ft in steps of 500 ft.",
        ask("request "+altitudeWords(altitude)),ask("no preference"));
    }
    case "resumeCopy":return cue("Ready to copy?","The previous assignment stays in effect. Ask Departure to continue when you’re ready.",ask("ready to copy"));
    case "vectorReady":return cue("Can you accept vectors?","Tell Departure if you can take a heading for spacing.",ask("affirmative, we can take a vector"),ask("unable"));
    case "vector":{
      const o=r.order;
      if(o.degrees)return cue("Turn by "+o.degrees+" degrees","This is a change from your current heading. Read back the amount and direction of turn.",
        ack("turn "+turnAmounts[o.degrees]+" degrees "+o.side),ask("unable"));
      const turn=o.heading?(o.side?"turn "+o.side:"fly")+" heading "+headingWords(o.heading):"";
      const height=o.altitude?(o.change==="up"?"climb and maintain ":o.change==="down"?"descend and maintain ":"maintain ")+altitudeWords(o.altitude)+", maintain VFR":"";
      return cue(o.heading&&o.altitude?"Heading and altitude":o.heading?"Read back the heading":"Read back the altitude","Read the assigned numbers back, including the turn direction if given. Watch the airplane follow the new assignment. Say “unable” if you can’t comply.",
        ack([turn,height].filter(Boolean).join(", ")),ask("unable"));
    }
    case "flyPresent":return cue("Keep your present heading","Acknowledge the amended instruction and stay in visual conditions.",ack("present heading, maintain VFR"));
    case "reportReaching":return cue("Acknowledge the report","Tell Departure you’ll call when you reach your assigned altitude.",ack("will report level at "+altitudeWords(r.altitude)));
    case "radarHeading":return cue("Say heading","Read your current magnetic heading as three digits.",ask("heading "+headingWords(Math.round(w.own.hdg)%360)));
    case "radarLevel":case "radarVerify":case "altitudeCheck":
      return cue(w.need==="radarVerify"?"Verify your assignment":"Report your altitude","Use feet MSL. Check whether Departure is asking for the assigned altitude or your current altitude.",
        ask(w.need==="radarVerify"?"assigned "+altitudeWords(r.altitude):"level at "+altitudeWords(ft)));
    case "radarTraffic":return cue("Look for crossing traffic","Clock positions are relative to the nose. Report what you see outside. A target on a display alone isn’t visual contact.",ask("negative contact"),ask("traffic in sight"));
    case "resumeNav":return cue("Resume own navigation","Acknowledge the end of the vector. You are still on Departure.",ack("resume own navigation, VFR altitudes"));
    case "directHome":return cue("Return to "+w.field.short,"Acknowledge direct "+w.field.short+". Keep monitoring Departure until the handoff.",ack("direct "+w.field.short+", maintain VFR"));
    case "fromRadar":return cue("Read back Tower’s frequency","Then switch and report your position.",ack(w.field.short+" Tower one one eight point "+(w.field.metro?"three":"one")));
    case "radarEnd":return cue("End radar service","Acknowledge the code and the frequency change. You’re still flying VFR.",ack("squawk VFR, frequency change approved, thanks"));
  }
  if(w.station==="departure"&&w.need==="listen"&&r){
    if(r.returnRequested)return cue("Return requested","Keep the current assignment while Departure arranges your return. Wait for the turn back toward "+w.field.short+".");
    if(r.awaitLevel)return cue("Report at "+r.altitude.toLocaleString("en-US")+" ft","Watch the altimeter and wait until you’re level.");
    if(r.past)return cue("Watch the traffic","Stay on your assigned heading and altitude. Report visual contact if you see the traffic outside.",r.watching?ask("traffic in sight"):null);
    if(r.due!=null&&r.started&&!r.resuming)return cue("Monitor Departure","You can request a change of heading, altitude or destination, or cancel flight following.",
      ask("request return to "+w.field.short+" for landing"),ask("request cancel flight following"));
  }
}
