// A change of plans while stationary can contain two distinct requests.
// Cancel the departure first. Returning to parking requires a new route.
import {point} from "../radio/js/frequency-motion.js?v=0a1d61a406";
import {flightRoute,optionsFor,limitName} from "./ground-routes.js?v=0a1d61a406";
import {taxiName} from "./runways.js?v=0a1d61a406";
import {checkTaxiReadback,wantsProgressive,declinesProgressive} from "./taxi-readback.js?v=0a1d61a406";
import {groundRoute} from "./metro.js?v=0a1d61a406";
import {prepareReturn} from "./return-lines.js?v=0a1d61a406";

const parking=/\b(?:parking|(?:the |north )?(?:ramp|apron)|(?:our |the )?(?:hangar|tie ?down)|f ?b ?o)\b/;
const cancel=/\b(?:cancel(?:l?ing)?|withdraw(?:ing)?|call off|abort(?:ing)?|scrub(?:bing)?) (?:our |the |my |that )?(?:(?:take ?off|departure)(?: clearance| request)?|flight)\b/;
const returnTo=/\b(?:return(?:ing)?|head(?:ing)? back|go(?:ing)? back|get back|come back|back (?:in)?to|taxi(?:ing)?(?: back)? (?:to|into|for)|turn(?:ing)? (?:back|around)|take (?:us|me) back|request(?:ing)? (?:a )?taxi)\b/;
const speculative=/\b(?:if|maybe|might|possibly later|thinking (?:about|of)|in case|after|before|when|did (?:he|she|they|you)|they|he|she|should|would (?:we|i)|may need|don t|do not|not going to|don t need|never|no need|without|didn t|won t|negative|unable to (?:cancel|return|taxi))\b/;
const mixed=/\b(?:cleared|cross(?:ing)?|taxi via|via|past|onto|enter(?:ing)?|ready for departure|ready to go|departing|take off now|landing|run ?up|line up)\b/;
const position=/\bhold(?:ing)? (?:our |my |in )?(?:position|here)\b/;
const oneEighty=/\b(?:180|one eighty|one hundred (?:and )?eighty|one eight (?:zero|oh)|u turn)\b/;
const atEntry=(f,msg)=>new RegExp("\\b(?:"+f.hold+"|"+f.ops.entry+")\\b","i").test(msg);
function otherTaxi(f,s){
  const names=Object.entries(taxiName).filter(([id])=>id!==f.ops.entry).flatMap(([k,v])=>[k,v]);
  return new RegExp("\\b(?:"+names.join("|")+")\\b","i").test(s.replace(/\b(?:a|i|u)\b/g," "));
}

export function readReturn(w,c){
  if(!w.free||!w.field.tower)return;
  const {need,phase,words,deny,verified,digits,unsafe,rolling}=c;
  const t=w.returnTaxi,f=w.field;
  const progressive=wantsProgressive(words)&&!declinesProgressive(words);
  if(!t){
    if(w.station!=="tower"||!["lined","hold"].includes(phase)||
       !["takeoff","departure","direction","hold","lineup","listen","readyAgain","immediate","sequenceReady"].includes(need))return;
    const stop=cancel.test(words),park=parking.test(words)&&(stop||returnTo.test(words));
    if(!stop&&!park)return;
    if(unsafe||rolling||speculative.test(words)||mixed.test(words)||c.pattern||c.leaving)
      return deny("Remain stopped. Tell Tower directly if you need to cancel the departure or return to parking.");
    // When Tower cancels first, echoing "cancel takeoff" is only part
    // of the readback. A parking request can accompany a complete hold.
    if(need==="hold"&&phase==="hold"){
      if(!park||!/\bhold(?:ing)? short\b/.test(words)||
         /\b(?:not|never|unable|won t|don t|can t|cannot) (?:to |be )?hold(?:ing)? short\b/.test(words))
        return deny("Stay short and read back the hold with the runway number and side.","repeatShort");
      return verified({...c.initial,holdShort:f.rw,departurePoint:f.ops.entry},{act:"withdrawDeparture",held:true,progressive},"repeatShort");
    }
    return verified({...c.initial,...c.optional,withdraw:stop},park?{act:"withdrawDeparture",progressive}:{act:"more"});
  }
  if(need==="parkHandoff"){
    if(c.conflict||unsafe||rolling||mixed.test(words)||/\b(?:taxi|hold|tower will|stay)\b/.test(words))
      return deny("Stay stopped. Read back the assigned Ground frequency.");
    return verified({freq:w.airport.freqs.ground.freq},{act:"parkHandoff"});
  }
  if(need==="parkRequest"){
    const rightPosition=t.exited?/\b(?:clear|off|vacated)\b/.test(words):/\bhold(?:ing)? short\b/.test(words);
    if(c.conflict&&!progressive||unsafe||rolling||mixed.test(words)||otherTaxi(f,digits)||
       /\b(?:south|east|west) (?:ramp|apron)|\bfrom (?:the )?(?:ramp|parking|apron)\b/.test(words)||
       !atEntry(f,digits)&&!rightPosition||t.exited&&/\bhold(?:ing)? short\b/.test(words)||
       !t.exited&&/\b(?:clear of|vacated)\b/.test(words))
      return deny("Tell Ground you’re on "+f.hold+", "+(t.exited?"clear":"holding short")+" of Runway "+f.rw+". Ask for taxi to parking.","position");
    if(!parking.test(words)&&!progressive&&!/\b(?:taxi back|taxi in)\b/.test(words))
      return deny("Tell Ground you want to taxi back to the ramp.");
    return verified({...c.initial,...c.optional},{act:"returnRequest",progressive});
  }
  if(need==="parkExit"||need==="parkTurn"){
    const exiting=need==="parkExit";
    const text=digits.replace(oneEighty," ");
    if(c.conflict||unsafe||rolling||mixed.test(words)||c.ask||!oneEighty.test(digits)||
       /\b(?:left|right|(?:\d+)|on the runway|back ?taxi)\b/.test(text)||
       !position.test(words)||!atEntry(f,digits)||otherTaxi(f,text)||
       (exiting?!/\b(?:exit(?:ing)?|turn(?:ing)? off|vacat(?:e|ing)|off (?:on|at))\b/.test(words)||!/\bclear\b/.test(words):/\b(?:exit|clear|leave|off|runway)\b/.test(words)))
      return deny("Read back the one-eighty, "+(exiting?"exit on ":"on ")+f.hold+" and hold position"+(exiting?" clear of the runway.":"."));
    return {act:need};
  }
  if(need==="parkRead"){
    if(progressive&&!c.rolling&&!c.unsafe&&!mixed.test(words)&&!/\bhold(?:ing)? short\b/.test(words))
      return {act:"returnHelp"};
    const p=checkTaxiReadback(t.item,c);
    return p.issue?p:{act:"returnCopy",key:t.item.key};
  }
  if(w.station==="tower"){
    if(need==="hold"&&!unsafe&&!rolling&&!c.conflict&&!c.ask&&/\bhold(?:ing)? short\b/.test(words)&&!/\b(?:takeoff|taxi|ready|enter|cross|via)\b/.test(words))
      return verified({holdShort:f.rw},{act:"parkHold"},"repeatShort");
    if(need==="inPosition"&&!unsafe&&!rolling&&!c.conflict&&!c.ask&&position.test(words)&&!/\b(?:takeoff|taxi|ready|enter|cross|via)\b/.test(words))
      return verified(c.optional,{act:"parkPosition"});
    return deny(phase==="lined"?"Confirm holding position and wait for an exit instruction.":"Stay behind the hold line and read back the assigned hold.");
  }
}

function afterTurn(w){
  const r=w.returnTaxi;
  if(w.field.metro){
    if(w.surfaceRoute)(w.surfaceHistory??=[]).push(w.surfaceRoute);
    w.northRamp=true;
    w.taxiPlan={home:true,asked:true};
    w.surfaceRoute=flightRoute(w,optionsFor(w.field.ops,"withdraw")[0],"withdraw");
    w.surfaceRoute.withdraw=true;
    groundRoute(w);
    return;
  }
  const {entry,via}=w.field.ops;
  const split=w.progressive&&!r.lane;
  const key=r.lane?"returnLane"+via:split?"returnVia"+entry:"returnRamp"+entry;
  const hand=w.frame.lane<w.frame.center?"left":"right";
  r.item={key,kind:"home",hold:split?via:"",parking:!split,bay:false,
    route:r.lane?via:split?entry:entry+via,turns:r.lane?[hand]:["",hand]};
  w.order(key,"parkRead");
}
function requestGround(w){
  w.order("parkGround","parkHandoff");
}
function turn(w,exiting){
  const {hold,center,lane}=w.frame;
  const sign=Math.sign(lane-center),{u,v}=hold;
  const path=exiting?
    // Start along the runway, turn away from the exit, reverse course
    // and join the same entry taxiway. Keep the strip reserved throughout.
    [point(u-16,center),point(u-19,center-sign*4),point(u-16,center-sign*8),
      point(u,center-sign*8),point(u,center),hold]:
    // Small airplane in the marked holding area, behind the hold line.
    [point(u+1.7,v-sign*1.7),point(u+3.4,v),point(u+3.4,v+sign*2),
      point(u,v+sign*3),point(u,v+sign*5)];
  w.expect("listen");
  w.own.taxi("taxi",path,exiting?10:5,()=>{
    w.own.place("junction");
    if(exiting){
      w.release();
      w.returnTaxi.exited=true;
      requestGround(w);
    }else afterTurn(w);
  },"align",{turn:true,exit:exiting});
}
function taxiIn(w){
  const {hold,lane,turn,ramp}=w.frame,r=w.returnTaxi;
  const split=!!r.item.hold;
  const path=split?[point(hold.u,lane-Math.sign(lane-hold.v)*9)]:[point(hold.u,lane),turn,ramp];
  w.expect("listen");
  w.own.taxi("taxi",path,split?4:49,()=>{
    if(split){
      w.own.place("junction");r.lane=true;
      afterTurn(w);
    }else{
      w.own.place("parked");
      w.finish("Back at the ramp");
    }
  },"brake");
}
export function handleReturn(w,p){
  const f=w.field;
  if(p.act==="withdrawDeparture"){
    const lined=w.own.phase==="lined",cleared=w.need==="takeoff";
    prepareReturn(w);
    w.returnTaxi={exited:false,progressive:p.progressive};
    w.towerCheck=w.cancelledFor=w.depart=w.departureQuery=w.radar=w.radarClearance=null;
    w.waiting=w.askDeparture=w.delayTurn=false;
    w.standby=true;
    if(!lined)w.release();
    w.note("Returning to parking",lined?"Hold position. Tower will tell you how to leave the runway.":"Hold short. Wait for instructions before turning back.");
    if(p.held&&!lined){requestGround(w);return true;}
    const key=lined?(cleared?"cancelHere":"holdOnRunway"):cleared?"pilotCancel"+f.rw:w.need==="lineup"?"cancelLineUp":"holdLine";
    w.order(key,lined?"inPosition":"hold",{priority:9});
    return true;
  }
  if(!w.returnTaxi)return false;
  switch(p.act){
    case "parkHold":requestGround(w);break;
    case "parkPosition":w.order("returnExit"+f.ops.entry,"parkExit");break;
    case "parkExit":turn(w,true);break;
    case "parkHandoff":w.expect("tune");break;
    case "returnRequest":
      w.progressive=!!(w.returnTaxi.progressive||p.progressive);
      if(w.returnTaxi.exited)afterTurn(w);
      else w.order("returnTurn"+f.ops.entry,"parkTurn");
      break;
    case "parkTurn":turn(w,false);break;
    case "returnHelp":w.progressive=true;afterTurn(w);break;
    case "returnCopy":if(p.key===w.returnTaxi.item?.key)taxiIn(w);break;
    default:return false;
  }
  return true;
}

export function returnHelp(w){
  const {field:f,cs,need:n,returnTaxi:t}=w;
  const rw=limitName(f.rw),id=w.air.short?cs.abbrevSpoken:cs.fullSpoken;
  const h=(title,detail,line)=>({title,detail,example:line+", "+id+"."});
  if(n==="hold")return h("Hold short","You’re returning to parking. Confirm the hold before switching to Ground.","Hold short of "+rw);
  if(n==="inPosition")return h("Hold position","You’re on the runway. Wait for Tower to assign an exit.","Holding position");
  if(n==="parkExit")return h("Read back the exit","Confirm the turn, exit taxiway and where to stop.","One eighty, exit on "+f.hold+", hold position clear of the runway");
  if(n==="parkHandoff")return h("Contact Ground","Read back the frequency before changing channels.",w.airport.freqs.ground.freq==="121.9"?"Ground one two one point niner":"Ground one two one point seven");
  if(n==="parkRequest")return {title:"Request taxi to parking",detail:"Give Ground your position and destination. You can ask for progressive taxi.",
    example:f.short+" Ground, "+cs.fullSpoken+", "+(t.exited?"clear":"holding short")+" of "+rw+" at "+f.hold+", request taxi to the "+(f.metro?"north ":"")+"ramp."};
  if(n==="parkTurn")return h("Read back the turn","Ground assigned a turn in place. Stop again before taxiing to parking.","One eighty on "+f.hold+", hold position");
  if(n==="parkRead"){
    const {route,hold}=t.item;
    return h("Taxi to parking","Read back the taxiways in order"+(hold?" and where you’ll stop.":"."),
      (hold?"Taxi via ":"Taxi to the ramp via ")+[...route].map(l=>taxiName[l]).join(", ")+(hold?", hold short of "+taxiName[hold]:""));
  }
  if(n==="listen")return {title:"Returning to parking",detail:"Monitor "+w.label+" for further instructions."};
}
