import assert from "node:assert/strict";
import {levelTrim,airplaneWeight,gustResponse,gustEnd,gustPeak,gustWindow} from "../js/viz/pitch-trim.js";

let earlier=Infinity;
for(let step=0;step<=115;step++) {
  const v=step/100;
  const {wing,down,wingArm,tailArm,outside}=levelTrim(v);
  assert.ok(Math.abs(wing-down-airplaneWeight)<1e-8);
  assert.ok(Math.abs(wing*wingArm-down*tailArm)<1e-8);
  assert.ok(down>0 && down<earlier);
  earlier=down;
  assert.equal(outside,step>100);
  if(outside) assert.equal(gustResponse(v,0),null);
  else {
    assert.equal(gustResponse(v,0),0);
    assert.equal(gustResponse(v,gustPeak/2),4);
    assert.equal(gustResponse(v,gustPeak),8);
    assert.ok(gustEnd(v)<=gustWindow);
    assert.equal(gustResponse(v,gustEnd(v)),0);
    assert.equal(gustResponse(v,12),0);
    let prev=0,sign=1,crossings=0;
    for(let frame=0;frame<=gustWindow*60;frame++){
      const pitch=gustResponse(v,frame/60);
      assert.ok(Math.abs(pitch-prev)<.32 && Math.abs(pitch)<=8);
      if(sign*pitch<0){sign*=-1;crossings++;}
      prev=pitch;
    }
    assert.ok(crossings>=3);
  }
}
assert.ok(gustResponse(0,1.5)<0 && gustResponse(1,1.5)>0);
assert.ok(Math.abs(gustResponse(0,3.6))<Math.abs(gustResponse(1,3.6)));
assert.equal(levelTrim(0).station,35);
assert.equal(levelTrim(1).station,47.3);
console.log("All 116 load settings balance about the CG. Gust response stays inside the envelope.");
