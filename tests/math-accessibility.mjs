// Check actual hit targets, including the fixed tabs and the sheet header.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,width})=>{
  const height=({320:568,375:667,390:844,667:375})[width]||850;
  await p.setViewportSize({width,height});
  const base=process.env.BASE||"http://127.0.0.1:8765";
  await p.goto(new URL("/mental-math?topic=closing",base).href);
  const entry=p.locator(".math-card input[type=text]");
  await entry.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  const tab=process.env.WEBKIT?"Alt+Tab":"Tab";
  const key=k=>p.keyboard.press(k);
  async function visible(selector){
    const ok=await p.locator(selector).evaluate(el=>{
      const r=el.getClientRects()[0];
      return r&&[r.top+2,r.bottom-2].every(y=>el.contains(document.elementFromPoint(r.x+r.width/2,y)));
    });
    assert.ok(ok,width+" obscured "+selector);
  }
  await entry.fill("2");
  await key("Enter");
  await visible(".calc-notice");
  await visible(".calc-select input:focus");
  await key("Space");
  await key(tab);
  if(width===390&&!process.env.WEBKIT){
    await p.emulateMedia({forcedColors:"active"});
    const turn=p.locator(".calc-select");
    const left=await turn.screenshot();
    for(const arrow of ["ArrowRight","ArrowLeft"]){
      await key("Shift+Tab");
      await key(arrow);
      await key(tab);
      await visible(".calc-check:focus");
      assert.equal(left.equals(await turn.screenshot()),arrow==="ArrowLeft","selection lost in forced colors");
    }
    await p.emulateMedia({forcedColors:"none"});
  }
  assert.equal(await p.locator(".calc-select :checked + span").evaluate(el=>getComputedStyle(el).textDecorationLine),"underline");
  if(width===320){
    await key(tab);
    await key("Enter");
    await visible(".math-steps p");
    await visible(".math-hint:focus");
    await key("Enter");
    await visible(".math-hint:focus");
    await key("Shift+"+tab);
  }
  await key("Enter");
  await visible(".math-steps strong");
  assert.match(await p.locator(".math-steps").innerText(),/direction right/);
  if(await p.locator(".math-steps strong:focus").count())await key(tab);
  await visible(".math-next:focus");
  await key("Enter");
  await visible(".math-prompt:focus");

  if(width!==667)return;
  // The review must scroll the sheet alone, including after failed validation.
  const before=await p.evaluate(async()=>{
    const {openStudyDialog}=await import("/js/views/studyhelp.js");
    const {workThrough}=await import("/js/views/work-through.js");
    const trigger=document.querySelector(".math-hint");
    const sheet=openStudyDialog(document.querySelector("main"),trigger,"Work it out","");
    sheet.classList.add("quiz-work");
    await workThrough(sheet,"gl17/med",{id:"gl17-01",lesson:"gl17"});
    return scrollY;
  });
  const fields=p.locator("dialog .calc-entry input");
  await fields.first().focus();
  for(const value of ["13","28","2028"]){
    await p.keyboard.type(value);
    await key("Enter");
  }
  await visible("dialog input[aria-invalid=true]:focus");
  await visible("dialog .calc-notice");
  await fields.first().fill("02");
  await fields.last().press("Enter");
  await visible("dialog .compare-feedback strong");
  assert.match(await p.locator(".compare-feedback").innerText(),/month and year right\. Check the day\./);
  assert.equal(await p.evaluate(()=>scrollY),before);
},{widths:"320,375,390,667"});
