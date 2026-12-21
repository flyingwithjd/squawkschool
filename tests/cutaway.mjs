import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({p,open,fit,press})=>{
  const root=await open("gl1/build","figure.cutaway");
  await fit(p.locator(".switch-lesson-view"));
  await fit(root);
  const picture=root.locator("svg[role=img]");
  assert.match(await picture.textContent(),/Longeron/);
  const pics=new Set();
  for(const key of ["mono","semi","truss"]) {
    await press(root.locator("[data-v="+key+"]"));
    for(const mode of ["cover","damage","inside"]) {
      await press(root.locator("[data-v="+mode+"]"));
      await fit(root);
      const alt=await picture.getAttribute("aria-label");
      assert.ok(alt.length>55);
      pics.add(alt);
      assert.ok(!/NaN|undefined/.test(await picture.innerHTML()));
      if(mode==="damage")assert.ok((await picture.textContent()).includes(({mono:"Crease",truss:"Tear",semi:"Dark trail"})[key]));
      if(mode==="inside")assert.equal((await picture.textContent()).includes("Stringer"),key==="semi");
    }
  }
  assert.equal(pics.size,9);
  await press(p.locator(".switch-lesson-view button").nth(2));
  await p.locator(".worked-choice").waitFor();
  assert.ok((await p.locator(".teach-link").getAttribute("href")).endsWith("/3"));
  await press(p.locator(".switch-lesson-view button").first());
  assert.ok((await p.locator(".teach-link").getAttribute("href")).endsWith("/build"));
});
