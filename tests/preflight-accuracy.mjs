// 172SIM Rev 5 vs 172SPHBUS-04. Guard the distinctions that are easy to
// lose when reusing a procedure on a second panel. PDF pages match catalog.js.
import assert from "node:assert/strict";
import {normal} from "../data/checklists/normal.js";
import {preflight} from "../data/checklists/preflight.js";
import {pitotLayout} from "../js/viz/pitot3d.js";
import {practicePlan} from "../js/viz/practice-controls.js";
import {panelState,practiceState} from "../js/viz/flow-panel.js";
import {closeupKey} from "../js/viz/flow-details.js";

const rows=groups=>Object.fromEntries(groups.flatMap(group=>group.items.map(r=>[r.id,r])));
const numbers=text=>text.replaceAll(",","").match(/\d+(?:\.\d+)?/g).map(Number);
const ordered=(lines,...ids)=>assert.deepEqual(Object.keys(lines).filter(key=>ids.includes(key)),ids);
const {mastX,z}=pitotLayout();
for(const g of [false,true]){
  const sheet=(id,warm=false)=>rows(normal(id,g,warm).groups);
  const walk=rows(preflight(g));
  // Project the same left-wing probe as tools/render-skyhawk.mjs.
  const [x,y]=walk.pitot.at;
  assert.ok(Math.hypot(x-(180+7.9*z),y-(126-7.9*(5.565+mastX)))<4);
  assert.deepEqual(walk.heat.at,walk.pitot.at);
  ordered(walk,"pitot","master","heat","dark");
  const [weight,arm,burn,landingWeight,cg]=numbers(walk.load.task.good);
  assert.equal(landingWeight,weight-burn);
  assert.equal(cg,+((weight*arm-burn*48)/landingWeight).toFixed(1));
  assert.ok(cg<arm&&arm<=47.3);
  assert.equal(numbers(walk.load.task.bad).at(-1),47.3+0.5);
  assert.deepEqual(["rsump","drains","lsump"].map(id=>numbers(walk[id].task.action)[0]),[5,3,5]);
  for(const side of ["l","r"]){
    const {task,at}=walk[side+"level"];
    assert.deepEqual(at,walk[side+"cap"].at);
    for(const result of ["good","bad"]){
      const [visual,indicated,planned]=numbers(task[result]);
      assert.equal(visual>=planned&&visual===indicated,result==="good");
      if(result==="bad")assert.deepEqual(numbers(task.reason),[planned-visual,indicated-visual]);
    }
  }

  const start=sheet("start"),warm=sheet("start",true);
  ordered(start,"cut","beacon","pump","prime","pumpoff","crank","rich","oil","av");
  assert.deepEqual(Object.keys(start).filter(id=>!warm[id]),["pump","prime","pumpoff"]);
  ordered(warm,"cut","beacon","skip","crank","rich","oil","av");
  for(const lines of [start,warm]){
    if(g)ordered(lines,"standby","bus","master","oil","charge","av");
    else ordered(lines,"master","oil","av","up");
  }

  const run=sheet("runup"),limit=g?175:150;
  if(g)ordered(run,"engage","override","disconnect","fd","trim","rpm");
  const [rpm,single,spread]=numbers(run.mags.how);
  assert.deepEqual([rpm,single,spread],[1800,limit,50]);
  for(const result of ["good","bad"]){
    const [r,l,recovery]=numbers(run.mags.task[result]);
    assert.equal(recovery,rpm);
    // The fault only exceeds the difference limit. Both individual drops pass.
    assert.ok([r,l].every(v=>rpm-v>0&&rpm-v<=single));
    assert.equal(Math.abs(r-l)<=spread,result==="good");
    if(result==="bad")assert.deepEqual(numbers(run.mags.task.reason),[rpm-r,rpm-l,Math.abs(r-l),spread]);
  }
  assert.deepEqual(numbers(run.vac.how),[4.5,5.5]);
  assert.match(run.electric.how,g?/27–29 volts/:/3–5 seconds/);

  const takeoff=sheet("takeoff"),short=sheet("shortto"),go=sheet("goaround");
  assert.match(takeoff.mix.how,g?/pressure altitude/:/elevation/);
  assert.equal(takeoff.rotate.task.target,"55");
  assert.equal(takeoff.speed.task.target,"75");
  ordered(short,"brakes","max","release","rotate","speed","retract");
  assert.equal(short.speed.task.target,"56");
  assert.match(short.retract.how,g?/above 60 KIAS/:/at least 60 KIAS/);
  assert.equal(sheet("shortland").speed.task.target,"61");
  assert.equal(sheet("landing").speed.task.target,"65");
  ordered(go,"max","first","speed","second","retract");
  assert.deepEqual([go.first,go.speed,go.second].map(r=>r.task.target),["20°","60","10°"]);
  assert.match(go.retract.how,/clear.*safe altitude.*65 KIAS/i);
  assert.deepEqual(numbers(sheet("cruise").power.why),[2550,61,8.5,2000,64,9.0]);
  assert.deepEqual(["start","runup","shortto","shortland","goaround"].map(id=>normal(id,g).page),
    g?[132,135,138,141,142]:[88,91,92,93,93]);
  if(g)assert.deepEqual(sheet("secure").standby.task.positions,["Off","Arm"]);

  // Keep cockpit Practice, the illustrated Learn example and a restored
  // session consistent with the source configuration for the next check.
  const valid=(action,state)=>practicePlan(action,g)[0].ok(state);
  const landing=panelState("landing",g,[{c:"flp",action:"landingFlaps"}]);
  assert.equal(landing.ias,+sheet("landing").speed.task.target);
  assert.ok(valid("landingFlaps",landing));
  assert.equal(valid("landingFlaps",{flaps:20}),!g);
  assert.ok(valid("landingFlaps",{flaps:30}));
  const cruise=panelState("cruise",g,[{c:"thr",action:"cruise"}]);
  assert.equal(cruise.baro,2992);
  assert.equal(cruise.altitude,4000);
  assert.equal(cruise.throttle,numbers(sheet("cruise").power.task.target)[0]);
  assert.ok(valid("cruise",cruise));
  assert.ok(!valid("cruise",{throttle:2700}));
  const descent=practiceState("descent",panelState("descent",g,[]),{},new Set());
  assert.ok(!valid("enrich",descent));
  assert.ok(valid("enrich",{throttle:1700,mixture:85}));
  assert.ok(valid("enrich",{throttle:800,mixture:100}));
  assert.equal(valid("enrich",{throttle:800,mixture:85}),g);
  for(const flow of ["landing","afterland"]){
    assert.equal(closeupKey("pedals",{},flow),"pedals");
    assert.equal(panelState(flow,g,[]).brake,false);
  }
}
console.log("Both 172S panels verified from walk-around through go-around");
