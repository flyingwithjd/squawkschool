// Test the lamps in the picture, not only their text readout.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,fit})=>{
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
    assert.ok(await fig.locator(".lt-section-plane").evaluate(side=>{
      const image=side.querySelector("image"),eye=side.querySelector("circle");
      const point=(node,x,y)=>new DOMPoint(x,y).matrixTransform(node.getScreenCTM());
      const {x,y,width,height}=image.getBBox();
      const seat=point(image,x+width/3,y+.4*height);
      const light=point(eye,eye.cx.baseVal.value,eye.cy.baseVal.value);
      return Math.hypot(light.x-seat.x,light.y-seat.y)<1;
    }),"The gold eye follows the front window");
    assert.deepEqual(await lamps(".lt-guide"),Array.from({length:4},(_,i)=>i<count?"white":"red"));
    assert.equal(await fig.locator(".lt-key b").textContent(),count+" white · "+(4-count)+" red");
  }
  const elevation=()=>fig.locator(".lt-section-plane").getAttribute("transform");
  const before=await elevation();
  await angle.fill("3.1");
  assert.notEqual(await elevation(),before,"eye should move between transitions");
  await angle.fill("2.8");
  assert.deepEqual(await lamps(".lt-guide"),["white","red","red","red"]);
  await pick("2");
  const lampsWithControls=()=>fig.evaluate(el=>{
    const nav=document.querySelector(".nav");
    const top=Math.max(...[".top",".reader > .prog"].map(sel=>{
      const n=document.querySelector(sel);
      return n ? (parseFloat(getComputedStyle(n).top)||0)+n.offsetHeight : 0;
    }));
    const bottom=getComputedStyle(nav).position==="fixed"?nav.getBoundingClientRect().top:innerHeight;
    const lamp=Math.min(...[...el.querySelectorAll(".lt-guide")].map(n=>n.getBoundingClientRect().top));
    return el.querySelector(".lt-ctrl").getBoundingClientRect().bottom-lamp <= bottom-top;
  });
  assert.ok(await lampsWithControls(),"PAPI controls and the actual lamps should fit between the bars");
  for(const [a,pair] of [[2.8,["white","red"]],[3.3,["white","white"]],[2.65,["red","red"]]]){
    await angle.fill(String(a));
    await stable();
    assert.deepEqual(await lamps(".lt-guide"),pair);
  }
  await pick("4");
  await angle.fill("3.05");
  await pick("vasi");
  for(const [v,far,near] of [["on","red","white"],["below","red","red"],["above","white","white"]]){
    await pick(v);
    const target={on:"3",below:"2.1",above:"3.8"}[v];
    await p.waitForFunction(expected=>document.querySelector(".lt-ctrl input").value===expected,target);
    await stable();
    assert.ok(await lampsWithControls(),"VASI controls and the actual lamps should fit between the bars");
    assert.deepEqual(await lamps(".lt-guide"),[far,far,near,near]);
    const rows=await fig.locator(".lt-guide").evaluateAll(list=>list.map(n=>n.getBoundingClientRect().top));
    assert.ok(rows[0]<rows[2]);
  }
  await pick("runway");
  await stable();
  assert.equal(await fig.locator(".lt-reil").count(),2);
  assert.ok((await lamps(".lt-lamp")).includes("yellow"));
  const center=await lamps(".lt-rcls");
  assert.ok(center.length);
  assert.deepEqual(center,center.map((_,i)=>i<center.length/2?"white":i>=5*center.length/6||i%2?"red":"white"));
  const edges=await lamps(".lt-lamp:not(.lt-rcls):not(.lt-reil)");
  const caution=edges.filter(c=>c==="yellow").length;
  assert.equal(caution*2,edges.filter(c=>c==="white").length);
  await pick("short");
  await stable();
  const short=await lamps(".lt-lamp:not(.lt-reil)");
  assert.equal(short.filter(c=>c==="yellow").length,short.filter(c=>c==="white").length);
  assert.equal(await fig.locator(".lt-rcls").count(),0);
  await pick("0");
  await stable();
  assert.ok(!(await lamps(".lt-lamp")).includes("yellow"));
  await pick("taxi");
  await stable();
  assert.deepEqual(new Set(await lamps(".lt-lamp")),new Set(["blue","green","red","yellow"]));
  assert.equal((await lamps(".lt-stop")).length,9);
  assert.equal((await lamps(".lt-lead")).length,0);
  await pick("lead");
  await stable();
  assert.equal((await lamps(".lt-stop")).length,0);
  assert.deepEqual(await lamps(".lt-lead"),["green","yellow","green","yellow","green"]);
  assert.match(await fig.innerText(),/green and yellow/i);
  assert.equal(await fig.locator(".lt-key b").textContent(),"Check clearance");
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
  for(const [cls,n,c] of [["end",6,"red"],["threshold",10,"green"],["taxi",20,"blue"]]){
    assert.deepEqual(await lamps(".lt-"+cls),Array(n).fill(c));
  }
  const runway=await lamps(".lt-edge");
  assert.deepEqual(runway,Array.from({length:48},(_,i)=>i<20?"yellow":"white"));
  const lengths=await fig.locator(".lt-dash").evaluateAll(ds=>ds.map(p=>p.getBBox().height));
  assert.ok(lengths.length>5&&lengths[0]>lengths[1]&&lengths[1]>lengths.at(-1),"approach perspective");
  await pick("papi");
  assert.equal(await angle.inputValue(),"3.05");
  await pick("vasi");
  assert.deepEqual(await lamps(".lt-guide"),["white","white","white","white"]);

  const ge=await open("gl3/ge",".viz.ge-height");
  const marks=await ge.locator(".ge-dash").evaluateAll(items=>items.map(el=>{
    const b=el.getBBox();return [b.width,b.height];
  }));
  // The ground-effect view draws from the horizon towards the camera.
  assert.ok(marks.length>5);
  marks.slice(1).forEach(([w,h],i)=>assert.ok(w>marks[i][0]&&h>marks[i][1],"ground-effect perspective "+i));
  for(const [id,reduction] of [["out",0],["one",1.4],["qtr",23.5],["tenth",47.6]]){
    await press(ge.locator('[data-v="'+id+'"]'));
    await fit(ge,44);
    const length=await ge.locator(".ge-track").evaluate(async track=>{
      await Promise.all(track.firstChild.getAnimations().map(animation=>animation.finished));
      return track.firstChild.getBoundingClientRect().width / track.getBoundingClientRect().width;
    });
    assert.ok(Math.abs(length-(1-reduction/100))<.002,id+" remaining drag");
  }
});
