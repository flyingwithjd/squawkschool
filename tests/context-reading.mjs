// On stacked layouts Read should follow a specific choice as well as
// respect the active pane. Return should recover the original view.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async ({p,open,press})=>{
  const one = s => p.locator(s).first();
  const check = async (control, phrase, selection="aria-pressed")=>{
    const btn=one(control);
    await press(btn);
    const read=p.getByRole("button",{name:"Read the explanation",exact:true});
    await read.waitFor();
    const before=await p.evaluate(()=>[location.href,history.length,scrollY]);
    await press(read);
    const passage=one(".study-focus");
    assert.match(await passage.textContent(),phrase);
    assert.ok(await passage.evaluate(e=>e.getBoundingClientRect().top>=document.querySelector(".prog").getBoundingClientRect().bottom-1));
    await press(p.getByRole("button",{name:"Return to the activity"}));
    assert.equal(await btn.getAttribute(selection),"true",control);
    const back=await p.evaluate(()=>[location.href,history.length,scrollY]);
    assert.deepEqual(back.slice(0,2),before.slice(0,2));
    assert.ok(Math.abs(back[2]-before[2])<3,control+" returns to the same position");
  };
  const second=".switch-lesson-view button:last-child";
  await open("gl1/engine",".eng4 .e4-say");
  await check(".eng4 [data-v='2']",/Power\. The burning/);
  await check(second,/Two ways a burn/);
  await open("gl1/papers",".cp-tabs");
  await check(".cp-tabs button:nth-child(2)",/Check the registration/);
  await check(second,/maintenance logs/);
  await open("gl1/cert",".pp-list");
  await check(".pp-list li:nth-child(2) button",/Pre-solo knowledge/,"aria-expanded");
  await open("gl1/axes",".manual-axis");
  await check(".manual-axis [data-v=pitch]",/Lateral axis/);
  await open("gl1/subs","[data-v=brk]");
  await check("[data-v=brk]",/Brakes\./);
},{widths:"320,390,820"});
