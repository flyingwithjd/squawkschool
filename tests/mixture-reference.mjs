// Check the curve, first cylinder, controls, caption and both instrument types
// at the two equal EGT offsets. Numbers describe the diagram only.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({open,p,width,fit,press})=>{
  const f=await open("gl2/mixture","figure.mixture");
  const select=v=>press(f.locator(`.chip[data-v="${v}"]`));
  const pull=f.locator("input[type=range]");
  const text=f.locator(".corner.tr");
  const val=async()=>Number(await pull.inputValue());
  const chart=f.locator(".stage svg").first();
  for(const alt of [0,5000,10000]){
    await select(alt);await select("g1000");
    await select("rich");
    assert.equal(await val(),0);
    assert.match(await chart.textContent(),/Find peak/);
    await select("peak");
    const peak=await val();
    assert.match(await text.innerText(),/^0 °F.*peak/i);
    assert.match(await chart.textContent(),/ΔPEAK 0 °F/);
    const flow=f.locator(".mixture-flow strong");
    assert.equal(await flow.innerText(),"At peak EGT");
    for(const [position,zone] of [["rec","rec"],["lean","lop"]]){
      await select(position);
      const rich=position==="rec";
      assert.equal(await f.getAttribute("data-mixture"),zone);
      assert.match(await text.innerText(),rich?/−50 °F.*rich/i:/−50 °F.*lean/i);
      assert.match(await chart.textContent(),/ΔPEAK −50 °F/);
      assert.equal(await flow.innerText(),rich?"Higher than at peak":"Lower than at peak");
      assert.ok((await pull.getAttribute("aria-valuetext")).includes(await flow.innerText()));
      assert.ok(rich ? await val()<peak : await val()>peak);
      await fit(f);
    }
    await select("round");
    await select("peak");
    assert.equal(await val(),peak);
    await fit(f);
    await pull.press("ArrowRight");
    assert.equal(await val(),peak+1);
    assert.equal(await f.getAttribute("data-mixture"),"lop");
    await pull.press("End");
    assert.equal(await f.getAttribute("data-mixture"),"quit");
    assert.equal(await flow.innerText(),"Cut off");
    await pull.press("Home");
    assert.equal(await val(),0);
  }
  const invalid=await p.evaluate(async()=>{
    const mod=await import("/js/viz/mixture.js");
    const fail=[];
    for(const a of [0,5000,10000])for(let m=0;m<=100;m++){
      const d=mod.dOf(m,a);
      if(mod.mFor(d,a)!==m || (mod.zone(d,a,m)==="peak")!==(d===0) || !Number.isFinite(mod.power(d)))fail.push([a,m]);
    }
    return fail;
  });
  assert.deepEqual(invalid,[],"control travel at "+width);
});
