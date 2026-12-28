// Manual comparison points for the two *specific* 172S books in catalog.js.
// These are PDF page numbers. The printed section starts at 3-1 on PDFs 53 and 81.
import assert from "node:assert/strict";
import {emergencies,scenarios} from "../data/checklists/catalog.js";
import {emergency} from "../data/checklists/emergency.js";
import {exercises} from "../data/emergency-steps.js";

const pages={
  efroll:[56,86],efafter:[56,86],efrestart:[57,87],efforced:[57,88],precaution:[58,88],ditching:[58,89],
  startfire:[59,90],efire:[59,91],elfire:[60,91],cabinfire:[60,92],wingfire:[61,93],ice:[61,94],
  static:[62,95],flatmain:[62,96],flatnose:[62,96],highcharge:[63,97],lowvolts:[63,99]
};
assert.deepEqual(Object.keys(pages).sort(),[...emergencies].sort());
const ids=lines=>lines.map(l=>l.id).join(" ");
let sheets=0,lines=0;
for(const g of [false,true]){
  const sheet=(key,variant)=>emergency(key,g,variant);
  const rows=(key,variant)=>sheet(key,variant).groups.flatMap(s=>s.items);
  const item=(key,id,variant)=>rows(key,variant).find(l=>l.id===id);
  const target=(key,id,variant)=>item(key,id,variant).task.target;
  // Bold immediate actions. Some rows combine consecutive controls.
  const inside=g?"standby master vents heat extinguisher":"master vents extinguisher";
  const bold={
    efroll:"idle brakes",efafter:"speed",efrestart:"glide valve both pump mix",
    startfire:"start",efire:"cut shut pump master",elfire:inside,cabinfire:inside,
    wingfire:"lights nav strobe heat",ice:"heat exit defrost",static:"static"
  };
  for(const key of emergencies)for(const [variant] of scenarios[key]||[[""]]){
    const s=sheet(key,variant),tag=[g?"G1000":"Round",key,variant].join(" ");
    assert.equal(s.page,pages[key][Number(g)],tag);
    const immediate=s.groups.filter(v=>["Immediate actions","No start · immediate"].includes(v.title)).flatMap(v=>v.items);
    const failed=variant==="nostart"?" open cut continue shut pump"+(g?" key standby master":""):"";
    assert.equal(ids(immediate),(bold[key]||"")+failed,tag);
    const all=rows(key,variant);
    for(const row of all.filter(l=>l.id==="standby")){
      assert.ok(g,tag);
      assert.equal(row.task.target,"Off",tag);
      assert.deepEqual(row.task.positions,["Off","Arm"],tag);
    }
    sheets++;
    lines+=all.length;
  }

  assert.equal(target("efafter","speed","clean"),"70");
  assert.equal(target("efafter","speed","extended"),"65");
  for(const [variant,position] of [["turning","Both"],["stopped","Start"]]){
    assert.equal(target("efrestart","glide",variant),"68");
    assert.equal(target("efrestart","key",variant),position);
    assert.match(item("efrestart","off",variant).how,/zero.*back ON/i);
    assert.equal(sheet("efrestart",variant).follow,"efforced");
  }
  assert.equal(target("efforced","speed"),"70");
  for(const key of g?["standby","master"]:["master"]){
    assert.match(item("efforced",key).how,/landing is assured/i);
    assert.match(exercises.forced.steps(g).find(l=>l.key===(key==="standby"?"stby":key)).action,/assured/i);
  }
  assert.equal(ids(rows("precaution")),g?
    "upright restraints speed pass field full final standby master open attitude cut key stop":
    "upright restraints speed pass field loads full final master open attitude key stop");
  assert.equal(target("precaution","pass"),"20°");
  assert.equal(target("ditching","speed","powered"),"55");
  assert.equal(target("ditching","glide","glide"),"70");
  assert.equal(item("ditching","speed","glide"),undefined);
  assert.equal(target("startfire","power","catches"),"1,800");
  assert.equal(ids(sheet("startfire","nostart").groups.at(-1).items),g?
    "secure release obtain evac fire damage":"extinguisher master key release evac fire damage");
  assert.equal(target("efire","speed"),"100");
  assert.equal(item("efire","standby"),undefined);
  assert.equal(sheet("efire").follow,"efforced");
  const isolated=ids(rows("elfire","isolated"));
  assert.equal(isolated,inside+" av switches ventilate land");
  // The breaker inspection comes on opposite sides of master ON in these books.
  assert.equal(ids(rows("elfire","needed")),inside+" av switches ventilate "+
    (g?"breakers restore arm buses":"restore breakers radios restav one")+" land");
  assert.match(item("elfire","breakers","needed").how,/do not reset/i);
  assert.equal(ids(rows("static")),g?"static air heat calibration":"static calibration");
  // Figure 5-1 sheet 2 gives different quantities in the two manuals.
  assert.match(item("static","calibration").how,g?/70 KIAS.*73 ALT KIAS/:/70 KIAS.*68 KCAS/);
  assert.equal(target("flatmain","good"),"Right");
  assert.equal(target("ice","up"),"Up");
  const conserve=g?"bus1 heat lights power com bus2 end":"loads end";
  assert.equal(ids(rows("highcharge")),"alt "+conserve);
  assert.equal(ids(rows("lowvolts","taxi")),"throttle result");
  assert.equal(ids(rows("lowvolts","airborne")),(g?"first field on check alt ":"av field master on check avon alt ")+conserve);
  assert.match(item("lowvolts","field","airborne").name,g?/ALT FIELD/:/ALT FLD/);
  if(g)for(const id of ["highcharge","lowvolts"]){
    assert.match(item(id,"bus2","airborne").how,/keep BUS 2 on in clouds/i);
  }
}
console.log({sheets,lines});
