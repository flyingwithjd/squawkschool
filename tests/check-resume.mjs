// The second tab opens the introduction before the first submits anything.
// Start there after some real answers, then return to the original tab.
import assert from "node:assert/strict";
import { guidedFor } from "./study-fixture.mjs";
const FIRST_LOOK = { gl1: await guidedFor("gl1") };
// The wrap-up collects up to ten skipped concepts, then its own follow-ups.
const { CORE } = await import("../data/core.js");
const primary = new Set(CORE.map(c => c.qs[0]));
const carried = [...FIRST_LOOK.gl1.wrap.filter(q => primary.has(q)), ...[2,3,4,5].flatMap(n => FIRST_LOOK.gl1["check"+n]).filter(q => primary.has(q))].slice(0, 10)
  .concat(FIRST_LOOK.gl1.wrap.filter(q => !primary.has(q))).slice(0, 12);
import index from "../data/pageindex.js";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async ({p,open,press}) => {
  const other = await p.context().newPage();
  const start = ".cp-btns .pri";
  const grade = async page => {
    await press(page.locator(".choice").first());
    await press(page.locator(".conf .chip:last-child"));
    await page.locator(".review-note").waitFor();
  };
  const next = page => press(page.locator(".verdict [data-primary]"));
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem("ppg.v1")));
  for (const key of ["check1","wrap"]) {
    const ids = key==="wrap" ? carried : FIRST_LOOK.gl1[key];
    await open("gl1/"+key,start);
    // An accidental start must not finish the last study stop or award
    // credit. The same queue must still be available from the intro.
    await press(p.locator(start));
    await press(p.locator(".qend"));
    await press(p.locator(".qend"));
    const empty=p.locator(".quiz-results");
    await empty.waitFor();
    assert.match(await empty.innerText(),/Nothing answered/);
    assert.doesNotMatch(await empty.innerText(),/Check done|Practice complete|Finish with a recap|Next ·/i);
    await press(empty.locator(".next-btns [data-primary]"));
    await p.locator(start).waitFor();
    const afterEmpty=(await saved()).lessons.gl1;
    assert.ok(!afterEmpty.fin);
    assert.ok(!afterEmpty.cp?.[key] && !afterEmpty.checksInProgress?.[key]);
    await other.goto(p.url());
    await other.locator(start).waitFor();
    await press(p.locator(start));
    for (let i=0; i<ids.length-1; i++) {
      if (i) await next(p);
      await grade(p);
    }
    await other.waitForFunction(async ([key,n])=>{
      const v=document.querySelector("meta[name=build]").content;
      const { S }=await import("/js/core/store.js?v="+v);
      return S().lessons.gl1.checksInProgress?.[key]?.previous.length===n;
    },[key,ids.length-1]);
    await press(other.locator(start));
    assert.equal(await other.locator(".qhead .label").textContent(),"Answered "+(ids.length-1)+" / "+ids.length);
    await grade(other);
    const state = await saved();
    const correct = ids.filter(id => state.items[id].ok).length;
    assert.ok(ids.every(id => state.items[id].n===1));
    assert.equal(state.lessons.gl1.checksInProgress?.[key],undefined);
    if (key==="wrap") assert.ok(state.lessons.gl1.fin);
    else assert.equal(state.lessons.gl1.cp[key].n,ids.length);
    await next(other);
    assert.equal(await other.locator(".quiz-results h2").textContent(),correct+" of "+ids.length+" correct");
    await next(p);
    await p.locator(".quiz-results").waitFor();
    assert.match(await p.locator(".quiz-results").textContent(),/answered in another tab/);
    // Flush deferred writes in both tabs before comparing the checkpoint.
    for (const page of [other,p]) await page.evaluate(async ()=>{
      const v=document.querySelector("meta[name=build]").content;
      (await import("/js/core/store.js?v="+v)).save(true);
    });
    const after=await saved();
    assert.deepEqual(after.items,state.items);
    assert.deepEqual(after.lessons.gl1.cp,state.lessons.gl1.cp);
    assert.equal(after.lessons.gl1.fin,state.lessons.gl1.fin);
  }
  await other.close();
  // Deliberately ending a partial check still records the submitted subset.
  await open("gl2/check1",start);
  await press(p.locator(start));
  await grade(p);
  await press(p.locator(".qend"));
  await press(p.locator(".qend"));
  await p.locator(".quiz-results").waitFor();
  await p.reload();
  await p.locator(".cp-intro").waitFor();
  const lesson=(await saved()).lessons.gl2;
  assert.equal(lesson.cp.check1.n,1);
  assert.equal(lesson.checksInProgress?.check1,undefined);
}, {
  widths:"390",
  prepare:p => p.addInitScript(read=>{
    if (!localStorage.getItem("ppg.v1")) localStorage.setItem("ppg.v1",JSON.stringify({
      v:1,items:{},lessons:{gl1:{read},gl2:{read:["primary","secondary","secctl"]}}
    }));
  },index.lessons.gl1.map(([id])=>id))
});
