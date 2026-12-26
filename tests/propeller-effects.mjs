import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,fit,p})=>{
  const root=await open("gl3/left",".viz.prop-effects");
  const image=root.getByRole("img");
  for(const [key,control,pairs] of [
    ["slip","Power",[[20,"Tail right"],[100,"Nose left"]]],
    ["torque","Power",[[10,"rolls left"],[100,"clockwise"]]],
    ["pf","Axis above airflow",[[15,"More thrust"],[0,"balanced"]]],
    ["gyro","Tail motion",[[10,"yaws left"],[0,"No gyroscopic yaw"],[-10,"yaws right"]]]
  ]) {
    await press(root.locator("[data-v="+key+"]"));
    assert.equal(await root.getByRole("slider").count(),1);
    for(const [n,cue] of pairs){
      const prev=await image.innerHTML();
      await root.getByRole("slider",{name:control}).fill(String(n));
      assert.ok((await image.textContent()).includes(cue),cue);
      assert.notEqual(await image.innerHTML(),prev);
      assert.ok(await image.getAttribute("aria-label"));
      await fit(root,44);
    }
  }
  const goAround=await open("fl4/exec",".viz.prop-effects");
  assert.equal(await goAround.locator('[aria-pressed=true]:visible').getAttribute('data-v'),"slip");
  await fit(goAround,44);
  const pitch=goAround.locator("[data-v=trim]");
  await press(pitch);
  const chart=goAround.getByRole("img");
  assert.match(await chart.getAttribute("aria-label"),/nose swings/i);
  assert.match(await chart.textContent(),/Power added/);
  assert.equal(await goAround.getByRole("slider").count(),0);
  await press(goAround.locator("[data-v=hold]"));
  await goAround.getByText("Forward pressure limits the rise",{exact:true}).waitFor();
  await fit(goAround,44);
  await press(goAround.locator("[data-v=free]"));
  await press(goAround.locator("[data-v=slip]"));
  assert.equal(await goAround.getByRole("slider").count(),1);
  assert.match(await chart.textContent(),/Tail right/);
  await p.goto(new URL(process.env.BASE||"http://127.0.0.1:8765").origin+"/teach/fl4/exec");
  const teaching=p.locator(".teaching .prop-effects");
  await teaching.waitFor();
  assert.equal(await teaching.locator("[data-v=trim]").getAttribute("aria-pressed"),"true");
  await fit(teaching,44);
});
