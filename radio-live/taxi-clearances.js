// The legacy 32L voice inventory and replay tests use this particular
// assignment. Runtime routing for every runway uses the same geometry.
import {ends} from "./runways.js?v=54a36a9c61";
import {traceRoute,routes,instruction,limitName} from "./ground-routes.js?v=54a36a9c61";
import {crossingAxes} from "./fields.js?v=54a36a9c61";
export {routes,limitName,instruction as clearance};
export {taxiName} from "./runways.js?v=54a36a9c61";

export const taxiRoute=(id,bay=false)=>traceRoute(ends.KSQX[0],id,"out",bay);
export function taxiPhrases(){
  const issued=new Map();
  for(const id of routes)for(const bay of [false,true]){
    const {legs}=taxiRoute(id,bay);
    for(let at=0;at<legs.length;at++){
      const opts=[{progressive:true}];
      if(!at||legs[at].cross||["B","M"].includes(legs[at].letter))
        opts.push({},{busy:true},{queue:true});
      for(const option of opts){
        const {key,text}=instruction(legs,at,option);
        if(issued.has(key)&&issued.get(key)!==text)throw Error("Conflicting taxi instructions for "+key);
        issued.set(key,text);
      }
    }
  }
  issued.set("northSpot","Summit Ground, verify your parking location.");
  for(const {id} of crossingAxes){
    issued.set("keep"+id,"hold short of "+limitName(id)+". I’ll call your crossing.");
    issued.set("wait"+id,"hold short of "+limitName(id)+", traffic departing.");
  }
  return issued;
}
