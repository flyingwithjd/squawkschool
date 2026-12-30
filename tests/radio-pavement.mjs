import assert from "node:assert/strict";
import {AIRPORTS,createAirport} from "../radio/data/airports.js";
import {pavement,bayLane} from "../radio/js/pavement.js";

for(let n=1;n<=36;n++)for(const id of Object.keys(AIRPORTS)){
  const airport=createAirport(id,{tower:n,field:n});
  const {paint,runways,corners}=pavement(airport);
  const pad=airport.nodes.runup;
  const towardRamp=airport.nodes.twy_b_d||airport.nodes.twy_a_a3;
  const h=pad.hdg*Math.PI/180,dx=Math.sin(h),dz=-Math.cos(h);
  const along=p=>(p.x-pad.x)*dx+(p.z-pad.z)*dz;
  const across=p=>(p.z-pad.z)*dx-(p.x-pad.x)*dz;
  const {depth,reach}=pad.bay;
  // Turn back to parking inside the run-up pad. At the far end of the
  // turn the wheels must be on the parallel taxiway and facing the ramp.
  const back=bayLane(pad,true,towardRamp);
  assert.ok(back.every(p=>along(p)>=-.01&&along(p)<=reach&&across(p)>=-.01&&across(p)<=depth+.01));
  assert.ok(Math.abs(across(towardRamp)-depth)<.04,[id,n,"taxiway"]);
  assert.ok(Math.abs(across(back.at(-1))-depth)<.01);
  assert.ok(along(back[0])>0&&along(back.at(-2))>along(back.at(-1))&&along(towardRamp)<along(back.at(-1)));
  for(const exit of [false,true]){
    const normal=bayLane(pad,exit);
    const join=exit?normal.at(-1):normal[0];
    assert.ok(Math.abs(across(join)-depth)<.01);
    assert.ok(Math.abs(along(join)-(exit?reach:-reach))<.01);
  }
  const leads=paint.filter(p=>p.kind==="lead");
  assert.equal(leads.length,({KSQA:5,KSQF:6,KSQT:6,KSQM:8,KSQR:23,KSQI:111})[id],id+" "+n);
  for(const [x,z] of [...corners,...paint.map(p=>p.path)].flat()){
    assert.ok(Number.isFinite(x)&&Number.isFinite(z));
  }
  const alignment=(axis,[x,z],[a,b])=>Math.abs((x-a)*axis.dx+(z-b)*axis.dz)/Math.hypot(x-a,z-b);
  for(const {path} of leads){
    const [x,z]=path.at(-1);
    const axis=runways.find(r=>{
      const t=(x-r.x)*r.dx+(z-r.z)*r.dz;
      return t>=0 && t<=r.length && Math.abs((x-r.x)*r.dz-(z-r.z)*r.dx)<r.width/2;
    });
    assert.ok(axis);
    assert.ok(alignment(axis,path[0],path[1])<.1);
    assert.ok(alignment(axis,path.at(-2),path.at(-1))>.99);
  }
  for(const {path} of paint.filter(p=>p.kind==="edge")){
    for(const [x,z] of path)for(const r of runways){
      const t=(x-r.x)*r.dx+(z-r.z)*r.dz;
      if(t<0||t>r.length)continue;
      const offset=Math.abs((x-r.x)*r.dz-(z-r.z)*r.dx);
      assert.ok(offset>=r.width/2-.06,[id,n,x,z,offset,r.width]);
    }
  }
}
console.log("Curved taxiway entries and runway edges passed at all 36 orientations.");
