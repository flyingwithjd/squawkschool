// Start a teaching discussion on an instrument setting. The stem stays
// fixed while a student tries its counterexample and while copying a link.
import assert from "node:assert/strict";
import {diagramTest,navigateSchool} from "./viz-driver.mjs";
import {reasoning as speeds} from "../data/text/vs1.js";
import {reasoning as failures} from "../data/text/gl13.js";
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
await diagramTest(async({p,press,width,fit})=>{
  await p.addInitScript(()=>Object.defineProperty(navigator,"clipboard",{value:{writeText:async link=>{window.copied=link}}}));
  const record=()=>p.evaluate(()=>localStorage.getItem("ppg.v1"));
  await p.goto(base+"/course");
  await p.locator("#cq").waitFor();
  const before=await record();
  for(const [path,examples] of [["vs1/dial",speeds.dial.topics],["gl13/block",failures.block.topics]]) {
    for(const [choice,row] of Object.entries(examples)) {
      const teach=base+"/teach/"+path+"/1/"+choice;
      await p.goto(teach);
      const active=p.locator(path==="vs1/dial"?".vs-chip.on":".pitot-lesson .chip.on").first();
      await active.waitFor();
      const title=p.locator(".teaching h1 span:visible").first();
      assert.equal((await title.innerText()).trim(),row.question);
      if(path==="vs1/dial"){
        const i=await active.evaluate(el=>Array.from(document.querySelectorAll(".vs-chip")).indexOf(el));
        assert.equal(["vs0","vs1","vfe","vno","yel","vne","vr","vx","vy","vg","va"][i],choice);
        assert.ok(!await p.locator(".vs-notes").isVisible());
      } else {
        assert.equal(await active.getAttribute("data-v"),choice);
        if(choice==="pitotdrain"){
          await press(p.locator('[data-v="slow"]'));
          assert.equal(await p.locator(".ps-gauge").first().getAttribute("data-indicated"),"100");
        }
      }
      await press(p.locator(".teach-prompts summary").first());
      await p.locator(".teach-second").waitFor();
      assert.equal(await p.locator(".teach-second h2").innerText(),row.change);
      await fit(p.locator(".teaching .viz").first(),36);
      const links=p.locator(".teach-links");
      await press(links.locator("button"));
      assert.equal(await p.evaluate(()=>window.copied),teach);
      assert.equal(await links.locator("a").first().getAttribute("href"),"/lesson/"+path+"/view/1/"+choice);
      assert.equal(await record(),before);
    }
  }
  await p.goto(base+"/teach/vs1/dial/1/yel");
  await p.locator(".vs-rough").waitFor();
  await press(p.locator(".teach-links a").first());
  await p.locator(".study-flow .vs-rough").waitFor();
  assert.equal(await p.locator(".why-reading p").first().innerText(),speeds.dial.topics.yel.why);
  assert.equal(await p.locator(".why-reading a").first().getAttribute("href"),"/teach/vs1/dial/1/yel");
  await press(p.locator(".vs-chip").nth(0));
  assert.match(await p.locator(".vs-val").textContent(),/^40/);
  await p.goBack();
  await p.locator(".teaching .vs-rough").waitFor();
  await p.goto(base+"/teach/gl13/block/1/pitot");
  await p.locator('.chip.on[data-v="pitot"]').waitFor();
  await press(p.locator(".switch-lesson-view button").nth(1));
  await p.waitForURL("**/teach/gl13/block/2/");
  await press(p.locator(".switch-lesson-view button").nth(0));
  await p.waitForURL("**/teach/gl13/block/1/pitot/");
  // Invalid links aren't published as static pages. Exercise the router’s
  // recovery for a missing focus from inside an open lesson.
  await navigateSchool(p,"/teach/vs1/dial/1/missing");
  await p.locator(".vs-chip").first().waitFor();
  // An unknown focus returns to the base question and its dial reading.
  assert.equal(await p.locator(".vs-chip.on").count(),1);
  assert.match(await p.locator(".vs-val").textContent(),/^40/);
  assert.equal((await p.locator(".teaching h1").innerText()).trim(),speeds.dial.question);
  console.log(width,"all airspeed and pitot selections passed");
});
