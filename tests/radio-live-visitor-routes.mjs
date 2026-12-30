// node tests/radio-live-visitor-routes.mjs
// Follow a visitor from the actual parking endpoint. Check the fixed
// airfield, including the finite ends of the two strips beside Lima.
import assert from "node:assert/strict";
import {point,curve,TrackedAircraft} from "../radio/js/frequency-motion.js";
import {airportById,liveAirport,metroLanes,runwayHolds,strips,north,taxiGrid as g} from "../radio-live/fields.js";
import {ends,operatingField,taxiName} from "../radio-live/runways.js";
import {parkingRoad,routePhrases,limitName} from "../radio-live/ground-routes.js";
import {liveFrame} from "../radio-live/pavement.js";
import {dispatchPads} from "../radio-live/metro-traffic.js";
import {visitorRoute,visitorInstructions} from "../radio-live/visitor-routes.js";

const expected={
  "14L":["Delta 23L","Delta 23R","Delta Kilo 14L"],
  "14R":["Bravo 23L","Bravo 23R","Bravo Kilo 14R"],
  "5R":["November 32L","November Romeo 5R"],
  "23L":["November 14L","November Zulu 23L"],
  "5L":["Lima Romeo 5L"],"23R":["Lima Zulu 23R"]
};
const distance=(a,b)=>Math.hypot(a.u-b.u,a.v-b.v);
function offset(p,a,b){
  const u=b.u-a.u,v=b.v-a.v;
  const t=Math.max(0,Math.min(1,((p.u-a.u)*u+(p.v-a.v)*v)/(u*u+v*v)));
  return distance(p,point(a.u+t*u,a.v+t*v));
}
const toPath=(p,path)=>Math.min(...path.slice(1).map((b,i)=>offset(p,path[i],b)));
const axisPoint=(s,d)=>s.axis==="u"?point(s.at,d):point(d,s.at);

let routes=0,legs=0,crossings=0;
for(const id of Object.keys(ends))for(const ops of ends[id]){
  const field=operatingField(airportById(id),ops);
  const {frame:f}=liveFrame(field,liveAirport(field)),w={field,frame:f};
  const route=visitorRoute(w),commands=visitorInstructions(ops),rw=field.rw;
  if(id!=="KSQX"||!expected[rw]){
    assert.equal(route,null);
    assert.equal(commands,null);
    continue;
  }
  assert.deepEqual(route.map(l=>[...l.via,l.limit].join(" ")),expected[rw]);
  const radio=routePhrases(ops);
  assert.equal(commands.length,route.length);
  const [first,...later]=commands;
  assert.equal(first.key,"stand"+rw);
  assert.equal(first.text,limitName(rw)+", taxi via "+first.via.join(", ")+", hold short of "+limitName(first.limit)+".");
  for(const q of later){
    assert.equal(q.text,radio.get(q.key));
    const onward=q.via.length>1?", then taxi via "+q.via.join(", "):"";
    assert.equal(q.text,"cross "+limitName(q.cross)+" at "+q.via[0]+onward+", hold short of "+limitName(q.limit)+".");
  }
  const metadata=({cross,via,limit})=>({cross,via,limit});
  assert.deepEqual(route.map(metadata),commands.map(metadata));
  assert.equal(visitorRoute(w,f.ramp),null);
  assert.equal(visitorRoute(w,{...f.visitorPark.at(-1),ft:1}),null);
  for(const golf of f.golf?[false,true]:[false]){
    const [exit,...parking]=parkingRoad(f,{golf});
    assert.equal(visitorRoute(w,exit),null);
    const clock={frame:f,now:0,changed(){}};
    const plane=new TrackedAircraft(clock,{id:"visitor"},exit,"clear");
    plane.move("parking",parking,15,null,"brake");
    clock.now+=15;
    plane.update(15);
    assert.deepEqual(visitorRoute(w,plane.p),route);
    // Turn the parked airplane to face the driveway. Every subsequent
    // clearance should continue along the heading at the previous stop.
    plane.hdg=(plane.hdg+180)%360;
    for(const leg of route){
      const heading=plane.hdg;
      plane.move("taxi",leg.points,30,null,"brake");
      assert.ok(Math.abs(heading-plane.hdg)<.01,"Heading jumped on "+rw);
      clock.now+=30;
      plane.update(30);
      assert.ok(distance(plane.p,leg.points.at(-1))<1e-6);
    }
    assert.ok(Math.abs(plane.hdg-f.hold.hdg)<.01);
  }
  const [line,stand,letter]=dispatchPads[field.parallel.rw];
  const other=[point(...stand),...(letter==="V"?[point(stand[0],g.V)]:[]),point(...line)];
  const name=s=>[140,230].includes(ops.heading)?s.opposite:s.id;
  let start=f.visitorPark.at(-1),previous=null;
  for(const {points,via,limit,cross} of route){
    assert.equal(cross,previous);
    const path=[start,...points].map(f.toChart);
    if(!cross)assert.equal(distance(points[0],f.visitorPark.at(-2)),0);
    const lanes=cross?path:path.slice(1);
    if(!cross&&rw==="14L"){
      // Delta's painted terminal lead extends beyond the movement
      // boundary at 154. Join the taxiway on its centerline there.
      assert.deepEqual(lanes[0],point(167,g.D));
      lanes[0]=point(154,g.D);
    }
    assert.equal(lanes.length,via.length+1);
    for(let i=0;i<via.length;i++){
      const segment=lanes.slice(i,i+2);
      assert.ok(metroLanes.some(([letter,x,y,u,v])=>taxiName[letter]===via[i]&&
        segment.every(p=>x<=p.u&&p.u<=u&&y<=p.v&&p.v<=v)),rw+" missed "+via[i]);
    }

    // Check the actual rounded taxi track, including the apron lead
    // and each turn, against every strip, not just the expected one.
    const track=curve(path),entered=new Set();
    for(let d=0;d<=track.length;d+=.5){
      const p=track.at(d);
      assert.equal(p.ft,0);
      assert.ok(toPath(p,path)<3.2,"Left taxi centerline on "+rw);
      assert.ok(distance(p,north)>18&&toPath(p,other)>18,"Other apron conflict on "+rw);
      for(const strip of strips){
        const gap=offset(p,axisPoint(strip,strip.start),axisPoint(strip,strip.end));
        if(gap<.5)entered.add(name(strip));
        if(name(strip)!==cross)assert.ok(gap>=34,rw+" entered "+name(strip));
      }
    }
    assert.deepEqual([...entered],cross?[cross]:[]);
    const stop=path.at(-1);
    assert.ok(runwayHolds.some(h=>name(h.strip)===limit&&taxiName[h.twy]===via.at(-1)&&
      h.side*(stop[h.strip.axis]-h.strip.at)>h.dist&&distance(stop,h)>=9&&distance(stop,h)<=12),
      rw+" missed hold short marking for "+limit);
    start=points.at(-1);
    previous=limit;
    if(cross)crossings++;
    legs++;
  }
  assert.deepEqual(start,f.hold);
  routes++;
}
assert.equal(routes,Object.keys(expected).length);
console.log({routes,legs,crossings});
