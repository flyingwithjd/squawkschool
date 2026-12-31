import assert from "node:assert/strict";
import {liftState} from "../js/viz/aoa.js";
import {diagramTest} from "./viz-driver.mjs";
for(const curved of [true,false]){
  const zero=curved?-2:0;
  assert.equal(liftState(zero,curved).value,0);
  assert.equal(liftState(16,curved).ratio,1);
  for(let a=-4;a<=22;a++){
    const {value,stalled}=liftState(a,curved);
    assert.equal(stalled,a>16);
    assert.equal(Math.sign(value),Math.sign(a-zero));
    assert.equal(value>liftState(a-1,curved).value,a<=16);
  }
}
await diagramTest(async({open,press,fit,p,touch})=>{
  const root=await open("gl3/lift",".foil-lab");
  const wind=root.locator(".tunnel-flow").first();
  const shape=async name=>press(root.locator('[data-v="'+name+'"]'));
  const img=root.getByRole("img");
  for(const curved of [false,true]){
    await shape(curved?"curved":"symmetric");
    for(let a=-4;a<=22;a++){
      await root.getByRole("slider").fill(String(a));
      const desc=await img.getAttribute("aria-label");
      const {ratio,stalled}=liftState(a,curved);
      assert.equal(desc.includes("Stalled"),stalled);
      assert.ok(desc.includes(Math.round(ratio*100)+" percent"));
      const read=await img.textContent();
      assert.ok(read.includes(stalled?"Separated":a===16?"Peak lift":ratio<0?"Lift ↓":ratio>0?"Lift ↑":"Zero lift"));
      await fit(root);
    }
  }
  await root.evaluate(el=>el.scrollIntoView({block:"center"}));
  await p.waitForTimeout(250);
  const phase=()=>wind.getAttribute("stroke-dashoffset"),was=await phase();
  await p.waitForTimeout(160);
  assert.equal((await phase())===was,!process.env.MOTION);
  if(process.env.MOTION){
    await root.evaluate(el=>scrollBy(0,el.getBoundingClientRect().bottom+60));
    await p.waitForTimeout(260);
    const ended=await phase();
    await p.waitForTimeout(160);
    assert.equal(ended,await phase());
  }
  await open("gl3/newton",".principle");
  await press(p.getByRole("button",{name:"Wing section",exact:true}));
  const foil=p.locator(".foil-parts");
  const point=foil.getByRole("slider",{name:"Point along chord"});
  const drawing=foil.getByRole("img");
  const surface=foil.locator(".section-sample"),area=await surface.boundingBox();
  const position={x:area.width*.62,y:area.height*.5};
  if(touch)await surface.tap({position});
  else await surface.click({position});
  assert.ok(Math.abs(Number(await point.inputValue())-62)<=1);
  for(const shape of ["curved","symmetric"]){
    await press(foil.locator('[data-v="'+shape+'"]'));
    assert.match(await drawing.textContent(),/Mean camber line/);
    assert.match(await drawing.textContent(),shape==="symmetric"?/Lines coincide/:/Midpoint above chord/);
    for(const pos of [10,40,80]){
      await point.fill(String(pos));
      assert.ok((await drawing.getAttribute("aria-label")).includes(pos+"% back"));
      assert.match(await point.getAttribute("aria-valuetext"),shape==="symmetric"?/on the chord/:/above the chord/);
      await fit(foil);
    }
  }
  await press(p.getByRole("button",{name:"Venturi",exact:true}));
  assert.ok(await p.locator(".principle").isVisible());
});
