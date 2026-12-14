// Cut through the actual pen strokes in profile. This catches pane outlines
// sliding into one another even when the full airplane still fits the camera.
import assert from "node:assert/strict";
import * as T from "../vendor/three/build/three.module.js";
import {RIM} from "../js/viz/airframe-wire.js";
import {buildDisplayPlane} from "../js/viz/display-fleet.js";
import {buildAircraftModel} from "../radio/js/aircraft-models.js";

const glows=Object.fromEntries(["white","green","red"].map(k=>[k,new T.Texture()]));
function frames(root,left=-Infinity,right=Infinity){
  const {attributes:{position:p,color:c},userData}=root.children.find(o=>o.isLineSegments).geometry;
  const rgb=new T.Color(),lines=[];
  // Exclude view-dependent silhouettes. In particular, a cabin section
  // must not be counted as a window when the camera crosses the tail.
  for(let i=0;i<userData.rimStart;i+=2){
    if(rgb.fromBufferAttribute(c,i).getHex()!==RIM)continue;
    const vertex=k=>[-p.getX(k),p.getY(k),p.getZ(k)];
    const pair=[vertex(i),vertex(i+1)];
    if(pair.every(([x,,z])=>x>=left&&x<=right&&Math.abs(z)<3.1))lines.push(pair);
  }
  return lines;
}
function slice(lines,h,id){
  const cut=sign=>{
    const points=[];
    for(const [[x,y,z],[u,v,w]] of lines){
      if((y<h)===(v<h))continue;
      const k=(h-y)/(v-y);
      if(sign*(z+k*(w-z))>.001)points.push(x+k*(u-x));
    }
    return points.sort((a,b)=>a-b);
  };
  const a=cut(1),b=cut(-1);
  assert.equal(a.length,b.length,id+" pane count left and right");
  for(const [i,x] of a.entries()){
    assert.ok(Math.abs(x-b[i])<.001,id+" matching posts");
    if(i)assert.ok(x-a[i-1]>.025,id+" keep a visible gap between window frames");
  }
  return a;
}
function separate(lines,id){
  const orient=([x,y],[u,v],[s,t])=>(u-x)*(t-y)-(v-y)*(s-x);
  for(const sign of [-1,1]){
    const prior=[];
    for(const [a,b] of lines){
      if(Math.min(a[2]*sign,b[2]*sign)<.10)continue;
      for(const [c,d] of prior){
        const cross=orient(a,b,c)*orient(a,b,d)<-1e-10&&orient(c,d,a)*orient(c,d,b)<-1e-10;
        assert.ok(!cross,id+" crossed window strokes "+[a,b,c,d].join(" / "));
      }
      prior.push([a,b]);
    }
  }
}
// Above the center sill, a wraparound windshield contributes one aft
// edge on each side. Each closed passenger window adds two more.
for(const [id,windows] of [["sf50",3],["sr22",2],["pa28",3],["da42",1]]){
  const lines=frames(buildDisplayPlane(T,id),4.3,16.05).filter(pair=>pair.every(([,y])=>y>.15));
  const cuts=slice(lines,1.32,id);
  assert.equal(cuts.length,1+2*windows,id+" cabin layout");
  separate(lines,id);
  if(id==="sf50"){
    const [post,a,b,c,d,e,f]=slice(lines,1.06,id);
    assert.ok(post>7.8&&post<8.3&&a-post>.45,"SF50 visor reaches the forward door post");
    assert.ok(b-a>d-c&&d-c>f-e,"SF50 windows get smaller aft");
    assert.equal(slice(lines,1.8,id).length,5,"third light is shorter");
    assert.ok(slice(lines,2,id)[0]>post,"swept upper corner");
  }
}
const bubble=frames(buildDisplayPlane(T,"s2c"),5.5,12.1);
assert.equal(slice(bubble,1.8,"Pitts").length,2,"front and rear bows of the bubble canopy");

// Radio-only models share the wire palette, not the same window template.
const traffic=id=>frames(buildAircraftModel(T,id,glows).root);
for(const [id,h,n] of [["cub",1.36,8],["bonanza",1.36,8],["mooney",1.36,6],
  ["lowwing",1.36,6],["jet",2.02,17],["airliner",2.76,58],["widebody",3.18,76]]){
  const lines=traffic(id);
  separate(lines,id);
  assert.equal(slice(lines,h,id).length,n,id+" window and door edges");
}
console.log("Cabin profiles, separation, symmetry and canopy bows passed.");
