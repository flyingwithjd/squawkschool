import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,press})=>{
  const valley=new URL("landing/valley/",process.env.BASE||"http://127.0.0.1:8765/");
  await p.goto(valley.href);
  await p.locator(".sim[data-mode=ready] #fly").waitFor();
  const instruments=()=>p.locator("#speed,#height,#pitch,#vsread,#heading,#power:visible").allTextContents();
  const initial=await instruments();

  // Run in 100 ms frames, stopping at rollout or the review.
  const runFlight=(button,stopAtRollout=false)=>p.evaluate(([button,stop])=>{
    const raf=window.requestAnimationFrame, queue=[];
    const phase=document.querySelector("#phase");
    try{
      window.requestAnimationFrame=fn=>queue.push(fn);
      document.getElementById(button).click();
      const start=performance.now();
      for(let i=0;i<600 && queue.length && document.querySelector("#overlay").hidden;i++){
        if(stop && phase.textContent.endsWith("Rollout"))break;
        if(button==="fly" && i===170)window.dispatchEvent(new KeyboardEvent("keydown",{code:"KeyD"}));
        for(const fn of queue.splice(0))fn(start+i*100);
      }
    }finally{
      window.requestAnimationFrame=raf;
      queue.forEach(fn=>requestAnimationFrame(fn));
    }
  },[button,stopAtRollout]);
  await runFlight("watch",true);
  await press(p.locator("#take"));
  assert.equal(await p.locator("#phase").textContent(),"Rollout");
  assert.notDeepEqual(await instruments(),initial);
  await press(p.locator("#restart"));
  assert.ok(await p.locator(".sim[data-mode=ready] #fly").isVisible());
  assert.equal(p.url(),valley.href);
  assert.equal(await p.locator("#phase").textContent(),"Valley");
  assert.deepEqual(await instruments(),initial);
  assert.ok(await p.locator("#overlay").isHidden());
  assert.ok(await p.locator("#courses").isHidden());
  assert.equal(await p.locator("#best").textContent(),"");

  // Resetting with a held yoke must also release its pointer capture.
  const yoke=await p.locator("#control").boundingBox();
  await p.mouse.move(yoke.x+yoke.width/2,yoke.y+yoke.height/2);
  await p.mouse.down();
  await p.locator("#control.active").waitFor();
  await p.keyboard.press("r");
  await p.mouse.up();
  assert.ok(await p.locator(".sim[data-mode=ready] #fly").isVisible());
  assert.equal(await p.locator("#control.active").count(),0);
  assert.deepEqual(await instruments(),initial);

  const height=Number(await p.locator("#height").textContent());
  await press(p.locator("#fly"));
  await p.waitForFunction(h=>Number(document.querySelector("#height").textContent)<h,height);
  assert.ok(await p.locator("#overlay").isHidden());
  await press(p.locator("#pause"));
  await p.locator("#overlay[data-page=pause]").waitFor();
  await press(p.locator("#overlay").getByRole("button",{name:"Restart"}));
  assert.ok(await p.locator("#overlay").isHidden());
  assert.deepEqual(await instruments(),initial);
  await runFlight("watch");
  await p.locator("#overlay[data-page=result]").waitFor();
  assert.deepEqual(await p.locator("#grades .grade").allTextContents(),["A+","A+"]);
  assert.equal(await p.locator("#grades .phase-score").count(),2);
  assert.ok(await p.locator("#grades").evaluate(el=>{
    const sheet=el.closest(".sheet");
    return sheet.scrollWidth<=sheet.clientWidth && el.getBoundingClientRect().bottom<=sheet.getBoundingClientRect().bottom;
  }),"Both phases should be visible when the review opens");
  await press(p.getByRole("button",{name:"Fly it yourself"}));
  assert.equal(await p.locator("#best").textContent(),"");
  // Hold right rudder on short final for a hard impact. With new pedals,
  // a hands-off arrival can stay on the pavement and earn two grades.
  await runFlight("fly");
  await p.locator("#overlay[data-page=result]").waitFor();
  assert.deepEqual(await p.locator("#grades .grade").allTextContents(),["F"]);
  assert.match(await p.locator(".flight-failure").innerText(),/Excessive impact/);
  const tip=p.locator("#grades p");
  assert.ok(await tip.isVisible());
  assert.match(await tip.innerText(),/steep at contact/);
  await press(p.getByRole("button",{name:"Try again"}));
  await press(p.locator("#landing-home"));
  await p.locator("#courses").waitFor();
},{widths:"390,1366"});
