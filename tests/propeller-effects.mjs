import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,fit})=>{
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
  assert.equal(await goAround.locator('[aria-pressed=true]').getAttribute('data-v'),"slip");
  await fit(goAround,44);
});
