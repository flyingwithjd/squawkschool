// A course must work as a direct Pages link as well as from the picker.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

const hub=new URL("landing/",process.env.BASE||"http://127.0.0.1:8765/");
const fields=[
  ["easy","valley","Valley","Intro","intro"],
  ["river","river-bend","River Bend","Intermediate"],
  ["medium","high-mesa","High Mesa","Intermediate","intermediate"],
  ["engine","harvest-field","Harvest Field","Advanced · Engine Out","engine-out"],
  ["hard","pine-hollow","Pine Hollow","Advanced","advanced"],
  ["impossible","the-notch","The Notch","Extreme","extreme"]
];
await diagramTest(async({p,press})=>{
  const failures=[];
  p.on("response",r=>{if(r.status()>=400)failures.push(r.url())});
  await p.goto(hub.href);
  const picker=p.locator("#courses");
  await picker.waitFor();
  const build=await p.locator('meta[name="build"]').getAttribute("content");
  const order=await picker.locator(".course-card").evaluateAll(cards=>cards.map(card=>card.dataset.field));
  assert.deepEqual(order,fields.map(([id])=>id));
  for(const [id,slug,name,difficulty,legacy] of fields){
    const url=new URL(slug+"/",hub).href;
    const card=picker.getByRole("link",{name:new RegExp(name)});
    assert.equal(await card.evaluate(a=>a.href),url);
    assert.equal(await card.locator(".difficulty").textContent(),difficulty);
    const dimensions=await card.locator(".course-details span").textContent();
    if(id==="impossible")assert.equal(dimensions,"1,360 × ?");
    else assert.match(dimensions,/ × \d+ ft$/);
    const checkCourse=async()=>{
      await p.locator("#fly").waitFor();
      assert.equal(p.url(),url);
      assert.equal(await p.locator("#phase").textContent(),name);
      const tip=await p.locator("#tip").textContent();
      if(id==="engine")assert.match(tip,/high on centerline.*no power/i);
      else if(id==="river")assert.match(tip,/follow the river/i);
      else assert.ok(tip.startsWith(dimensions));
      assert.doesNotMatch(await p.locator(".hud").innerText(),/RWY|runway/i);
      assert.ok(await p.locator("#ils").isVisible());
      if(id==="engine"){
        assert.ok(await p.locator("#power").isVisible());
        assert.match(await p.locator("#power").textContent(),/engine out/i);
      }else assert.ok(await p.locator("#power").isHidden());
      assert.ok((await p.title()).includes(name));
      assert.equal(await p.locator('meta[name="build"]').getAttribute("content"),build);
      assert.equal(await p.locator(".brand").evaluate(a=>a.href),new URL("../#/",hub).href);
      // Both use the same arrow symbol. Narrow phones omit the one on Start.
      assert.ok(await p.locator("#landing-home svg use").evaluate(el=>el.getBBox().width>0));
      if(await p.locator("#fly svg").isVisible()){
        assert.ok(await p.locator("#fly svg use").evaluate(el=>el.getBBox().width>0));
      }
    };
    await press(card);
    await checkCourse();
    await p.goBack();
    await picker.waitFor();
    assert.equal(p.url(),hub.href);
    await p.goForward();
    await checkCourse();
    await p.reload();
    await checkCourse();
    // Test both the directory redirect and legacy bookmarks on fresh loads.
    await p.goto(url.slice(0,-1));
    await checkCourse();
    if(legacy){
      await p.goto(new URL(legacy+"/",hub).href);
      await checkCourse();
    }
    await p.goto(hub.href+"?field="+id);
    await checkCourse();
    await press(p.locator("#landing-home"));
    await picker.waitFor();
    assert.equal(p.url(),hub.href);
  }
  assert.deepEqual(failures,[]);
},{widths:"390,1366"});
