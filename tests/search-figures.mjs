// A search is a quick demonstration. Reuse the lesson figure without
// recording a visit, a score or the selected setup in the reader.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
await diagramTest(async({p,press,fit,width})=>{
  if(width>=1000)await p.setViewportSize({width,height:768});
  const requested=new Set();
  p.on("request",r=>requested.add(new URL(r.url()).pathname));
  await p.goto(base+"/course");
  const input=p.locator("#cq"), trigger=p.locator("#clist .concept-show");
  const dialog=p.locator("dialog.concept-dialog");
  const before=await p.evaluate(()=>localStorage.getItem("ppg.v1"));
  async function pageIs(page){
    assert.equal(await dialog.locator(".concept-foot a").first().getAttribute("href"),"/lesson/"+page);
    assert.equal(await dialog.locator(".concept-foot .pri").getAttribute("href"),"/teach/"+page);
    await fit(dialog);
    assert.ok(await dialog.locator(".concept-foot").evaluate(foot=>{
      const r=foot.getBoundingClientRect();
      return r.top>=0 && r.bottom<=innerHeight;
    }),"Both choices must be reachable at this height");
  }
  async function example(q,id,page){
    await input.fill(q);
    await trigger.waitFor();
    await press(trigger);
    const fig=dialog.locator('[data-viz="'+id+'"] figure');
    await fig.waitFor();
    await p.evaluate(()=>document.fonts.ready);
    await pageIs(page);
    if(width>=1000)assert.ok(await dialog.locator(".study-body").evaluate(el=>
      el.scrollHeight<=el.clientHeight+1
    ),"The "+q+" preview should fit a short laptop screen");
    return fig;
  }
  async function close(){
    const old=await input.inputValue();
    await p.keyboard.press("Escape");
    await dialog.waitFor({state:"detached"});
    assert.equal(await input.inputValue(),old);
    assert.ok(await trigger.evaluate(el=>document.activeElement===el));
  }
  await input.fill("runway");
  await trigger.waitFor();
  for(const id of ["compass","holdmarks","rwymarks","fieldprof"])
    assert.ok(!requested.has("/js/viz/"+id+".js"),id+" loaded before opening the diagram");
  const runway=await example("runway","compass","ap1/num");
  const plane=runway.locator("svg.full");
  assert.match(await plane.getAttribute("aria-label"),/Runway 27 .*273.*9 .*093/);
  await press(runway.getByRole("button",{name:"Other end"}));
  assert.match(await plane.getAttribute("aria-label"),/Runway 9 /);
  await press(runway.locator(".ctrl > .chips [data-v='2']"));
  await pageIs("ap1/par");
  await close();
  const edges=await example("taxiway","holdmarks","ap3/twy");
  assert.equal(await edges.locator('button[data-v="edged"]').getAttribute("aria-pressed"),"true");
  await close();
  const paint=await example("threshold","rwymarks","ap2/disp");
  await press(paint.locator(".plan-types [data-v=visual]"));
  await pageIs("ap2/types");
  await press(paint.locator(".plan-types [data-v=disp]"));
  await pageIs("ap2/disp");
  await close();
  const flight=await example("rotation","fieldprof","fl8/normal");
  const stage=flight.locator("svg.full");
  assert.match(await stage.getAttribute("aria-label"),/Rotation/);
  await press(flight.locator(".ctrl [data-v=ld]"));
  await pageIs("fl8/stab");
  await press(flight.locator(".ctrl [data-v=short]"));
  await pageIs("fl8/short");
  await press(flight.locator(".ctrl [data-v=soft]"));
  await pageIs("fl8/soft");
  await close();
  await example("flare","fieldprof","fl8/stab");
  assert.match(await stage.getAttribute("aria-label"),/Round out/);
  await close();
  await example("normal landing","fieldprof","fl8/stab");
  assert.match(await stage.getAttribute("aria-label"),/Check stability/);
  assert.equal(await p.evaluate(()=>localStorage.getItem("ppg.v1")),before);
  if(width===390){
    await press(dialog.locator(".concept-foot .pri"));
    await p.waitForURL("**/teach/fl8/stab/");
    await p.locator("figure.fprof").waitFor();
    await p.goBack();
    await input.waitFor();
    assert.equal(await input.inputValue(),"normal landing");
  }
});
console.log("Runway and flight profile search examples passed");
