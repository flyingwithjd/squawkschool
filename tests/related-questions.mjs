import assert from "node:assert/strict";
import { ORDER } from "../data/catalog.js";
import { LESSON_INFO } from "../data/references.js";
import { questionsFor } from "../data/related/index.js";
import { diagramTest } from "./viz-driver.mjs";

const sections = new Map();
for (const id of ORDER) {
  const main = (await import("../data/text/"+id+".js")).default.sections;
  const extra = LESSON_INFO[id].textx ? (await import("../data/text/x/"+id+".js")).default.sections : [];
  for (const page of main.concat(extra)) sections.set(id+"/"+page.id, page);
}
const questions = new Set(), targets = new Set();
for (const key of sections.keys()) {
  const items = await questionsFor(key);
  assert.ok(items?.length && items.length <= 3, key);
  assert.equal(new Set(items.map(([path])=>path)).size, items.length, key);
  for (const [target, question, answer, pane=1, initial] of items) {
    assert.notEqual(key,target);
    const panel = [].concat(sections.get(target)?.viz)[pane-1];
    assert.ok(panel?.type && panel.type !== "scenario" && Number.isInteger(pane), key+" → "+target+"/"+pane);
    assert.ok(question.endsWith("?") && answer.trim().length && !questions.has(question), key+" "+question);
    assert.ok(!initial || typeof initial==="object", key);
    targets.add(target+"/"+pane);
    questions.add(question);
  }
}
console.log(questions.size, "questions,", sections.size, "pages,", ORDER.length, "lessons,", targets.size, "linked illustrations");

await diagramTest(async ({p,open,press,fit,width})=>{
  const list = await open("gl3/load",".related-questions");
  await p.evaluate(()=>document.fonts.ready);
  await fit(list);
  await press(p.locator(".prog-trig"));
  await press(p.locator('.prog-head [data-view="reading"]'));
  await press(p.locator(".prog-outline button").filter({hasText:"Related questions"}));
  assert.ok(await list.evaluate(el=>document.activeElement===el));
  assert.ok(await list.evaluate(el=>el.previousElementSibling.matches(".secnav")));
  const sliders = p.locator(".study-flow input[type=range]");
  await sliders.first().evaluate(input=>{
    input.value = input.min;
    input.dispatchEvent(new Event("input",{bubbles:true}));
  });
  const state = ()=>p.evaluate(async ()=>{
    const v = document.querySelector("meta[name=build]").content;
    const {S} = await import("/js/core/store.js?v="+v);
    const {lessons,items,blind} = S();
    return {lessons,items,blind,href:location.href,controls:[...document.querySelectorAll(".study-flow input")].map(c=>c.value)};
  });
  const original = await p.locator(".study-flow .load-factors").elementHandle();
  const before = await state();
  const dialog = p.locator(".related-answer");
  const rows = list.locator("button");
  assert.equal(await rows.count(),3);
  for (const [index,type] of ["steepturn","experiment","vg"].entries()) {
    const row = rows.nth(index);
    await row.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}));
    const y = await p.evaluate(()=>scrollY);
    await press(row);
    const drawing = dialog.locator(`.page-visual:not([aria-busy]) [data-viz="${type}"]`);
    await drawing.waitFor();
    assert.equal(await dialog.locator("h2").innerText(),await row.innerText());
    assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1),width);
    assert.equal(await drawing.locator(".expt-toggle").count(),0);
    assert.equal(await dialog.locator('a[href^="/"]').count(),0);
    assert.equal(await dialog.locator(".related-actions button").innerText(),"Back to lesson");
    if(index===0) {
      const range=drawing.locator("input[type=range]").first();
      assert.equal(await range.inputValue(),"60");
      await range.press("ArrowLeft");
      assert.equal(await range.inputValue(),"55");
    }
    if(index===1) {
      assert.equal(await drawing.locator("input[type=range]").first().inputValue(),"-2");
    }
    if(index===2) assert.equal(await drawing.locator('[data-v="gust"]').getAttribute("aria-pressed"),"true");
    if(index===0) await p.keyboard.press("Escape");
    else await press(dialog.locator(index===1?".related-actions button":".study-head button"));
    await dialog.waitFor({state:"detached"});
    assert.ok(await original.evaluate(el=>el.isConnected && el.offsetHeight>0 && el.querySelector("svg").childElementCount>0),
      "Closing the preview removed the main illustration");
    assert.deepEqual(await state(),before);
    assert.ok(await row.evaluate(el=>el===document.activeElement));
    assert.ok(Math.abs(await p.evaluate(()=>scrollY)-y)<=2,"Closing the illustration moved the lesson");
  }

  await press(p.locator('.study-flow button[data-v="60"]'));
  assert.match(await p.locator(".study-flow .stage svg").getAttribute("aria-label"),/2.00 G.*68 knots/);
  const extras = p.locator(".lesson-extras");
  const trip = extras.locator("a").first();
  assert.equal(await trip.isVisible(),false);
  await press(extras.locator("summary").first());
  await trip.waitFor();
  assert.equal(p.url(),before.href);
  await press(extras.locator("summary").first());
  await press(p.locator(".secnav .pg.next"));
  await p.locator('[data-reading-page="gl3/load"]').waitFor({state:"detached"});
  assert.match(p.url(),/\/lesson\/gl3\//);
  // Each of these views rebuilds its explanation or source links on input.
  for (const key of ["gl14/charts", "gl2/primary", "gl1/build"]) {
    const questions = await open(key, '[data-reading-page="'+key+'"] .related-questions');
    const url = p.url();
    await press(questions.locator("button").first());
    const preview = dialog.locator(".page-visual:not([aria-busy])");
    await preview.waitFor();
    if (key==="gl14/charts") {
      await press(preview.getByRole("button",{name:"Class C",exact:true}));
    } else if (key==="gl2/primary") {
      const yoke = preview.locator(".pf-yoke");
      await yoke.press("ArrowRight");
      assert.match(await preview.innerText(),/Right aileron up and left down/);
      await yoke.press("0");
      await yoke.press("ArrowLeft");
      assert.match(await preview.innerText(),/Left aileron up and right down/);
    } else {
      await press(preview.getByRole("button",{name:"1 Cabin"}));
      assert.match(await preview.innerText(),/control lock/i);
    }
    assert.equal(await dialog.locator('a[href^="/"], .gl').count(),0,key);
    await p.keyboard.press("Escape");
    await dialog.waitFor({state:"detached"});
    assert.equal(p.url(),url);
    assert.equal(await p.locator("#pop").isVisible(),false);
  }
  // The comparison belongs on the diagram, before the student asks why.
  const bag = await open("gl5/terms",'[data-reading-page="gl5/terms"] .related-questions');
  await press(bag.locator("button").first());
  const balance = dialog.locator(".worked-example");
  for(const [tab,expected] of [["Move aft","43.50"],["Move forward","40.50"],["Add a bag","43.41"]]){
    await press(balance.getByRole("button",{name:tab,exact:true}));
    assert.ok((await balance.locator(".worked-art svg").textContent()).includes("CG 42 → "+expected+" in"));
    assert.equal(await balance.locator(".worked-reason").isVisible(),false);
  }
  await press(dialog.locator(".related-actions button"));
  await dialog.waitFor({state:"detached"});

  const certs = await open("gl1/certs",'[data-reading-page="gl1/certs"] .related-questions');
  await press(certs.locator("button").first());
  const clock = dialog.locator(".currency");
  const onlySlider = clock.locator('input[type=range]:visible');
  await onlySlider.waitFor();
  assert.equal(await onlySlider.getAttribute("aria-label"),"Practice");
  const dates = clock.locator(".stage svg.full");
  const initial = await dates.getAttribute("aria-label");
  await onlySlider.fill("95");
  assert.notEqual(await dates.getAttribute("aria-label"),initial);
  await press(clock.locator('[data-v="fr"]'));
  assert.equal(await onlySlider.getAttribute("aria-label"),"Last review");
  await p.keyboard.press("Escape");
  await dialog.waitFor({state:"detached"});

  const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
  await p.goto(base+"/concepts/aoa");
  await p.waitForURL("**/course/");
  await p.locator(".course-hero").waitFor();
  assert.equal(await p.locator('a[href^="/concepts"]').count(),0);
  // ALL_QUESTIONS=1 exercises every pair of mounted illustrations. A
  // shared SVG filter, label or marker can silently point into the wrong one.
  if (process.env.ALL_QUESTIONS) {
    for (const key of sections.keys()) {
      const items = await questionsFor(key);
      const related = await open(key, '[data-reading-page="'+key+'"] .related-questions');
      const main = p.locator(".study-flow .page-visual [data-viz]").first();
      const first = sections.get(key).viz ? await main.locator(":scope > *").first().elementHandle() : null;
      const options = related.locator("button");
      assert.equal(await options.count(),items.length,key);
      for(const [i,[target,,,pane=1]] of items.entries()){
        await options.nth(i).evaluate(button=>button.click());
        const type = [].concat(sections.get(target).viz)[pane-1].type;
        await dialog.locator(`.page-visual:not([aria-busy]) [data-viz="${type}"] > :first-child`).first().waitFor({state:"attached"});
        const issues = await dialog.evaluate(el=>{
          const issues = [];
          if (el.querySelector('a[href^="/"], .gl')) issues.push("preview leaves the lesson");
          if (el.scrollWidth>el.clientWidth+1) issues.push("overflow");
          if ([...el.querySelectorAll("[hidden]")].some(n=>n.getClientRects().length))
            issues.push("inactive controls are visible");
          if (el.querySelector(".page-visual").textContent.includes("couldn’t open")) issues.push("failed to load");
          for (const n of el.querySelectorAll("[id]"))
            if (document.querySelectorAll("#"+CSS.escape(n.id)).length>1) issues.push("duplicate "+n.id);
          return issues;
        });
        assert.deepEqual(issues,[],key+" → "+target);
        await dialog.evaluate(el=>el.close());
        await dialog.waitFor({state:"detached"});
        if(first) assert.ok(await first.evaluate(el=>el.isConnected),key+" lost its drawing after "+target);
      }
    }
  }
  // A diagram failure should keep the written answer and never ask to reload
  // the underlying lesson. Use a fresh document to force a new import.
  await p.route("**/viz/steepturn.js*",route=>route.abort());
  await p.goto(base+"/lesson/gl3/load?missing=drawing");
  await press(p.locator(".related-questions button").first());
  await dialog.locator(".page-visual .dim").waitFor();
  assert.ok(await dialog.locator(".study-body p").innerText());
  assert.equal(await dialog.locator(".page-visual button").count(),0);
  await press(dialog.locator(".related-actions button"));
  await dialog.waitFor({state:"detached"});
  assert.ok(await p.locator(".related-questions button").first().evaluate(el=>el===document.activeElement));

  // A failed optional import must leave the lesson usable.
  await p.route("**/related/cross-country.js*",route=>route.abort());
  await p.goto(base+"/lesson/gl13/asi?missing=questions");
  await p.locator('[data-reading-page="gl13/asi"] .study-ask').waitFor();
  await press(p.locator(".secnav .pg.next"));
  await p.locator('[data-reading-page="gl13/alt"]').waitFor();
},{widths:"320,1366"});
