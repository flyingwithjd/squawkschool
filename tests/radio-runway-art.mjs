import assert from "node:assert/strict";
import * as T from "../vendor/three/build/three.module.js";
import {AIRPORTS,createAirport,FEET_PER_UNIT} from "../radio/data/airports.js";
import {onStrip,pavement,runwaySections} from "../radio/js/pavement.js";
import {centerline,designator,runwayPaint,runwayPlan,lahsoPaint,taxiPaint} from "../radio/js/runway-markings.js";
import {airportLights,papiAiming,taxiEdgeLights} from "../radio/js/runway-lights.js";

// Every runway is tested in the actual airport layout, including the
// reciprocal ends whose extended centerlines run into another taxiway.
function checkInternational(airport,layout){
  assert.deepEqual(layout.runways.map(r=>r.crossings.length),[0,2,2,2,2]);
  // The two perpendicular runways meet both of the longer parallels,
  // while the northern arrival strip remains separate.
  const insideCrossing=(x,z)=>layout.runways.filter(r=>onStrip(r,x,z)).length>1;
  for(const {path} of taxiPaint(layout)){
    for(const [x,z] of path)assert.ok(!insideCrossing(x,z),"Yellow taxiway paint in runway intersection");
  }
  const taxiGroup=new T.Group(),taxiBatch=airportLights(taxiGroup,T);
  taxiBatch.taxiCenter(airport,layout,taxiPaint(layout));
  taxiBatch.finish();
  const taxi=taxiGroup.children[0].geometry.attributes.position;
  for(let i=0;i<taxi.count;i++)assert.ok(!insideCrossing(taxi.getX(i),taxi.getZ(i)),"Taxiway lamp in runway intersection");
  for(const hold of airport.holdLines){
    const s=Math.sin(hold.angle),c=Math.cos(hold.angle);
    const sign=airport.signs.find(b=>b.type==="hold"&&b.loc===hold.twy&&b.text===hold.rwy&&
      Math.hypot(b.x-hold.x,b.z-hold.z)<17);
    assert.ok(sign&&sign.angle===hold.angle);
    const left=(hold.x-sign.x)*c+(sign.z-hold.z)*s;
    assert.ok(left>hold.width/2+4.5,"Mandatory sign on the pilot’s left");
    const i=layout.runways.findIndex(r=>onStrip(r,hold.x-22*s,hold.z-22*c));
    assert.ok(i>=0);
    const r=layout.runways[i],ends=airport.runways[i].ends;
    assert.ok(Math.abs(r.dx*s+r.dz*c)<.001);
    if(hold.rwy.includes("-")){
      const labels=r.dz*s-r.dx*c>0?[ends[1],ends[0]]:ends;
      assert.equal(hold.rwy,labels.join("-"));
    }else{
      const t=(hold.x-r.x)*r.dx+(hold.z-r.z)*r.dz;
      assert.equal(hold.rwy,ends[t<r.length/2?0:1]);
    }
  }
  for(const [i,strip] of layout.runways.entries()){
    const profile=runwayPlan(airport.runways[i]);
    const at=(x,t)=>strip.at(t*strip.length/profile.length,-x*strip.width/profile.width);
    const panels=runwaySections(strip);
    const paint=[...runwayPaint(airport.runways[i],profile,strip)];
    const feet=profile.length/strip.length;
    for(const {start,end,priority} of strip.crossings){
      assert.equal(priority,i<3);
      const cover=panels.some(([a,b])=>a<=start&&b>=end);
      assert.equal(cover,priority);
      if(priority){
        const edge=paint.filter(([x,t,w,l])=>Math.abs(x)===profile.width/2-1.5&&t<=start*feet&&t+l>=end*feet);
        assert.equal(edge.length,2,"Main runway side stripes continue through intersections");
      }else{
        assert.ok(panels.every(([a,b])=>b<=start||a>=end),"Overlapping pavement textures");
        for(const [,t,,l] of paint){
          assert.ok(t+l<=start*feet-9.999 || t>=end*feet+9.999,"Secondary runway paint in crossing");
        }
      }
    }
    const group=new T.Group(),batch=airportLights(group,T);
    batch.runway({at,axis:[strip.dx,strip.dz],layout,strip,profile,blocked:()=>false,post:()=>{}});
    batch.finish();
    const {position,beamAxis,optics}=group.children[0].geometry.attributes;
    const ends=[{papi:0,bars:0,strobes:0,reil:0},{papi:0,bars:0,strobes:0,reil:0}];
    for(let k=0;k<position.count;k++){
      const kind=optics.getY(k);
      assert.notEqual(kind,6,"LAHSO lights on during normal operations");
      const x=position.getX(k),z=position.getZ(k);
      if(!kind){
        if(layout.runways.some(r=>r!==strip&&onStrip(r,x,z))){
          assert.ok(position.getY(k)<.14,"Raised light on another runway");
          assert.equal(optics.getZ(k),1,"Crossing fixture must be directional");
        }
        continue;
      }
      if(kind===2&&onStrip(strip,x,z))continue; // touchdown zone
      const end=strip.dx*beamAxis.getX(k)+strip.dz*beamAxis.getY(k)>0?1:0;
      const key=({1:"papi",2:"bars",3:"strobes",5:"reil"})[kind];
      ends[end][key]++;
      assert.ok(!layout.taxi.some(s=>onStrip(s,x,z,1)),key+" on taxiway");
      assert.ok(!layout.runways.some(s=>onStrip(s,x,z)),key+" on runway");
      if(kind===1){
        const left=(x-strip.x)*strip.dz-(z-strip.z)*strip.dx;
        assert.equal(left<0,!!end,"Inboard-to-outboard PAPI on pilot’s left");
      }
    }
    // The connector to the crosswind bank occupies the 4L approach.
    for(const [end,n] of ends.entries()){
      const restricted=i===0&&end===0;
      assert.deepEqual(n,restricted?{papi:4,bars:0,strobes:0,reil:2}:{papi:4,bars:45,strobes:5,reil:0});
    }
  }
}


// The physical signs and Pattern A paint are permanent. Only the
// assigned LAHSO approach gets an illuminated row, facing the arrival.
function checkLahso(airport,normal){
  const active=pavement({...airport,lahso:true});
  const runway=airport.runways[3],strip=active.runways[3];
  assert.deepEqual(active.runways.map(s=>!!s.lahso),[false,false,false,true,false]);
  assert.equal(normal.runways[3].lahso.active,false);
  const {station,signs}=strip.lahso;
  assert.deepEqual(signs,normal.runways[3].lahso.signs);
  assert.equal(signs.length,2);
  const t=station*strip.length/runway.footLength;
  assert.ok(strip.crossings.every(c=>c.start-t>9));
  for(const sign of signs){
    assert.equal(sign.text,airport.runways[1].ends.slice().reverse().join("-"));
    assert.ok(strip.dx*Math.sin(sign.angle)+strip.dz*Math.cos(sign.angle)<-.999);
    assert.ok(![...active.runways,...active.taxi].some(r=>onStrip(r,sign.x,sign.z,4.5)));
  }
  const profile=runwayPlan(runway);
  for(const [,a,,l] of runwayPaint(runway,profile,strip)){
    assert.ok(a+l<station||a>station+7,"White stripe over LAHSO marking");
  }
  const paint=[...lahsoPaint(profile.width,station)];
  assert.deepEqual(paint.slice(0,2),[[0,station,150,1],[0,station+2,150,1]]);
  for(const [x,a,w] of paint.slice(2)){
    assert.ok(a===station+4||a===station+6);
    assert.equal(w,3);
    assert.ok(Math.abs(x)+w/2<profile.width/2);
  }
  const group=new T.Group(),batch=airportLights(group,T);
  batch.runway({strip,profile,at:(x,t)=>[x,t],axis:[0,1],blocked:()=>false,post:()=>{}});
  batch.finish();
  const {position,optics,beamAxis,reverseColor,forwardColor}=group.children[0].geometry.attributes;
  const bar=[];
  for(let i=0;i<position.count;i++)if(optics.getY(i)===6){
    assert.equal(position.getZ(i),station-3);
    assert.ok(position.getY(i)<.14);
    assert.equal(beamAxis.getY(i),-1);
    assert.ok(forwardColor.getZ(i)>.8&&reverseColor.getX(i)===0);
    bar.push(position.getX(i));
  }
  assert.deepEqual(bar,[-37.5,-22.5,-7.5,7.5,22.5,37.5]);
}

// US single-digit designations, the special 1 and the wider 11 spacing.
assert.deepEqual(designator("04L"),designator("4L"));
assert.equal(designator("1").width,20);
assert.equal(designator("11").width,41);
assert.equal(designator("14").width,47);
assert.equal(designator("6").height,60);
for(let number=1;number<=36;number++){
  for(const suffix of ["","L","C","R"]){
    const {shapes,height}=designator(number+suffix);
    assert.equal(shapes.length,String(number).length+suffix.length);
    assert.equal(height,suffix?140:60);
    assert.ok(shapes.flat(2).every(Number.isFinite));
    if(suffix)assert.ok(shapes.at(-1).every(path=>path.every((v,i)=>i%2===0||v<=60)));
  }
  for(const id of Object.keys(AIRPORTS)){
    const airport=createAirport(id,{tower:number,field:number});
    const layout=pavement(airport);
    if(id==="KSQI"){
      checkInternational(airport,layout);
      checkLahso(airport,layout);
    }else assert.ok(!layout.runways.some(r=>r.lahso));
    const fixtures=taxiEdgeLights(airport,layout);
    assert.ok(fixtures.length>0);
    for(const [x,z] of fixtures){
      assert.ok(Number.isFinite(x)&&Number.isFinite(z));
      for(const s of [...layout.taxi,...layout.runways]){
        const t=(x-s.x)*s.dx+(z-s.z)*s.dz,cross=(x-s.x)*s.dz-(z-s.z)*s.dx;
        if(t>=0&&t<=s.length)assert.ok(Math.abs(cross)>s.width/2+.2,id+" blue light on pavement");
      }
    }
    // Lead-on animations may cross the numbers, the yellow paint may not.
    for(const {path} of taxiPaint(layout))for(const r of layout.runways){
      const check=(x,z)=>{
        const s=(x-r.x)*r.dx+(z-r.z)*r.dz,d=(x-r.x)*r.dz-(z-r.z)*r.dx;
        if(s<0||s>r.length||Math.min(s,r.length-s)>=30)return;
        assert.ok(Math.abs(d)>r.width/2-.05,id+" runway "+number);
      };
      for(const [i,[x,z]] of path.entries()){
        check(x,z);
        if(i)check((x+path[i-1][0])/2,(z+path[i-1][1])/2);
      }
    }
  }
}

// Sample the actual attributes sent to WebGL, using straight runway coordinates in feet.
for(const airport of Object.values(AIRPORTS))for(const rwy of airport.runways){
  const profile=runwayPlan(rwy);
  const {width,length,precision,visual}=profile;
  assert.equal(profile.stripes,({75:0,100:8,150:12})[width]);
  assert.equal(profile.touchdown.length,precision?(length>=7990?5:length>=6990?4:3):0);
  const start=profile.designationStart+designator(rwy.ends[0]).height+40;
  const dashes=centerline(length,start);
  let previous;
  for(const [s,size] of dashes){
    assert.ok(size>=80&&size<=120);
    if(previous)assert.ok(s-previous>=40&&s-previous<=80);
    previous=s+size;
  }
  assert.equal(previous,length-start);

  const group=new T.Group();
  const batch=airportLights(group,T);
  batch.runway({profile,at:(x,t)=>[x,t],axis:[0,1],blocked:()=>false,post:()=>{}});
  const update=batch.finish();
  assert.equal(group.children.length,1);
  const [{geometry,material}]=group.children;
  const {position,forwardColor,reverseColor,beamAxis,optics}=geometry.attributes;
  for(const a of Object.values(geometry.attributes)){
    assert.equal(a.count,position.count);
    assert.ok(a.array.every(Number.isFinite));
  }
  let edge=0,threshold=0,bars=0,strobes=0,reil=0,papi=0;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),t=position.getZ(i),kind=optics.getY(i);
    if(kind===0&&Math.abs(x)>width/2&&t>0&&t<length){
      edge++;
      // White outward, yellow looking down the final 2,000 feet of instrument runways.
      assert.equal(forwardColor.getZ(i)<.5,!visual&&t<=2000);
      assert.equal(reverseColor.getZ(i)<.5,!visual&&t>=length-2000);
    }
    if(kind===0&&(t<0||t>length)){
      assert.equal(beamAxis.getY(i),t<0?-1:1);
      assert.equal(forwardColor.getY(i),1);
      if(reverseColor.getX(i)===1)threshold++;
    }
    if(kind===1){
      papi++;
      assert.equal(x<0,t<length/2);
    }
    if(kind===2&&(t<0||t>length))bars++;
    if(kind===3)strobes++;
    if(kind===5)reil++;
  }
  assert.equal(edge,2*(Math.ceil(length/200)-1));
  assert.equal(threshold,visual?12:16);
  assert.equal(bars,precision?90:0);
  assert.equal(strobes,precision?10:0);
  assert.equal(reil,precision||visual?0:4);
  assert.equal(papi,visual?4:8);
  update({x:0,y:350/FEET_PER_UNIT,z:-90},.5);
  assert.equal(material.uniforms.pilot.value.y,355);
  assert.equal(material.uniforms.clock.value,.5);
}

for(const count of [2,4]){
  const slopes=papiAiming(count);
  for(const [angle,white] of [[2,0],[3,count/2],[4,count]]){
    const slope=Math.tan(angle*Math.PI/180);
    assert.equal(slopes.filter(p=>slope>p).length,white);
    assert.ok(slopes.slice(0,count-white).every(p=>slope<p)); // red inboard
  }
}
console.log("Radio runway paint, approach lights and PAPI verified on all training fields.");
