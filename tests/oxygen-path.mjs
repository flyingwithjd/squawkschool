import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,fit})=>{
  const diagram=await open("gl17/types",".oxygen-types");
  const stages=["Normal","Climb","CO","High G","Toxin"];
  const descriptions=["Air to tissue","Hypoxic hypoxia","Hypemic hypoxia","Stagnant hypoxia","Histotoxic hypoxia"];
  const pictures=new Set();
  for(const [n,name] of stages.entries()){
    await press(diagram.locator(".chip").nth(n));
    await fit(diagram,44);
    const title=await diagram.locator("h3").textContent();
    assert.equal(title,descriptions[n]);
    const svg=diagram.locator("svg.full");
    assert.ok((await svg.getAttribute("aria-label")).startsWith(name+"."));
    const colors=await svg.locator('circle[r="37"]').evaluateAll(m=>m.map(n=>n.getAttribute("stroke")));
    assert.equal(colors.length,4);
    assert.equal(colors.indexOf("#ff9d83"),n-1);
    pictures.add(await svg.innerHTML());
  }
  assert.equal(pictures.size,stages.length);
  const aids=await open("gl17/types/view/2",".mnemo");
  assert.equal(await aids.locator("details").count(),4);
  for(const item of await aids.locator("details").all()){
    await press(item.locator("summary"));
    await item.locator(".mn-scene svg").waitFor();
    assert.equal(await item.locator(".mn-scene svg").count(),1);
  }
});
