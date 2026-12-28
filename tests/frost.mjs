import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

// Inspect a single wing in a changing light. Showing the cold patch in a
// related answer should leave the original wing in the state the reader chose.
await diagramTest(async ({p,open,press,fit})=>{
  const root=await open("gl2/icing/view/3/",'[data-viz="frost"] figure');
  const check=async (wing,choice,labels,description)=>{
    const selected=wing.locator('button[aria-pressed="true"]');
    assert.equal(await selected.innerText(),choice);
    const detail=wing.locator("svg[role=img]").first();
    assert.match(await detail.getAttribute("aria-label"),description);
    for(const label of labels)assert.ok((await detail.textContent()).includes(label),label);
    await fit(wing);
  };
  const shaded=wing=>check(wing,"Shaded root",["−2 °C","Frost crystals","Flow separates"],/earlier/);
  await check(root,"Sunlit tip",["+4 °C","Smooth metal"],/sunlit/);
  const spot=()=>root.locator("svg").first().innerHTML();
  const tip=await spot();
  await press(root.getByRole("button",{name:"Shaded root"}));
  await shaded(root);
  const shade=await spot();
  assert.notEqual(tip,shade);
  await press(root.getByRole("button",{name:"Recheck"}));
  await check(root,"Recheck",["Skin rechecked","Smooth metal","Flow follows skin"],/after removal/i);
  const clean=await spot();
  assert.notEqual(shade,clean);
  const views=p.locator(".switch-lesson-view button");
  await press(views.first());
  await p.locator('[data-viz="icing"] figure').waitFor();
  await press(views.nth(2));
  await root.waitFor();
  assert.equal(await spot(),clean);
  const list=await open("gl7/fog",".related-questions");
  await press(list.getByRole("button",{name:/frost/i}));
  const dialog=p.locator(".related-answer"), pop=dialog.locator('[data-viz="frost"] figure');
  await pop.waitFor();
  await shaded(pop);
  await press(pop.getByRole("button",{name:"Sunlit tip"}));
  await check(pop,"Sunlit tip",["Smooth metal"],/sunlit/);
  await press(dialog.getByRole("button",{name:"Back to lesson"}));
  await dialog.waitFor({state:"detached"});
  await press(list.getByRole("button",{name:/frost/i}));
  await pop.waitFor();
  await shaded(pop);
});
