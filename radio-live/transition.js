// Through flight in Liberty's simulated Class D. AIM 3-2-5.
// The pilot reports a position and a route. A nearby crossing can keep
// the student outside. An aircraft passing through never gets a landing slot.
import {inboundRange} from "../radio/js/frequency-arrivals.js?v=a9a436c6c2";
import {directions} from "../radio/js/frequency-pilot.js?v=a9a436c6c2";
import {point} from "../radio/js/frequency-motion.js?v=a9a436c6c2";
import {distanceNM,sector} from "./routes.js?v=a9a436c6c2";
import {trackHeading} from "./radar.js?v=a9a436c6c2";
import {draw} from "./channel.js?v=a9a436c6c2";

const through=/\b(?:transit(?:ing)?|transition(?:ing)?|pass(?:ing)? through|through (?:the |your )?(?:class )?delta|overfl(?:ight|y|ying)|cross (?:over |through )?(?:the )?(?:airport|field|delta|airspace))\b/;
const overhead=/\b(?:airport|field|overhead|over (?:the )?(?:airport|field)|midfield|mid field)\b/;
const promise=/\b(?:call|advise|report|will|we ll|when)\b/;
const block=w=>[...w.planes.values()].some(a=>a.phase==="request"||a.phase==="transit"||
  a.phase==="overhead"&&!w.frame.outside(a.p));
const throughCourse=w=>Object.keys(directions).find(s=>directions[s]===(directions[w.entry.sector]+180)%360);
const directionName=d=>d+"bound";

export function readTransition(w,c){
  if(w.station!=="tower")return;
  const {need,words,direction,initial,deny,verified,unsafe,conflict,rolling,stated}=c;
  const bad=unsafe||conflict||rolling||stated||direction.length>1;
  if(need==="inbound"&&through.test(words)){
    if(bad||/\b(?:pattern|approach|downwind|base|final|land(?:ing)?)\b/.test(words))
      return deny("Request a through flight or a landing. Give one direction for a transition.");
    return verified({...initial,altitude:2500,keywords:[{
      label:"Position",any:[inboundRange(w)+" miles "+w.entry.sector],critical:true}]},
      {act:"through",direction:direction[0]},"position");
  }
  if(need==="crossDirection"){
    if(bad||!direction.length)return deny("Give your direction across the field.","requestCross");
    return {act:"crossDirection",direction:direction[0]};
  }
  if(need==="crossLimit"){
    if(bad||/\b(?:below|lower|climb|descending|descending to)\b/.test(words)||
       !/\b(?:at or above|at least|no lower than)\b/.test(words)||
       !promise.test(words)||!overhead.test(words)||direction[0]&&direction[0]!==w.transition.direction)
      return deny("Read back “at or above” with the altitude and say you’ll report overhead.","transitionAgain");
    return verified({altitude:2500},{act:"crossLimit"},"transitionAgain");
  }
  if(need==="crossReport"){
    const passed=w.frame.range(w.own.p)>=.5;
    const altitude=/\b\d{3,5}\b/.test(c.digits)?{altitude:2500}:{};
    if(!passed&&/\b(?:\d+ (?:miles?|nm|out)|base|final|downwind)\b/.test(c.digits))
      return deny("You’re over the field. Report overhead and continue monitoring Tower.","position");
    const over=/\b(?:overhead|midfield|(?:over|crossing) (?:the )?(?:airport|field))\b/.test(words);
    if(passed&&over){
      const distance=inboundRange(w);
      return deny("You’ve passed midfield. Report "+distance+(distance===1?" mile ":" miles ")+sector(w)+" of the field.","position");
    }
    if(bad||promise.test(words)||!passed&&!over||
      /\b(?:approaching|inbound|not yet|before|will be|still outside)\b/.test(words)||
      direction[0]&&direction[0]!==w.transition.direction&&direction[0]!==sector(w))
      return deny("Report your present position over or beyond the field and continue monitoring Tower.","position");
    return verified(passed?{...altitude,keywords:[{label:"Position",any:[inboundRange(w)+" miles "+sector(w)],critical:true}]}:
      altitude,{act:"crossReport",late:passed},"position");
  }
}

function authorize(w){
  if(block(w)){
    // An inbound crossing can reserve this route while it is still
    // several miles away. Only call it overhead if it actually is.
    const overhead=()=>[...w.planes.values()].some(a=>["transit","overhead"].includes(a.phase)&&w.frame.range(a.p)<.55);
    const nearby=overhead();
    w.order(nearby?"crossingDelay":"waitOutside","outsideAck",{
      valid:()=>block(w)&&(!nearby||overhead()),expired:()=>authorize(w)
    });return;
  }
  const full=!w.contact||draw(w,"cross-order",w.legs)<.5;
  w.order(full?"highCross":"crossingPath","crossLimit");
}
export function checkTransition(w){
  if(!w.transition)return false;
  if(!block(w)&&w.outsideUntil&&w.now>=w.outsideUntil&&!w.pending&&!w.air.busy){
    w.outsideUntil=null;
    authorize(w);
  }
  return true;
}
export function processTransition(w,p){
  switch(p.act){
    case "through":
    case "crossDirection":
      w.transition={direction:p.direction};
      if(p.direction)authorize(w);
      else w.order("requestCross","crossDirection");
      break;
    case "crossLimit":{
      const t=w.transition,a=w.own;
      w.expect("listen");
      w.depart=t.direction;
      t.accepted=true;
      w.note("Transition approved","You’ll cross the field at 2,500 ft MSL. Report overhead to Tower.");
      a.move("transition",[point(0,w.frame.center,2500)],Math.max(36,distanceNM(a)*9),()=>{
        w.outbound=true;
        trackHeading(w,"outbound",directions[t.direction],2500,{speed:7.4});
        w.expect("crossReport");
      });
      break;
    }
    case "crossReport":
      w.crossings=(w.crossings||0)+1;
      if(p.late)w.note("Past midfield","You gave Tower your current position after crossing the field. Make the overhead report at midfield when the frequency permits.");
      // The pilot may have missed the overhead window altogether.
      // A current position beyond the boundary is already an exit report.
      if(w.frame.outside(w.own.p))w.order("released","released");
      else w.order("crossingContinue","outboundRead");
      break;
    default:return false;
  }
  return true;
}

export function transitionCue(flight,{cue,ack,ask,first}){
  const w=flight.world;
  if(w.station!=="tower")return;
  if(w.need==="inbound"&&flight.mission.through)return cue("Request a transition",
    "Stay outside while you arrange the flight across the airport. Tell Tower your position, altitude and direction.",
    transitionRequest(w,first));
  if(!w.transition)return;
  if(w.need==="crossDirection")return cue("Give a direction","Tell Tower which way you want to go after crossing the airport.",
    ask(directionName(throughCourse(w))));
  if(w.need==="crossLimit")return cue("Read back the restriction","Include the altitude limit and where you’ll make the next report.",
    ack("at or above two thousand five hundred, will report overhead"));
  if(w.need==="crossReport"){
    const d=inboundRange(w);
    const position=d?(d===1?"one mile":d+" miles")+" "+sector(w):"overhead the field";
    return cue("Report your position",d?"You’ve crossed the field. Give Tower your current distance and direction.":
      "You’re crossing the airport. Give your position now and listen for further instructions.",ask(position+", two thousand five hundred"));
  }
  if(w.need==="listen"&&w.own.phase==="transition")return cue("Report overhead","Stay at 2,500 ft. Watch for the field under your airplane before making the report.");
}
export function transitionRequest(w,first){
  return first(inboundRange(w)+" miles "+w.entry.sector+", two thousand five hundred, request "+directionName(throughCourse(w))+" transition over the field");
}
