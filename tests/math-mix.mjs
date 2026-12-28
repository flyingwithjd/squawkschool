// A miss comes back with fresh numbers in mixed practice. Choosing a topic
// or skipping a question must never count as an attempt.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {mathIndex} from "../data/math-index.js";
import {drills} from "../js/core/mental-math.js";

await diagramTest(async({p,width,press,fit})=>{
  const base=process.env.BASE||"http://127.0.0.1:8765";
  const url=new URL("/mental-math?topic=cross",base).href;
  await p.goto(url);
  const card=p.locator(".math-card");
  const skill=()=>card.getAttribute("data-skill");
  const prompt=()=>card.locator(".math-prompt").textContent();
  const input=card.locator("input[type=text]").first();
  const record=()=>p.evaluate(()=>localStorage.getItem("ppg.v1"));
  const mix=async()=>{
    const was=await skill();
    await press(p.locator(".math-shuffle"));
    const now=await skill();
    assert.notEqual(was,now);
    assert.equal(now,new URL(p.url()).searchParams.get("topic"));
    assert.equal(await input.inputValue(),"");
    assert.equal(await card.locator(".math-steps").textContent(),"");
    return now;
  };
  const answer=async(right=true)=>{
    const d=drills[await skill()];
    const q=await prompt();
    const drill=Array.from({length:d.count},(_,i)=>d.at(i)).find(t=>t.question===q);
    assert.equal(drill.fields.length,1);
    const [f]=drill.fields;
    await input.fill(right?String(f.value).padStart(f.time?4:1,"0"):"300");
    await press(card.locator(".calc-check"));
    assert.equal(await card.locator(right?".right":".wrong").count(),1);
  };
  const select=async id=>{
    const picker=p.locator(".math-menu");
    const title=mathIndex.find(t=>t.id===id).title;
    await press(picker.locator("summary"));
    await picker.locator("input").fill(title);
    await press(picker.getByRole("button",{name:title,exact:true}));
    assert.equal(await skill(),id);
  };
  const before=await prompt(), initial=await record();
  await answer(false);
  for(let i=0;i<4;i++){
    assert.notEqual(await mix(),"cross");
    await press(card.locator(".math-hint"));
  }
  await select("eta");
  await answer();
  assert.notEqual(await mix(),"cross");
  await select("isa");
  await answer();
  assert.equal(await mix(),"cross");
  assert.notEqual(await prompt(),before);
  assert.match(await card.locator(".math-task .label").innerText(),/try again/i);
  await fit(card);
  await answer();
  assert.equal(await record(),initial);
  await select("isa");
  await answer(false);
  await select("isa");
  await answer();  // A voluntary practice correction clears the need to revisit.
  await select("eta");
  await answer();
  await select("cross");
  await answer();
  await mix();
  assert.doesNotMatch(await card.locator(".math-task .label").innerText(),/try again/i);
  assert.equal(await record(),initial);
  // A deck without mistakes should cover each skill once before repeating,
  // even across wraparound and without adding any browser-history entries.
  await p.goto(url);
  await card.waitFor();
  const loop=await p.evaluate(n=>{
    const found=[], len=history.length;
    for(let i=0;i<n*2;i++){
      found.push(document.querySelector(".math-card").dataset.skill);
      document.querySelector(".math-shuffle").click();
    }
    return {found,increase:history.length-len};
  },mathIndex.length);
  assert.equal(new Set(loop.found.slice(0,mathIndex.length)).size,mathIndex.length);
  assert.equal(loop.found.some((x,i)=>i&&loop.found[i-1]===x),false);
  assert.equal(loop.increase,0);
  assert.equal(await record(),initial);
  console.log(width,"mixed practice, independent retries, score and history isolation OK");
});
