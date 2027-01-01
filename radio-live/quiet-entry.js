import {eligible,claim} from "./encounters.js?v=0a1d61a406";

// A pilot may miss the first two self-announcements on a real 45° entry.
// Keep the existing track, spacing logic, go-around and runway protection.
// A directed position request can still prompt a fresh radio response.
const nearby=new Set(["ramp","taxi","runup","hold","entering","rolling",
  "inbound","returning","approaching","outside","teardrop","downwind"]);

export function quietEntry(w,a,key,options={}){
  if(!w.free||w.field.tower||options.tag==="position-"+a.id)return false;
  if(key==="inbound"&&a.phase==="arriving"){
    if(!nearby.has(w.own.phase)||w.frame.range(w.own.p)>6||w.tuned!=="ctaf"||
       !w.com?.onChannel||w.receivingWeather||w.runwayConflict||w.incursion||
       !eligible(w,"quiet")||!claim(w,"quiet"))return false;
    a.quietEntry=true;
    return true;
  }
  // A later extension and a second circuit after a touch-and-go both
  // have their usual calls. Only skip the initial merge onto downwind.
  if(!a.quietEntry||a.circuits!==1||a.arrivalOrder!==w.now||
     (key!=="downwind"&&key!=="extend"))return false;
  w.note("Unannounced pattern entry",a.actor.call+" joined "+w.field.side+
    " downwind for Runway "+w.field.rw+" without an initial call. Check the 45° entry and downwind visually even when the frequency is quiet.");
  return true;
}
