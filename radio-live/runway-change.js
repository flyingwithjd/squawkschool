import {claim,eligible} from "./encounters.js?v=f7f5ec18ac";
import {airportById} from "./fields.js?v=f7f5ec18ac";
import {operatingField} from "./runways.js?v=f7f5ec18ac";
import {scriptFor} from "./runway-lines.js?v=f7f5ec18ac";
import {optionsFor,traceRoute,instruction,limitName} from "./ground-routes.js?v=f7f5ec18ac";

// ATIS advertises both parallel departures. Keep the landing runway,
// weather, traffic and chart fixed. A change is possible only where
// both real taxi routes share a stop before their paths diverge.
function commonStop(w,r,first){
  const parallel=w.field.parallel,bay=!!w.taxiPlan.needsBay;
  let best;
  for(const id of optionsFor(parallel,"out",bay)){
    const {legs}=traceRoute(parallel,id,"out",bay);
    for(let i=0;i<legs.length&&i+1<r.legs.length;i++){
      const leg=legs[i],here=r.legs[i],stop=w.frame.fromChart(leg.stop);
      // At the threshold a crossing stops two chart units farther
      // back than an aircraft waiting to depart. Use that more
      // conservative stop when the first assignment ends there.
      const tolerance=leg.hold===parallel.rw&&i===legs.length-1?2.01:.01;
      if(leg.letter!==here.letter||leg.cross!==here.cross||leg.hold!==here.hold||
         leg.hand!==here.hand||Math.hypot(stop.u-here.stop.u,stop.v-here.stop.v)>tolerance)break;
      if(i+1>=first.until&&/^\d/.test(leg.hold)&&i+1>(best?.at||0))best={legs,at:i+1,id};
    }
  }
  return best;
}

// Use the matching route recording for the initial runway. Even a
// reissue for progressive taxi must keep that assignment until amended.
export function departureAssignment(w,r,item){
  if(r.at&&r.reassignment&&!r.reassignment.copied)return {...item,rw:r.assignedRunway};
  if(r.kind!=="out"||r.at||!item.assign||!w.field.parallel)return item;
  const prior=r.reassignment;
  if(!prior&&!eligible(w,"runway"))return item;
  const shared=prior||commonStop(w,r,item);
  if(!shared)return item;
  const original=instruction(shared.legs,0,{progressive:item.until===1});
  if(original.until!==item.until||original.hold!==item.hold||original.route!==item.route)return item;
  const field={...operatingField(airportById(w.field.id),w.field.parallel),crew:w.field.crew};
  const key="ground."+original.key,line=scriptFor(field,key),existing=w.air.book.get(key);
  if(!line||line.text!==original.text||existing&&existing.text!==line.text)return item;
  if(!prior&&!claim(w,"runway"))return item;
  w.air.book.set(key,line);
  r.reassignment=shared;
  r.assignedRunway=original.rw;
  return original;
}

// The runway advisory grants no movement. Leave the crossing slot
// available to other aircraft until the pilot has copied the change
// and Ground has checked the current traffic for the new clearance.
export function announceRunwayChange(w,r){
  const change=r.reassignment;
  if(!change||change.copied||r.at!==change.at)return false;
  const rw=w.field.rw,hold=r.legs[r.at].cross;
  const item={key:"active",runwayChange:true,rw,hold,route:"",turns:[],from:w.field.parallel.rw};
  w.order(item.key,"taxiRead",{begin:()=>{
    r.issued=item;
    r.until=r.at;
    r.assignedRunway=rw;
    w.note("Departure runway changed","Ground changed your departure from Runway "+item.from+
      " to Runway "+rw+". Stay short of Runway "+hold+" until cleared to cross.");
  }});
  return true;
}

export function changeHelp(item,id){
  return {title:"Departure changed to Runway "+item.rw,
    detail:"Ground changed the departure from "+item.from+" to "+item.rw+". Read back the new runway and side. Keep holding short of "+item.hold+" until you have a crossing clearance.",
    example:limitName(item.rw)+", "+id+".",alternative:id+", say again slowly."};
}
