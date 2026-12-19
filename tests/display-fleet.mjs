import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {serialize} from "../tools/build-fleet.mjs";
import * as T from "../vendor/three/build/three.module.js";
import {buildPlane} from "../js/viz/c172-model.js";
import {buildDisplayPlane} from "../js/viz/display-fleet.js";
import {airframeTrace} from "../js/views/airframe-trace.js";
import {GOLD} from "../js/viz/wire-palette.js";
import {centers} from "../js/viz/airframe-centers.js";
import {frameTurn,fleet,homeView} from "../js/views/hero172.js";

// Check the actual projected vertices throughout a pass, including the
// positions between framing samples and very different banner aspect ratios.
const camera=new T.PerspectiveCamera(16,1,.1,800),pivot=new T.Group();
const sweep=2*Math.PI/fleet.length;
const bearing=(kind,t)=>homeView.az+360*(fleet.indexOf(kind)+t)/fleet.length;
assert.equal(fleet[2],"sf50","Vision Jet is third");
for(const t of [.16,.5,.84]){
  assert.ok(Math.abs(bearing("da42",t))<40,"keep both nacelles visible");
  assert.ok(bearing("sf50",t)>30 && bearing("sf50",t)<90,"show the intake before the profile");
}
camera.position.setFromSphericalCoords(homeView.d,(90-homeView.el)*Math.PI/180,(90-homeView.az)*Math.PI/180);
camera.lookAt(0,0,0);
camera.updateMatrixWorld();
const view=new T.Matrix4(),clip=new T.Matrix4();
function checkPreview(id,geometry){
  const file=readFileSync(new URL("../assets/fleet/"+id+".bin",import.meta.url));
  assert.ok(file.equals(serialize(id)),id+" preview needs rebuilding");
  const [n,,f,l,h]=new Uint16Array(file.buffer,file.byteOffset,5);
  const {position,flankA,flankB}=geometry.attributes;
  assert.equal(l,position.count);
  assert.equal(h,geometry.userData.rimStart,id+" outlines are conditional");
  const start=file.byteOffset+22+n*6+f*2+l*2;
  const times=new Uint8Array(file.buffer,start,l);
  geometry.computeBoundingBox();
  const {min,max}=geometry.boundingBox;
  // No cabin or tail strokes should flash during the first 15% of the reveal.
  let front=0;
  for(let i=0;i<l;i++)if(times[i]<=.15*255){
    assert.ok(position.getX(i)>max.x-.21*(max.x-min.x),id+" draws from the nose");
    front++;
  }
  assert.ok(front>0,id+" starts drawing promptly");
  const normals=new Int16Array(file.buffer,start+l,(l-h)*2);
  const expected=new T.Vector3(),actual=new T.Vector3();
  let j=0;
  for(let i=h;i<l;i+=2)for(const face of [flankA,flankB]){
    const x=normals[j++]/32767,y=normals[j++]/32767,z=1-Math.abs(x)-Math.abs(y);
    actual.set(x-Math.sign(x)*Math.max(-z,0),y-Math.sign(y)*Math.max(-z,0),z).normalize();
    expected.fromBufferAttribute(face,i).normalize();
    assert.ok(actual.distanceTo(expected)<.0001,id+" adjacent face orientation");
  }
}

function fit(root){
  let extent=0;
  pivot.add(root);
  for(const aspect of [1,1.35,1.7,2.4]){
    camera.aspect=aspect;
    camera.updateProjectionMatrix();
    view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const balance=new T.Vector3(...centers[root.name]);
    let scale;
    for(let i=0;i<8;i++){
      const pose=frameTurn({camera,pivot,THREE:T},root,i*Math.PI/4);
      scale??=pivot.scale.x;
      assert.equal(pivot.scale.x,scale,"fit is independent of the start angle");
      for(let j=0;j<=21;j++){
        pose(j/21);
        pivot.updateMatrixWorld(true);
        assert.ok(balance.clone().applyMatrix4(root.matrixWorld).length()<1e-8,root.name+" balance point drift");
        assert.equal(pivot.scale.x,scale,"no zoom while turning");
        assert.ok(Math.abs(pivot.rotation.y-(i*Math.PI/4+sweep*j/21))<1e-8,"even angular speed");
        const mesh=root.getObjectByProperty("isMesh",true);
        const a=mesh.geometry.attributes.position.array;
        const m=clip.multiplyMatrices(view,mesh.matrixWorld).elements;
        for(let k=0;k<a.length;k+=3){
          const x=a[k],y=a[k+1],z=a[k+2];
          const w=m[3]*x+m[7]*y+m[11]*z+m[15];
          extent=Math.max(extent,Math.abs(m[0]*x+m[4]*y+m[8]*z+m[12])/w,
            Math.abs(m[1]*x+m[5]*y+m[9]*z+m[13])/w);
        }
      }
    }
  }
  pivot.remove(root);
  assert.ok(extent<.96&&extent>.78,"framing "+extent);
}
for(const [id,length,span] of [["c172",27.17,36.08],["sf50",30.7,38.7],["sr22",26,38.33],["pa28",24,35.5],["da42",28.08,44.5],["s2c",17.75,20]]){
  const skyhawk=id==="c172";
  const root=skyhawk?buildPlane(T,{exteriorOnly:true,freeze:true}).root:buildDisplayPlane(T,id);
  const size=new T.Box3().setFromObject(root).getSize(new T.Vector3());
  assert.ok(Math.abs(size.x-length)<.2&&Math.abs(size.z-span)<.2,id+" proportions");
  const batches=[];
  root.traverse(o=>{if(o.geometry)batches.push(o)});
  assert.equal(batches.length,2);
  const wire=batches.find(o=>o.isLineSegments),skin=batches.find(o=>o.isMesh);
  const {position,color}=wire.geometry.attributes;
  assert.equal(skin.material.colorWrite,false,"the backdrop shows through "+id);
  assert.equal(skin.material.depthWrite,true);
  assert.deepEqual(wire.material.map(m=>m.depthFunc),[T.GreaterDepth,T.LessEqualDepth]);
  assert.ok(wire.material[0].opacity<.25*wire.material[1].opacity,"faint far side");
  for(let i=0;i<color.count;i++)assert.ok(color.getZ(i)>color.getX(i),id+" no permanent gold");
  // Home and Radio accent the primary controls, propellers and fan.
  // Unselected lesson models above keep neutral ink.
  const home=skyhawk?buildPlane(T,{exteriorOnly:true,freeze:true,accent:GOLD}).root:buildDisplayPlane(T,id,GOLD);
  const preview=home.getObjectByProperty("isLineSegments",true).geometry;
  checkPreview(id,preview);
  const pen=preview.attributes;
  const gold=new T.Color(GOLD),rgb=new T.Color();
  // Position checks include every vertex along the hinge and trailing
  // edge. The inboard flaps must stay neutral.
  const minAileron={c172:9.59,sf50:11.8,sr22:11.38,pa28:10.54,da42:13.8,s2c:3.78};
  const tips=new Set(),blades=new Set();
  let tail=false,fan=false;
  for(let i=0;i<pen.position.count;i++){
    if(rgb.fromBufferAttribute(pen.color,i).getHex()!==gold.getHex())continue;
    const x=pen.position.getX(i),z=pen.position.getZ(i);
    if(id==="sf50" && x< -15 && x> -24 && Math.abs(z)<1.5 && pen.position.getY(i)>1){
      const y=pen.position.getY(i)-3.23;
      const depth=-x-.19*y;
      assert.ok(depth>16.38 && depth<16.47 && Math.hypot(y,z)<1,"only fan and hub, never the nacelle");
      fan=true;
    }else if(x>(skyhawk?7:id==="da42"?-5.2:-1)){
      blades.add(id==="da42"?Math.sign(z):1);
    }else if(x<(skyhawk?-14:-.68*length)){
      if(id==="sf50")assert.ok(x< -24,"Only the rear V-tail can be gold behind the wings");
      tail=true;
    }else{
      assert.ok(Math.abs(z)>=minAileron[id],id+" only outboard ailerons on the wing");
      tips.add(Math.sign(z));
    }
  }
  assert.equal(tips.size,2,id+" both wings accented");
  assert.equal(fan,id==="sf50",id+" fan accent");
  assert.equal(blades.size,id==="sf50"?0:id==="da42"?2:1,id+" propeller accents");
  assert.ok(tail,id+" tail controls accented");
  const homeInk=pen.color.array.slice();
  const trace=airframeTrace(home);
  for(const t of [0,.62,1,.62,0,1])trace(t);
  assert.deepEqual(pen.color.array,homeInk,"draw and erase preserve accents");
  const triangles=skin.geometry.index.count/3;
  assert.ok(triangles<=12000&&position.count<16000);
  for(const batch of batches)for(const a of Object.values(batch.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
  const draw=airframeTrace(root);
  const snapshot=()=>[position.array.slice(),color.array.slice(),skin.material.opacity,skin.material.transparent,skin.renderOrder];
  const full=snapshot(),samples=new Map();
  for(const t of [0,.2,.52,.77,.94]){
    draw(t);
    samples.set(t,snapshot());
    if(t===0)for(let i=0;i<position.array.length;i+=6)for(let j=0;j<3;j++)assert.ok(position.array[i+j]===position.array[i+j+3]);
  }
  draw(1);
  assert.deepEqual(snapshot(),full);
  const version=position.version;
  draw(1);
  assert.equal(position.version,version,"no per-frame buffer uploads during rotation");
  for(const [t,expected] of [...samples].reverse()){
    draw(t);
    assert.deepEqual(snapshot(),expected,id+" reverse "+t);
  }
  draw(1);
  assert.deepEqual(snapshot(),full);
  fit(root);
  console.log(id,triangles,"triangles,",position.count/2,"edges, trace and framing OK");
}
