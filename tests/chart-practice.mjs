// Compare the same symbol on two scales. Test the FAA targets with
// independently read positions, including adjacent numbers in the same row.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
const targets=[
  [.57,.497],[.685,.582],[.535,.577],[.528,.66],[.396,.616],
  [.47,.436],[.45,.547],[.518,.634],[.516,.513],[.39,.471]
];
await diagramTest(async({p,open,fit,press,touch})=>{
  const map=await open("gl14/charts/view/1",".sectional");
  const menu=map.locator("select");
  const keys=await menu.locator("option").evaluateAll(os=>os.map(o=>o.value));
  assert.equal(keys.length,11);
  await p.evaluate(()=>document.fonts.ready);
  for(const key of keys) {
    await press(map.locator('[data-point="'+key+'"]'));
    const detail=await map.locator(".nav-detail").innerText();
    for(const scale of ["tac","sec"]){
      await press(map.locator('[data-v="'+scale+'"]'));
      assert.equal(await menu.inputValue(),key);
      assert.equal(await map.locator(".nav-detail").innerText(),detail);
      assert.equal(await map.locator('[data-point="'+key+'"]').getAttribute("aria-pressed"),"true");
      await fit(map);
    }
  }
  await press(map.getByRole("button",{name:"Next feature"}));
  assert.equal(await menu.inputValue(),"twr");
  await press(map.getByRole("button",{name:"Previous feature"}));
  assert.equal(await menu.inputValue(),"iso");
  await press(p.locator(".switch-lesson-view button").nth(1));
  const f=p.locator(".sectional-find"), surface=f.locator(".find-surface"), marker=f.locator(".find-target");
  const act=async(x,y)=>{
    const {width,height}=await surface.boundingBox();
    await surface[touch?"tap":"click"]({position:{x:x*width,y:y*height}});
  };
  for(const [i,[x,y]] of targets.entries()){
    await surface.waitFor();
    await f.locator("img").evaluate(el=>el.decode());
    assert.equal(await f.locator("select").inputValue(),String(i));
    assert(await marker.isHidden());
    if(i<4)await act(...targets[(i+1)%4]);else await act(.93,.91);
    assert(await marker.isHidden());
    assert.doesNotMatch(await f.locator(".find-feedback").innerText(),/^Tap the chart/);
    await act(x,y);
    await marker.waitFor();
    assert.match(await f.locator(".find-feedback").innerText(),/^You found it/);
    await fit(f);
    const box=await surface.boundingBox(), m=await marker.boundingBox();
    assert(m.x>=box.x+5 && m.x+m.width<box.x+box.width-5 && m.y>=box.y+5 && m.y+m.height<box.y+box.height-5);
    await press(f.locator("button.btn").last());
  }
  await press(p.locator(".switch-lesson-view button").first());
  assert.equal(await menu.inputValue(),"iso");
});
