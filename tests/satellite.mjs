// Real archive panels. The same two locations remain marked across channels.
// Run with BASE set to the test site, optionally WEBKIT=1.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,width,open,press,fit})=>{
  const root=await open("gl8/obs",".viz.sat-look");
  const panel=root.locator(".sat-map"), response=root.locator(".sat-response button");
  const loaded=()=>panel.locator(".sat-image img").evaluate(img=>img.decode().then(()=>img.naturalWidth));
  const resourceCount=()=>p.evaluate(()=>performance.getEntriesByType("resource").filter(r=>r.name.includes("/assets/weather/")).length);
  assert.equal(await loaded(),841);
  assert.equal(await resourceCount(),1,"only request the visible image upfront");
  const markers=()=>panel.locator(".sat-pin").evaluateAll(pins=>pins.map(pin=>{
    const box=pin.getBoundingClientRect(),map=pin.parentElement.getBoundingClientRect();
    return [(box.left-map.left+box.width/2)/map.width,(box.top-map.top+box.height/2)/map.height];
  }));
  const before=await markers();
  for(const [key,id,answer,px] of [["visible",18,2,841],["infrared",20,0,840],["vapor",24,2,838]]){
    await press(root.locator(`button[data-v=${key}]`));
    assert.equal(await loaded(),px);
    assert.ok((await panel.locator(".sat-image img").getAttribute("alt")).length>55);
    assert.equal(await panel.getAttribute("data-band"),key);
    assert.match(await root.locator(".sat-source").textContent(),new RegExp("24-"+id));
    assert.equal(await panel.locator(".sat-image img").getAttribute("src"),await root.locator(".sat-full").getAttribute("href"));
    assert.deepEqual(await markers(),before);
    const zoom=root.locator(".sat-zoom");
    if(key==="visible")await press(zoom);
    assert.equal(await zoom.textContent(),"Full map");
    const selected=await panel.locator(".sat-pair img").evaluateAll(async images=>{
      return Promise.all(images.map(async image=>{
        await image.decode();
        const frame=image.parentNode.getBoundingClientRect(), r=image.getBoundingClientRect();
        return [(frame.x+frame.width/2-r.x)/r.width,(frame.y+frame.height/2-r.y)/r.height,image.currentSrc];
      }));
    });
    assert.equal(selected.length,2);
    // WebKit rounds the center of the ring to the device grid. Bound
    // error in displayed pixels on the uncropped image.
    const size=await panel.boundingBox();
    selected.forEach(([x,y,url],i)=>{
      assert.ok(Math.abs(x-before[i][0])*size.width<1 && Math.abs(y-before[i][1])*size.height<1,
        `pin ${before[i]} mapped to ${x},${y} at ${width}`);
      assert.ok(url.endsWith("-"+key+".webp"));
    });
    await fit(root,44);
    await panel.click();
    assert.ok(!await panel.locator(".sat-pair").isVisible());
    await press(zoom);
    assert.equal(await root.locator(".sat-reason strong").count(),0);
    for(const i of [(answer+1)%3,(answer+2)%3,answer]){
      await press(response.nth(i));
      assert.equal((await root.locator(".sat-reason strong").textContent()).trim(),i===answer?"Right.":"Look again.");
      assert.equal(await response.nth(i).getAttribute("aria-pressed"),"true");
      assert.equal(await panel.locator(".sat-pin.selected").allTextContents().then(a=>a.join("")),["A","B",""][i]);
      assert.equal(await panel.locator(".sat-pair .selected b").allTextContents().then(a=>a.join("")),["A","B",""][i]);
      await fit(root,44);
    }
  }
  assert.equal(await resourceCount(),3);
  await press(root.locator(".sat-zoom"));
  await press(root.locator("button[data-v=infrared]"));
  assert.equal(await response.nth(0).getAttribute("aria-pressed"),"true");
  const tabs=p.locator(".switch-lesson-view button");
  await press(tabs.last());
  await p.locator(".expt[data-subject=beam]").waitFor();
  await press(tabs.first());
  await root.waitFor();
  assert.equal(await panel.getAttribute("data-band"),"infrared");
  assert.equal(await loaded(),840);
  assert.equal(await response.nth(0).getAttribute("aria-pressed"),"true");
  if(width===320){
    await p.route("**/assets/weather/*-vapor.webp",route=>route.abort());
    await p.reload();
    await press(root.locator("button[data-v=vapor]"));
    await root.locator(".sat-missing").waitFor();
    assert.ok(await root.locator(".sat-zoom").isDisabled());
    assert.match(await root.locator(".sat-missing").textContent(),/offshore/);
    await press(root.locator("button[data-v=visible]"));
    assert.equal(await loaded(),841);
    assert.equal(await root.locator(".sat-missing").isHidden(),true);
  }
});
