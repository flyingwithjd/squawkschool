// No DOM or web server. Exercise every edition, start condition and emergency branch.
import assert from "node:assert/strict";
import {book,emergencies,normalPath,alternatives,drills,scenarios,nextPhase} from "../data/checklists/catalog.js";
import {preflight} from "../data/checklists/preflight.js";
import {normal} from "../data/checklists/normal.js";
import {emergency} from "../data/checklists/emergency.js";
const memory=new Map();
globalThis.window=new EventTarget();
globalThis.localStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
const {checklistState,readPhase,writePhase,clearPhase,clearRehearsal,hasFlightProgress,lastPhase,selectedScenario,walkExample,nextWalk}=await import("../js/core/checklists.js");
const {illustration,plan}=await import("../js/viz/checklist-art.js");
const {ventilation}=await import("../js/viz/cockpit-details.js");
for(const [state,caption] of [[true,"Open"],[false,"Closed"],["needed","As needed"],["except","Separate"]]){
  const art=ventilation(state);
  assert.ok(art.includes(">"+caption+"</text>"));
  assert.ok(art.includes("Cabin vents"));
}
for(const [id,part] of [["ltire","tire"],["nosewheel","strut"]]){
  const draw=(sampled,fault)=>illustration({id,part},{sampled,fault});
  assert.equal(draw(false,false),draw(false,true),"Give no answer before inspecting "+id);
  assert.notEqual(draw(true,false),draw(true,true),"Show the actual discrepancy for "+id);
}
const all=[...normalPath,...alternatives.flatMap(([,ids])=>ids),...emergencies];
assert.deepEqual([...all].sort(),Object.keys(book).sort());
assert.equal(normalPath.length,13);
assert.equal(emergencies.length,17);
for(const id of Object.keys(drills))assert.ok(book[id],id);
for(const [index,id] of normalPath.entries())assert.equal(nextPhase(id),normalPath[index+1]??null);
let sheets=0,items=0,decisions=0;
const pieces=new Set();
const data=(id,g,variant)=>id==="walk"?{groups:preflight(g)}:emergencies.includes(id)?emergency(id,g,variant):normal(id,g,variant==="warm");
for(const panel of ["r","g"]){
  for(const id of all.filter(id=>id!=="handprop")){
    for(const [variant] of scenarios[id]||[[""]]){
      const tag=[panel,id,variant].join(" ");
      const sheet=data(id,panel==="g",variant);
      const list=checklistState(sheet.groups);
      assert.ok(list.list.length && sheet.groups.every(g=>g.title&&g.items.length),tag);
      if(id!=="walk")assert.ok(sheet.intro && sheet.page>0,tag);
      if(sheet.follow)assert.ok(book[sheet.follow],tag);
      assert.equal(list.list.length,new Set(list.list.map(r=>r.id)).size,tag);
      sheets++;
      items+=list.list.length;
      const advance=[];
      while(true){
        const line=list.item(),t=line.task;
        const item=tag+" / "+line.id;
        assert.ok(!advance.includes(line.id),item);
        advance.push(line.id);
        assert.match(line.id,/^[a-z][a-z0-9]*$/);
        for(const k of ["name","response","how","why","part"])assert.ok(line[k]?.trim(),item+" "+k);
        pieces.add(line.part);
        if(t?.kind==="do")assert.ok(t.actions.length && t.actions.every(Boolean),item);
        if(t?.kind==="set"){
          assert.equal(t.positions.filter(p=>p===t.target).length,1,item);
          assert.ok(t.positions.length>=2,item);
        }
        if(t?.kind==="inspect"){
          decisions++;
          assert.ok(t.good&&t.bad&&t.reason&&t.action&&t.labels.length===2,item);
          list.sample(true);
          list.mark("done");
          assert.equal(list.done.has(line.id),false,item);
          list.mark("issue");
          list.mark("open");
          assert.equal(list.held.has(line.id),true,item);
          const restored=checklistState(sheet.groups,list.pack(false));
          assert.equal(restored.issues.has(line.id),true,item);
          assert.equal(restored.samples[line.id],true,item);
          list.sample(false);
          assert.equal(list.issues.has(line.id),false,item);
          assert.equal(list.held.has(line.id),true,item);
          assert.equal(list.findings.has(line.id),true,item);
        }
        for(const done of [false,true]){
          const svg=illustration(line,{seen:done?(t?.actions?.length??1):0,checked:done,sampled:done,fault:false,panel,flow:id,variant,answer:""});
          assert.doesNotMatch(svg,/NaN|undefined|\[object |Infinity/,item);
        }
        if(id==="walk")assert.equal((plan(sheet.groups,list).match(/data-station=/g)||[]).length,8);
        list.mark("done");
        if(!list.next())break;
      }
      assert.equal(list.list.length,list.done.size,tag);
      assert.equal(list.held.size,0,tag);
      assert.ok(!readPhase(id,panel,variant),tag);
      writePhase(id,panel,variant,list.pack(true));
      assert.equal(selectedScenario(id,panel),variant);
      assert.equal(readPhase(id,panel).done.length,list.list.length,tag);
    }
  }
}
// Vary subsequent conditions without leaking changes into the original
// cabin rows, or varying an example just by leaving and reopening it.
for(const g of [false,true]){
  const lines=round=>preflight(g,round).flatMap(group=>group.items);
  const inspect=lines(0).filter(l=>l.task?.kind==="inspect").map(l=>l.id);
  const all=new Set();
  let clear=false;
  for(let round=0;round<13;round++){
    const current=lines(round);
    assert.deepEqual(current.map(l=>l.id),lines(0).map(l=>l.id));
    const issues=current.filter(l=>l.task?.fault);
    if(!issues.length)clear=true;
    for(const l of issues)all.add(l.id);
  }
  assert.ok(clear);
  assert.deepEqual([...all].sort(),inspect.sort());
  assert.deepEqual(lines(0).filter(l=>l.task?.fault).map(l=>l.id),["rsump","ltire"]);
}
assert.equal(walkExample("g"),0);
nextWalk("g");
assert.equal(walkExample("g"),1);
assert.equal(walkExample("r"),0);
const flight=checklistState(preflight(false));
for(const row of flight.list){flight.jump(row.id);flight.mark("held")}
assert.equal(flight.next(),false,"several flags must open review rather than cycle");
assert.equal(flight.held.size,flight.list.length);
assert.equal(flight.done.size,0);
for(const g of [false,true]){
  const lines=(id,variant)=>data(id,g,variant).groups.flatMap(x=>x.items);
  assert.ok(lines("walk").filter(l=>l.part==="sample").length===3);
  assert.ok(lines("start","cold").some(l=>l.id==="prime"));
  assert.ok(!lines("start","warm").some(l=>l.id==="prime"));
  assert.match(lines("runup").find(l=>l.id==="mags").how,g?/175 RPM/:/150 RPM/);
  for(const id of ["landing","shortland","efroll"])assert.ok(!lines(id).some(l=>l.part==="brake"));
  for(const id of ["both","mixture","belts"])assert.ok(lines("preland").some(l=>l.id===id));
  assert.ok(lines("startfire","catches").some(l=>l.id==="power"));
  assert.ok(!lines("startfire","nostart").some(l=>l.id==="power"));
  assert.ok(!lines("elfire","isolated").some(l=>l.id==="restore"));
  assert.ok(lines("elfire","needed").some(l=>l.id==="restore"));
}
// Bad backup data must not synthesize completion or attach an inspection
// finding to a line that has no inspection.
const interrupted=flight.pack(false);
for(const bad of [{held:["first","first"]},{held:["oil"],done:["oil"]},
                  {held:[],issues:["oil"]},{held:[null]},{held:["oil"],issues:["oil","oil"]}]){
  writePhase("walk","r","",{...interrupted,...bad});
  assert.equal(readPhase("walk","r"),null);
}
nextWalk("r");
assert.equal(walkExample("r"),0);
const invalid=checklistState(preflight(false),{held:["master"],issues:["master"],done:123});
assert.equal(invalid.issues.size,0);
assert.equal(invalid.held.has("master"),true);
clearRehearsal("r");
assert.equal(readPhase("walk","r"),null);
assert.equal(readPhase("start","r","warm"),null);
assert.equal(readPhase("start","r","cold"),null);
assert.equal(lastPhase("r"),null);
assert.ok(readPhase("walk","g"));
assert.ok(readPhase("startfire","r","nostart"));
assert.ok(readPhase("startfire","r","catches"));
// Each library reset targets the panel and branch on the displayed row,
// even if a different branch is selected in another tab before confirmation.
assert.equal(hasFlightProgress("r"),false);
clearPhase("start","g","cold");
assert.equal(readPhase("start","g","cold"),null);
assert.ok(readPhase("start","g","warm"));
assert.equal(selectedScenario("start","g"),"warm");
clearPhase("startfire","r");
assert.equal(selectedScenario("startfire","r"),"catches");
assert.equal(readPhase("startfire","r"),null);
assert.ok(readPhase("startfire","r","nostart"));
assert.ok(readPhase("startfire","g","catches"));
clearPhase("walk","g");
assert.equal(walkExample("g"),2);
assert.equal(readPhase("walk","g"),null);
assert.equal(hasFlightProgress("g"),true);
writePhase("walk","r","",interrupted);
assert.equal(hasFlightProgress("r"),true);
clearPhase("walk","r");
assert.equal(walkExample("r"),0);
assert.equal(lastPhase("r"),null);
assert.equal(hasFlightProgress("r"),false);
console.log({sheets,items,decisions,illustrations:pieces.size});
