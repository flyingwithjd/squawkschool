import assert from "node:assert/strict";
import {traceTakeoff} from "../js/viz/perfchart.js";
import {diagramTest} from "./viz-driver.mjs";

let count=0;
for(let pa=0;pa<=8000;pa+=1000){
  for(let oat=-20;oat<=40;oat+=5){
    for(let w=1900;w<=2550;w+=50){
      let last=Infinity;
      for(let v=-6;v<=20;v+=2){
        const r=traceTakeoff({pa,oat,w,v});
        assert.ok(0<r.weight && r.weight<=r.air && r.air<=5500);
        assert.ok(r.total>0 && r.total<=5500 && r.total<last);
        if(v===0)assert.equal(r.total,r.weight);
        if(w===2550)assert.equal(r.weight,r.air);
        last=r.total;
        count++;
      }
    }
  }
}
console.log(count,"readings within chart scale");
await diagramTest(async({open,p,fit,press})=>{
  const f=await open("gl5/tochart",".takeoff-graph");
  const input=f.locator("input[type=range]");
  async function check(view,value){
    await press(f.locator("[data-v="+view+"]"));
    assert.equal(await f.locator(".corner.tr").textContent(),value+" ft");
    assert.equal(await f.locator("[aria-pressed=true]").getAttribute("data-v"),view);
    const axis=f.locator("svg text");
    assert.ok((await axis.allTextContents()).includes(value),"read the distance at the gold dot");
    if(view==="all"){
      const [oat,pa,lb,v]=await input.evaluateAll(els=>els.map(e=>+e.value));
      const captions=await axis.allTextContents();
      const n=x=>x.toLocaleString("en-US");
      for(const t of [oat+" °C",n(pa)+" ft",n(lb)+" lb",v?Math.abs(v)+(v<0?" tail":" head"):"Calm"])
        assert.ok(captions.includes(t),t+" missing from the overview");
    }
    const dot=await f.locator("svg circle").last().evaluate(e=>+e.getAttribute("cy"));
    assert.ok(Math.abs(+(value.replace(",",""))-(194-dot)*5500/165)<=5);
    await fit(f);
  }
  await check("all","1,550");
  await check("air","2,000");
  await check("weight","1,740");
  await input.nth(3).fill("0");
  await check("all","1,740");
  await input.nth(3).fill("10");
  await check("wind","1,550");
  await input.nth(3).fill("-4");
  await check("wind","2,090");
  assert.match(await f.locator(".trace-tip").innerText(),/left.*tailwind/);
  for(const [i,x] of ["40","8000","2550","-6"].entries())await input.nth(i).fill(x);
  await check("all","5,290");
  await check("weight","4,070");
  assert.match(await f.locator(".trace-tip").innerText(),/straight across/);
  for(const [i,x] of ["-20","0","1900","20"].entries())await input.nth(i).fill(x);
  await check("air","680");
  await check("all","270");
  await press(f.locator(".trace-reset"));
  assert.equal(await f.locator(".corner.tr").textContent(),"1,550 ft");
});
