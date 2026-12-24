import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
import { ORDER } from "../data/catalog.js";
import { searchCourse, loadSearchText, readingResult } from "../js/core/course-search.js";
const first=q=>searchCourse(q,ORDER).find(r=>r.href);
for(const full of [false,true]){
  if(full)await loadSearchText();
  for(const [q,href] of [
    ["BKN025","#/lesson/gl8/metar"],["how do I talk to the tower?","#/lesson/rc1/tech"],
    ["How much fuel do I need?","#/lesson/rg3/fuel"],["How far should I stay from clouds?","#/lesson/gl10/wx"],
    ["18010G16KT","#/lesson/gl8/metar"],["TAF TEST 201800Z 18012KT BKN040","#/lesson/gl8/taf"],
    ["P6SM","#/lesson/gl8/taf"],["P6SM BKN030","#/lesson/gl8/taf"],
    ["Minimum fuel","#/lesson/ad2/sbt"],["What does minimum fuel mean?","#/lesson/ad2/sbt"],
    ["minimum fuel advisory","#/lesson/ad2/sbt"],["minimum fuel call","#/lesson/ad2/sbt"],
    ["minimum fuel declaration to ATC","#/lesson/ad2/sbt"],["minimum fuel for a flight","#/lesson/rg3/fuel"],
    ["minimum fuel requirements","#/lesson/rg3/fuel"],["minimum VFR fuel","#/lesson/rg3/fuel"],
    ["minimum fuel reserve at night","#/lesson/rg3/fuel"],
    ["A2992","#/lesson/gl8/metar"],["how do I enter downwind?","#/lesson/ap7/entry"],
    ["Flight Lab","#/flight"],["Radio trainer","./radio/"],["practice checklists","#/procedures"]
  ]) assert.equal(first(q)?.href,href,q);
  assert.match(first("bkn025").s,/2,500 ft/);
  assert.match(first("What does BKN025 mean?").s,/2,500 ft/);
  assert.match(first("METAR BKN017").s,/1,700 ft/);
  assert.doesNotMatch(first("BKN000").s,/layer at 0/);
  assert.doesNotMatch(first("FEW020 BKN025").s,/layer at/);
  assert.ok(!searchCourse("BKN025",["gl5"]).some(row=>row.href==="#/lesson/gl8/metar"));
  assert.ok(!searchCourse("Flight Lab",["gl5"]).some(row=>row.href==="#/flight"));
}
assert.equal(readingResult("gl8/metar").title,"Reading a METAR");

await diagramTest(async({p,open,press,fit})=>{
  const foil=await open("gl3/lift",".foil-lab");
  const slider=foil.locator('input[type=range]').first();
  await slider.evaluate(sl=>{sl.value=15;sl.dispatchEvent(new Event("input"));});
  const old=await slider.elementHandle();
  const previous=p.url(), opener=p.locator(".lesson-lookup");
  assert.ok(await p.locator(".page-note").evaluate(el =>
    el.getBoundingClientRect().right <= document.documentElement.clientWidth
  ), "Lesson tools must fit the viewport");
  await press(opener);
  const search=p.locator(".lesson-search"),input=search.locator("input");
  await input.fill("How do I talk to the tower?");
  await search.locator('a[href="./radio/?flight=municipal-arrival"]').waitFor();
  await fit(search);
  await input.fill("How much fuel do I need?");
  await search.locator('a[href="#/flight/checks/fuel"]').waitFor();
  await fit(search);
  await input.fill("BKN025");
  await press(search.locator('.concept-show'));
  await p.locator('dialog .expt[data-subject="cover"]').waitFor();
  const example=p.locator("dialog.concept-dialog");
  assert.equal(await example.locator('a[href^="#/"]').count(),0);
  await press(example.getByRole("button",{name:"Back to search"}));
  await p.locator("dialog.concept-dialog").waitFor({state:"detached"});
  assert.equal(await input.inputValue(),"BKN025");
  await input.fill("METAR");
  await input.press("Enter");
  const popup=p.locator("dialog.study-help:not(.lesson-search)");
  await popup.locator('a[href="#/lesson/gl8/metar"]').waitFor();
  await fit(popup);
  await p.keyboard.press("Escape");
  await popup.waitFor({state:"detached"});
  await press(search.getByRole("button",{name:"Close"}));
  await search.waitFor({state:"detached"});
  assert.equal(previous,p.url());
  assert.ok(await old.evaluate(el=>el.isConnected && el.value==="15"));
  assert.ok(await opener.evaluate(el=>el===document.activeElement));
},{widths:"320,390,1300"});
