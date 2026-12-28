// A student can explain a miss, compare a second situation, then continue
// exactly where they were. Do not let the unscored example change readiness.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({open,p,width,press})=>{
  await open("gl1/check1",".reader .sec");
  const button=(key)=>p.locator(key).first();
  const queue=["gl1-16","gl1x-60","gl1-22"];
  const state=()=>p.evaluate(async()=>{
    const v=document.querySelector('meta[name=build]').content;
    const s=(await import("/js/core/store.js?v="+v)).S();
    return JSON.stringify([s.items,s.blind,s.lessons]);
  });
  await p.evaluate(async queue=>{
    const v=document.querySelector('meta[name=build]').content;
    const {session}=await import("/js/views/quiz.js?v="+v);
    const sec=document.querySelector(".reader .sec");
    const root=document.createElement("div");
    root.className="quiz-in-lesson";
    sec.replaceChildren(root);
    session(root,{queue,mode:"learn",inLesson:true});
  },queue);
  const grade=async (correct,id,index)=>{
    const n=await p.evaluate(async({id,correct})=>{
      const v=document.querySelector('meta[name=build]').content;
      const q=(await import("/data/index.js?v="+v)).QUESTIONS[id];
      return [...document.querySelectorAll(".choice")].findIndex(b=>(b.lastChild.textContent===q.c[q.a])===correct);
    },{id,correct});
    assert.ok(n>=0);
    await press(p.locator(".choice").nth(n));
    await press(p.locator(".conf button.chip").nth(index));
  };
  const before=()=>p.locator(".qtext").innerText();
  await grade(false,queue[0],2);
  const a=await state(), question=await before();
  await press(button(".quiz-compare"));
  const dialog=p.locator(".quiz-work");
  const fit=async()=>{
    await p.evaluate(()=>document.fonts.ready);
    assert.deepEqual(await dialog.evaluate(d=>[d.scrollWidth<=d.clientWidth+1,d.getBoundingClientRect().right<=innerWidth]),[true,true]);
  };
  const entry=dialog.locator(".compare-task input[type=text]");
  await entry.waitFor();
  assert.equal(await dialog.locator(".compare-options").count(),0);
  assert.doesNotMatch(await dialog.innerText(),/13 gallons/);
  await fit();
  await press(dialog.locator(".compare-task .calc-check"));
  assert.equal(await entry.getAttribute("aria-invalid"),"true");
  assert.equal(await dialog.locator(".compare-feedback p").count(),0);
  await entry.fill("16");
  await press(dialog.locator(".compare-task .calc-check"));
  await dialog.locator(".compare-feedback p").first().waitFor();
  assert.match(await dialog.locator(".compare-feedback").innerText(),/13/);
  assert.match(await dialog.locator(".compare-feedback strong").innerText(),/Answer.*13 gallons/);
  assert.equal(await dialog.locator(".wrong input").inputValue(),"16");
  await fit();
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+"/apply"+width+".png"});
  await press(button(".quiz-work .compare-reading summary"));
  await dialog.locator(".compare-reading .prose p:not([role])").first().waitFor();
  await fit();
  if(width>750)await p.keyboard.press("Escape");
  else await press(dialog.locator("button[aria-label=Close]"));
  await dialog.waitFor({state:"detached"});
  assert.equal(await state(),a);
  assert.equal(await before(),question);
  await press(button(".verdict .btn.pri"));
  await grade(true,queue[1],0);
  const b=await state();
  await press(button(".quiz-compare"));
  assert.match(await dialog.locator(".compare-task h3").innerText(),/just delivered power/);
  assert.equal(await dialog.locator(".compare-model").count(),1);
  assert.doesNotMatch(await dialog.innerText(),/Exhaust clears/);
  await press(button(".quiz-work .compare-model summary"));
  assert.match(await dialog.locator(".compare-model").innerText(),/Exhaust clears.*Intake.*compression/);
  await fit();
  await press(dialog.locator("button[aria-label=Close]"));
  await dialog.waitFor({state:"detached"});
  assert.equal(await state(),b);
  await press(button(".verdict .btn.pri"));
  await grade(true,queue[2],2);
  assert.equal(await p.locator(".quiz-compare").count(),0);
});
