// Exercise both headers and the separate landing route in the release build.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

const root=process.env.BASE||"http://127.0.0.1:8765/";
await diagramTest(async({p,press})=>{
  const menu=p.locator("#activity-list");
  async function activities(){
    await press(p.locator("#activities"));
    await menu.waitFor();
    assert.deepEqual(await menu.locator("strong").allTextContents(),
      ["Flight Lab","Landing Challenge","Radio Trainer","Checklists"]);
    assert.ok(await menu.evaluate(el=>el.scrollWidth<=el.clientWidth));
  }
  async function follow(name,path){
    await activities();
    await press(menu.getByRole("link",{name:new RegExp(name)}));
    await p.waitForURL(new URL(path,root).href);
    await menu.waitFor({state:"hidden"});
  }
  await p.goto(root);
  await p.locator("#main > *").first().waitFor();
  await activities();
  await p.keyboard.press("Escape");
  await menu.waitFor({state:"hidden"});
  await follow("Flight Lab","#/flight");
  await follow("Checklists","#/procedures");
  await follow("Radio Trainer","radio/");
  await p.locator("#radio-main > *").first().waitFor();
  await follow("Landing Challenge","landing/");
  await p.locator("#courses").waitFor();
  async function checkHeader(picking){
    assert.ok(await p.locator("#landing-home").evaluate(el=>{
      const rect=el.getBoundingClientRect();
      return Math.abs(rect.left+rect.width/2-document.documentElement.clientWidth/2)<1;
    }),"Landing Challenge should stay centered");
    assert.equal(await p.locator(".modes").isVisible(),picking);
    for(const id of ["control","speed","height","fly","view"]){
      assert.equal(await p.locator("#"+id).isVisible(),!picking,id);
    }
  }
  await checkHeader(true);
  await p.keyboard.press("Space");
  assert.ok(await p.locator("#courses").isVisible());
  assert.deepEqual(await p.locator(".course-info strong").allTextContents(),
    ["Valley","High Mesa","Pine Hollow","The Notch"]);
  assert.deepEqual(await p.locator(".difficulty").allTextContents(),
    ["Intro","Intermediate","Advanced","Extreme"]);
  await p.evaluate(async()=>{
    await Promise.all([...document.querySelectorAll(".course-image")].map(el=>{
      const img=new Image();
      img.src=getComputedStyle(el).backgroundImage.slice(5,-2);
      return img.decode();
    }));
  });
  await press(p.getByRole("button",{name:/Valley/}));
  await p.locator(".sim[data-mode=ready] #control").waitFor();
  await checkHeader(false);
  await press(p.locator("#landing-home"));
  await press(p.getByRole("button",{name:/Pine Hollow/}));
  assert.equal(await p.locator("#phase").textContent(),"Pine Hollow");
  await press(p.locator("#fly"));
  await p.locator(".sim[data-mode=countdown] #countdown").waitFor();
  await press(p.locator("#cancel"));
  await p.locator(".sim[data-mode=ready] #control").waitFor();
  await press(p.locator("#watch"));
  await p.locator(".sim[data-mode=demo] #view").waitFor();
  await press(p.locator("#restart"));
  await p.locator(".sim[data-mode=ready] #view").waitFor();
  assert.ok(await p.locator("#courses").isHidden());
  assert.equal(await p.locator("#phase").textContent(),"Pine Hollow");
  // Fly hands-off until grading, using the game's normal simulation steps.
  const countdown=await p.evaluate(()=>{
    const raf=window.requestAnimationFrame, queue=[];
    const samples=[],height=document.querySelector("#height").textContent;
    try{
      window.requestAnimationFrame=fn=>queue.push(fn);
      document.querySelector("#fly").click();
      for(let i=0;i<600 && document.querySelector("#overlay").hidden;i++){
        for(const fn of queue.splice(0))fn(i*100);
        if(i<=30 && i%10===0){
          const sim=document.querySelector(".sim");
          if(height!==document.querySelector("#height").textContent)throw Error("Aircraft moved during countdown");
          samples.push(sim.dataset.mode==="fly"?"fly":document.querySelector("#seconds").textContent);
        }
      }
      return samples;
    } finally {
      window.requestAnimationFrame=raf;
      queue.forEach(fn=>window.requestAnimationFrame(fn));
    }
  });
  assert.deepEqual(countdown,["3","2","1","fly"]);
  await press(p.getByRole("button",{name:"Try again"}));
  await p.locator(".sim[data-mode=ready] #view").waitFor();
  assert.ok(await p.locator("#courses").isHidden());
  assert.equal(await p.locator("#phase").textContent(),"Pine Hollow");
  await press(p.getByRole("button",{name:"Landing Challenge",exact:true}));
  await p.locator("#courses").waitFor();
  await checkHeader(true);
  await press(p.getByRole("button",{name:/The Notch/}));
  await press(p.locator("#control"));
  await p.locator("#countdown").waitFor();
  await p.locator(".sim[data-mode=fly] #view").waitFor();
  await press(p.locator("#restart"));
  assert.equal(await p.locator("#phase").textContent(),"The Notch");
  await p.locator(".sim[data-mode=ready] #view").waitFor();
  await press(p.locator("#fly"));
  await press(p.locator("#pause"));
  await press(p.getByRole("link",{name:"Squawk School home"}));
  await p.waitForURL(new URL("#/",root).href);
  await p.locator("#activities").waitFor();
},{widths:"320,768,1366"});
