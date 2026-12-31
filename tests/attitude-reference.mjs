import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

// One common face, banking and pitching contexts. The bank pointer
// follows the sky. Pitch is a translation inside that rotation.
await diagramTest(async({open,press,fit,p})=>{
  const lab=await open("gl13/aihi",".attitude-lab");
  const frame=f=>f.locator("svg.full");
  await lab.getByRole("slider",{name:"Bank"}).fill("20");
  await lab.getByRole("slider",{name:"Pitch"}).fill("10");
  assert.match(await lab.locator(".explain").innerText(),/Both gold tips are above/);
  await lab.getByRole("slider",{name:"Pitch"}).fill("0");
  assert.doesNotMatch(await lab.locator(".explain").innerText(),/Both gold tips/);
  const ref=async(f,k)=>(await f.locator('[data-pointer="'+k+'"]').getAttribute("transform"));
  for(const [b,a] of [[0,0],[60,15],[-60,-15],[25,-5],[-35,10]]){
    await lab.locator("input").first().fill(String(b));
    await lab.locator("input").last().fill(String(a));
    assert.equal(await ref(lab,"sky"),"rotate("+(-b)+")");
    assert.equal(await ref(lab,"pitch"),"translate(0 "+(3.2*a)+")");
    assert.ok(await frame(lab).evaluate(el=>!(/NaN|undefined/.test(el.innerHTML))));
    const note=await frame(lab).getAttribute("aria-label");
    if(b)assert.ok(note.includes(Math.abs(b)+"° "+(b>0?"right":"left")));
    if(a)assert.ok(note.includes(Math.abs(a)+"° "+(a>0?"up":"down")));
    await fit(lab);
  }
  await press(lab.locator(".level"));
  assert.equal(await ref(lab,"sky"),"rotate(0)");
  assert.equal(await ref(lab,"pitch"),"translate(0 0)");
  const panels=await open("fl11/ua",".unusual-lab");
  const answers=panels.locator(".pick-attitude button");
  const title=panels.locator(".explain h3");
  for(const [i,key,pattern] of [[1,0,/high/],[2,2,/disagrees/],[3,1,/low/]]){
    await press(panels.locator('[data-v="'+i+'"]'));
    assert.equal(await panels.locator(".pick-attitude button.on").count(),0);
    assert.match(await title.textContent(),/Which/);
    await press(answers.nth((key+1)%3));
    assert.match(await title.textContent(),/Trace/);
    await press(answers.nth(key));
    assert.match(await title.textContent(),pattern);
    assert.equal(await panels.locator(".pick-attitude button.on").count(),1);
    assert.equal((await ref(panels,"turn"))==="rotate(0)",i===2);
    await fit(panels);
  }
  // Changing the reading cannot grade an unscored cross-check.
  assert.equal(await p.locator(".unusual-lab button[aria-pressed=true]").count(),2);
});
