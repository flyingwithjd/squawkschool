// Keep a fresh example available between the check and its scored review.
import assert from "node:assert/strict";
import { QUESTIONS } from "../data/index.js";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";

await diagramTest(async ({p,open,press})=>{
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")));
  await press(await open("gl1/check1",".cp-btns .pri"));
  for(const id of ["gl1-02","gl1t-01","gl1-16"]){
    const q=QUESTIONS[id];
    assert.equal(await p.locator(".qtext").textContent(),q.q);
    const choices=p.locator(".choice");
    const wrong=await choices.evaluateAll((buttons,right)=>buttons.findIndex(b=>b.lastChild.textContent!==right),q.c[q.a]);
    assert.ok(wrong>=0);
    await press(choices.nth(wrong));
    await press(p.locator(".conf .chip:last-child"));
    await press(p.locator(".verdict [data-primary]"));
  }
  const practice=async button=>{
    await button.waitFor();
    const before=await saved();
    await press(button);
    const sheet=p.locator("dialog.quiz-work");
    await press(sheet.locator(".compare-options button").first());
    await sheet.locator(".compare-feedback strong").waitFor();
    await press(sheet.getByRole("button",{name:"Close",exact:true}));
    await sheet.waitFor({state:"detached"});
    assert.deepEqual(await saved(),before,"the score, schedule and course progress must stay put");
  };
  await practice(p.locator(".next-btns .quiz-compare.pri"));
  const state=await saved();
  assert.equal(Object.keys(state.blind).length,3);
  await press(p.locator(".next-btns .arrow"));
  await p.locator(".secnav").waitFor();
  await navigateSchool(p,"/review");
  const lead=p.locator('.recall-lead[data-kind="revisit"]');
  assert.match(await lead.locator("h1").textContent(),/3 questions/);
  assert.match(await p.locator(".recall-later").textContent(),/12 hours/);
  await practice(lead.locator(".quiz-compare.pri"));
  const after=await saved();
  assert.deepEqual(after.items,state.items);
  assert.deepEqual(after.blind,state.blind);
  const due=Math.max(...Object.values(after.items).map(i=>i.due));
  await p.addInitScript(now=>{Date.now=()=>now},due+1);
  await p.reload();
  await press(p.locator('.recall-lead[data-kind="lesson"] .btn.pri'));
  await p.locator(".qtext").waitFor();
  assert.equal(await lead.count(),0);
},{
  widths:"390,1366",
  prepare:p=>p.addInitScript(()=>{
    if(!localStorage.getItem("ppg.v1"))localStorage.setItem("ppg.v1",JSON.stringify({
      v:1,items:{},lessons:{gl1:{read:["parts","c172"]}}
    }));
  })
});
