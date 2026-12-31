import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,p,press,fit})=>{
  const f=await open("gl3/plan/view/2",".viz.wing-stall");
  const range=f.getByRole("slider",{name:"Root angle of attack"});
  const svg=f.locator("svg.full");
  const chip=n=>f.getByRole("button",{name:`Tip ${n}° lower`,exact:true});
  const flow=a=>a>16?"separated":a===16?"at peak":"attached";
  const check=async(root,twist)=>{
    const tip=root-twist;
    assert.ok((await svg.getAttribute("aria-label")).startsWith(
      `Root ${root}°, ${flow(root)}. Tip ${tip}°, ${flow(tip)}.`));
    assert.equal(await chip(twist).getAttribute("aria-pressed"),"true");
    const expected=tip>16?"Both sections stalled":tip===16?"The tip is at the peak":
      root>16?"The root stalls first":root===16?"The root is at the peak":"Flow attached";
    assert.ok((await f.locator("p[aria-live]").innerText()).startsWith(expected));
    await fit(f,44);
  };
  await check(17,3);
  const canvas=f.locator(".flight-scene");
  const picture=()=>canvas.evaluate(c=>c.toDataURL());
  const timeline=f.getByRole("slider",{name:"Animation progress"});
  await timeline.fill("240");
  const initial=await picture();
  await press(f.getByRole("button",{name:"From tip",exact:true}));
  const tipImage=await picture();
  assert.ok(initial!==tipImage);
  await press(chip(1));
  assert.ok(tipImage!==await picture());
  assert.match(await canvas.getAttribute("aria-label"),/Tip 16°, at peak/);
  await press(f.getByRole("button",{name:"Above",exact:true}));
  const plan=await picture();
  await press(f.getByRole("button",{name:"Step forward"}));
  assert.ok(plan!==await picture());
  await press(f.locator(".flight-diagram"));
  assert.ok(await svg.isVisible() && await canvas.isHidden());
  await fit(f,44);
  await press(f.getByRole("button",{name:"Quarter",exact:true}));
  assert.ok(await svg.isHidden() && await canvas.isVisible());
  for(const twist of [3,1]){
    await press(chip(twist));
    for(let root=10;root<=20;root++){
      await range.fill(String(root));
      await check(root,twist);
    }
  }
  await range.fill("17");
  const tabs=p.locator(".switch-lesson-view button");
  await press(tabs.getByText("Span and chord"));
  await f.waitFor({state:"hidden"});
  await press(tabs.getByText("Stall pattern"));
  await check(17,1);
  await p.goto(new URL(process.env.BASE||"http://127.0.0.1:8765").origin+"/teach/gl3/plan/2");
  await p.locator(".teach-reveal").first().waitFor();
  await check(17,3);
});
