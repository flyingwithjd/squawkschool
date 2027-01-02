// Each case begins with the airplane and situation the student was asked about.
import assert from "node:assert/strict";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";

await diagramTest(async({p,open,press})=>{
  const active=p.locator(".sec [data-viz]:visible").first();
  const button=(name,on=true)=>active.getByRole("button",{name,exact:true,pressed:on});
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1"))?.lessons?.gl9?.views?.systems);
  const selected=async name=>{
    await button(name).waitFor();
    assert.equal(await button(name).getAttribute("aria-pressed"),"true");
  };
  const lessonFromExample=async url=>{
    await navigateSchool(p,"/teach/"+url);
    const link=p.locator(".teach-links a").first();
    await p.locator(".teaching [data-viz]:visible").first().waitFor();
    await press(link);
    await active.waitFor();
  };
  await open("gl9/fire",".sec [data-viz]");
  await selected("Panel");
  await press(button("Cowling",false));
  await selected("Cowling");
  await lessonFromExample("gl9/fire");
  await selected("Panel");

  // A half-finished example should remain in the student's ordinary lesson.
  await open("gl9/systems/view/2",".sec .worked-choice");
  await selected("Both screens");
  await press(button("Blank screen",false));
  await selected("Blank screen");
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem("ppg.v1"))?.lessons?.gl9?.views?.systems?.worked?.current===0);
  const before=await saved();
  await lessonFromExample("gl9/systems/2");
  await selected("Both screens");
  await press(active.getByRole("button",{name:"Show reasoning"}));
  await active.locator(".worked-reason").waitFor();
  assert.deepEqual(await saved(),before);
  await open("gl9/systems/view/2",".sec .worked-choice");
  await selected("Blank screen");
  assert.equal(await active.locator(".worked-reason:visible").count(),0);

  for(const [key,name] of [["gl4/row","Converging"],["gl9/systems/view/1","Static source"],
    ["gl16/risk","Charts"],["gl3/load","60°"],["gl16/p5","45 min"],["fl7/what","From left"],["gl8/metar","1253Z"]]){
    await open(key,".sec [data-viz]:visible");
    await selected(name);
  }
  await press(button("1353Z",false));
  await selected("1353Z");
  // The lesson gives the learner a baseline to change. Opening the
  // instructor’s example should put them straight into the changed case.
  for(const [key,baseline,example] of [["gl2/gyro","All working","Vacuum failure"]]){
    await open(key,".sec [data-viz]:visible");
    await selected(baseline);
    await lessonFromExample(key);
    await selected(example);
  }
  await lessonFromExample("gl4/dir");
  await selected("Right");
  await selected("Downwind");
  await lessonFromExample("gl15/poslights");
  assert.equal(await active.locator('input[type="range"]').first().inputValue(),"180");
  await lessonFromExample("gl14/plan/2");
  await selected("30 NM example");
},{widths:"390,1366"});
