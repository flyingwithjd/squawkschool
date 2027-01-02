// Jump between a passage and the mounted illustration without adding a
// history entry, resetting the exercise, or unlocking questions.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await diagramTest(async ({p,press,width})=>{
  const get = s => p.locator(s).first();
  const tap = s => press(get(s));
  const position = el => el.evaluate(n=>n.getBoundingClientRect().top);
  const aim = async el => {
    await el.evaluate(n=>n.scrollIntoView({block:"center",behavior:"instant"}));
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    return position(el);
  };
  const goto = async (path,selector) => {
    await p.goto(base+"/lesson/"+path);
    await get(selector).waitFor();
    await p.evaluate(()=>document.fonts.ready);
  };
  const back = async (button,top) => {
    await tap(".study-jump.is-return");
    await p.waitForFunction(([s,y])=>Math.abs(document.querySelector(s).getBoundingClientRect().top-y)<3,[button,top]);
    assert.equal(await get(button).evaluate(n=>n===document.activeElement),true,button+" gets focus back");
    assert.equal(await p.locator(".study-focus").count(),0);
  };
  await goto("gl1/parts",".ramp-figure");
  const path = () => p.evaluate(()=>[location.href,history.length,history.state?.sqsNav?.id]);
  const start = await path();
  assert.equal(await p.locator(".study-part").count(),4);
  const read = '.study-nav button[aria-label="Read the explanation"]';
  const play = '.study-nav button[aria-label$=": go to the activity"]';
  const check = '.study-nav button[aria-label="Check yourself"]';
  await tap(read);
  await p.waitForFunction(()=>Math.abs(document.querySelector(".study-reading").getBoundingClientRect().top-document.querySelector(".prog").getBoundingClientRect().bottom)<25);
  await tap(check);
  assert.ok(await get(".study-ask").evaluate(n=>n.getBoundingClientRect().bottom<=innerHeight));
  await tap(play);
  assert.ok(await get(".study-activity").evaluate(n=>n.getBoundingClientRect().top>=document.querySelector(".prog").getBoundingClientRect().bottom-1));
  await tap(".ramp-inputs [data-part=ailerons]");
  await tap(read);
  assert.match(await get(".study-focus").textContent(),/body and the wings/i);
  await tap(".study-jump");
  assert.match(await get('.ramp-feedback [aria-hidden=false]').textContent(),/right aileron/i);
  const link = ".study-part";
  const y = await aim(get(link));
  await tap(link);
  await get('.tour-nav [data-v=wing][aria-pressed="true"]').waitFor();
  assert.equal(await get(".tour-text h3").textContent(),"Wings");
  await back(link,y);
  assert.deepEqual(await path(),start);
  await tap(".ramp-switch");
  assert.match(await get('.ramp-feedback [aria-hidden=false]').textContent(),/right aileron/i);
  const find = ".study-links button:first-child";
  const where = await aim(get(find));
  await tap(find);
  assert.match(await get(".study-focus").textContent(),/Near the tips/);
  assert(await get(".study-focus").evaluate(n=>n.getBoundingClientRect().top>=document.querySelector(".prog").getBoundingClientRect().bottom-1));
  await back(find,where);
  assert.deepEqual(await path(),start);
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")).lessons.gl1.read),[]);
  // Leaving halfway through a long reading and deliberately continuing
  // from Course or Now should bring the same paragraph back into view.
  const mark = ".study-reading .prose h3:nth-of-type(3)";
  for (const [nav,button] of [["course",".study-next a"],["home","#begin"]]) {
    const top = await aim(get(mark));
    await tap('[data-nav="'+nav+'"]');
    await get(button).waitFor();
    assert.match(await get(button).textContent(),/Continue/);
    assert.match(await p.locator("main").innerText(),/Page 1 of 19 · The five major components/);
    await tap(button);
    await get(".ramp-figure").waitFor();
    await p.waitForFunction(([s,y])=>Math.abs(document.querySelector(s).getBoundingClientRect().top-y)<3,[mark,top]);
    assert.match(await get('.ramp-feedback [aria-hidden=false]').textContent(),/right aileron/i);
  }
  await goto("gl1/build",".switch-lesson-view button:nth-child(3)");
  await tap(".switch-lesson-view button:nth-child(3)");
  await press(p.locator(".worked-choice button").last());
  await tap(".worked-toggle");
  await get(".worked-reason").waitFor();
  const before = await path();
  const show = ".study-links button:last-child";
  const b = await aim(get(show));
  await tap(show);
  await get(".worked-reason").waitFor();
  assert.equal(await get(".switch-lesson-view button:nth-child(3)").getAttribute("aria-pressed"),"true");
  assert.match(await get(".study-ask p").textContent(),/rivet|streak/i);
  await back(show,b);
  assert.deepEqual(await path(),before);
  await tap(".switch-lesson-view button:nth-child(3)");
  await get(".worked-reason").waitFor();
  const within = async name => {
    await tap(".prog-trig");
    await tap(".prog-head [data-view=reading]");
    await press(p.locator(".prog-outline").getByRole("button",{name,exact:true}));
    await get(".prog-menu").waitFor({state:"hidden"});
  };
  await within("Structure");
  await get("[data-viz=structure] > *").waitFor();
  await within("Rivet check");
  await get(".worked-reason").waitFor();
  assert.deepEqual(await path(),before);
  await goto("gl1/papers",".study-ask");
  const paperwork = await path();
  await within("Check the registration");
  await p.waitForFunction(()=>document.activeElement.matches("h4") &&
    document.activeElement.getBoundingClientRect().top>=document.querySelector(".prog").getBoundingClientRect().bottom-1);
  assert.equal(await p.evaluate(()=>document.activeElement.innerText),"Check the registration");
  await within("Start of page");
  await p.waitForFunction(()=>scrollY===0);
  assert.deepEqual(await path(),paperwork);
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")).lessons.gl1.read),[]);
  // The last reading now has an exercise too. Going to its explanation
  // and back should keep the wind and the student's runway choice.
  await goto("gl19/how",".runway-choice");
  assert.equal(await p.locator(".page-visual").count(),1);
  assert(await get(".study-jump").isHidden());
  await tap(".runway-choice [data-v=gusts]");
  await tap(".runway-choice [data-v=home]");
  const decision = await aim(get(find));
  await tap(find);
  await get(".study-focus").waitFor();
  await back(find,decision);
  assert(await get(".study-jump").isHidden());
  assert.match(await get(".runway-choice .explain").textContent(),/Home keeps both margins/);
  await goto("gl1/scn",".study-flow [data-viz=scenario]");
  assert.equal(await p.locator(".study-ask").count(),0,"Scenario already asks for a decision");
});
