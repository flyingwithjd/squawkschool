// Exercise both headers and the separate landing route in the release build.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

const root=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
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
  await follow("Flight Lab","/flight/");
  await follow("Checklists","/procedures/");
  await follow("Radio Trainer","radio/");
  await p.locator("#launch [data-airport]").first().waitFor();
  assert.equal(await p.locator("#launch [data-airport]").count(),4);
  await press(p.getByRole("link",{name:"Squawk School home"}));
  await p.locator("#main > *").first().waitFor();
  await follow("Landing Challenge","landing/");
  await p.locator("#courses").waitFor();
  async function checkHeader(picking){
    const brand=p.getByRole("link",{name:"Squawk School home"});
    assert.ok(await brand.isVisible());
    assert.equal(await brand.getAttribute("href"),"/");
    for(const id of ["activities","nav","course-title"]){
      assert.equal(await p.locator("#"+id).isVisible(),picking,id);
    }
    assert.equal(await p.locator(".modes,[data-choice],#shuffle").count(),0);
    for(const id of ["sound","guide"]){
      assert.ok(await p.locator((picking?".course-heading":"#top")+" #"+id).isVisible(),id);
    }
    for(const id of ["landing-home","control","speed","height","fly","view"]){
      assert.equal(await p.locator("#"+id).isVisible(),!picking,id);
    }
  }
  await checkHeader(true);
  await p.keyboard.press("Space");
  assert.ok(await p.locator("#courses").isVisible());
  await activities();
  assert.equal(await menu.locator('a[aria-current=page] strong').innerText(),"Landing Challenge");
  await p.keyboard.press("Escape");
  await menu.waitFor({state:"hidden"});
  await press(p.locator("#guide"));
  await p.locator("#overlay[data-page=help]").waitFor();
  assert.doesNotMatch(await p.locator("#content").innerText(),/\b(modes|daily)\b/i);
  await press(p.locator("#dismiss"));
  assert.deepEqual(await p.locator(".course-info strong").allTextContents(),
    ["Valley","River Bend","High Mesa","Harvest Field","Pine Hollow","The Notch"]);
  assert.deepEqual(await p.locator(".difficulty").allTextContents(),
    ["Intro","Intermediate","Intermediate","Advanced · Engine Out","Advanced","Extreme"]);
  await p.evaluate(async()=>{
    await Promise.all([...document.querySelectorAll(".course-image")].map(el=>{
      const img=new Image();
      img.src=getComputedStyle(el).backgroundImage.slice(5,-2);
      return img.decode();
    }));
  });
  await press(p.getByRole("link",{name:/Valley/}));
  await p.locator(".sim[data-mode=ready] #control").waitFor();
  await checkHeader(false);
  await press(p.locator("#landing-home"));
  await press(p.getByRole("link",{name:/Pine Hollow/}));
  assert.equal(await p.locator("#phase").textContent(),"Pine Hollow");
  await press(p.locator("#fly"));
  assert.equal(await p.locator(".sim").getAttribute("data-mode"),"fly");
  async function checkFlightActions(){
    assert.ok(await p.getByRole("button",{name:"Restart",exact:true}).isVisible());
    assert.ok(await p.evaluate(()=>{
      const [logo,back,pause,restart]=[".brand","#landing-home",".rail #pause",".rail #restart"]
        .map(s=>document.querySelector(s).getBoundingClientRect());
      const compact=matchMedia("(orientation:landscape) and (max-height:570px), (orientation:landscape) and (pointer:coarse) and (max-height:850px)").matches;
      const railFits=compact
        ? back.right<=restart.left && restart.top>=back.top && pause.bottom<=back.bottom &&
          pause.right<=document.querySelector("#flight-tools").getBoundingClientRect().left
        : back.bottom<pause.top;
      const minSize=compact?38:44;
      return logo.right<=back.left && back.height>=44 && Math.abs(logo.y-back.y)<1 &&
        railFits && restart.right<=pause.left && pause.right<=innerWidth &&
        Math.abs(restart.y-pause.y)<1 && Math.min(restart.height,pause.height)>=minSize &&
        Math.max(restart.bottom,pause.bottom)<=innerHeight;
    }),"Courses stays beside the logo, Restart stays beside Pause");
  }
  await checkFlightActions();
  await press(p.locator("#restart"));
  await p.locator(".sim[data-mode=ready] #control").waitFor();
  await press(p.locator("#watch"));
  await p.locator(".sim[data-mode=demo] #view").waitFor();
  await checkFlightActions();
  await press(p.locator("#restart"));
  await p.locator(".sim[data-mode=ready] #view").waitFor();
  assert.ok(await p.locator("#courses").isHidden());
  assert.equal(await p.locator("#phase").textContent(),"Pine Hollow");
  // Fly hands-off until grading, using the game's normal simulation steps.
  await p.evaluate(()=>{
    const raf=window.requestAnimationFrame, queue=[];
    const strike=Landing.directStrike;
    const height=document.querySelector("#height").textContent;
    try{
      Landing.directStrike=()=>undefined; // Keep the random storm event out of this tree-strike test.
      window.requestAnimationFrame=fn=>queue.push(fn);
      document.querySelector("#fly").click();
      for(let i=0;i<600 && document.querySelector("#overlay").hidden;i++){
        for(const fn of queue.splice(0))fn(i*100);
        if(i===5 && height===document.querySelector("#height").textContent)
          throw Error("Aircraft should descend immediately after Start approach");
      }
    } finally {
      Landing.directStrike=strike;
      window.requestAnimationFrame=raf;
      queue.forEach(fn=>window.requestAnimationFrame(fn));
    }
  });
  // A tree strike ends the flight with a single grade and the reason.
  assert.deepEqual(await p.locator("#grades h3").allTextContents(),["F Tree strike"]);
  assert.deepEqual(await p.locator("#grades .grade").allTextContents(),["F"]);
  assert.equal(await p.locator("#grades .phase-score, #grades .phase-grade").count(),0);
  await press(p.getByRole("button",{name:"Try again"}));
  assert.equal(await p.locator("#grades > *").count(),0);
  await p.locator(".sim[data-mode=ready] #view").waitFor();
  assert.ok(await p.locator("#courses").isHidden());
  assert.equal(await p.locator("#phase").textContent(),"Pine Hollow");
  await press(p.getByRole("button",{name:"Back to courses"}));
  await p.locator("#courses").waitFor();
  await checkHeader(true);
  await press(p.getByRole("link",{name:/The Notch/}));
  await press(p.locator("#control"));
  assert.equal(await p.locator(".sim").getAttribute("data-mode"),"fly");
  await press(p.locator("#restart"));
  assert.equal(await p.locator("#phase").textContent(),"The Notch");
  await p.locator(".sim[data-mode=ready] #view").waitFor();
  await p.keyboard.press("Space");
  assert.equal(await p.locator(".sim").getAttribute("data-mode"),"fly");
  await press(p.locator("#pause"));
  await press(p.getByRole("link",{name:"Squawk School home"}));
  await p.waitForURL(new URL("/",root).href);
  await p.locator("#activities").waitFor();
},{widths:"320,768,1024,1366"});
