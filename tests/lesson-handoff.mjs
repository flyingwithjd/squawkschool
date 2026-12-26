// The URL and history state change before the new lesson mounts. A
// click in that gap must still use the current visit's return address.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
await diagramTest(async({p,press})=>{
  const back=p.locator("#page-back");
  await p.goto(base+"/course");
  await p.locator("#cq").fill("Four forces");
  const course=await p.evaluate(()=>history.state.sqsNav.id);
  await press(p.locator('a.srow[href="/lesson/gl1/aero"]').first());
  await p.locator(".sec h2").waitFor();
  await press(p.locator(".prog-trig"));
  await press(p.locator(".prog-row").filter({hasText:"The three axes of flight"}).first());
  assert.equal(await back.locator("span").textContent(),"Page 4");
  const during=await p.evaluate(()=>new Promise(resolve=>{
    // Registered after the school's navigation handler.
    // Observe the pending entry and press Back before the view mounts.
    window.addEventListener("popstate",()=>{
      const b=document.getElementById("page-back");
      resolve([location.pathname,b.querySelector("span").textContent]);
      b.click();
    },{once:true});
    history.back();
  }));
  assert.deepEqual(during,["/lesson/gl1/aero/","Course"]);
  await p.locator("#cq").waitFor();
  assert.equal(await p.locator("#cq").inputValue(),"Four forces");
  assert.equal(await p.evaluate(()=>history.state.sqsNav.id),course,"Must return to the real search visit");
  await p.goForward();
  await p.waitForURL("**/lesson/gl1/aero/");
  await p.locator(".sec h2").waitFor();
  assert.equal(await back.locator("span").textContent(),"Course");
});
