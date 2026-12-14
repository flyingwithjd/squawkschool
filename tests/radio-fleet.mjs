import assert from "node:assert/strict";
import * as T from "../vendor/three/build/three.module.js";
import {buildAircraftModel} from "../radio/js/aircraft-models.js";
import {GOLD} from "../js/viz/wire-palette.js";
import {buildPlane} from "../js/viz/c172-model.js";
import {buildDisplayPlane} from "../js/viz/display-fleet.js";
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
  let ink=0,faces=0,gold=0;
  const color=new T.Color(),vertex=new T.Vector3(),marked=new T.Box3();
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
      for(let i=0;i<c.count;i++){
        if(color.fromBufferAttribute(c,i).getHex()===GOLD){
          marked.expandByPoint(vertex.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld));
          gold++;
        }else assert.ok(c.getZ(i)>c.getX(i),kind+" neutral airframe outside gold accents");
      }
    }
    bounds.expandByObject(o,true);
  });
  assert.ok(ink>100 && faces>200,kind+" wire and surface geometry");
  const size=bounds.getSize(new T.Vector3());
  assert.ok(size.x>4 && size.y>1 && size.z>(kind==="s2c"?4.7:5),kind);
  assert.ok(gold>0 && gold<ink*.25,kind+" accent stays local to primary controls and propulsion");
  assert.ok(marked.min.z<-.34*size.z && marked.max.z>.34*size.z,kind+" both outboard wing controls");
  if(!["sf50","jet","airliner","widebody"].includes(kind))
    assert.ok(marked.max.x>bounds.max.x-.18*size.x,kind+" propellers are gold");
  assert.ok(marked.min.x<bounds.min.x+.12*size.x,kind+" tail control");
  // Articulation splits the display geometry into independent batches but
  // should preserve every gold stroke from the matching home aircraft.
  if(kind==="c172" || kind in propellers){
    const display=kind==="c172" ? buildPlane(T,{exteriorOnly:true,freeze:true,accent:GOLD}).root
      : buildDisplayPlane(T,kind,GOLD);
    const c=display.getObjectByProperty("isLineSegments",true).geometry.attributes.color;
    let expected=0;
    for(let i=0;i<c.count;i++)if(color.fromBufferAttribute(c,i).getHex()===GOLD)expected++;
    assert.equal(gold,expected,kind+" home and Radio gold wire counts");
  }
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
