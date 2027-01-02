// Fly both ways on one map. A good time to transmit is still only a
// plan until the controller answers with the aircraft's identification.
import assert from "node:assert/strict";
import {diagramTest,navigateSchool} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,fit})=>{
  const root=await open("gl10/classes",".page-visual");
  const tab=name=>press(root.locator(".switch-lesson-view").getByRole("button",{name,exact:true}));
  const panel=root.locator(".charlie-calls");
  const button=name=>panel.getByRole("button",{name,exact:true});
  const tap=name=>press(button(name));
  const pressed=name=>button(name).getAttribute("aria-pressed");
  const map=panel.getByRole("img");
  const alt=()=>map.getAttribute("aria-label");
  const note=()=>panel.locator(".explain").textContent();
  const ask=p.locator(".study-ask");

  // Measure the actual plotted positions. The river must be in the shelf,
  // Pine and the climb in the surface area, the lake outside both circles.
  const chart=async(out,contact=false)=>{
    const plot=await map.evaluate(svg=>{
      const marks=[...svg.querySelectorAll("text")];
      const at=name=>marks.find(t=>t.textContent===name)?.x.baseVal[0].value;
      const size=t=>{
        const m=t.getScreenCTM();
        return parseFloat(getComputedStyle(t).fontSize)*Math.hypot(m.a,m.b);
      };
      const [outer,inner]=[...svg.querySelectorAll("circle")].sort((a,b)=>b.r.baseVal.value-a.r.baseVal.value);
      const local=node=>svg.getCTM().inverse().multiply(node.getCTM());
      const {e:x,f:y,b}=local(svg.querySelector(".map-plane"));
      const r=u=>Math.hypot(u-outer.cx.baseVal.value,y-outer.cy.baseVal.value);
      const airports=[...svg.querySelectorAll("g > circle")].filter(n=>n.r.baseVal.value===11);
      const pine=airports.map(local).find(m=>Math.abs(m.f-y)<.01);
      const planned=svg.querySelector('path[stroke-dasharray="6 5"]');
      const dot=[...svg.querySelectorAll("circle")].find(t=>t.r.baseVal.value===6);
      return {min:Math.min(...marks.map(size)),x,heading:Math.sign(b),
        outer:outer.r.baseVal.value,inner:inner.r.baseVal.value,
        lake:at("Lake"),river:r(at("River")),pine:r(pine.e),miles:(pine.e-x)/(outer.r.baseVal.value/10),
        here:r(x),profileX:dot.cx.baseVal.value,profileY:dot.cy.baseVal.value,planned:!!planned};
    });
    assert.ok(plot.min>=11,"Smallest map label is "+plot.min+" px");
    assert.equal(plot.outer,2*plot.inner);
    assert.ok(plot.river>plot.inner&&plot.river<plot.outer);
    assert.ok(plot.pine<plot.inner);
    assert.equal(plot.heading,out?-1:1);
    assert.ok(Math.abs(plot.x-plot.profileX)<.01);
    assert.ok(Math.abs(plot.miles-(out?2:15))<.01);
    assert.equal(plot.planned,!contact);
    if(out)assert.ok(plot.here<plot.inner);
    else {
      assert.ok(plot.here>plot.outer&&Math.abs(plot.x-plot.lake)<.01);
      assert.equal(Math.round(plot.here/plot.outer*10),16);
      assert.match(await alt(),/voluntary outer area/);
    }
    assert.match(await alt(),out?/Westbound at 700 feet.*inside/:/Eastbound at 2,500 feet.*outside/);
    assert.equal((await alt()).includes("replies with your call sign"),contact);
    await fit(panel,44);
    return plot.profileY;
  };

  await root.locator(".worked-example").waitFor();
  await tab("Satellite airport");
  await map.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  const level=await chart(false);
  assert.match(await alt(),/Pine has no tower.*Class C surface area.*1,200 to 4,000/);
  assert.match(await note(),/16 NM.*uncharted outer area.*voluntary.*river or the shelf/);
  await tap("At the river");
  assert.match(await note(),/cross the shelf edge before reaching the river/);
  assert.match(await alt(),/Turn away/);
  assert.equal(await button("Compare calls").count(),0);
  await chart(false);
  await tap("CTAF only");
  assert.match(await note(),/two-way contact with Approach.*Stay outside/);
  await chart(false);
  await tap("Over the lake");
  assert.match(await note(),/15 NM west.*2,500 ft/);
  assert.doesNotMatch(await note(),/stand by/);
  await chart(false);
  const compare=button("Compare calls");
  assert.equal(await compare.getAttribute("aria-expanded"),"false");
  await compare.focus();
  await p.keyboard.press("Enter");
  assert.equal(await button("Try again").getAttribute("aria-expanded"),"true");
  assert.match(await note(),/student pilot, one five miles west of Pine.*squawking one two zero zero.*request Class Charlie service/);
  assert.match(await note(),/Whiskey, Metro Approach, stand by.*contact before entry/);
  await chart(false,true);
  await tap("Departure");
  assert.equal(await pressed("In the climb"),"false");
  assert.doesNotMatch(await note(),/stand by/);
  const climbing=await chart(true);
  assert.ok(climbing>level);
  await tap("CTAF only");
  assert.match(await note(),/CTAF call.*as soon as practicable after takeoff/);
  await chart(true);
  await tap("At the river");
  assert.match(await note(),/already in Charlie.*well before the river/);
  assert.doesNotMatch(await alt(),/Turn away/);
  await chart(true);
  await tap("In the climb");
  assert.match(await note(),/2 NM west.*700 ft/);
  await chart(true);
  await tap("Compare calls");
  assert.match(await note(),/off Pine, two miles west.*VFR westbound.*as soon as practicable.*different altitude/);
  await chart(true,true);
  await tap("Arrival");
  assert.equal(await pressed("Over the lake"),"true");
  await chart(false,true);
  await tap("Try again");
  assert.equal(await pressed("Over the lake"),"true");
  await chart(false);
  await tap("Over the lake");
  assert.equal(await pressed("Over the lake"),"false");
  assert.equal(await compare.count(),0);
  await tap("Departure");
  await tab("Entry calls");
  await root.locator(".worked-example").waitFor();
  await tab("Satellite airport");
  await chart(true,true);

  await navigateSchool(p,"/lesson/gl10/eg");
  await p.locator('[data-reading-page="gl10/eg"]').waitFor();
  await p.goBack();
  await map.waitFor();
  assert.equal(await pressed("Departure"),"true");
  await chart(true,true);
  await press(p.locator(".study-nav [aria-label='Check yourself']"));
  assert.match(await ask.innerText(),/Pine has no tower.*arrival and departure/);
  await press(ask.locator(".answer-toggle"));
  assert.match(await ask.locator(".why-change").innerText(),/satellite airport inside Class C. It has an operating tower/);
  await press(ask.getByRole("button",{name:"Find in text"}));
  assert.match(await p.locator(".study-focus").innerText(),/What if you start inside Charlie or Delta/);
});
