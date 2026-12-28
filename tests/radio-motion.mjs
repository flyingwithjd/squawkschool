import * as THREE from "../vendor/three/build/three.module.js";
import {coursePlan,pathTools,paceFlight,pairTrafficLeg} from "../radio/js/motion.js";
import {pavement} from "../radio/js/pavement.js";
import {spacingArrival} from "../radio/data/traffic.js";
import {createAirport} from "../radio/data/airports.js";
import assert from "node:assert/strict";

const {buildFlightCurve,buildShapedWaypoints,planLeg}=pathTools(THREE);
// A stop-and-go is a full stop between touchdown and liftoff in one shot.
{
  const n=createAirport("KSQM").nodes;
  const leg=planLeg(n.final_28r,[n.short_fin,n.rwy_28r_td,n.stop_28r,n.rwy_28r_rot,n.upwind_28r]);
  let still=0,prev=-1;
  for(let ms=0;ms<leg.dur;ms+=10){
    const d=leg.distance(ms/leg.dur);
    assert.ok(d>=prev);
    if(d===prev){
      const p=leg.curve.getPointAt(d);
      assert.ok(Math.hypot(p.x-n.stop_28r.x,p.z-n.stop_28r.z,p.y)<.7);
      still+=10;
    }
    prev=d;
  }
  assert.ok(still>=1000 && still<1500);
}
const sample=(id,n,path,expectedTurn=null)=>{
  const airport=createAirport(id,{field:n,tower:n});
  const [start,...nodes]=path.split(" ").map(key=>airport.nodes[key]);
  const curve=buildFlightCurve(buildShapedWaypoints(start,nodes));
  const {dur,distance}=paceFlight(curve,3400,[start,...nodes].every(p=>p.ground));
  let prev=0,maxRate=0,angle,rateTime=0;
  let left=0,right=0;
  const p=new THREE.Vector3(),q=new THREE.Vector3();
  const frames=Math.ceil(dur*.06);
  for(let f=0;f<=frames;f++){
    const d=distance(f/frames);
    assert.ok(d>=prev&&d<=1);
    prev=d;
    curve.getPointAt(d,p);
    assert.ok(Number.isFinite(p.y)&&p.y>=-1e-8);
    curve.getTangentAt(d,q);
    const now=Math.atan2(q.x,-q.z)*180/Math.PI;
    const change=((now-(angle??start.hdg)+540)%360)-180;
    left+=Math.max(0,-change);
    right+=Math.max(0,change);
    const rate=Math.abs(change)*frames*1000/dur;
    if(f && rate>maxRate){maxRate=rate;rateTime=f/frames}
    angle=now;
  }
  assert.ok(p.distanceTo(nodes.at(-1))<.01);
  if(expectedTurn!=null){
    const label=`${id} ${n} ${path} turned ${left}° left, ${right}° right`;
    assert.ok(Math.abs(right-Math.max(0,expectedTurn))<.2,label);
    assert.ok(Math.abs(left-Math.max(0,-expectedTurn))<.2,label);
  }
  return [Math.round(dur),Math.round(maxRate),Math.round(rateTime*100)];
};
// An orbit is one continuous turn, not a vector to heading 360.
sample("KSQR",28,"dw_mid after_orbit",-360);
sample("KSQR",28,"radar_east radar_north",90);
// The descent is outside the circuit and complete before the course
// reversal. Check the interpolated track on both traffic sides.
for(const [id,field] of [["KSQA",24],["KSQT",30]]){
  const n=createAirport(id,{field}).nodes;
  const start=n.midfield_over;
  const points=[n.beyond_pattern,n.tear_level,n.tear_return,n.entry_45];
  const curve=buildFlightCurve(buildShapedWaypoints(start,points));
  const p=new THREE.Vector3();
  const direction=Math.PI*start.hdg/180;
  for(let i=0;i<=300;i++){
    curve.getPointAt(i/300,p);
    const along=(p.x-start.x)*Math.sin(direction)-(p.z-start.z)*Math.cos(direction);
    const sideways=(p.x-start.x)*Math.cos(direction)+(p.z-start.z)*Math.sin(direction);
    if(along<345 && Math.abs(sideways)<.1)assert.ok(Math.abs(p.y-start.y)<.02,id+" descended over the pattern");
    if(Math.abs(sideways)>2)assert.ok(Math.abs(p.y-n.entry_45.y)<.02,id+" turned before leveling off");
  }
}
for(const [id,paths] of Object.entries({
  KSQF:["ramp twy_a_w twy_a_mid twy_a_a3 twy_a_e hs_30","hs_30 rwy_30_lu rwy_30_mid upwind_30 cross_30 dep_ne","dw_30 dw_30_ext","dw_30_ext base_30 final_30","base_30 final_30","final_30 short_fin rwy_30_td rwy_30_rot upwind_30","final_30 short_fin rwy_30_td rwy_30_mid rwy_30_ex clear_mid","midfield_over beyond_pattern tear_level tear_return entry_45 dw_30","inbound_ne entry_45 dw_30"],
  KSQR:["dw_mid short_base short_fin","dw_mid extend_28r","extend_28r wide_base final_2mi","final_2mi final_28r","short_fin go_around upwind_28r crosswind dw_mid","outside dw_entry dw_mid","dw_mid dw_ext base_28r final_28r short_fin rwy_28r_td rwy_28r_md rwy_28r_ex clear_f","hs_28r rwy_28r_lu","hs_28r rwy_28r_lu rwy_28r_md upwind_28r dep_west","dw_mid base_28r short_fin","ramp ramp_edge twy_b_w twy_b_f twy_b_c twy_b_d runup","clear_f twy_b_f twy_b_w ramp_edge ramp","dw_mid dw_ext base_28r final_28r short_fin rwy_28r_td rwy_28r_rot upwind_28r crosswind dw_mid"]
})){
 for(const path of paths){
   const [ms,rate]=sample(id,36,path);
   assert.ok(ms<=17000 && rate<=135,path+" "+ms+"ms "+rate+"deg/s");
   for(const n of [2,9,17,21,26,35]){
     const [duration,peak]=sample(id,n,path);
     assert.ok(Math.abs(ms-duration)<100 && peak<=135,path+" at "+n+" "+duration+"ms "+peak+"deg/s");
   }
 }
}
// A rate limit alone misses an S-turn. Measure the total in each direction
// separately, including rollouts and headings that wrap through north.
for(let n=1;n<=36;n++){
  for(const [path,turn] of [
    ["dw_30 extend_30",0],["extend_30 wide_base_30 final_30_2mi",180],
    ["dw_30 dw_30_ext",0],["dw_30_ext base_30",90],["base_30 final_30",90],
    ["dw_30_ext base_30 final_30",180],["upwind_30 cross_30 dw_30",180],
    ["inbound_ne entry_45 dw_30",-110]
  ])sample("KSQF",n,path,turn);
  sample("KSQA",n,"extend_30 wide_base_30 final_30_2mi",-180);
  for(const [path,turn] of [
    ["dw_mid extend_28r",0],["extend_28r wide_base final_2mi",180],
    ["dw_mid dw_ext base_28r final_28r short_fin",180],
    ["dw_mid short_base short_fin",180],["dw_ext base_28r",90],
    ["base_28r final_28r",90],["upwind_28r crosswind dw_mid",180],
    ["base_28r final_28l short_28l rwy_28l_td rwy_28l_roll",90],
    ["rwy_28l_roll rwy_28l_ex hs_28r_south",90],
    ["before_c twy_b_c hs_28r_c",90],["hs_28r_c rwy_28r_c clear_c_s",0],
    ["outside dw_entry dw_mid",-195],["outside outside_turn outside_hold",345]
  ])sample("KSQR",n,path,turn);
}
// Stop for "report base" just after rolling wings level. Check the flown
// tangent points on either side of the radio pause, including left traffic.
for(const id of ["KSQA","KSQT","KSQF","KSQM","KSQR","KSQI"]){
  const {nodes,type}=createAirport(id);
  const [downwind,base,final]=type==="nontowered"
    ? [nodes.dw_30_ext,nodes.base_30,nodes.final_30]
    : [nodes.dw_ext,nodes.base_28r,nodes.final_28r];
  const rollout=coursePlan([downwind,base]).findLast(p=>p.arc);
  const bankIn=coursePlan([base,final]).find(p=>p.arc);
  const distance=p=>Math.hypot(base.x-p.x,base.z-p.z);
  const flown=distance(rollout),remaining=distance(bankIn);
  assert.ok(flown>1 && flown/(flown+remaining)<.15,id+" should report at the start of straight base");
  assert.ok(downwind.y>base.y && base.y>final.y,id+" should descend through base");
}
// Approach distance is measured to the active threshold, including after
// runway rotation. At every sample the aircraft must be aligned and descending.
for(let n=1;n<=36;n++)for(const id of ["KSQF","KSQR"]){
  const {nodes,runways:[r]}=createAirport(id,{tower:n,field:n});
  const pts=id==="KSQF"?[nodes.final_3mi,nodes.final_30_2mi,nodes.final_30]:[nodes.final_2mi,nodes.final_28r];
  pts.push(nodes.short_fin);
  const dx=r.x2-r.x1,dz=r.z2-r.z1,len=Math.hypot(dx,dz);
  const dist=p=>Math.hypot(p.x-r.x2,p.z-r.z2);
  for(const p of pts)assert.ok(Math.abs(dist(p)-p.distNm*90)<.02);
  const curve=buildFlightCurve(buildShapedWaypoints(pts[0],pts.slice(1)));
  let prev=curve.getPointAt(0);
  for(let i=1;i<=100;i++){
    const p=curve.getPointAt(i/100);
    assert.ok(p.y<prev.y && dist(p)<dist(prev));
    assert.ok(Math.abs((p.x-r.x2)*dz-(p.z-r.z2)*dx)/len<.02);
    prev=p;
  }
  if(id==="KSQR")assert.equal(nodes.dw_mid.hdg,nodes.extend_28r.hdg);
}

// A three-mile straight-in must still be on final when the student
// reaches the usual base turn. Check both circuits and all three endings.
for(const id of ["KSQA","KSQT"])for(const exit of [
  ["rwy_30_mid"],["rwy_30_mid","rwy_30_ex","clear_mid"],["rwy_30_a3","clear_a3"]
]){
  const {nodes}=createAirport(id);
  const own=planLeg(nodes.dw_30,[nodes.extend_30]);
  const move=spacingArrival("visitor",...exit);
  const traffic=planLeg(nodes.final_3mi,move.path.map(k=>nodes[k]),{...move,traffic:true});
  pairTrafficLeg(own,traffic);
  assert.equal(own.t0,traffic.t0);
  assert.equal(own.dur,traffic.dur);
  const normalLength=Math.hypot(nodes.dw_30_ext.x-nodes.dw_30.x,nodes.dw_30_ext.z-nodes.dw_30.z);
  assert.ok(Math.abs(own.len-normalLength-90)<.01);
  let previous=0,shortFinal=0,landed=0,previousArrival=0;
  for(let i=1;i<=100;i++){
    const d=own.distance(i/100)*own.len;
    assert.ok(d>previous);
    const along=traffic.distance(i/100);
    const arrival=traffic.curve.getPointAt(along);
    assert.ok(along>previousArrival,id+" stopped during the arrival");
    previousArrival=along;
    if(!shortFinal && arrival.y<=nodes.short_fin.y)shortFinal=own.dur*i/100;
    if(previous<normalLength && d>=normalLength){
      assert.ok(arrival.y>=nodes.short_fin.y,id+" visitor already past short final at normal base");
    }
    if(!landed && arrival.y<.1)landed=own.dur*i/100;
    if(i===100)assert.ok(arrival.distanceTo(nodes[exit.at(-1)])<.01);
    previous=d;
  }
  assert.ok(shortFinal<5000 && own.dur<12500,id+" slow straight-in");
  assert.ok(landed-shortFinal>1600 && own.dur-landed>=3000,id+" rushed flare or rollout");
  if(exit.at(-1)!=="rwy_30_mid"){
    // A 90-degree turn must leave time for the nose to follow the curve.
    const heading=t=>traffic.curve.getTangentAt(traffic.distance(t));
    for(let i=0;i<=95;i++){
      const turn=heading(i/100).angleTo(heading((i+5)/100))*180/Math.PI;
      assert.ok(turn/(own.dur*.05/1000)<55,id+" skidded around the exit");
    }
  }
}
for(const id of ["KSQR","KSQI"]){
  const {center,nodes}=createAirport(id);
  const {curve}=planLeg(nodes.outside,[nodes.outside_turn,nodes.outside_hold]);
  for(const p of curve.getSpacedPoints(100)){
    assert.ok(Math.hypot(p.x-center.x,p.z-center.z)>=12*90,id+" cut inside the holding area");
    assert.ok(Math.abs(p.y-nodes.outside.y)<.01);
  }
}

// Compare the *flown* spline against the airport paint instead of checking
// just waypoints, which would miss excursions between intersections.
function checkTaxi(airport,routes){
  const {paint,taxi,blocked,bayLights}=pavement(airport);
  const marks=paint.filter(p=>p.kind==="center"||p.kind==="turn").flatMap(({path})=>
    path.slice(1).map(([x,z],i)=>{
      const [a,b]=path[i],dx=x-a,dz=z-b;
      return p=>{
        const f=Math.max(0,Math.min(1,((p.x-a)*dx+(p.z-b)*dz)/(dx*dx+dz*dz)));
        return (p.x-a-f*dx)**2+(p.z-b-f*dz)**2;
      };
    }));
  const main=taxi[0],pad=airport.nodes.runup;
  const center=(pad.x-main.x)*main.dx+(pad.z-main.z)*main.dz;
  for(const d of [-pad.bay.reach,0,pad.bay.reach]){
    assert.ok(blocked(main,center+d,1));
    if(d<=0)assert.ok(!blocked(main,center+d,-1));
  }
  assert.equal(bayLights.length,3);
  for(const route of routes){
    const [start,...targets]=route.split(" ").map(key=>airport.nodes[key]);
    const curve=buildFlightCurve(buildShapedWaypoints(start,targets));
    const {dur,distance}=paceFlight(curve,3400,true);
    const frames=Math.ceil(dur*.06);
    let heading=start.hdg;
    for(let i=0;i<=frames;i++){
      const u=distance(i/frames),p=curve.getPointAt(u),v=curve.getTangentAt(u);
      const next=Math.atan2(v.x,-v.z)*180/Math.PI;
      assert.ok(Math.abs((next-heading+540)%360-180)<1.5,route+" abrupt change at "+i);
      heading=next;
      assert.ok(marks.some(d2=>d2(p)<.2**2),route+" off center at "+p.x+","+p.z);
    }
    assert.ok(Math.abs((targets.at(-1).hdg-heading+540)%360-180)<.25,route);
  }
}
for(let n=1;n<=36;n++){
  const tower=createAirport("KSQR",{tower:n}),field=createAirport("KSQF",{field:n});
  checkTaxi(tower,[
    "ramp_edge twy_b_w twy_b_join",
    "twy_b_join twy_b_f twy_b_c twy_b_d twy_b_m hs_28r",
    "ramp_edge twy_b_w twy_b_f twy_b_c twy_b_d runup",
    "runup twy_b_m hs_28r",
    "clear_f_s twy_a_f twy_a_c twy_a_d twy_a_m hs_28l"
  ]);
  checkTaxi(field,["twy_a_w twy_a_mid twy_a_a3 twy_a_e hs_30","runup twy_a_e hs_30"]);

  // Watch from the hold line, including the original 4.2 second script.
  for(const [airport,route,hold,ms] of [
    [field,"short_fin rwy_30_td rwy_30_mid rwy_30_ex clear_mid","hs_30",4200],
    [tower,"final_2mi short_fin rwy_28r_td rwy_28r_md rwy_28r_w twy_b_whiskey twy_b_w","hs_28r_f",5600]
  ]){
    const [start,...targets]=route.split(" ").map(key=>airport.nodes[key]);
    const curve=buildFlightCurve(buildShapedWaypoints(start,targets));
    const {dur,distance}=paceFlight(curve,ms,false,{traffic:true});
    const h=airport.nodes[hold],rad=h.hdg*Math.PI/180;
    let firstGround=0,visible=0,prev=0;
    for(let t=0;t<=dur;t+=20){
      const u=distance(t/dur),p=curve.getPointAt(u);
      assert.ok(u>=prev && u<=1);
      prev=u;
      if(!firstGround && p.y<.08)firstGround=t;
      // Count time in the central 40 units of the student's field of view.
      if(Math.abs((p.x-h.x)*Math.cos(rad)+(p.z-h.z)*Math.sin(rad))<20)visible+=20;
    }
    assert.ok(firstGround>2300 && dur-firstGround>6000,route+" rushed landing");
    assert.ok(dur<(airport===field?10500:17000),route+" slow approach and taxi");
    assert.ok(visible>=600,route+" crossed in "+visible+" ms");
    assert.ok(curve.getPointAt(distance(1)).distanceTo(targets.at(-1))<.01);
  }
}
console.log("Taxi centerlines, turn rates, traffic landings and circuit motion passed across all 36 runway settings.");
