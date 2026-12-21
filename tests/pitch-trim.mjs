import assert from "node:assert/strict";
import {levelTrim,airplaneWeight,gustResponse} from "../js/viz/pitch-trim.js";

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
    assert.equal(gustResponse(v,0),8);
    assert.equal(gustResponse(v,12),0);
    assert.ok(gustResponse(v,Math.PI/(3.2-v))<0);
  }
}
assert.equal(levelTrim(0).station,35);
assert.equal(levelTrim(1).station,47.3);
console.log("All 116 load settings balance about the CG. Gust response stays inside the envelope.");
