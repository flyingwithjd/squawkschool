// NAV III 172SPHBUS-04 pp. 3-19–20 and Fig. 7-7 sheet 2.
// Read the labels, solid supply paths and accessible alternative independently.
import assert from "node:assert/strict";
import {diagramTest,navigateSchool} from "./viz-driver.mjs";

await diagramTest(async({p,touch,open,press,fit})=>{
  const visual=await open("em2/chg",".page-visual");
  const tab=name=>press(visual.locator(".switch-lesson-view").getByRole("button",{name,exact:true}));
  const figure=visual.locator(".bus-feed"), plot=figure.getByRole("img");
  const button=name=>figure.getByRole("button",{name,exact:true});
  const note=figure.locator(".explain");
  const ask=p.locator(".study-ask");
  const before="BUS 2 on",after="BUS 2 off",last="Standby only";

  async function check(choice){
    const standby=choice===last, second=choice===before;
    assert.equal(await figure.locator('button[aria-pressed=true]').innerText(),choice);
    const {sources,buses,feeds,minimum,gap}=await plot.evaluate(svg=>{
      const labels=[...svg.querySelectorAll("text")];
      const solid=g=>[...g.querySelectorAll(":scope > path")].map(p=>!p.hasAttribute("stroke-dasharray"));
      const rows=labels.filter(t=>/ bus( [12])?$/.test(t.textContent)).map(t=>t.parentNode);
      const names=labels.filter(t=>t.textContent.endsWith(" battery"));
      return {
        sources:labels.slice(0,4).map(t=>t.textContent),
        buses:rows.map(g=>[...g.querySelectorAll("text")].map(t=>t.textContent)),
        feeds:[solid(svg),...rows.map(solid)],
        minimum:Math.min(...labels.map(t=>parseFloat(getComputedStyle(t).fontSize)*t.getScreenCTM().a)),
        gap:names[1].getBoundingClientRect().left-names[0].getBoundingClientRect().right
      };
    });
    assert.ok(minimum>=12,"Smallest label "+minimum+" px");
    assert.ok(gap>=8,"Only "+gap+" px between battery labels");
    assert.deepEqual(sources,["Main battery",standby?"Depleted":"Supplying","Standby battery",standby?"Supplying":"Ready"]);
    assert.deepEqual(buses,[
      ["Essential bus","Powered","Primary display","COM 1 · NAV 1"],
      ["Avionics bus 2",second?"Powered":"No power","Audio panel","COM 2 · NAV 2"],
      ["Electrical bus 1",standby?"No power":"Powered","Flap motor"]
    ]);
    assert.deepEqual(feeds,[[!standby,standby],[!standby,standby],[second],[!standby]]);
    const alt=await plot.getAttribute("aria-label");
    assert.match(alt,/172S NAV III.*Alternator offline.*Avionics bus 1 off/);
    assert.match(alt,standby?/Standby battery supplying power/:/Main battery supplying power/);
    assert.match(alt,/Essential bus powers the primary display, COM 1 and NAV 1/);
    assert.match(alt,second?/bus 2 powers the audio panel, COM 2 and NAV 2/:/bus 2 has no power for the audio panel, COM 2 and NAV 2/);
    assert.match(alt,standby?/bus 1 has no power for the flap motor/:/bus 1 powers the flap motor/);
    assert.match(await note.innerText(),/In clouds.*BUS 2 on/);
    await fit(figure,44);
  }

  await visual.locator(".worked-example").waitFor();
  await tab("What stays on?");
  await plot.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  await plot.evaluate(el=>el.scrollIntoView({block:"center"}));
  assert.equal(await note.getAttribute("aria-live"),"polite");
  await check(before);
  assert.match(await note.innerText(),/Which COM radio/);
  await press(button(after));
  await check(after);
  assert.match(await note.innerText(),/COM 2 MIC and NAV 2.*tune the radios/);
  if(touch)await press(button(last));
  else{
    await button(last).press("Space");
    assert.ok(await button(last).evaluate(b=>b===document.activeElement));
  }
  await check(last);
  assert.match(await note.innerText(),/essential bus automatically.*COM 1.*flap motor/);
  await tab("Battery current");
  await visual.locator(".worked-example").waitFor();
  assert.match(await ask.innerText(),/idle.*cruise/);
  await tab("What stays on?");
  await check(last);
  await press(button(before));
  await check(before);
  await press(button(after));
  await navigateSchool(p,"/lesson/em2/elec");
  await p.locator('[data-reading-page="em2/elec"]').waitFor();
  await p.goBack();
  await plot.waitFor();
  await check(after);
  await press(p.locator(".study-nav [aria-label='Check yourself']"));
  assert.match(await ask.innerText(),/COM 1 and NAV 1.*BUS 2/);
  await press(ask.locator(".answer-toggle"));
  assert.match(await ask.innerText(),/audio panel loses power.*COM 2 MIC and NAV 2.*in clouds/s);
  assert.match(await ask.locator(".why-change").innerText(),/standby battery.*configure for landing/);
  await press(ask.getByRole("button",{name:"Find in text"}));
  assert.match(await p.locator(".study-focus").innerText(),/Why does the switch order matter/);
});
