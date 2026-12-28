// Compare the lamps rather than only the caption. Also try arriving before
// another pilot's lighting interval expires with and without keying the mic.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;

await diagramTest(async({p,open,press,fit})=>{
  await p.clock.install();
  const lights=await open("gl15/apt",".viz.airport-lighting");
  const level=()=>lights.locator(".lt-runway-lamps").getAttribute("opacity");
  assert.equal(await level(),"0.58");
  assert.match(await lights.locator(".lt-count").innerText(),/unknown/);
  await fit(lights);
  await p.clock.fastForward(65000);
  assert.equal(await level(),"0.03");
  const tabs=p.locator(".switch-lesson-view button");
  await press(tabs.last());
  const art=p.locator(".obstruction");
  const panel=art.locator(".stage svg");
  const next=art.getByRole("button",{name:"Next flash"});
  const pick=key=>press(art.locator('button[data-v="'+key+'"]'));
  await art.waitFor();
  for(const expected of ["Middle","Top","Lower","Middle"]){
    const lit=await panel.locator('[data-lit="true"]').evaluateAll(ns=>ns.map(n=>n.dataset.level));
    assert.deepEqual(lit,[expected,expected]);
    assert.equal(await panel.locator('[data-lit="true"] circle[r="2.6"][fill="#f9fcff"]').count(),2);
    assert.equal(await panel.locator('[data-lit="false"] circle[r="2.6"][fill="#f9fcff"]').count(),0);
    await fit(art);
    await press(next);
  }
  await press(art.getByText("Trace wires",{exact:true}));
  const span=panel.locator(".span-wires[data-traced=true]");
  const curves=span.locator("path[stroke='#ffcd69']");
  assert.equal(await curves.count(),3);
  const bottom=await curves.last().evaluate(el=>{
    const length=el.getTotalLength();
    return Math.max(...Array.from({length:201},(_,i)=>el.getPointAtLength(length*i/200).y));
  });
  const lamps=await panel.locator('[data-level="Lower"]').evaluateAll(els=>els.map(e=>+e.firstChild.getAttribute("cy")));
  assert.ok(lamps.some(y=>y>bottom)&&lamps.some(y=>y<bottom));
  await pick("day");
  assert.equal(await curves.count(),3);
  await fit(art);
  for(const type of ["white","dual"]){
    await pick(type);
    assert.ok(!await art.getByText("Trace wires",{exact:true}).isVisible());
    for(const time of ["day","night"]){
      await pick(time);
      const red=type==="dual"&&time==="night";
      const count=()=>panel.locator(red?'circle[r="2.6"][fill="#ff6557"]':'circle[r="2.6"][fill="#f9fcff"]').count();
      assert.equal(await count(),red?7:3);
      await press(art.getByRole("button",{name:"Between flashes"}));
      assert.equal(await count(),red?4:0);
      await fit(art);
      await press(art.getByRole("button",{name:"Show flash"}));
    }
  }
  // Another pilot's activation is not a known interval. The student can
  // try waiting, key the lights, then compare the same wait after rekeying.
  const airport=await open("ap5/bcn",".viz.airport-lighting");
  const interval=airport.locator(".lt-clock"),jump=airport.getByRole("button",{name:"Jump 5 min"});
  const taps=n=>airport.locator(".mic").evaluate((button,n)=>{for(let i=0;i<n;i++)button.click();},n);
  const remaining=()=>interval.textContent();
  assert.match(await airport.locator(".lt-count").innerText(),/unknown/);
  assert.equal(await interval.isVisible(),false);
  await press(jump);
  assert.equal(await level(),"0.03");
  assert.ok(await jump.isDisabled());
  await taps(7);
  assert.equal(await level(),"1");
  assert.match(await remaining(),/^1(5:00|4:59) left/);
  await press(jump);
  assert.match(await remaining(),/^(10:00|9:59) left/);
  await press(jump);
  await taps(5);
  assert.ok(await jump.isDisabled());
  await p.clock.fastForward(5100);
  assert.equal(await level(),"0.58");
  assert.match(await remaining(),/^1(5:00|4:59) left/);
  await fit(airport);
  await press(jump);
  await press(jump);
  assert.equal(await level(),"0.58");
  await press(jump);
  assert.ok(await jump.isDisabled());
  assert.equal(await level(),"0.03");
  assert.equal(await remaining(),"");
  await p.goto(base+"/teach/gl15/apt");
  const first=p.locator(".teaching .airport-lighting");
  await first.locator(".mic").waitFor();
  assert.equal(await level(),"0.58");
  await p.clock.fastForward(48000);
  await first.locator(".mic").evaluate(e=>{for(let i=0;i<7;i++)e.click();});
  assert.equal(await level(),"1");
  await p.clock.fastForward(895000);
  assert.equal(await level(),"1");
  await p.clock.fastForward(6000);
  assert.equal(await level(),"0.03");
  await press(tabs.last());
  await art.waitFor();
  assert.equal(await art.locator(".explain:visible").count(),0);
  await press(p.locator(".teach-prompts summary").first());
  await art.locator(".explain:visible").waitFor();
  assert.match(await p.locator(".teach-sources a").first().getAttribute("href"),/chap2_section_2/);
});
