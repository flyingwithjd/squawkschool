// The introductory controls and the airplane are equivalent inputs. Verify
// that a tap commits the selection, including on the fallback diagram.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

const flat=!!process.env.STATIC;
const gold="rgb(255, 218, 101)", ivory="rgb(242, 241, 236)";
await diagramTest(async({p,open,press,touch,fit})=>{
  const root=await open("gl1/parts",".ramp-figure");
  const actions=root.locator(".ramp-inputs");
  const part=key=>root.locator(`.ramp-static [data-part="${key}"]`);
  const stroke=el=>el.evaluate(node=>getComputedStyle(node).stroke);
  const reply=root.locator('.ramp-feedback [aria-hidden=false]');
  const chosen=async (key,meaning)=>{
    if(!touch)await p.mouse.move(1,2);
    await p.waitForTimeout(150);
    const selected=actions.locator('[aria-pressed="true"]');
    assert.equal(await selected.count(),1);
    assert.equal(await selected.getAttribute("data-part"),key);
    assert.equal(await selected.evaluate(el=>getComputedStyle(el).borderTopColor),gold);
    assert.match(await reply.innerText(),meaning);
    assert.equal(await root.locator(".ramp-reset").isVisible(),true);
    if(flat){
      assert.equal(await stroke(part(key)),gold);
      if(key==="gear")assert.equal(await stroke(part("rudder")),gold);
    } else assert.equal(await root.locator("canvas").first().getAttribute("data-hover-part"),null);
  };
  const neutral=async()=>{
    assert.equal(await actions.locator('[aria-pressed="true"]').count(),0);
    assert.equal(await root.locator(".ramp-reset").isVisible(),false);
    assert.equal(await root.locator(".ramp-static .lit").count(),0);
    assert.match(await reply.innerText(),/yoke/i);
  };
  // Check viewport coordinates, so an accidental scroll also fails the test.
  const geometry=()=>root.evaluate(el=>[scrollY,...Array.from(el.querySelectorAll(
    ".stage,.ramp-static,.viewctl,.ramp-inputs button,.ramp-feedback"),node=>{
      const r=node.getBoundingClientRect();
      return [r.x,r.y,r.width,r.height];
    })]);
  await neutral();
  await p.evaluate(()=>document.fonts.ready);
  await fit(root);
  for(const [key,meaning,pose] of [
    ["ailerons",/right aileron moves up/,"right-yoke"],
    ["flaps",/move down together/,"flaps-down"],
    ["elevator",/raises the nose/,"yoke-back"],
    ["gear",/nosewheel right/,"pedal-right"]
  ]) {
    await actions.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    await p.waitForTimeout(80);
    const before=await geometry();
    await press(actions.locator('[data-part='+key+']'));
    await chosen(key,meaning);
    assert.deepEqual(await geometry(),before,"Keep controls in place: "+key);
    if(flat)assert.ok(await root.locator(".ramp-static svg."+pose).isVisible());
  }
  await press(root.locator(".ramp-reset"));
  await neutral();
  if(flat){
    const wheel=part("gear").locator("rect").last();
    if(!touch) {
      await wheel.hover();
      assert.equal(await stroke(part("gear")),ivory);
      await neutral();
    }
    await press(wheel);
    await chosen("gear",/nosewheel right/);
    // Pick the nose tire in the front view. The selection stays gold.
    await press(part("gear").locator("rect").last());
    await chosen("gear",/nosewheel right/);
  } else {
    // With the first view fitted to the wingspan, the wheel offset from
    // center scales with the canvas width, even on a tall phone screen.
    const canvas=root.locator("canvas").first();
    await canvas.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    await p.waitForTimeout(650);
    const r=await canvas.boundingBox();
    const position={x:r.width*.403,y:r.height*.5+r.width*.065};
    if(touch)await canvas.tap({position});else await canvas.click({position});
    await chosen("gear",/nosewheel right/);
  }
  await press(root.locator(".ramp-switch"));
  assert.equal(await root.locator(".tour-text h3").textContent(),"Landing gear");
  await press(root.locator(".ramp-switch"));
  await chosen("gear",/nosewheel right/);
  await press(actions.locator("[data-part=gear]"));
  await neutral();
  await press(root.locator(".ramp-switch"));
  assert.equal(await root.locator(".tour-text h3").textContent(),"Fuselage");
  // The five part buttons should not follow each part's varying copy.
  const menu=root.locator(".tour-nav");
  const start=await menu.boundingBox();
  for(const key of ["wing","empennage","powerplant","fuselage"]){
    await press(menu.locator("[data-v="+key+"]"));
    assert.deepEqual(await menu.boundingBox(),start,"Moving parts menu: "+key);
  }
  if(flat){
    assert.equal(await stroke(part("fuselage")),gold);
    const svg=await root.locator(".ramp-static svg").boundingBox();
    const stage=await root.locator(".ramp-static").boundingBox();
    assert.ok(svg.y>=stage.y-1&&svg.y+svg.height<=stage.y+stage.height+1,"Diagram stays inside its stage");
    const wings=root.locator(".tour-nav [data-v=wing]");
    const braces=root.locator(".tour-detail [data-v=struts]");
    await press(wings);
    assert.equal(await stroke(part("wing")),gold);
    assert.notEqual(await stroke(part("struts")),gold);
    assert.notEqual(await stroke(part("fuel")),gold);
    if(!touch){
      await braces.hover();
      assert.equal(await stroke(part("struts")),ivory);
      assert.equal(await stroke(part("wing")),gold);
      const brace=part("struts");
      const box=await brace.boundingBox();
      const position={x:box.width*.19,y:box.height*.49};
      await brace.hover({position});
      assert.equal(await stroke(part("struts")),ivory);
      await brace.click({position});
    } else await press(braces);
    assert.equal(await root.locator(".tour-text h3").textContent(),"Lift struts");
    assert.notEqual(await stroke(part("wing")),gold);
    assert.equal(await stroke(part("struts")),gold);
    await press(root.locator(".tour-nav [data-v=gear]"));
    assert.equal(await part("gear").locator("rect").count(),3);
    assert.equal(await stroke(part("gear")),gold);
    await press(wings);
    assert.equal(await stroke(part("wing")),gold);
    assert.notEqual(await stroke(part("struts")),gold);
    await press(root.locator(".tour-nav [data-v=powerplant]"));
    const details=["engine","cowling","propeller"];
    for(const key of details)assert.equal(await stroke(part(key)),gold);
    if(!touch){
      for(const key of details){
        await root.locator(".tour-detail [data-v="+key+"]").hover();
        for(const id of details)assert.equal(await stroke(part(id)),id===key?gold:ivory);
      }
      await p.mouse.move(2,2);
      for(const key of details)assert.equal(await stroke(part(key)),gold);
    }
  }
  await press(root.locator(".ramp-switch"));
  await neutral();
},{prepare: async p=>{
  if(flat)await p.route("**/viz/plane3d.js*",r=>r.abort());
}});
