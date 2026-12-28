// Follow a search into the actual illustration. The teaching route must
// preserve search history, the current student’s work and keyboard access.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
await diagramTest(async({p,press,fit,width})=>{
  const requested=[];
  p.on("request",r=>requested.push(new URL(r.url()).pathname));
  await p.addInitScript(()=>Object.defineProperty(navigator,"clipboard",{value:{writeText:async link=>{window.copied=link}}}));
  await p.goto(base+"/course");
  const input=p.locator("#cq"),results=p.locator("#clist");
  await input.waitFor();
  const index=()=>requested.filter(url=>url.endsWith("/teaching-index.js"));
  assert.equal(index().length,0);
  const record=()=>p.evaluate(()=>localStorage.getItem("ppg.v1"));
  const before=await record();
  for (const [query,key,title] of [
    ["tire inspection","gl1/walk/2",/tire/],
    ["brake leak","fl1/pre",/brakes/],
    ["loose rivet","gl1/build/3",/rivet/],
    ["Keel effect","gl3/stab/2",/keel|roll|wind|slip|wing/i]
  ]) {
    const link="/teach/"+key;
    await input.fill(query);
    const result=results.locator('a[href="'+link+'"]');
    await result.waitFor();
    const destinations=await results.locator("a[href^='/teach/']").evaluateAll(links=>links.map(a=>a.pathname));
    assert.equal(new Set(destinations).size,destinations.length,query+" repeats a diagram link");
    await fit(results);
    const heading=await result.locator(".t").innerText();
    assert.match(heading,title);
    await press(result);
    await p.locator(".teaching [data-viz] :is(svg,canvas):visible").first().waitFor();
    assert.equal((await p.locator(".teaching h1").innerText()).trim(),heading);
    await press(p.locator(".teach-links button").first());
    assert.equal(await p.evaluate(()=>window.copied),base+link);
    await press(p.locator(".teach-prompts summary").first());
    await p.locator(".teach-second").waitFor();
    await press(p.locator(".teach-second summary"));
    await p.locator(".teach-second details p").waitFor();
    await p.goBack();
    await result.waitFor();
    assert.equal(await input.inputValue(),query);
    assert.equal(await record(),before,"teaching must not complete an item");
  }
  assert.equal(index().length,1);
  if(width===390){
    // Cached core readings and titles should work without the new index.
    await p.route("**/teaching-index.js*",route=>route.abort());
    await p.reload();
    await input.fill("hangar door");
    await results.locator('a[href="/lesson/gl1/build"]').waitFor();
    assert.equal(await results.locator('a[href^="/teach/"]').count(),0);
  }
});
