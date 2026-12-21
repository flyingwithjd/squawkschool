// Stage work should lead to a practice task a learner can keep or change.
import {diagramTest} from "./viz-driver.mjs";
import assert from "node:assert/strict";

const groups = {
  fl7:["fl6/rect","fl4/dec","gl2/ignition","fl4/exec"],
  gl6:["gl5/wbgraph","gl5/tochart","gl5/shift"],
  gl12:["gl8/taf","gl10/wx","gl12/how"],
  gl18:["gl14/calc","gl15/apt","gl14/lost"]
};
await diagramTest(async ({p,press,open,fit})=>{
  const state = () => p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")));
  for (const [id,keys] of Object.entries(groups)) {
    const box = await open(id+"/wrap",".practice-goals");
    await press(box.locator("summary"));
    const buttons = box.locator(".goal-picks button");
    assert.equal(await buttons.count(),keys.length);
    for (const [i,key] of keys.entries()) {
      await press(buttons.nth(i));
      await fit(box);
      assert.equal(await buttons.nth(i).getAttribute("aria-pressed"),"true");
      assert.equal(await box.locator(":scope > a").getAttribute("href"),"#/lesson/"+key);
      assert.ok((await box.locator("p").textContent()).length>35);
    }
    const before = (await state()).studyPlan?.length || 0;
    const action = box.locator("button.btn");
    await press(action);
    const editor = box.locator("dialog");
    await editor.waitFor();
    await fit(editor);
    const [unit,section] = keys.at(-1).split("/");
    assert.equal(await editor.locator("select").first().inputValue(),unit);
    assert.equal(await editor.locator("select").last().inputValue(),section);
    assert.equal(await editor.locator("textarea").first().inputValue(),await box.locator("p").textContent());
    await press(editor.locator("button.ghost"));
    await editor.waitFor({state:"detached"});
    assert.equal((await state()).studyPlan?.length || 0,before);
    await press(action);
    const goal = "Ask about "+id;
    await editor.locator("textarea").first().fill(goal);
    await press(editor.locator("button[type=submit]"));
    await editor.waitFor({state:"detached"});
    await box.locator(".lesson-plan a").waitFor();
    const entries = (await state()).studyPlan;
    assert.equal(entries.length,before+1);
    assert.equal(entries[0].key,keys.at(-1));
    assert.equal(entries[0].next,goal);
    assert.deepEqual((await state()).items,{});
    assert.deepEqual((await state()).lessons[id].read,[]);
  }
  await p.evaluate(()=>{
    const data=JSON.parse(localStorage.getItem("ppg.v1"));
    data.blind={"fl4-13":{done:false,n:1,conf:"sure",ts:Date.now()}};
    localStorage.setItem("ppg.v1",JSON.stringify(data));
  });
  await p.reload();
  await p.locator(".practice-goals").waitFor();
  const target=await open("fl7/wrap",".practice-goals");
  await press(target.locator("summary"));
  assert.equal(await target.locator(".goal-picks button").first().textContent(),"Turn onto final");
  assert.match(await target.locator(":scope > a").textContent(),/Blind spot/);
  assert.equal((await state()).studyPlan.length,4);
});
