// A cancellation is a new exchange. Never use a spacing or traffic
// cancellation recording for a request made by the pilot.
import {taxiName} from "./runways.js?v=54a36a9c61";
import {instruction,limitName,optionsFor,traceRoute} from "./ground-routes.js?v=54a36a9c61";

export const homeKey=item=>"return"+item.key;

export function returnLines(ops,metro){
  const {rw,entry,via}=ops;
  const entryName=taxiName[entry];
  const lines=new Map();
  const add=(key,text)=>{
    if(lines.has(key)&&lines.get(key)!==text)throw Error("Conflicting return route "+key);
    lines.set(key,text);
  };
  add("tower.pilotCancel"+rw,"cancel takeoff clearance at your request. Hold short of "+limitName(rw)+".");
  add("tower.cancelHere","cancel takeoff clearance at your request. Hold position.");
  add("tower.returnExit"+entry,"make a one eighty. Exit on "+entryName+". Hold position clear of the runway.");
  add("ground.returnTurn"+entry,"make a one eighty on "+entryName+". Hold position.");
  add("ground.awaitReturn","hold position. I'll have your taxi instructions shortly.");
  if(metro){
    const {legs}=traceRoute(ops,optionsFor(ops,"withdraw")[0],"withdraw");
    for(let at=0;at<legs.length;at++)for(const progressive of [false,true]){
      const item=instruction(legs,at,{progressive});
      add("ground."+homeKey(item),item.text);
    }
  }else{
    add("ground.returnRamp"+entry,"taxi to the ramp via "+entryName+", "+taxiName[via]+".");
    add("ground.returnVia"+entry,"taxi via "+entryName+", hold short of "+taxiName[via]+".");
    add("ground.returnLane"+via,"taxi to the ramp via "+taxiName[via]+".");
  }
  return lines;
}

export function prepareReturn(w){
  for(const [key,text] of returnLines(w.field.ops,w.field.metro)){
    const station=key.split(".")[0];
    const base=w.air.book.get(station+".again");
    w.air.book.set(key,{...base,key,text,take:undefined,alternateFor:null});
  }
}
