// Check the rubber itself with the same front-face culling as WebGL.
import assert from "node:assert/strict";
import * as T from "../vendor/three/build/three.module.js";
import {brakeTire} from "../js/viz/systems3d.js";

const geometry=brakeTire(T),{position,color}=geometry.attributes;
assert.equal(color.count,position.count);
assert.ok(color.array.every(c=>Number.isFinite(c)&&c>=0&&c<=1));
const wheel=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true}));
const ray=new T.Raycaster();
let checks=0;
function hit(){
  const first=ray.intersectObject(wheel,false)[0];
  assert.ok(first,"Open tire at "+ray.ray.origin.toArray());
  checks++;
  return first.point;
}
for(let deg=.37;deg<360;deg+=5){
  const x=Math.cos(deg*Math.PI/180),y=Math.sin(deg*Math.PI/180);
  function radius(z){
    ray.ray.origin.set(2*x,2*y,z);
    ray.ray.direction.set(-x,-y,0);
    const p=hit();
    return Math.hypot(p.x,p.y);
  }
  const crown=radius(0);
  assert.ok(Math.abs(crown-17.5/24)<.002);
  for(const side of [-1,1]){
    // Neither shoulder may stop short of the 0.30 ft wheel radius.
    for(const r of [.30,.31,.33,.4,.48,.50,.514,.55,.60,.65,.68,.698]){
      ray.ray.origin.set(r*x,r*y,side);
      ray.ray.direction.set(0,0,-side);
      const z=hit().z*side;
      assert.ok(z>.14&&z<.22,"Sidewall depth "+z);
    }
    const groove=radius(side*.063);
    assert.ok(groove<crown-.02&&radius(side*.08)>groove+.015);
    assert.ok(radius(side*.17)<groove);
  }
}
console.log("Closed shoulders and recessed tread on both sides of the main wheel,",checks,"rays.");
