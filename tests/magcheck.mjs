// Run up on BOTH at 1,800 in all six cases. Check loss of ignition,
// a live P-lead, single-side limits, a hidden spread and exact boundaries.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,fit})=>{
  const f=await open("gl2/ignition","figure.mag3d");
  const key=k=>press(f.locator(`button[data-v="${k}"]`));
  const read=()=>f.locator(".mag-log b").allTextContents();
  const cap=()=>f.locator(".caption").innerText();
  const sparks=async s=>{
    assert.equal(await f.getAttribute("data-ignition"),s);
    const summary=await f.locator("svg.lab3d").getAttribute("aria-label");
    assert.match(summary,{rl:/Both magnetos are firing/,r:/right magneto is firing/,l:/left magneto is firing/,"":/Engine stopped/}[s]);
    assert.doesNotMatch(summary,/undefined/);
  };
  const tach=async n=>{
    const expected=n.toLocaleString("en-US")+" RPM";
    await p.waitForFunction(t=>document.querySelector("figure.mag3d .corner.tr")?.textContent===t,expected);
  };
  assert.equal(await f.locator('button[data-v="START"],[aria-label="Key START"],button[data-v=OFF]').count(),0);
  for(const [id,r,l,split,fail] of [
    ["normal",75,100,25,0], ["split",140,70,70,1], ["limit",100,150,50,0],
    ["fouled",75,225,150,1], ["nodrop",0,100,100,1], ["dead",0,"Quit","—",1]
  ]){
    const dead=id==="dead";
    await key(id);
    await tach(1800);
    assert.deepEqual(await read(),["—","—","—"]);
    await sparks(dead?"r":"rl");
    await key("R"); await tach(1800-r);
    await sparks(id==="nodrop"?"rl":"r");
    if(id==="normal"){
      await key("L");
      assert.match(await cap(),/clear the plugs/);
      assert.equal((await read())[1],"—");
    }
    await key("BOTH"); await key("L"); await sparks(dead?"":"l");
    await tach(dead?0:1800-l);
    if(!dead)await key("BOTH");
    const cases=[r,l,split].map(n=>typeof n==="string"?n:n+" RPM");
    assert.deepEqual(await read(),cases,id);
    assert.match(await cap(),dead?/cannot sustain/:fail?/esolve/:/meet these limits/);
    assert.equal((await f.locator(".mag-log .outside").count())>0,!!fail);
    if(process.env.MOTION)await p.waitForTimeout(1100);
    await fit(f);
  }
  await key("normal");
  await sparks("rl");
  await tach(1800);
});
