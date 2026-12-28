// Leaving a calculation to read the explanation is part of practice.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async ({p,press,open,fit,width})=>{
  const base=process.env.BASE||"http://127.0.0.1:8765";
  const url=new URL("/mental-math/",base).href;
  const card=p.locator(".math-card"),menu=p.locator(".math-menu"),hint=card.locator(".math-hint");
  const input=card.locator("input[type=text]").first();
  const snapshot=()=>card.evaluate(el=>({
    question:el.querySelector(".math-prompt").textContent,
    lesson:el.querySelector(".math-reading")?.getAttribute("href"),
    solution:el.querySelector(".math-steps").textContent,
    text:el.querySelector("input[type=text]").value,
    letter:el.querySelector(":checked")?.value,
    locked:el.querySelector("input[type=text]").disabled,
    equation:el.querySelector(".math-equation")?.textContent
  }));
  const select=async(title,useKeyboard=true)=>{
    await press(menu.locator("summary"));
    const q=menu.locator("input");
    if(useKeyboard){
      await q.fill(title.toUpperCase());
      await q.press("Enter");
    }else await press(menu.getByRole("button",{name:title,exact:true}));
    assert.equal(await menu.locator(".math-current").innerText(),title);
  };

  await p.goto(url);
  await input.fill("01R");
  await press(card.locator(".calc-check"));
  const previous=await snapshot();
  assert.equal(previous.letter,"R");
  assert.ok(previous.locked&&previous.solution);
  const reading=card.locator(".math-reading");
  await reading.press("Enter");
  await p.locator(".study-flow").waitFor();
  await press(p.locator("#page-back"));
  await reading.waitFor();
  assert.deepEqual(await snapshot(),previous);
  await p.waitForFunction(()=>document.activeElement?.classList.contains("math-reading"));
  await press(card.locator(".math-next"));
  assert.notEqual((await snapshot()).question,previous.question);
  assert.equal(await input.inputValue(),"");
  assert.equal(await card.locator("input[type=radio]").count(),0);
  await fit(card);
  if(width===320||width===390){
    const [top,bottom]=await p.evaluate(()=>[
      document.querySelector(".math-drawing").getBoundingClientRect().top,
      document.querySelector("#top").getBoundingClientRect().bottom
    ]);
    assert.ok(top>=bottom-1,"Drawing starts at "+top+", header ends at "+bottom);
  }
  await select("Fahrenheit to Celsius");
  await select("Zulu to local time");
  await select("Height on a 3° path");
  await select("Lift in a bank");
  await input.fill("4,200");
  await press(card.locator(".calc-check"));
  assert.match((await snapshot()).solution,/^Correct/);
  // Restoring the visit must not carry an answer into a new one.
  const share=p.url();
  assert.equal(new URL(share).search,"?topic=liftNeed");
  await p.reload();
  await input.waitFor();
  assert.equal(await input.inputValue(),"");
  assert.equal((await snapshot()).solution,"");

  const inline=await open("gl14/calc",".math-inline");
  await press(inline.locator("summary").first());
  await select("Speed between checkpoints",false);
  await input.fill("43");
  await press(hint);
  const draft=await snapshot();
  assert.ok(draft.solution&&!draft.locked);
  const recap=p.locator(".lesson-key"),link=recap.locator(".lesson-topics a").first();
  await press(recap.locator("summary").first());
  await link.press("Enter");
  await p.waitForURL(/\/acs\/PA\./);
  await p.goBack();
  await hint.waitFor();
  assert.deepEqual(await snapshot(),draft);
  assert.equal(await hint.getAttribute("aria-expanded"),"true");
  assert.ok(await recap.evaluate(el=>el.open));
  assert.ok(!(await p.locator(".lesson-extras").evaluate(el=>el.open)));
  await p.waitForFunction(()=>document.activeElement?.matches(".lesson-topics a"));
  await press(card.locator(".calc-check"));
  const checked=await snapshot();
  assert.ok(checked.locked&&checked.equation);
  await press(link);
  await p.waitForURL(/\/acs\/PA\./);
  await p.goBack();
  await card.locator(".math-next").waitFor();
  assert.deepEqual(await snapshot(),checked);
});
