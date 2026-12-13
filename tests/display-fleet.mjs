import assert from "node:assert/strict";
import * as T from "../vendor/three/build/three.module.js";
import {buildPlane} from "../js/viz/c172-model.js";
import {buildDisplayPlane} from "../js/viz/display-fleet.js";
import {airframeTrace} from "../js/views/airframe-trace.js";
import {frameTurn} from "../js/views/hero172.js";

// Check the actual projected vertices throughout a pass, including the
// positions between framing samples and very different banner aspect ratios.
const camera=new T.PerspectiveCamera(16,1,.1,800),pivot=new T.Group();
camera.position.setFromSphericalCoords(110,76*Math.PI/180,145*Math.PI/180);
camera.lookAt(0,0,0);
camera.updateMatrixWorld();
const view=new T.Matrix4(),clip=new T.Matrix4();
function fit(root){
  let extent=0;
  pivot.add(root);
  for(const aspect of [1,1.35,1.7,2.4]){
    camera.aspect=aspect;
    camera.updateProjectionMatrix();
    view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    for(let i=0;i<8;i++){
      const pose=frameTurn({camera,pivot,THREE:T},root,i*Math.PI/4);
      for(let j=0;j<=21;j++){
        pose(j/21);
        pivot.updateMatrixWorld(true);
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
  const triangles=skin.geometry.index.count/3;
  assert.ok(triangles<=12000&&position.count<16000);
  for(const batch of batches)for(const a of Object.values(batch.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
  const draw=airframeTrace(root,skyhawk);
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
