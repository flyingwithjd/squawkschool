import assert from "node:assert/strict";
import {tapeY,tapeMarks,climbPointerY,airspeedAngle,tachAngle} from "../js/viz/dial-scales.js";

for(const [v,delta,min] of [[20,10,20],[68,10,20],[70,10,20],[162,10,20],[-275,100],[1515,100],[11375,100]]){
  const ticks=tapeMarks(v,delta,min);
  assert.ok(ticks.length>=5);
  for(const [i,m] of ticks.entries()){
    assert.equal(m.value%(delta/2)===0,true);
    assert.equal(m.major,m.value%delta===0);
    if(min!=null)assert.ok(m.value>=min);
    assert.equal(m.y,tapeY(v,m.value,delta));
    if(i)assert.ok(m.y<ticks[i-1].y);
  }
}
assert.equal(tapeY(68,70,10),tapeY(1080,1100,100));
assert.ok(tapeY(68,70,10)<tapeY(70,70,10));
assert.equal(tapeY(70,70,10),tapeY(3400,3400,100));
assert.deepEqual(tapeMarks(68,10,20).filter(t=>t.major).map(t=>t.value),[40,50,60,70,80,90]);
assert.ok(climbPointerY(500)<climbPointerY(0));
assert.ok(climbPointerY(-500)>climbPointerY(0));
for(const dir of [1,-1])assert.equal(climbPointerY(dir*2000),climbPointerY(dir*3500));
assert.equal(airspeedAngle(30),-150);
assert.equal(airspeedAngle(180),150);
assert.equal(airspeedAngle(68),airspeedAngle(70)-4);
assert.equal(tachAngle(1750),0);
console.log("Round and glass scales agree on step, center, scrolling direction and range.");
