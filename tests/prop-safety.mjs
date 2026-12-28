// The pre-start decision is part of the ignition item, including scoring.
// Run against a local preview. WEBKIT=1 and MOTION=1 exercise the other paths.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {normal} from "../data/checklists/normal.js";
import {DRILLS} from "../js/viz/normal-drills.js";
import {panelState} from "../js/viz/flow-panel.js";
import {practicePlan} from "../js/viz/practice-controls.js";

const parking=normal("secure",true).groups[0].items;
assert.deepEqual(parking.slice(0,3).map(i=>i.id),["park","taxi","idle"]);
assert.deepEqual(DRILLS.secure.steps.slice(0,3),["Parking brake: SET","Taxi light: OFF","Throttle: IDLE"]);
assert.ok(!DRILLS.secure.r.some(t=>t.includes("Taxi light")));
const taxiOff={c:"taxi",action:"taxiOff"};
const [plan]=practicePlan(taxiOff.action,true);
assert.equal(plan.ok(panelState("secure",true,[])),false);
assert.equal(plan.ok(panelState("secure",true,[taxiOff])),true);
const startItems=normal("start",true).groups.flatMap(group=>group.items);
const oil=startItems.find(item=>item.id==="oil");
assert.match(oil.how,/start rising within 30 seconds.*minute in very cold weather.*green band in 30–60 seconds/);
assert.match(startItems.find(item=>item.id==="nav").how,/on before engine start.*still on/);

await diagramTest(async({p,open,press,fit})=>{
  const root=await open("gl1/ground",".sf-deck");
  const get=q=>root.locator(q);
  const action=name=>get('.sf-ramp [data-action="'+name+'"]');
  const chip=name=>press(get('[data-v="'+name+'"]'));
  const step=async n=>assert.ok((await get(".sf-card .label").innerText()).toLowerCase().startsWith("step "+n+" of "));
  const saved=()=>p.evaluate(async()=>{
    const tag=document.querySelector('meta[name="build"]').content;
    const {lessonState}=await import("/js/core/store.js?v="+tag);
    return lessonState("gl1").views.ground.startflow;
  });
  async function blocked(stage){
    assert.ok(await get('.sf-ramp[data-ramp="'+stage+'"]').isVisible());
    assert.match(await get(".sf-cue").innerText(),/Key OFF · 0 RPM/);
    assert.ok(await get(".sf-sw").isHidden());
    assert.ok(await get(".sf-sw").evaluate(el=>el.inert));
    assert.equal(await root.getByRole("slider",{name:"Ignition"}).count(),0);
    assert.equal(await action("call").count(),Number(stage==="call"));
    await fit(get(".sf-wrap"));
  }
  await chip("g");await chip("warm");
  await press(root.getByRole("button",{name:"Go to Start",exact:true}));
  await step(8);
  await blocked("visitor");
  assert.match(await get(".sf-ramp svg").getAttribute("aria-label"),/visitor.*stationary propeller/);
  assert.equal(await get(".sf-walker").evaluate(walker=>getComputedStyle(walker).animationName),
    process.env.MOTION?"sf-arrive":"none");
  await press(action("start"));await blocked("visitor");
  assert.match(await get(".sf-ramp [role=alert]").innerText(),/Keep the key OFF.*toward the propeller/);
  assert.equal((await saved()).retry,false,"Learn never scores an error");
  await press(action("hold"));await blocked("scan");
  const scan=get(".sf-ramp svg");
  const box=await scan.boundingBox();
  await scan.click({position:{x:box.width*.83,y:box.height/2}});
  await blocked("scan");
  assert.equal(await action("tail").getAttribute("aria-pressed"),"true");
  assert.equal(await action("nose").getAttribute("aria-pressed"),"false");
  await press(action("tail"));await blocked("scan");
  await press(action("nose"));await blocked("call");
  await press(action("call"));
  await step(8);
  assert.ok(await get('.sf-operate input[aria-label="Ignition"]').isVisible());
  assert.match(await get(".sf-chk").innerText(),/brakes.*throttle/);
  // Returning to a saved key prompt requires another look outside.
  await p.reload();await get(".sf-ramp").waitFor();
  await blocked("visitor");
  await action("hold").press("Enter");
  const focused=()=>p.evaluate(()=>document.activeElement.dataset.action);
  assert.equal(await focused(),"nose");
  await p.keyboard.press("Space");assert.equal(await focused(),"tail");
  await p.keyboard.press("Enter");assert.equal(await focused(),"call");
  await p.keyboard.press("Enter");
  const slider=get(".sf-operate input");
  assert.ok(await slider.evaluate(el=>el===document.activeElement));
  assert.equal(await slider.getAttribute("aria-valuetext"),"OFF");
  await slider.press("End");await step(9);
  await press(get(".sf-btns .ghost"));await blocked("visitor");
  await press(get(".sf-btns .ghost"));await step(7);
  assert.equal(await get(".sf-ramp").count(),0);
  await press(get(".sf-goal-option"));await press(get(".sf-check"));
  await blocked("visitor");
  await chip("practice");
  await step(1);
  assert.equal(await get(".sf-ramp").count(),0);

  // Resume immediately before cranking, then retry after a reload. Two
  // incorrect calls must count as just one missed ignition item.
  await p.evaluate(async()=>{
    const tag=document.querySelector('meta[name="build"]').content;
    const {lessonState,save}=await import("/js/core/store.js?v="+tag);
    Object.assign(lessonState("gl1").views.ground.startflow,{step:7});
    save(true);
  });
  await p.reload();await get(".sf-ramp").waitFor();
  await blocked("visitor");
  await press(action("start"));await press(action("start"));
  await blocked("visitor");
  assert.equal((await saved()).retry,true);
  await press(action("hold"));await press(action("nose"));
  await p.reload();await get(".sf-ramp").waitFor();
  await blocked("visitor");
  for(const name of ["hold","nose","tail","call"])await press(action(name));
  await step(8);
  assert.equal((await saved()).step,7);
  await get('.sf-panel [data-id="key"]').press("Enter");
  await slider.press("End");
  await step(9);
  assert.deepEqual((await saved()).missed,[7]);
  await get('.sf-panel [data-id="mix"]').press("Enter");
  await slider.press("End");await press(get(".sf-check"));
  await step(10);
  await get('.sf-panel [data-id="oil"]').press("Enter");
  assert.match(await get(".sf-note").innerText(),/30 seconds in warm weather.*green band in 30–60 seconds/);

  await open("fw1/sec",".sf-deck");
  for(const panel of ["g","r"]){
    await chip(panel);
    await press(get(".sf-goal-option"));await press(get(".sf-check"));
    if(panel==="g"){
      await step(2);
      assert.match(await get(".sf-item").innerText(),/Taxi light: OFF/);
      await press(get(".sf-check"));await step(2);
      assert.match(await get(".sf-setting-error").innerText(),/Taxi is at On/);
      await press(get(".sf-goal-option"));await press(get(".sf-check"));
      await step(3);
      assert.match(await get(".sf-item").innerText(),/Throttle: IDLE/);
      await slider.press("Home");await press(get(".sf-check"));
    }
    assert.equal(await get(".sf-ramp").count(),0);
    assert.match(await get(".sf-item").innerText(),/Electrical equipment: OFF/);
    assert.equal(await root.getByRole("group",{name:"Taxi"}).getByRole("button",{pressed:true}).innerText(),"Off");
  }
  // The old G1000 drill did not have the taxi-light item. Restoring one
  // must not assign a throttle miss to the new switch or award free credit.
  const old=await p.evaluate(async()=>{
    const tag=document.querySelector('meta[name="build"]').content;
    const {mount}=await import("/js/viz/startflow.js?v="+tag);
    const host=document.createElement("div");
    document.body.append(host);
    const resume={flow:"secure",mode:"practice",panel:"g",step:9,total:10,warm:false,retry:false,missed:[1]};
    const records=[];
    const trainer=mount(host,{flow:"secure",resume,onProgress:x=>records.push(x)});
    try{
      host.querySelector('.sf-extras [data-id="fsel"]').click();
      host.querySelector(".sf-rocker button").click();
      host.querySelector(".sf-check").click();
      const result=host.querySelector(".sf-card").innerText;
      host.querySelector(".sf-btns .pri").click();
      return {result,records};
    }finally{trainer.destroy();host.remove()}
  });
  assert.match(old.result,/9 of 10 first try/i);
  assert.match(old.result,/Missed: Throttle/);
  assert.equal(old.records[0].total,10);
  assert.equal(old.records.at(-1).total,11);
});
