// Test the lamps in the picture, not only their text readout.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,fit})=>{
  const fig=await open("ap5/papi",".viz.airport-lighting");
  const pick=v=>press(fig.locator('button[data-v="'+v+'"]'));
  const angle=fig.locator("input[type=range]");
  const lamps=selector=>fig.locator(selector).evaluateAll(list=>list.map(n=>n.dataset.color));
  const scene=fig.locator(".stage");
  const size=await scene.boundingBox();
  const stable=async()=>{
    const box=await scene.boundingBox();
    assert.equal(box.height,size.height);
    assert.equal(box.width,size.width);
    await fit(fig,44);
  };
  for(const [a,count] of [[2,0],[2.65,1],[3,2],[3.25,3],[4.2,4],[3.05,2]]){
    await angle.fill(String(a));
    await stable();
    assert.deepEqual(await lamps(".lt-guide"),Array.from({length:4},(_,i)=>i<count?"white":"red"));
    assert.equal(await fig.locator(".lt-key b").textContent(),count+" white · "+(4-count)+" red");
  }
  await pick("vasi");
  for(const [v,far,near] of [["on","red","white"],["below","red","red"],["above","white","white"]]){
    await pick(v);
    await stable();
    assert.deepEqual(await lamps(".lt-guide"),[far,far,near,near]);
    const rows=await fig.locator(".lt-guide").evaluateAll(list=>list.map(n=>n.getBoundingClientRect().top));
    assert.ok(rows[0]<rows[2]);
  }
  await pick("runway");
  await stable();
  assert.equal(await fig.locator(".lt-reil").count(),2);
  assert.ok((await lamps(".lt-lamp")).includes("yellow"));
  await pick("0");
  await stable();
  assert.ok(!(await lamps(".lt-lamp")).includes("yellow"));
  await pick("taxi");
  await stable();
  assert.deepEqual(new Set(await lamps(".lt-lamp")),new Set(["blue","green","red","yellow"]));
  await pick("beacon");
  for(const [v,seq] of [["land","white green"],["water","white yellow"],["heli","green yellow white"],["mil","white white green"]]){
    await pick(v);
    await stable();
    assert.equal((await lamps(".lt-pattern")).join(" "),seq);
    assert.equal((await lamps(".lt-bulb")).join(" "),seq);
  }
  await pick("pcl");
  await stable();
  await fig.locator(".mic").evaluate(e=>{for(let n=0;n<7;n++)e.click()});
  assert.equal(await fig.locator(".lt-runway-lamps").getAttribute("opacity"),"1");
  await pick("papi");
  assert.equal(await angle.inputValue(),"3.05");
  await pick("vasi");
  assert.deepEqual(await lamps(".lt-guide"),["white","white","white","white"]);

  const ge=await open("gl3/ge",".viz.ge-height");
  for(const [id,reduction] of [["out",0],["one",1.4],["qtr",23.5],["tenth",47.6]]){
    await press(ge.locator('[data-v="'+id+'"]'));
    await fit(ge,44);
    const length=await ge.locator(".ge-track").evaluate(track=>track.firstChild.getBoundingClientRect().width / track.getBoundingClientRect().width);
    assert.ok(Math.abs(length-(1-reduction/100))<.002,id+" remaining drag");
  }
});
