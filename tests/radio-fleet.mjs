import assert from "node:assert/strict";
import * as T from "../vendor/three/build/three.module.js";
import {buildAircraftModel} from "../radio/js/aircraft-models.js";
import {trafficModel,visitors} from "../radio/data/traffic.js";

for(const a of visitors)assert.equal(trafficModel({label:a.call}),a.model);
for(const [label,model,expected] of [
  ["Cherokee 412M","lowwing","pa28"],["Warrior","lowwing","pa28"],["Archer","lowwing","pa28"],
  ["Cirrus Jet","jet","sf50"],["Cirrus SR22T","lowwing","sr22"],["Diamond DA-42","lowwing","da42"],
  ["Express 412","jet","airliner"],["Citation 92C","jet","jet"],["82V","sf50","sf50"],
]) assert.equal(trafficModel({label,model}),expected,label);

const glows=Object.fromEntries(["white","green","red"].map(k=>[k,new T.Texture()]));
const forms=new Set();
const propellers={pa28:1,sr22:1,da42:2,sf50:0,s2c:1};
const kinds=["c172","lowwing","mooney","bonanza","cub","jet","airliner","widebody",...Object.keys(propellers)];
for(const kind of kinds){
  const model=buildAircraftModel(T,kind,glows);
  model.pose({prop:1.5,flap:.18,gearDown:true});
  let ink=0,faces=0;
  const bounds=new T.Box3();
  model.root.updateMatrixWorld(true);
  model.root.traverseVisible(o=>{
    if(!o.geometry||o.isSprite)return;
    const pos=o.geometry.attributes.position;
    assert.ok(pos.array.every(Number.isFinite),kind);
    if(o.isLineSegments)ink+=pos.count;
    if(o.isMesh){
      faces+=pos.count;
      if(!o.material.transparent)assert.equal(o.material.colorWrite,false,kind+" depth-only shell");
    }
    if(o.isLineSegments){
      assert.equal(o.material[0].depthFunc,T.GreaterDepth,kind+" hidden wires");
      const c=o.geometry.attributes.color;
      for(let i=0;i<c.count;i++)assert.ok(c.getZ(i)>c.getX(i),kind+" no paint stripes");
    }
    bounds.expandByObject(o,true);
  });
  assert.ok(ink>100 && faces>200,kind+" wire and surface geometry");
  const size=bounds.getSize(new T.Vector3());
  assert.ok(size.x>4 && size.y>1 && size.z>(kind==="s2c"?4.7:5),kind);
  forms.add([size.x,size.y,size.z,ink].join("/"));
  if(kind in propellers){
    assert.ok(model.root.getObjectByName(kind),kind);
    assert.ok(Math.abs(bounds.min.y)<.005,kind+" wheel contact");
    assert.ok(Math.abs(size.z-model.span)<.02,kind+" camera scale");
    const props=model.root.getObjectsByProperty("name","propeller");
    const gear=model.root.getObjectsByProperty("name","gear");
    assert.equal(props.length,propellers[kind],kind);
    assert.equal(gear.length,["sf50","da42"].includes(kind)?3:0,kind);
    assert.ok(gear.every(o=>o.visible));
    model.pose({prop:3.2,gearDown:false,altitude:60});
    assert.ok(props.every(o=>o.rotation.x===3.2));
    assert.ok(gear.every(o=>!o.visible));
  }
  if(kind==="airliner" || kind==="widebody"){
    assert.ok(size.z>=model.span && size.x>20);
    model.pose({gearDown:false});
    assert.ok(model.root.children.some(c=>c.isGroup && !c.visible));
  }
}
assert.equal(forms.size,kinds.length);
console.log(forms.size,"distinct aircraft, callsign matches, wheel contact, props and landing gear passed.");
