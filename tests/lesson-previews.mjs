// Projected labels and button rows share the same preview as the scene.
// A temporary hover cannot change the camera, selected data or explanation.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,touch})=>{
  const pause=async el=>{
    await el.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    await p.waitForTimeout(340);
  };
  const hover=async el=>{await el.hover();await p.waitForTimeout(170)};
  const pressed=el=>el.getAttribute("aria-pressed");
  const forces=await open("gl3/forces",".forces3d");
  const lift=forces.locator("[data-force=lift]");
  const weight=forces.locator("[data-force=weight]");
  const stage=forces.locator(".stage");
  await pause(stage);
  const arrangement=async()=>forces.evaluate(root=>{
    const box=el=>el.getBoundingClientRect(), area=box(root.querySelector(".stage"));
    const elements=root.querySelectorAll("[data-force],.f3-asi,.viz-heading .corner");
    const labels=[...elements].filter(el=>el.offsetWidth);
    const issues=[];
    for(const [i,l] of labels.entries()){
      const b=box(l);
      if(l.dataset.force&&(area.left>b.left+1||area.right<b.right-1||area.top>b.top+1||area.bottom<b.bottom-1))
        issues.push("outside stage "+l.textContent);
      for(const other of labels.slice(i+1)){
        const a=box(other);
        if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)
          issues.push(l.textContent+" covers "+other.textContent);
      }
    }
    return issues;
  });
  assert.deepEqual(await arrangement(),[]);
  if(!touch){
    const before=await stage.screenshot();
    await hover(lift);
    assert.equal(await pressed(lift),"false");
    assert.equal(await forces.locator("[data-force=lift].preview").count(),1);
    assert.ok(!(await stage.screenshot()).equals(before));
  }
  await press(lift);
  await p.waitForTimeout(160);
  assert.equal(await pressed(lift),"true");
  if(!touch){
    const reading=await forces.locator(".explain").textContent();
    await hover(weight);
    assert.equal(await pressed(lift),"true");
    assert.equal(await pressed(weight),"false");
    assert.equal(await forces.locator(".explain").textContent(),reading);
    await p.mouse.move(1,2);
    await p.waitForTimeout(160);
    assert.equal(await forces.locator("[data-force].preview").count(),0);
  }
  // Compare both hover sources without screenshot auto-scroll moving
  // the target out from under the pointer.
  if(!touch)await p.setViewportSize({width:1366,height:1190});
  const air=await open("gl10/overview",".as3d");
  const image=air.locator("canvas").first();
  await pause(air);
  const letter=k=>air.locator(".let[data-v="+k+"]");
  const chip=k=>air.locator(".chip[data-v="+k+"]");
  if(!touch){
    await hover(chip("C"));
    assert.equal(await image.getAttribute("data-hover-part"),"C");
    const tint=await image.screenshot();
    await hover(letter("C"));
    assert.equal(await image.getAttribute("data-hover-part"),"C");
    assert.equal(await pressed(chip("all")),"true");
    assert.ok((await image.screenshot()).equals(tint),"A letter and its row must preview the same volume");
  }
  await press(letter("B"));
  await p.waitForTimeout(200);
  assert.equal(await pressed(chip("B")),"true");
  assert.equal(await pressed(letter("B")),"true");
  if(!touch){
    await hover(chip("D"));
    assert.equal(await pressed(letter("B")),"true");
    assert.equal(await pressed(chip("D")),"false");
  }
  await press(chip("all"));
  assert.equal(await pressed(letter("B")),"false");
  const prop=await open("gl2/prop",".prop3d");
  const marker=prop.locator(".lab3d text").first();
  const station=k=>prop.locator('[aria-label="Blade station"] [data-v="'+k+'"]');
  await pause(prop.locator(".stage"));
  const direction=()=>marker.textContent();
  assert.equal(await direction(),"tip");
  if(!touch){
    const initial=await prop.locator(".vstrip").textContent();
    await hover(station(0));
    assert.equal(await direction(),"hub");
    assert.equal(await prop.locator(".vstrip").textContent(),initial);
    assert.equal(await pressed(station(2)),"true");
  }
  await press(station(1));
  await p.waitForTimeout(170);
  assert.equal(await direction(),"mid");
  assert.equal(await pressed(station(1)),"true");
});
