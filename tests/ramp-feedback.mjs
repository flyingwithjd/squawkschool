// The ramp warm-up is the one part picker with a right and a wrong
// answer. A missed guess is a persistent preview, never a confirmation.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

const flat=!!process.env.STATIC;
const gold="rgb(255, 218, 101)", ivory="rgb(242, 241, 236)";
await diagramTest(async({p,open,press,touch})=>{
  const root=await open("gl1/parts",".ramp-figure");
  const choices=root.locator(".ramp-answers");
  const buttons=choices.locator("button");
  const next=root.locator(".ramp-panel .btn.pri");
  const part=key=>root.locator(`.ramp-static [data-part="${key}"]`);
  const stroke=el=>el.evaluate(node=>getComputedStyle(node).stroke);
  const chosen=async (key,modelKey,ok)=>{
    if(!touch)await p.mouse.move(1,2);
    await p.waitForTimeout(170);
    const selected=choices.locator('[aria-pressed="true"]');
    assert.equal(await selected.getAttribute("data-part"),key);
    assert.equal(await selected.evaluate(el=>getComputedStyle(el).borderTopColor),ok?gold:ivory);
    assert.equal(await next.isVisible(),ok);
    assert.equal(await choices.locator('[aria-disabled="true"]').count(),ok?3:0);
    if(flat)assert.equal(await stroke(part(modelKey)),ok?gold:ivory);
    else assert.equal(await root.locator("canvas").first().getAttribute("data-hover-part"),null);
  };
  // Use viewport coordinates. A document-relative check would miss a
  // jump caused by scrolling the entire reader to the last action.
  const geometry=()=>root.evaluate(el=>[scrollY,...Array.from(el.querySelectorAll(
    ".stage,.ramp-static,.viewctl,.ramp-answers button,.ramp-actions"),node=>{
      const r=node.getBoundingClientRect();
      return [r.x,r.y,r.width,r.height];
    })]);
  const answer=async index=>{
    await choices.evaluate(el=>{
      const nav=document.querySelector("#nav");
      const bottom=getComputedStyle(nav).position==="fixed"?nav.getBoundingClientRect().top:innerHeight;
      window.scrollBy({top:el.getBoundingClientRect().bottom-bottom+12,behavior:"instant"});
    });
    const before=await geometry();
    await press(buttons.nth(index));
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    assert.deepEqual(await geometry(),before,"Answer should keep airplane and controls in place");
  };
  const feedback=()=>root.locator(".ramp-feedback").textContent();
  const unanswered=async(partShown)=>{
    assert.equal(await choices.locator('[aria-pressed="true"]').count(),0);
    assert.equal(await feedback(),"");
    if(flat){
      assert.equal(await root.locator(".ramp-static .preview").count(),0);
      assert.equal(await root.locator(".ramp-static .lit").count(),0,partShown+" revealed before a guess");
      assert.equal(await root.locator(".ramp-deflection").isVisible(),false);
    }
  };
  await unanswered("ailerons");
  const yoke=root.locator(".ramp-yoke");
  await press(yoke);
  if(flat)assert.equal(await root.locator("svg.right-yoke").count(),0);
  await unanswered("ailerons");
  await press(yoke);
  if(flat)assert.equal(await root.locator("svg.right-yoke").count(),1);
  await unanswered("ailerons");
  await press(yoke);
  if(flat){
    // Aim outboard on the stabilizer. The fin covers its center.
    const stab=part("hstab").locator("path").last();
    const box=await stab.boundingBox();
    const position={x:box.width*.22,y:box.height*.65};
    if(touch)await stab.tap({position});
    else await stab.click({position});
  }else await press(buttons.nth(2));
  await chosen("tail","hstab",false);
  assert.equal(await yoke.textContent(),"Turn yoke right");
  if(flat)assert.equal(await root.locator("svg.right-yoke").count(),0);
  assert.match(await feedback(),/^Look again/);
  const result=root.locator(".ramp-result");
  assert.match(await result.textContent(),/Hint/);
  await press(result);
  const visibleReply = () => root.locator(".ramp-feedback").evaluate(el=>{
    const rect=el.getBoundingClientRect(), nav=document.querySelector("#nav");
    const bottom=getComputedStyle(nav).position==="fixed"?nav.getBoundingClientRect().top:innerHeight;
    return rect.top>=document.querySelector(".prog").getBoundingClientRect().bottom && rect.bottom<=bottom;
  });
  assert.ok(await visibleReply(),"Hint clears the bottom navigation");
  assert.ok(await buttons.nth(2).evaluate(b=>b===document.activeElement));
  await press(buttons.first());
  await chosen("flaps","flaps",false);
  if(flat&&!touch){
    assert.equal(await root.locator(".ramp-deflection").isVisible(),false);
    await buttons.nth(1).hover();
    assert.equal(await stroke(part("ailerons")),ivory);
    assert.notEqual(await stroke(part("flaps")),ivory);
    await chosen("flaps","flaps",false);
  }
  await answer(1);
  await chosen("ailerons","ailerons",true);
  if(flat){
    assert.equal(await root.locator("svg.right-yoke").count(),1);
    assert.ok(await root.locator(".ramp-deflection").isVisible());
  }
  assert.match(await feedback(),/^Right/);
  assert.match(await result.textContent(),/Correct/);
  await press(result);
  assert.ok(await visibleReply(),"Explanation is visible on request");
  assert.ok(await next.evaluate(b=>b===document.activeElement));
  await press(next);
  await unanswered("fin");
  await press(buttons.nth(2));
  await chosen("engine","cowling",false);
  await press(root.locator(".ramp-reveal"));
  await chosen("tail","hstab",true);
  await press(next);
  await unanswered("gear");
  // Pointing at a wheel doesn't explain the type of gear.
  if(flat){
    await press(part("gear").locator("rect").last());
    await p.waitForTimeout(150);
    assert.equal(await stroke(part("gear")),ivory);
    assert.equal(await choices.locator('[aria-pressed="true"]').count(),0);
    assert.equal(await next.isVisible(),false);
  }
  await answer(0);
  await chosen("tailwheel","fin",false);
  await answer(1);
  await chosen("wingtip","wing",false);
  await answer(2);
  await chosen("gear","gear",true);
  assert.match(await feedback(),/tricycle landing gear/);
  await press(next);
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
  await chosen("gear","gear",true);
  await press(root.getByRole("button", {name:"Try again"}));
  await unanswered("gear");
},{prepare: async p=>{
  if(flat)await p.route("**/viz/plane3d.js*",r=>r.abort());
}});
