import {homeKey} from "./return-lines.js?v=557c2abf23";
import {departureAssignment,announceRunwayChange,changeHelp} from "./runway-change.js?v=557c2abf23";
import {standRoad} from "./visitor-ground.js?v=557c2abf23";
import {timeForCheck} from "./cadence.js?v=557c2abf23";
// Maneuvers on Summit's north apron share traffic and a running radio
// clock with the primary runway. Each clearance ends at a physical stop.
import {curve} from "../radio/js/frequency-motion.js?v=557c2abf23";
import {draw} from "./channel.js?v=557c2abf23";
import {flightRoute,optionsFor,runwayAxes,limitName,sharesRoad,parkingRoad,instruction as clearance} from "./ground-routes.js?v=557c2abf23";
import {taxiName} from "./runways.js?v=557c2abf23";
import {readMetro} from "./taxi-readback.js?v=557c2abf23";
import {secondary} from "./fields.js?v=557c2abf23";

export {readMetro};
const onParallel=a=>["ramp","taxi","runup","joining"].includes(a.phase);
const leavingBay=a=>a.phase==="runup"&&a.readback?.controller==="bayExit";
const atEntry=a=>leavingBay(a)||["ready","hold","joining","entering"].includes(a.phase)||a.phase==="rolling"&&a.age<5;
const atRunway=(w,id)=>w.stripTraffic?.gate.rw===id;
function waitFor(w,r,limit){
  if(!r.waiting){
    r.waiting=limit;
    w.expect("listen");
    if(w.own.phase==="ramp"){
      w.aside("standbyTaxi");
      w.note("North ramp","Stay on the ramp. Ground will call when the taxiway is clear.");
    }else w.note("Short of "+limitName(limit),"Remain stopped. Ground will call when the way is clear.");
  }
  w.after(1.25,()=>{if(r.waiting&&r===w.surfaceRoute&&!w.done)groundRoute(w);});
}

export function groundRoute(w){
  if(!w.northRamp)return false;
  w.waitOnBravo=false;
  const plan=w.taxiPlan||={};
  if(!w.surfaceRoute){
    const {ops}=w.field,kind=plan.afterTower?"towerBack":plan.home?"home":plan.back?"back":"out";
    const choices=optionsFor(ops,kind,!!plan.needsBay);
    const id=choices[Math.floor(draw(w,kind==="out"?"north-apron":"arrival-route",w.legs)*choices.length)];
    w.surfaceRoute=flightRoute(w,id,kind,!!plan.needsBay);
    if(plan.afterTower)w.surfaceRoute.joining=true;
  }
  const r=w.surfaceRoute,i=r.at;
  if(announceRunwayChange(w,r))return true;
  const {letter,cross,entry,via}=r.legs[i];
  // A runway in use requires a hold acknowledgment. After that reply
  // the student keeps listening until the actual departure climbs clear.
  if(cross&&atRunway(w,cross)){
    if(r.waiting){waitFor(w,r,cross);return true;}
    const item={key:"wait"+cross,hold:cross,via:letter,route:"",turns:[],wait:true};
    w.order(item.key,"taxiRead",{valid:()=>atRunway(w,cross),begin:()=>{r.issued=item;r.until=i;},
      expired:()=>groundRoute(w),life:Infinity});
    return true;
  }
  const traffic=[...w.planes.values()];
  const outbound=r.kind!=="home";
  // A stationary visitor in a recessed run-up bay cannot obstruct a
  // northbound taxi to parking. Keep that visitor in its bay while a
  // student is passing, and protect the actual crossing or hold ahead.
  const blocks=a=>r.kind==="out"||plan.needsBay?onParallel(a):a.phase==="taxi"||a.phase==="joining"||leavingBay(a);
  const busy=traffic.some(blocks),queue=outbound&&!plan.needsBay&&traffic.some(atEntry);
  const visitors=traffic.filter(a=>a.fromMetro);
  const routes=visitors.map(standRoad).filter(Boolean);
  if(w.passengers)routes.push(...w.passengers.roads);
  let item=clearance(r.legs,i,{progressive:w.progressive,busy,queue});
  // A distant conflict needn't keep the student on the north ramp.
  // Use the existing first taxiway hold if that segment is clear.
  // Resume normal instructions at the stop unless the pilot requests
  // progressive taxi. Never shorten an instruction already on air.
  if(i===0&&r.kind==="out"&&item.until>1&&routes.some(path=>sharesRoad(w,path,item.until))&&
     !routes.some(path=>sharesRoad(w,path,1))){
    item=clearance(r.legs,0,{progressive:true});
  }
  // A runway exit or secondary stand can still feed the same taxiway.
  // Respect a queued Ground call all the way through the pilot's reply.
  const occupied=routes.some(path=>sharesRoad(w,path,item.until))||traffic.some(a=>{
    if(cross&&a.fromMetro?.reserved===cross)return true;
    if(a.parkingAssigned&&["clear","parking"].includes(a.phase))
      return sharesRoad(w,parkingRoad(w.frame,a),item.until);
    return a.gate&&["apron","toStrip"].includes(a.phase)&&sharesRoad(w,[a.gate.stand,...a.gate.route],item.until);
  });
  // An amended route from the far side of Bravo starts at a junction.
  // Its first clearance uses Kilo, away from the November exit stream.
  if(i===0&&r.kind!=="out"&&!plan.afterTower&&(busy||occupied)){
    if(!r.held){
      r.held=true;
      w.order(r.withdraw?"awaitReturn":"exitHold","surfaceHold");
    }else waitFor(w,r,letter);
    return true;
  }
  if(occupied||outbound&&(letter===via&&busy||letter===entry&&i===r.legs.length-1&&queue)){
    waitFor(w,r,cross||letter);return true;
  }
  r.waiting=null;
  item=departureAssignment(w,r,item);
  if(r.withdraw)item={...item,key:homeKey(item)};
  r.clearedTo=item.until;
  // Lock the crossing before queuing the call. A busy frequency can
  // delay its first word and the readback independently.
  r.reserved=item.cross;
  r.joining=plan.afterTower||r.kind!=="out"||item.route.includes(via)||r.legs.slice(item.until).every(l=>l.letter===entry);
  w.order(item.key,"taxiRead",{begin:()=>{r.issued=item;r.until=item.until;}});
  return true;
}

// A controller follows up after a real chance to answer. Busy airtime
// doesn't count. Never reuse an earlier clearance or release a reserved
// crossing because of silence, “stand by”, or a frequency change.
export function monitorTaxi(w){
  const r=w.surfaceRoute,item=r?.issued;
  if(!w.northRamp||!item||w.need!=="taxiRead"||r.moving||r.holdDue===item||
      r.prompted===item||!w.com.onChannel||w.air.busy)return;
  const due=()=>w.com.onChannel&&w.need==="taxiRead"&&w.surfaceRoute===r&&
    r.issued===item&&r.holdDue!==item&&!r.moving&&timeForCheck(w.air,item,r.copying===item);
  if(!due()||w.air.queue.some(q=>q.tag==="correction"))return;
  const key=item.runwayChange?"active":item.wait?"repeatHold":item.cross?"copyCross":"copyRoute";
  const visit=w.com.visit;
  w.air.put("ground."+key,{repeat:!!item.runwayChange,priority:8,delay:.15,tag:"correction",life:Infinity,
    valid:due,begin:()=>{r.prompted=r.queried=item;r.checkedVisit=null;},
    end:()=>{if(r.issued===item&&visit===w.com.visit)r.checkedVisit=visit;}
  });
}

function atLimit(w,r){
  const a=w.own;
  r.moving=false;
  r.clearedTo=r.at;
  r.issued=null;
  if(r.at<r.legs.length){
    a.place("junction");
    groundRoute(w);
    return;
  }
  w.northRamp=false;
  if(r.kind==="home"){
    a.place("parked");
    w.finish("Back at the north ramp");
  }else if(w.taxiPlan.needsBay){
    a.place("runup");
    w.expect("runupReady");
    w.note("Run-up area","You’re in the bay. Tell Ground when you’re ready for the last leg.");
  }else{
    a.place("hold");
    if(w.taxiOnly){
      w.note("Holding short at "+w.field.hold,"You stopped short of Runway "+w.field.rw+".");
      w.finish("Taxi complete");
    }else w.order(w.squawkAssigned?"towerCode":"tower","switch");
  }
}
function leg(w,r,i){
  const {stop,bend,bay,hold}=r.legs[i];
  const end=bay?w.frame.bayPath.slice(0,25):[stop];
  return bend?[bend,...end]:end;
}
// Only paint legs the student has actually read back. The current arc
// comes from the moving airplane, including the exact braking distance.
export function clearedPath(w){
  if(w.pilot)return [];
  const r=w.surfaceRoute,t=w.own.track;
  if(!t||!r?.moving)return [];
  const path=[w.own.p,...t.path.points.filter(p=>p.d>t.distance)];
  if(r.until>r.at+1)path.push(...r.ahead);
  return path;
}
function follow(w,r){
  const i=r.at,route=leg(w,r,i),{cross,letter}=r.legs[i];
  r.ahead=[];
  if(w.pilot){
    const end=r.until,travel=r.legs.slice(i,end);
    for(let j=i+1;j<end;j++)route.push(...leg(w,r,j));
    w.pilot.ground.authorize("taxi",route,()=>{
      r.at=end;
      if(cross){
        r.crossed.push(cross);
        r.reserved="";
        w.note("Clear of Runway "+cross,"You crossed at "+taxiName[letter]+".");
      }
      atLimit(w,r);
    },{cross,lane:letter,metro:r,travel});
    return;
  }
  for(let j=i+1;j<r.until;j++){
    const start=r.ahead.at(-1)||route.at(-1);
    r.ahead.push(...curve([start,...leg(w,r,j)]).points.slice(1));
  }
  let p=w.own.p,d=0;
  for(const q of route){d+=Math.hypot(q.u-p.u,q.v-p.v);p=q;}
  const stop=i+1===r.until;
  w.own.move("taxi",route,Math.max(4,d/8.1),()=>{
    r.at++;
    if(cross){
      r.crossed.push(cross);
      r.reserved="";
      w.note("Clear of Runway "+cross,"You crossed at "+taxiName[letter]+".");
    }
    if(r.at>=r.until)atLimit(w,r);
    else follow(w,r);
  },stop?"brake":"even");
}
export function processRoute(w,p){
  if(w.field.metro&&p.act==="metroTaxi"){
    if(w.surfaceRoute)(w.surfaceHistory??=[]).push(w.surfaceRoute);
    if(p.back){
      w.resetLeg();
      w.note("Taxi back","Check each crossing and read back the next hold. You’ll need a new takeoff clearance.");
    }
    w.surfaceRoute=null;
    w.northRamp=true;
    w.progressive=!!p.progressive;
    w.returnViaBay=false;
    w.taxiPlan={back:p.back,home:!p.back,afterTower:!!p.afterTower,asked:true,needsBay:!!p.needsBay};
    groundRoute(w);
    return true;
  }
  const r=w.surfaceRoute;
  if(!r)return false;
  if(!w.northRamp){
    // Leaving the run-up bay uses the usual Ground exchange.
    if(r.legs.at(-1).bay&&!r.bayDone){
      const {via,entry,rw}=w.field.ops;
      if(p.act==="second")r.copied.push({route:via,hold:entry});
      if(p.act==="leaveBay"||p.act==="last"){
        r.copied.push({route:p.act==="last"?entry:via+entry,hold:rw});
        r.bayDone=true;
      }
    }
    return false;
  }
  if(p.act==="taxiCheck"){
    // If the gap opened during the pilot's call, the next clearance is
    // already queued. Don't speak over it or reassert the old hold.
    if(r.waiting&&!w.pending)w.aside("standby");
    return true;
  }
  if(p.act==="copyTime"&&r.issued){
    r.copying=r.issued;
    r.copyAt=w.now;
    w.resetResponseTime();
    w.note("Stand by","You’re stopped. Finish copying, then read back the instructions or request progressive taxi.");
    return true;
  }
  if(p.act==="repeat"&&r.moving&&r.until>r.at+1){
    // Finish the current leg, including any runway crossing. Give a
    // fresh clearance from that stop, omitting turns already behind us.
    r.clearedTo=r.until=r.at+1;
    w.aside("standby");
    w.note("Taxi instructions","Stop at the next junction. Ground will give the rest of your route from there.");
    return true;
  }
  if(p.act==="taxiHelp"){
    w.progressive=true;
    w.note("Progressive taxi","Ground will give you one turn at a time. Each hold is a firm stop.");
    if(r.moving){
      // Never interrupt a crossing, even if a request arrives mid-runway.
      r.clearedTo=r.until=r.at+1;
      w.aside("roger");
    }else if(!r.waiting)groundRoute(w);
    else w.aside("roger");
    return true;
  }
  if(p.act!=="taxiCopy")return false;
  if(!r.issued||r.issued.key!==p.key||r.moving)return true;
  w.expect("listen");
  // The end of a taxi readback is the end of an exchange, just as
  // it is for the other pilots. Leave a beat before a new request.
  w.air.reserve(1.1+draw(w,"taxi-readback",w.calls)*1.35);
  r.holdDue=null;
  if(r.issued.runwayChange){
    r.reassignment.copied=true;
    if(p.progressive)w.progressive=true;
    r.issued=null;
    groundRoute(w);
    return true;
  }
  r.copied.push(r.issued);
  if(r.issued.wait){
    const {hold}=r.issued;
    if(p.progressive)w.progressive=true;
    r.issued=null;
    waitFor(w,r,hold);
    return true;
  }
  r.moving=true;
  follow(w,r);
  return true;
}

export function metroPosition(w){
  const r=w.surfaceRoute;
  if(!r||w.own.phase==="ramp")return "North ramp";
  const i=r.at,{letter,cross,bend}=r.legs[i];
  const name=taxiName[letter];
  if(r.moving){
    const a=w.own.p;
    if(cross){
      const {axis,value}=runwayAxes(w.field.ops).find(rw=>rw.id===cross);
      if(Math.abs(w.frame.toChart(a)[axis]-value)<secondary.hold+6)return "Crossing RWY "+cross+" at "+name;
    }
    const turning=bend&&Math.hypot(a.u-bend.u,a.v-bend.v)<11;
    const before=i>0&&bend&&Math.hypot(a.u-r.legs[i-1].stop.u,a.v-r.legs[i-1].stop.v)<6;
    return turning?"Turning onto "+name:"Taxiing on "+(before?taxiName[r.legs[i-1].letter]:name);
  }
  if(w.own.phase==="clear")return "Clear of "+w.field.rw+" at "+w.field.exit;
  return cross?"Holding short of RWY "+cross+" at "+name:"Short of "+name;
}
export function metroHelp(w){
  if(!w.northRamp||w.pending||w.gettingWeather)return;
  const id=w.air.short?w.cs.abbrevSpoken:w.cs.fullSpoken;
  const ask=id+", request progressive taxi.";
  const r=w.surfaceRoute;
  if(w.need==="ramp"){
    const first=w.field.short+" Ground, "+w.cs.fullSpoken+", at the north ramp with information "+w.weather.atisWord+", ";
    return {title:"Request taxi from the north ramp",detail:"Use the notepad to copy each route and hold point. Listen for left and right. You can request progressive taxi at any time.",
      example:first+"request taxi for departure.",alternative:first+"request progressive taxi."};
  }
  if(w.need==="spot")return {title:"Confirm your ramp",detail:"Find the north ramp by Alpha. The FBO is on the other side of the airport.",example:id+", on the north ramp."};
  if(!r)return;
  if(r.waiting&&w.own.phase==="ramp")return {title:"Stand by on the north ramp",detail:"Keep listening. Ground will call with your taxi route."};
  if(r.waiting&&w.own.phase==="clear")return {title:"Hold position on "+w.field.exit,
    detail:"Remain clear of Runway "+w.field.rw+". Ground will call when your route is clear."};
  if(r.waiting)return {title:"Hold short of "+limitName(r.waiting),detail:"Keep listening. Stay stopped until Ground gives a new clearance.",
    alternative:id+", still holding short of "+limitName(r.waiting)+", ready to continue."};
  if(r.moving)return {title:metroPosition(w),detail:"The dotted line ends at your next stop. A runway crossing applies only to the runway Ground named.",alternative:w.progressive?null:ask};
  if(w.need!=="taxiRead"||!r.issued)return;
  if(r.issued.runwayChange)return changeHelp(r.issued,id);
  const {text,cross,via,hold,bay,wait,parking}=r.issued;
  if(r.holdDue===r.issued)return {title:"Read back the hold point",
    detail:"Ground has the route. Say where you’ll stop, or ask for the entire instruction again.",
    example:"Hold short of "+limitName(hold)+", "+id+".",alternative:id+", say again slowly."};
  if(wait)return {title:"Stay short of Runway "+hold,detail:"Repeat the hold instruction, including the side. Wait for a separate crossing clearance.",
    example:"Holding short of "+limitName(hold)+", "+id+".",
    alternative:w.progressive?null:"Holding short of "+limitName(hold)+", request progressive taxi, "+id+"."};
  const title=parking&&!cross?"Read back the route to parking":cross?"Read back the crossing at "+taxiName[via]:bay?"Read back the route to run-up":"Read back the hold at "+limitName(hold);
  const detail=parking?"Read back the route to the north ramp"+(cross?" and the crossing runway, side and intersection.":"."):
    cross?"Say the crossing runway, its side and the taxiway. Read back the rest of the route and where you’ll stop.":
    hold===w.field.rw?"Stop at "+w.field.hold+". You need a separate clearance to enter Runway "+hold+".":
    "For this exercise, read back each taxiway in order. At a runway, stop before the solid lines until you have clearance to cross.";
  const phrase=text[0].toUpperCase()+text.slice(1,-1);
  const reminder=r.queried===r.issued?"Ground is waiting for your readback. Say “stand by” with your call sign if you need time to copy.":detail;
  return {title,detail:reminder,example:phrase+", "+id+".",alternative:w.progressive?id+", say again slowly.":ask};
}
