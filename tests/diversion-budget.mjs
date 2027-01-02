// Seven extra minutes into the wind cost another five minutes coming back.
// The same delay in the pattern should leave the turn point untouched.
import assert from "node:assert/strict";
import {diagramTest, navigateSchool} from "./viz-driver.mjs";
import {returnPlan} from "../js/viz/diversion-budget.js";

const trials=[
  // Minutes past A, delay at home, distance back, flight time back, local landing, usable gal, minutes left.
  [0,  0,35,   20,"19:55","10.8",72],
  [0,  7,35,   20,"20:02","9.75",65],
  [7,  7,43.75,25,"20:14","7.95",53],
  [7,  0,43.75,25,"20:07","9.0", 60],
  [14, 0,52.5, 30,"20:19","7.2", 48],
  [14, 7,52.5, 30,"20:26","6.15",41]
];
for(const [out,delay,nm,back,landing,fuel,left] of trials){
  const r=returnPlan(out,delay);
  assert.deepEqual([r.nm,r.back,r.landing,r.fuel,r.left],[nm,back,landing,fuel,left]);
  assert.equal(r.trip,out+back+8+delay);
  assert.equal(r.retrace,back-20);
  assert.equal(r.later,r.trip-28-delay);
  assert.equal(r.margin,left-60);
}

await diagramTest(async({p,open,press,fit})=>{
  const root=await open("gl18/how",".page-visual");
  const button=(scope,name)=>scope.getByRole("button",{name,exact:true});
  const tab=name=>press(button(root.locator(".switch-lesson-view"),name));
  const f=root.locator("figure.diversion-budget"), chart=f.getByRole("img");
  const set=async name=>{
    const b=button(f,name);
    if(await b.getAttribute("aria-pressed")!=="true")await press(b);
    assert.equal(await b.getAttribute("aria-pressed"),"true");
  };
  await root.locator(".worked-example").waitFor();
  await tab("Time to turn");
  await chart.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  assert.equal(await button(f,"At A").getAttribute("aria-pressed"),"true");
  assert.equal(await button(f,"No delay").getAttribute("aria-pressed"),"true");
  const smallest=await chart.locator("text").evaluateAll(texts=>Math.min(...texts.map(t=>{
    const m=t.getScreenCTM();
    return parseFloat(getComputedStyle(t).fontSize)*Math.hypot(m.a,m.b);
  })));
  assert.ok(smallest>=11,"Smallest label is "+smallest+"px");

  for(const [out,delay,nm,back,landing,fuel,left] of trials){
    await set(out?"+"+out+" min":"At A");
    await set(delay?"7 min delay":"No delay");
    const labels=await chart.locator("text").allTextContents();
    for(const str of ["Cedar · MIRL U/S","Birch · unlit","Home · lit","Night · 20:00",
      nm+" NM home · "+back+" min at 105 kt", landing, fuel+" gal · "+left+" min"]){
      assert.ok(labels.includes(str),str);
    }
    assert.equal(labels.includes("+7 min"),!!delay);
    const status=await f.getByRole("status").textContent();
    assert.ok(status.includes(landing+" with "+fuel+" usable gallons or "+left+" minutes left"));
    assert.ok((await chart.getAttribute("aria-label")).includes(status));
    const goal=await f.locator(".caption").innerText();
    assert.match(goal,/personal goal.*60 min/i);
    assert.ok(goal.includes(left===60?"Exactly at your goal":Math.abs(left-60)+" min "+(left>60?"above":"below")));
    const [x,minute]=await chart.evaluate(svg=>{
      const position=selector=>svg.querySelector(selector).transform.baseVal.getItem(0).matrix.e;
      return [position("g:has(> .map-plane)"),(position(".landing-time > g")-18)/5.4];
    });
    assert.ok(Math.abs((x-36)*80/288-nm)<.001,"Longitudinal position of the turn");
    assert.ok(Math.abs(minute-(100-left))<.001,"Landing marker on the one-hour scale");
    await fit(f,44);
  }
  const end=await chart.getAttribute("aria-label");
  await tab("Cedar lights");
  assert.ok(await root.locator(".worked-example").isVisible());
  await tab("Time to turn");
  assert.equal(await chart.getAttribute("aria-label"),end);
  await navigateSchool(p,"/lesson/gl18/what");
  await p.locator('[data-reading-page="gl18/what"]').waitFor();
  await p.goBack();
  await chart.waitFor();
  assert.equal(await chart.getAttribute("aria-label"),end);
  await button(f,"At A").press("Enter");
  await button(f,"No delay").press("Space");
  assert.match(await chart.getAttribute("aria-label"),/19:55 with 10.8 usable gallons/);
  await fit(f,44);

  // On a teacher's screen only the reasoning should wait for the reveal.
  // The teaching link sits behind the explanation gate.
  const gate=p.locator('.why-toggle[aria-expanded="false"]').first();
  if(await gate.count())await press(gate);
  await press(p.locator('a[href^="/teach/gl18/how/2"]').first());
  const teaching=p.locator(".teaching figure.diversion-budget");
  await teaching.waitFor();
  assert.ok(await teaching.locator(".assumptions").isVisible());
  assert.ok(await teaching.locator(".explain").isHidden());
  await press(button(teaching,"+7 min"));
  assert.match(await teaching.getByRole("status").textContent(),/20:07 with 9.0 usable gallons or 60 minutes left/);
  await fit(teaching,44);
  await press(p.locator(".teach-reveal summary").first());
  await teaching.locator(".explain").waitFor();
  assert.match(await teaching.locator(".explain").innerText(),/7 \+ 5 = 12 minutes/);
  await press(button(teaching,"7 min delay"));
  assert.match(await teaching.getByRole("status").textContent(),/20:14 with 7.95 usable gallons or 53 minutes left/);
  await fit(teaching,44);
});
