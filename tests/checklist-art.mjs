// Exercise checklist drawings through the same state transitions as focusCard.
// No browser or network needed. tests/checklists.mjs covers the actual router.
import assert from "node:assert/strict";
import {book,emergencies,scenarios} from "../data/checklists/catalog.js";
import {preflight} from "../data/checklists/preflight.js";
import {normal} from "../data/checklists/normal.js";
import {emergency} from "../data/checklists/emergency.js";
import {illustration,samples} from "../js/viz/checklist-art.js";
import {toeBrakes} from "../js/viz/cockpit-details.js";

const drawings=new Set(), parts=new Set(), rows=new Map();
let choices=0, actions=0, inspections=0;
for(const flow of Object.keys(book).filter(id=>id!=="handprop")){
  for(const panel of ["r","g"])for(const [variant] of scenarios[flow]||[[""]]){
    const g=panel==="g";
    const {groups}=flow==="walk"?{groups:preflight(g)}:
      emergencies.includes(flow)?emergency(flow,g,variant):normal(flow,g,variant==="warm");
    for(const line of groups.flatMap(group=>group.items)){
      const {part,id,task}=line,key=[panel,flow,id,variant].join("/"),base={flow,panel,variant};
      const draw=({checked=false,seen=0,sampled=checked||seen>0,answer="",fault=false}={})=>{
        const art=illustration(line,{...base,checked,seen,sampled,answer,fault});
        assert.doesNotMatch(art,/NaN|undefined|Infinity|\[object /,key);
        if(part==="yoke"||part==="lock"&&id!=="gust")assert.match(art,/<use href="#squawk"/,key);
        drawings.add(art);
        return art;
      };
      parts.add(part);
      rows.set(key,draw);
      const initial=draw();
      if(task?.kind==="set"){
        const views=task.positions.map(answer=>{
          const checked=answer===task.target;
          const picked=draw({answer,checked});
          if(checked)assert.equal(draw({checked}),picked,key+" restored");
          choices++;
          return picked;
        });
        assert.equal(new Set(views).size,views.length,key+" ambiguous positions");
      }
      if(task?.kind==="do"){
        let last=initial;
        for(let seen=1;seen<=task.actions.length;seen++){
          const next=draw({seen,checked:seen===task.actions.length});
          assert.notEqual(last,next,key+" step "+seen+" missing visual feedback");
          last=next;
          actions++;
        }
      }
      if(task?.kind==="inspect"){
        const count=[task.action].flat().length;
        // Gauges must keep their actual indications before and after the read.
        if(part!=="gauges")assert.equal(draw({fault:true}),initial,key+" revealed before inspection");
        for(let seen=1;seen<=count;seen++){
          const view={seen,sampled:seen===count};
          const good=draw(view),bad=draw({...view,fault:true});
          assert.notEqual(good,bad,key+" identical good and bad evidence");
          if(part!=="gauges"){
            assert.notEqual(good,initial,key+" missing normal inspection");
            assert.notEqual(bad,initial,key+" missing discrepancy");
          }
        }
        if(part==="sample"){
          for(const zoom of [-1,...Array.from({length:id==="drains"?3:5},(_,i)=>i)]){
            const cups=samples(line,true,zoom);
            assert.match(cups,/data-cup=/);
            assert.doesNotMatch(cups,/NaN|undefined|Infinity/);
          }
          assert.notEqual(samples(line,false,-1),samples(line,true,-1));
        }
        inspections++;
      }
    }
  }
}
const art=(key,view={})=>{
  const render=rows.get(key)||rows.get(key+"/");
  assert.ok(render,key);
  return render(view);
};
const labels=(key,view)=>[...art(key,view).matchAll(/<text [^>]*>(.*?)<\/text>/g)].map(m=>m[1]).join(" ");
const read={seen:1},bad={...read,fault:true};
// The student's two landing points differ only in station. The bad one
// is beyond the aft limit. Use the tick labels to check the scale.
for(const view of [read,bad]){
  const chart=art("r/walk/load",view);
  const x=n=>Number(chart.match(new RegExp('<text x="([.\\d]+)" [^>]*>'+n+'</text>'))[1]);
  const [a,b]=[...chart.matchAll(/<circle cx="([.\d]+)"/g)].map(m=>Number(m[1]));
  const unit=(x(47.3)-x(44))/3.3;
  assert.equal(a,x(44));
  assert.equal(Math.round(10*(b-a)/unit),view.fault?38:-2);
}
assert.match(labels("r/walk/lamps",read),/L LOW FUEL R L VAC R OIL PRESS VOLTS/);
assert.doesNotMatch(labels("r/runup/lights",bad),/DOOR|LOW VOLTS/);
assert.match(labels("g/runup/lights",bad),/LOW VOLTS/);
assert.doesNotMatch(labels("g/runup/lights",read),/LOW VOLTS|CLEAR/);
assert.match(labels("g/start/bus/cold",read),/M BUS E VOLTS 0.0 24.5 M BATT S AMPS 0 −2 STBY BATT/);
assert.match(labels("g/start/bus/cold",bad),/0.0 21.0/);
assert.match(labels("g/runup/electric"),/M BATT S AMPS \+2 0/);
assert.match(labels("g/lowvolts/check/airborne",read),/24.0 24.0 .*−8 0 LOW VOLTS/);
assert.match(labels("g/runup/nav"),/NAV 1 STBY ACTIVE 116.40 113.40/);
assert.match(labels("g/runup/cdi"),/GPS.*CDI/);
assert.match(labels("g/runup/code"),/XPDR.*ALT/);
assert.match(labels("g/highcharge/com",{seen:2}),/COM1 MIC NAV1/);
assert.match(labels("g/secure/standby"),/ARM OFF TEST/);
assert.match(labels("r/ditching/elt/powered"),/Pointer ELT .*ON AUTO RESET/);
assert.match(labels("g/ditching/elt/powered"),/ME406 ELT .*ON ARM Test\/Reset/);
assert.match(labels("g/preland/ap",{answer:"Off"}),/ROL PIT/);
assert.doesNotMatch(labels("g/runup/fd",{answer:"Off"}),/ROL|PIT/);
assert.match(labels("r/static/calibration"),/Alt KIAS KCAS 60 62 70 68 80 76/);
assert.match(labels("g/static/calibration"),/Normal KIAS Alt KIAS 60 60 70 73 80 82/);
for(const panel of ["r","g"]){
  const key=s=>panel+"/"+s;
  assert.match(labels(key("shortland/speed")),/Choose/);
  assert.match(labels(key("shortland/speed"),{checked:true}),/61/);
  assert.match(labels(key("shortto/retract"),{seen:2}),panel==="g"?/&gt; 60 KIAS/:/≥ 60 KIAS/);
  assert.doesNotMatch(labels(key("shortto/release")),/PARK BRAKE/);
  assert.match(labels(key("shortto/release"),{seen:2,checked:true}),/Released/);
  assert.match(labels(key("runup/release")),/PARK BRAKE/);
  assert.match(labels(key("walk/rtie")),/Tied/);
  assert.match(labels(key("walk/rtie"),{seen:1,checked:true}),/Clear/);
  assert.match(labels(key("secure/outside"),read),/Tied/);
  assert.match(labels(key("secure/outside"),{seen:2,checked:true}),/Nose Tail Wings/);
  assert.match(labels(key("secure/ign"),{checked:true}),/Removed/);
  assert.doesNotMatch(labels(key("efrestart/mix/turning")),/CUTOFF/);
  for(const [line,answer] of [["startfire/start/nostart","Start"],["efrestart/key/turning","Both"]]){
    assert.equal(art(key(line)),art(key(line),{answer}));
  }
}
const normalPedals=toeBrakes(true);
assert.notEqual(normalPedals,toeBrakes(true,true));
assert.notEqual(normalPedals,toeBrakes(true,false,{sinkingLeft:true}));
assert.equal(toeBrakes(false),toeBrakes(false,false,{sinkingLeft:true}));
assert.notEqual(toeBrakes(false),toeBrakes(false,false,{cue:false}));
console.log({rows:rows.size,parts:parts.size,drawings:drawings.size,choices,actions,inspections});
