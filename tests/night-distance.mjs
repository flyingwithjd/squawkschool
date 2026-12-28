// Verify the exact boundary cases and measure the drawn airport centers
// against the 50 NM ring. The in-lesson prediction is never a graded quiz.
import assert from "node:assert/strict";
import {diagramTest,navigateSchool} from "./viz-driver.mjs";
import {flights} from "../js/viz/night-distance.js";

const home=flights("Home"),bend=flights("Bend");
assert.deepEqual(home.map(p=>[p.via,p.total,p.farthest,p.meets]),[
  ["Pine",110,50,false],["Ridge",110,55,true]
]);
assert.deepEqual(bend.map(p=>[p.via,p.total,p.farthest,p.meets]),[
  ["Pine",100,50,false],["Ridge",100,55,false]
]);

await diagramTest(async({p,open,press,fit})=>{
  const visual=await open("gl15/def",".page-visual");
  const tab=name=>press(visual.locator(".switch-lesson-view").getByRole("button",{name,exact:true}));
  const clock=visual.locator(".nightclock"),fig=visual.locator(".night-distance");
  const map=fig.getByRole("img"),ask=p.locator(".study-ask");
  const button=name=>fig.getByRole("button",{name,exact:true});
  const tap=name=>press(button(name));
  const active=name=>button(name).getAttribute("aria-pressed");
  const caption=()=>fig.locator(".caption").innerText();
  const explain=()=>fig.locator(".explain").innerText();
  const progress=()=>p.evaluate(()=>{
    const state=JSON.parse(localStorage.getItem("ppg.v1"));
    return [state?.lessons?.gl15?.read,state?.lessons?.gl15?.cp,state?.items];
  });

  async function checkMap(finish,plans){
    assert.equal(await active(finish),"true");
    const alt=await map.getAttribute("aria-label");
    assert.match(alt,/ring is 50 NM from Home.*Home to Lake, 30 NM.*Lake to Pine, 30 NM/);
    assert.match(alt,/Pine.*exactly 50 NM.*Home to Ridge, 55 NM.*Ridge.*exactly 55 NM/);
    const {fields,ring,texts,smallest}=await map.evaluate(svg=>{
      const center=el=>{
        const b=el.getBoundingClientRect();
        return [(b.left+b.right)/2,(b.top+b.bottom)/2,b.width/2];
      };
      const entries=[...svg.querySelectorAll("[data-field]")].map(f=>[f.dataset.field,center(f.querySelector("circle"))]);
      const tags=[...svg.querySelectorAll("text")];
      return {fields:Object.fromEntries(entries),ring:center(svg.querySelector("g[stroke-dasharray] circle")),
        texts:tags.map(t=>t.textContent),smallest:Math.min(...tags.map(t=>{
          const m=t.getScreenCTM();
          return parseFloat(getComputedStyle(t).fontSize)*Math.hypot(m.a,m.b);
        }))};
    });
    assert.ok(smallest>=12,"Smallest map label is "+smallest+" CSS px");
    const nm=([x,y],[a,b])=>Math.hypot(a-x,b-y)*50/ring[2];
    const near=(u,v)=>assert.ok(Math.abs(u-v)<.01,u+" vs "+v);
    near(nm(ring,fields.Home),0);
    near(nm(ring,fields.Pine),50);
    near(nm(ring,fields.Ridge),55);
    assert.equal(Boolean(fields.Bend),finish==="Bend");
    if(fields.Bend)near(nm(ring,fields.Bend),30);
    for(const {stops,legs,total,farthest} of plans){
      let sum=0,max=0;
      for(const [i,d] of legs.entries()){
        const a=fields[stops[i]],b=fields[stops[i+1]];
        near(nm(a,b),d);
        sum+=nm(a,b);
        max=Math.max(max,nm(fields.Home,b));
        assert.ok(alt.includes(stops[i]+" to "+stops[i+1]+", "+d+" NM"));
      }
      near(sum,total);
      near(max,farthest);
      assert.ok(texts.includes(legs.join(" + ")));
      assert.ok(texts.includes("= "+total+" NM"));
    }
    await fit(fig,44);
  }

  await clock.waitFor();
  const before=await progress();
  await tab("Night cross-country");
  await map.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  assert.equal(await fig.locator(".caption").getAttribute("aria-live"),"polite");
  assert.equal(await fig.locator(".caption").getAttribute("aria-atomic"),"true");
  assert.match(await explain(),/over 100 NM.*more than 50 NM.*single-engine airplane.*authorized instructor.*pilotage/s);
  await checkMap("Home",home);
  for(const choice of ["Pine","Both","Neither","Ridge"]){
    await tap(choice);
    assert.equal(await active(choice),"true");
    assert.match(await caption(),choice==="Ridge"?/Yes, Ridge/:/Only Ridge/);
    assert.match(await explain(),/60 NM.*via Lake.*exactly 50 NM.*55 NM.*110 NM/);
    await fit(fig,44);
  }
  await tab("Night windows");
  assert.ok(await clock.isVisible());
  assert.match(await ask.innerText(),/passenger currency/);
  await tab("Night cross-country");
  assert.equal(await active("Ridge"),"true");
  await tap("Bend");
  assert.equal(await active("Ridge"),"false");
  await checkMap("Bend",bend);
  for(const choice of ["Ridge","Pine","Both","Neither"]){
    await tap(choice);
    assert.equal(await active(choice),"true");
    assert.match(await caption(),choice==="Neither"?/Right, neither/:/Neither flight/);
    assert.match(await explain(),/exactly 100 NM.*over 100 NM/);
    await fit(fig,44);
  }
  // A keyboard user can clear an answer and try again without losing focus.
  await button("Neither").press("Space");
  assert.equal(await active("Neither"),"false");
  assert.ok(await button("Neither").evaluate(b=>b===document.activeElement));
  await p.keyboard.press("Enter");
  assert.equal(await active("Neither"),"true");
  assert.deepEqual(await progress(),before);

  await navigateSchool(p,"/lesson/gl15/vision");
  await p.locator('[data-reading-page="gl15/vision"]').waitFor();
  await p.goBack();
  await map.waitFor();
  assert.equal(await active("Neither"),"true");
  await checkMap("Bend",bend);
  await tap("Home");
  assert.equal(await active("Neither"),"false");
  await checkMap("Home",home);
  await press(p.locator(".study-nav [aria-label='Check yourself']"));
  assert.match(await ask.innerText(),/60 NM.*Pine/);
  await press(ask.locator(".answer-toggle"));
  assert.match(await ask.locator(".study-answer").innerText(),/exactly 50 NM.*more than 50 NM/);
  assert.match(await ask.locator(".why-change").innerText(),/Ridge.*without landing/);
  await press(ask.locator(".why-change summary"));
  assert.match(await ask.locator(".why-change").innerText(),/only landing is at Home/);
  await press(ask.getByRole("button",{name:"Find in text"}));
  assert.match(await p.locator(".study-focus").innerText(),/Check both distances\..*more than 50 NM/);
});
