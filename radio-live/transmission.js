// A busy frequency can delay a pilot or controller. Resolve moving facts
// just before transmission. Use an actual take by the same speaker with
// the same recipient and expected response.
import {sequenceLine} from "./departure-queue.js?v=3f6b64518b";
import {approachTraffic,turningOff} from "../radio/js/frequency-traffic.js?v=3f6b64518b";

const departing=a=>["entering","lined","rolling","climb"].includes(a.phase);
const landing=a=>["base","final","straightIn","downwind","arriving","entry"].includes(a.phase);
function holdReason(w){
  if(w.planes.get(w.slot)?.phase==="jetApproach")return "shortIn";
  if(w.planes.get(w.slot)?.trip&&!w.runway)return "shortDepart";
  if(w.runway&&w.runway!=="own")return "shortBusy";
  const traffic=approachTraffic(w,w.own);
  if(traffic.some(b=>b.phase==="final"&&w.frame.finalMiles(b.p)>=0&&w.frame.finalMiles(b.p)<.6))return "shortIn";
  if(traffic.some(b=>["base","final","straightIn"].includes(b.phase)))return "short";
  if(w.stripTraffic?.gate.liberty||[...w.planes.values()].some(b=>departing(b)||b.phase==="ready"))return "shortDepart";
  return traffic.some(landing)?"short":"holdLine";
}
function trafficUpdate(w){
  const {frame:f,radar:r,own}=w;
  const b=r?.target;
  if(!b||!w.planes.has(b.id)||!r.past||w.now>=r.past)return "departure.noFactor";
  const a=f.relative(own.p),t=f.relative(b.p);
  const bearing=Math.atan2(t.x-a.x,a.z-t.z)*180/Math.PI;
  const clock=Math.round((bearing-own.hdg+720)/30)%12||12;
  const d=Math.hypot(t.x-a.x,t.z-a.z)/f.nm;
  const miles=d<.9?0:Math.round(d);
  // The first recording is still accurate if almost no time passed.
  if(miles===3)return;
  const key="departure.update"+clock+"-"+miles;
  return w.air.book.has(key)?key:"departure.trafficQuery";
}

function controller(w,key,q){
  if(key.startsWith("tower.queue"))return sequenceLine(w,key);
  const planes=[...w.planes.values()],f=w.frame;
  // A repeat and a follow-up about an unsighted crossing refer to
  // the first radar track. They must never spawn another airplane.
  if(key==="departure.trafficQuery"||q.repeat&&/^departure\.(?:traffic\d|update)/.test(key))return trafficUpdate(w);
  // A request, "stand by" or "say again" can span a level crossing.
  // Re-evaluate the vertical instruction without changing its target.
  const level=key.match(/^departure\.(?:up|down|hold)(\d+)$/);
  if(level&&w.radar?.order?.altitude===+level[1]){
    const ft=w.own.p.ft,target=+level[1],diff=target-ft;
    const crossing=(w.radar.altitude-target)*diff>0;
    const near=Math.abs(diff)<=(crossing?125:20);
    const change=near?"hold":diff>0?"up":"down";
    w.radar.order.change=change;
    return "departure."+change+target;
  }
  if(key.startsWith("tower.lineup-")){
    const lead=w.planes.get(key.slice("tower.lineup-".length));
    if(!lead||!departing(lead)&&!(lead.phase==="outbound"&&lead.age<10))return "tower.lineup";
  }
  switch(key){
    case "tower.reportAbeam":
      // Leave a usable reporting window after the recording. If an
      // exchange ate that window, give the next leg as the new point.
      if(w.reportPoint==="base"||w.own.p.u>f.end-96){
        w.reportPoint="base";
        return "tower.reportBase";
      }
      break;
    case "tower.short":case "tower.shortIn":case "tower.shortDepart":case "tower.shortBusy":{
      const match="tower."+holdReason(w);
      if(match!==key)return match;
      break;
    }
    case "departure.ready":
      if(w.radar?.deferred?.need!=="vector")return key;
      break;
    case "departure.unable":
      if(w.radar&&(Math.abs(w.radar.altitude-w.own.p.ft)>20||
         Math.abs((w.radar.heading-w.own.hdg+540)%360-180)>2))return "departure.continueAssigned";
      break;
    case "departure.noFactor":
      // A tracked aircraft may already be safely past. Saying radar
      // lost it while still showing a live target is misleading.
      if(w.radar?.target&&w.planes.has(w.radar.target.id))return key;
      break;
    case "tower.extendUp":
      if(!planes.some(b=>departing(b)||["around","crosswind","joiningDownwind","downwind","arriving","base","final"].includes(b.phase)))return key;
      break;
    case "tower.waitInPosition":
      if(!planes.some(a=>departing(a)||a.phase==="outbound"&&a.age<10))return "tower.holdOnRunway";
      break;
    case "tower.cancelInPosition":
      if(w.blocked)return "tower.cancelOnRunway";
      break;
    case "tower.stop":
      if(!planes.some(b=>b.phase==="final"))return "tower.cancelHold";
      break;
    case "tower.go":if(!w.runway)return "tower.goSpacing";break;
    case "tower.aheadAround":
      if(!planes.some(b=>b.phase==="around"))return "tower.continueIn";
      break;
    case "tower.waitLand":
      if(q.tag==="order"||q.repeat)return "tower.continueIn";
      break;
    case "tower.exiting":case "tower.occupied":{
      const a=w.planes.get(w.runway);
      if(!a)return "tower.continueIn";
      return turningOff(f,a)?"tower.exiting":"tower.occupied";
    }
    case "tower.trafficReady":
      if(!planes.some(b=>b.phase==="downwind"))return "tower.immediate";
      break;
    case "tower.askShort":case "tower.askOption":
      if(!planes.some(b=>b.phase==="hold"))return key;
      break;
    case "ground.holdAtRamp":case "ground.exitHold":
      if(!planes.some(b=>["taxi","joining","parking"].includes(b.phase)&&Math.abs(b.p.v-f.lane)<6))
        return "ground.stop";
      break;
    case "ground.delayBay":
      if(!planes.some(b=>["hold","ready","joining","entering"].includes(b.phase)))return key;
      break;
  }
  if(q.repeat&&w.lead?.phase==="final"){
    if(key==="tower.trafficBase-"+w.lead.id||key==="tower.onBase-"+w.lead.id)return "tower.traffic-"+w.lead.id;
    if(key==="tower.followingBase-"+w.lead.id)return "tower.follow-"+w.lead.id;
  }
  if(key.startsWith("tower.trafficBase-")){
    const a=w.planes.get(key.slice("tower.trafficBase-".length));
    if(a&&establishedBase(a))return "tower.onBase-"+a.id;
  }
  if(key.startsWith("ground.yield-")){
    const a=w.planes.get(key.slice("ground.yield-".length));
    if(!a||!turningOff(f,a))return "ground.hold";
  }
}

const establishedBase=a=>!a.w.frame.turningOntoLeg(a);
// A pilot answering a direct question gives a fresh position and, on
// approach, the intended landing. Never have the next airplane answer.
export function positionLine(f,a){
  switch(a.phase){
    case "arriving":{
      const angle=Math.abs((a.hdg-(f.hdg+180-45*f.side)+540)%360-180);
      if(angle<18)return a.touch?"inboundTouch":"inbound";
      return;
    }
    case "downwind":return a.touch?"touchDownwind":f.midfield(a.p)?"downwind":"downwindV";
    case "base":return a.touch?"touchOnBase":"fullOnBase";
    case "final":{
      const d=f.finalMiles(a.p);
      if(d<0)return;
      if(d<.6)return a.touch?"shortTouch":"shortV";
      if(d<1.5)return a.touch?"mileTouch":"mile";
      if(d<2.5&&!a.touch)return "longFinal";
      return a.touch?"touchFinal":"final";
    }
    case "crosswind":return "crosswindV";
    case "around":return "around";
    case "rollout":return turningOff(f,a)?"rolling":"rollout";
    case "clear":return "clear";
    case "runup":return "runup";
    case "hold":return "holding";
  }
}
export function resolveCall(w,q){
  const key=q.alternateFor||q.instruction||q.key;
  if(q.own)return controller(w,key,q);
  const actor=w.planes.get(q.target||q.who?.id);
  if(!actor)return;
  const id=actor.id+".",f=w.frame;
  if(q.positionReply)return id+positionLine(f,actor);
  if(key===id+"fromTower.hold"&&!approachTraffic(w,actor).some(landing))return id+"fromTower.holdLine";
  if(!f.midfield(actor.p)){
    if(key===id+"toTower.downwind")return id+"toTower.downwindV";
    if(key===id+"toTower.touchDown")return id+"toTower.touchLeg";
    if(key===id+"downwind")return id+"downwindV";
  }
  if(key===id+"toTower.overhead"&&f.range(actor.p)>=.48)return id+"toTower.pastMidfield";
  if(key===id+"toTower.mile"&&f.finalMiles(actor.p)<.55)return id+"toTower.onFinal";
  if(key===id+"toTower.base")return establishedBase(actor)?key:id+"toTower.baseV";
  if(q.station!=="ctaf")return;
  const line=key.slice(id.length);
  const traffic=approachTraffic(w,actor);
  if(line==="rolling"&&!turningOff(f,actor))return id+"rollout";
  if(["waitingFor","stayShort"].includes(line)&&!["base","final","downwind"].includes(w.own.phase))return id+"holding";
  if(["second","extend","followDownwind","behind"].includes(line)){
    const ahead=traffic.filter(b=>["base","final"].includes(b.phase)||b.phase==="downwind"&&b.p.u>actor.p.u);
    const numbered=line==="second"||line==="followDownwind";
    // The lead may already be climbing away from a touch-and-go.
    // Keep the spacing plan without inventing a number in the sequence.
    if(!ahead.length||numbered&&ahead.length!==1||line==="followDownwind"&&actor.age>8)return id+"extended";
  }
  if(line==="ready"&&!traffic.some(landing)||line==="readyV"&&!traffic.some(b=>b.phase==="final"))return id+"holding";
  if(["spacing","landingAgain","touchBase","base"].includes(line)){
    if(establishedBase(actor))return id+(actor.touch?"touchOnBase":"baseV");
    if(line==="base"||line==="spacing"&&!traffic.some(b=>b.phase==="final"||b.phase==="straightIn"))return id+"base";
  }
  if(line==="crosswind")return f.turningOntoLeg(actor)?key:id+"crosswindV";
  if(["mileTouch","shortTouch"].includes(line)&&actor.phase==="final"&&actor.touch){
    const d=f.finalMiles(actor.p);
    return id+(d<.6?"shortTouch":d<1.5?"mileTouch":"touchFinal");
  }
  if(["mile","longFinal","short"].includes(line)&&actor.phase==="final"&&!actor.touch){
    const miles=f.finalMiles(actor.p);
    const match=miles<.6?"short":miles<1.5?"mile":miles<2.5?"longFinal":"final";
    if(match!==line)return id+match;
  }
}
