import assert from "node:assert/strict";
import * as T from "../vendor/three/build/three.module.js";
import {buildPlane,FT_SPAN,FT_H,FT_LEN} from "../js/viz/c172-model.js";
import {parked,readings,change,airframePose,drills,exteriorCamera,exteriorFov,exteriorPivot} from "../js/core/skyhawk.js";
import {airframeTrace} from "../js/views/airframe-trace.js";
import {PARTS, MAP, SUBS} from "../js/viz/skyhawk-parts.js";
import {station,stations,atPoint} from "../js/viz/flightdeck.js";
import {panelState} from "../js/viz/flow-panel.js";
// The navigation group must never expand the wing highlight to its braces.
assert.deepEqual(PARTS.wing.hl,["wing","ailerons","flaps"]);
for (const key of ["struts","fuel"]) {
  assert.ok(SUBS.wing.includes(key));
  assert.deepEqual(PARTS[MAP[key]].hl,[key]);
}
for(const glass of [false,true]){
  const steps=[{c:"thr"},{c:"flp",p:0,action:"flaps20"},{c:"asi"},{c:"flp",p:1,action:"flaps10"},{c:"flp",p:1,action:"flp"}];
  for(const [i,pair] of [[30,65],[30,65],[20,60],[20,60],[10,65],[0,74]].entries()){
    const state=panelState("goaround",glass,steps.slice(0,i));
    assert.deepEqual([state.flaps,state.ias],pair);
  }
  for(const flow of ["start","bstart"]){
    const after=(...ids)=>panelState(flow,glass,ids.map(c=>({c})));
    const opened=after("thr");
    assert.ok(opened.throttle>0);
    assert.equal(readings(opened).rpm,0);
    assert.equal(after().throttle,0);
    assert.equal(after("thr","mix").mixture,0);
    assert.equal(readings(after("thr","mix","key")).rpm,0);
    assert.equal(readings(after("thr","mix","key","mix")).rpm,1000);
    const powered=["malt","key","mix",glass?"bus1":"avn"];
    assert.equal(after(...powered).flaps,30);
    assert.equal(after(...powered,"flp").flaps,0);
  }
}
for(const t of stations)assert.equal(atPoint(t.x,t.y),t.key);
assert.equal(stations.length,new Set(stations.map(t=>t.key)).size);
assert.deepEqual(station("alt").bay,"flight");
let glass={...parked(),glass:true};
assert.ok(readings(glass).mfd&&readings(glass).pfd);
glass=change(glass,"bus2",false);
assert.ok(!readings(glass).mfd&&readings(glass).pfd);
assert.equal(change(glass,"mapRange",9),glass);
glass=change(glass,"master",false);
assert.ok(readings(glass).pfd&&readings(glass).com);
glass=change(glass,"standbyOn",false);
assert.ok(!readings(glass).pfd&&!readings(glass).com);
assert.equal(change(glass,"flip"),glass);
let s=parked();
assert.equal(readings(s).altitude,-100);
assert.equal(readings({...s,ignition:"OFF"}).rpm,0);
assert.equal(change(s,"dg",361).dg,1);
assert.equal(change(s,"dg",-1).dg,359);
assert.equal(change(s,"flaps",62).flaps,30);
assert.equal(change(s,"mixture",-1).mixture,50);
assert.equal(change(s,"ignition","bad"),s);
const unpowered=change(s,"master",false);
assert.equal(change(unpowered,"flip"),unpowered);
assert.equal(change(unpowered,"flaps",20),unpowered);
assert.equal(readings(unpowered).rpm,1000);
assert.equal(readings(unpowered).oil,0);
for(const [i,[k,v]] of [["baro",3002],["dg",280],["standby",118100],["flip"]].entries()){
  s=change(s,k,v);assert.ok(drills.setup[i][2](s));
}
assert.equal(s.standby,121700);
s=change(parked(),"throttle",1800);
for(const [ign,rpm] of [["BOTH",1800],["R",1720],["BOTH",1800],["L",1700]]){
  s=change(s,"ignition",ign);assert.equal(readings(s).rpm,rpm);
}
for(const opts of [{},{exteriorOnly:true},{exteriorOnly:true,focusControls:true},{exteriorOnly:true,freeze:true}]){
  const plane=buildPlane(T,opts),box=new T.Box3().setFromObject(plane.root,true),size=box.getSize(new T.Vector3());
  assert.ok(Math.abs(size.x-FT_LEN)<.06 && Math.abs(size.y-FT_H)<.015 && Math.abs(size.z-FT_SPAN)<.005,JSON.stringify(size));
  assert.ok(Math.abs(box.min.y)<.002);
  let draws=0,faces=0;
  plane.root.traverse(o=>{
    if(!o.geometry)return;
    assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
    draws++;if(o.isMesh)faces+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
  });
  if(opts.exteriorOnly)assert.ok(draws<=(opts.freeze?2:32));
  if(opts.freeze){
    const wire=plane.root.getObjectByProperty("isLineSegments",true);
    const skin=plane.root.getObjectByProperty("isMesh",true);
    const {position,color}=wire.geometry.attributes;
    const points=position.array.slice(), ink=color.array.slice();
    const draw=airframeTrace(plane.root);
    const length=()=>{
      const a=position.array;
      let sum=0;
      for(let i=0;i<a.length;i+=6)sum+=Math.hypot(a[i]-a[i+3],a[i+1]-a[i+4],a[i+2]-a[i+5]);
      return sum;
    };
    const total=length();
    draw(0);assert.equal(length(),0);assert.equal(skin.material.colorWrite,false);
    let last=0;
    for(const t of [.2,.4,.6,.8]){
      draw(t);
      const l=length();assert.ok(l>last&&l<total);
      last=l;
    }
    draw(1);
    assert.deepEqual(position.array,points);
    assert.deepEqual(color.array,ink);
    assert.equal(skin.material.transparent,false);
    assert.equal(skin.material.opacity,1);
  }
  if(!opts.exteriorOnly){
    for(const key of ["gear","engine","propeller","pitot","wing","trimtab","ailerons","elevator","fuel","struts","cowling"])assert.ok(plane.parts[key]);
    assert.ok(plane.parts.fuselage.subs.length>1);
    // Check both sides in profile. The main and aft screens used to
    // intersect the side glass, creating little triangles in the windows.
    const detail=plane.parts.fuselage.subs.find(s=>s.tag==="fuselageDetail");
    const points=detail.segs;
    const side=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
    for(const sign of [1,-1]){
      const profile=[];
      for(let i=0;i<points.length;i+=6){
        const a=points.slice(i,i+3),b=points.slice(i+3,i+6);
        if(Math.min(a[1],b[1])<4||Math.min(a[2]*sign,b[2]*sign)<.2)continue;
        for(const [c,d] of profile){
          const cross=side(a,b,c)*side(a,b,d)<-1e-10 && side(c,d,a)*side(c,d,b)<-1e-10;
          assert.ok(!cross,"Crossed window edges "+[a,b,c,d].join(" / "));
        }
        profile.push([a,b]);
      }
      assert.ok(profile.length>130,"screen and pane outlines on both sides");
      // One windscreen, door pane, rear quarter window, aft screen and
      // the door surround. Keep the aft pane free of a spurious divider.
      const cuts=profile.filter(([a,b])=>(a[1]<5)!==(b[1]<5));
      assert.equal(cuts.length,10,"two unbroken side windows between front and aft glass");
    }
    const belly=plane.parts.fuselage.subs.find(s=>s.tag==="fuselage").segs;
    let underDoor=false;
    for(let i=0;i<belly.length;i+=6){
      const [x,y,,u,v]=belly.slice(i,i+6);
      if(x!==u||x<=-1.7||x>=1.3)continue;
      assert.ok(Math.max(y,v)<2.6,"a fuselage frame crosses the cabin door");
      underDoor=true;
    }
    assert.ok(underDoor,"keep the lower fuselage frames beneath the doors");
    assert.ok(plane.meshes.every(m=>!m.material.colorWrite),"the shell only masks hidden lines");
  }
  if(opts.focusControls) {
    const counts=Object.fromEntries(Object.entries(plane.parts).map(([k,p])=>[k,p.subs.length]));
    assert.deepEqual(counts,{fixed:0,flaps:2,ailerons:2,trimtab:1,elevator:1,rudder:1});
    // Focus follows the hinge and reuses vertices. No second airframe.
    for (const [name,part] of Object.entries(plane.parts)) for(const {obj,segs} of part.subs){
      assert.ok(plane.meshes.some(o=>o.userData.part===name && o.parent===obj),name);
      assert.ok(obj.children.some(o=>o.isLineSegments && o.geometry.attributes.position.array===segs),name);
      assert.ok(segs.length>0 && segs.length%6===0);
    }
    assert.ok(draws+counts.ailerons+counts.elevator<=32);
  }
  if(opts.exteriorOnly&&!opts.freeze&&!opts.focusControls){
    let elevator=false;
    plane.root.traverse(o=>{
      if(!o.isLineSegments||o.parent.position.x!==-16.4)return;
      const colors=o.geometry.attributes.color;
      for(let i=0;i<colors.count;i++)assert.ok(colors.getZ(i)>colors.getX(i),"neutral elevator when idle");
      elevator=true;
    });
    assert.ok(elevator,"elevator has its own selectable outline");
    // The perspective extrema of each vertex as it travels around the view
    // center form an ellipse. Check both axes for the entire orbit.
    const pivot=new T.Group(),v=new T.Vector3();
    pivot.position.set(...exteriorPivot);
    plane.root.position.sub(pivot.position);
    pivot.add(plane.root);
    const limit=.94*Math.tan(exteriorFov*Math.PI/360);
    const cameras=[.85,1,1.2,1.4,1.55,1.65,1.8,1.9,2,2.1,2.2,2.4,2.8,3.1,3.7].map(aspect=>{
      const {distance,rise}=exteriorCamera(aspect),D=Math.hypot(distance,rise);
      return {aspect,D,sin:rise/D,cos:distance/D};
    });
    for(const roll of [-100,0,100])for(const pitch of [-100,0,100]){
      const pose=airframePose({...s,roll,pitch,flaps:30});
      assert.equal(Math.sign(pose.bank),Math.sign(roll));
      assert.equal(Math.sign(pose.pitch),Math.sign(pitch));
      assert.equal(Math.sign(pose.ail),Math.sign(roll));
      assert.equal(Math.sign(-pose.elev),Math.sign(pitch));
      pivot.rotation.set(pose.bank,0,pose.pitch,"YZX");
      plane.pose(pose);pivot.updateMatrixWorld(true);
      plane.root.traverse(o=>{
        if(!o.geometry)return;
        const a=o.geometry.attributes.position;
        for(let i=0;i<a.count;i++){
          v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);
          assert.ok(v.y>-3,"airplane intersects grid");
          const radius=Math.hypot(v.x+4,v.z),height=v.y-4;
          for(const {aspect,D,sin,cos} of cameras){
            const depth=D-sin*height;
            assert.ok(radius<limit*aspect*Math.sqrt(depth**2-(radius*cos)**2));
            for(const z of [radius,-radius])assert.ok(Math.abs(cos*height-z*sin)<limit*(depth-cos*z));
          }
        }
      });
    }
    pivot.remove(plane.root);plane.root.position.set(0,0,0);plane.pose({});
  }
  const snap=()=>{
    plane.root.updateMatrixWorld(true);
    const values=[];
    plane.root.traverse(o=>{if(o.isMesh)values.push(...o.matrixWorld.elements)});
    return values;
  };
  const before=snap();
  plane.pose(airframePose({...s,roll:40,flaps:20,pitch:-15,trim:3}));
  if(!opts.freeze)assert.notDeepEqual(snap(),before);
  console.log(opts.freeze?"Display":opts.focusControls?"Cockpit":opts.exteriorOnly?"Moving":"Study",draws,"draws,",faces,"triangles");
}
