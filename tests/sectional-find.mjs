// Exercise all five chart selectors, three positions each, then all thirteen
// installed FAA excerpt targets. Tap at independently read chart coordinates.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
const targets=[
  [.274,.46],[.422,.808],[.542,.53],[.437,.195],[.495,.76],
  [.358,.517],[.677,.61],[.207,.622],[.514,.867],[.494,.486],
  [.635,.56],[.474,.563],[.518,.556]
];
await diagramTest(async({p,open,fit,press,touch})=>{
  const charts=[];
  p.on("request",r=>{if(/\/fig\/f(20|21|23|26)\.webp/.test(r.url()))charts.push(r.url());});
  const map=await open("gl10/chart/view/1",".achart");
  const controls=map.locator(".chips");
  for (const [k,classes] of Object.entries({B:"EEB",C:"ECC",D:"EDD",E:"GEE",G:"GGE"})){
    await press(map.locator(`button[data-v="${k}"]`));
    for(let i=0;i<3;i++){
      await press(controls.nth(1).locator("button").nth(i));
      assert.match(await map.locator("h3").innerText(),new RegExp("^Class "+classes[i]+" at "));
      await fit(map);
      assert.equal(await map.locator("a").getAttribute("href"),"/lesson/gl10/overview/view/1/"+k);
    }
  }
  assert.equal(charts.length,0);
  await press(map.locator("a"));
  await p.locator('.as3d .chip.on[data-v="G"]').waitFor();
  await p.goBack();
  await map.waitFor();
  assert.equal(await map.locator('[data-v="G"]').getAttribute("aria-pressed"),"true");
  await press(p.locator(".switch-lesson-view button").nth(1));
  const f=p.locator(".sectional-find"), surface=f.locator(".find-surface"),marker=f.locator(".find-target");
  const act=async(x,y)=>{
    const {width,height}=await surface.boundingBox();
    await surface[touch?"tap":"click"]({position:{x:x*width,y:y*height}});
  };
  for(const [i,[x,y]] of targets.entries()){
    await surface.waitFor();
    await f.locator("img").evaluate(el=>el.decode());
    assert.equal(await f.locator("select").inputValue(),String(i));
    assert(await marker.isHidden());
    await act(.75,.938);
    assert(await marker.isHidden());
    assert.doesNotMatch(await f.locator(".find-feedback").innerText(),/^Tap the chart/);
    await act(x,y);
    await marker.waitFor();
    assert.match(await f.locator(".find-feedback").innerText(),/^You found it/);
    await fit(f);
    const box=await surface.boundingBox(), m=await marker.boundingBox();
    assert(m.x>=box.x+5 && m.x+m.width<box.x+box.width-5 && m.y>=box.y+5 && m.y+m.height<box.y+box.height-5);
    // In a close-up even an edge target should be fully in the crop.
    const zoom=f.locator(".find-zoom");
    await press(zoom);
    const detail=await marker.boundingBox();
    const viewport=await surface.boundingBox();
    assert.ok(detail.x>=viewport.x && detail.x+detail.width<=viewport.x+viewport.width);
    assert.ok(detail.y>=viewport.y && detail.y+detail.height<=viewport.y+viewport.height);
    assert.ok(detail.width>m.width && detail.width<=2*m.width+1);
    if(m.width<viewport.width*.4)assert.ok(Math.abs(detail.width-2*m.width)<1);
    await fit(f);
    await press(f.locator("button.btn").last());
    assert.equal(await zoom.getAttribute("aria-pressed"),"false");
  }
  assert.equal(new Set(charts).size,4);
  await f.locator("img").evaluate(el=>el.decode());
  await p.waitForFunction(()=>document.querySelector(".find-surface:enabled"));
  await surface.press("Enter");
  await marker.waitFor();
  await p.goto(base+"/teach/gl10/chart");
  await p.locator(".achart").waitFor();
  assert.equal(await p.locator(".achart a").getAttribute("href"),"/teach/gl10/overview/1/B");
});
