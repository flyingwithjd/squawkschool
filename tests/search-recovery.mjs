// Simulate losing just part of the course index. Don't silently turn a
// connectivity problem into a missing topic, or give up until page reload.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
const url=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;

await diagramTest(async ({p,open,press,fit})=>{
  let blocked = new Set();
  const counts = {};
  await p.route(/\/(lookup|handbook-terms|handbook-topics|teaching-index|searchpages|phak-pages|examples|study-search)\.js(?:\?|$)/,route=>{
    const name = new URL(route.request().url()).pathname.split("/").pop().slice(0,-3);
    counts[name]=(counts[name]||0)+1;
    return blocked.has(name) || counts[name]===1 && name==="lookup" ? route.abort() : route.continue();
  });
  const retry=p.locator(".search-retry");
  const field=p.locator("#cq"), list=p.locator("#clist");
  blocked = new Set(["handbook-terms","teaching-index","phak-pages"]);
  await p.goto(url+"/course");
  await field.waitFor();
  assert.equal(counts.searchpages,undefined,"No search data on first paint");
  await field.fill("keel effect");
  await retry.waitFor();
  assert.equal(counts.lookup,2);
  assert.equal(counts.searchpages,1);
  await list.locator('[href="/lesson/gl3/stab"]').waitFor();
  await fit(list.locator(".lookup-partial"));
  const term="conventional landing gear";
  await field.fill(term);
  const hit=list.locator('button[data-term="'+term+'"]');
  assert.equal(await hit.count(),0);
  assert.equal(counts["handbook-terms"],2,"Typing must not create a retry loop");
  await press(retry);
  await retry.waitFor();
  assert.equal(counts["handbook-terms"],3);
  blocked.clear();
  await press(retry);
  await hit.waitFor();
  assert.equal(await retry.count(),0);
  assert.equal(await field.inputValue(),term);
  assert.equal(counts.searchpages,1);
  assert.equal(counts["handbook-topics"],1);
  assert.equal(counts["handbook-terms"],4);
  await field.fill("keel effect");
  await list.locator('a[href="/teach/gl3/stab/2"]').waitFor();
  await field.press("Enter");
  await p.locator("dialog.study-help").waitFor();
  await p.keyboard.press("Escape");

  // In the lesson panel keep the original illustration and the query.
  blocked = new Set(["searchpages","study-search","examples","handbook-topics"]);
  await open("gl3/load","[data-viz=loadfactor] .load-factors");
  await p.locator("[data-viz=loadfactor]").evaluate(el=>el.dataset.unchanged="yes");
  await press(p.locator(".lesson-lookup"));
  const search=p.locator(".lesson-search input");
  await search.fill("cloud cover");
  await retry.waitFor();
  await p.locator('.lesson-search [href="/lesson/gl8/metar"]').waitFor();
  await fit(p.locator(".lookup-partial"));
  blocked.clear();
  await press(retry);
  await p.locator(".lesson-search .concept-show").waitFor();
  assert.equal(await search.inputValue(),"cloud cover");
  assert.equal(await retry.count(),0);
  await p.keyboard.press("Escape");
  assert.equal(await p.locator("[data-viz=loadfactor]").getAttribute("data-unchanged"),"yes");

  // A deep link to a handbook-only entry can recover in place.
  blocked=new Set(["handbook-terms"]);
  await p.goto(url+"/glossary?term=conventional-landing-gear");
  await retry.waitFor();
  const glossary=p.locator(".glossary-lookup input");
  assert.equal(await glossary.inputValue(),term);
  await fit(p.locator(".lookup-partial"));
  blocked.clear();
  await press(retry);
  await p.locator(".glossary-entries").getByText(term,{exact:false}).first().waitFor();
  assert.equal((await glossary.inputValue()).toLowerCase(),term);
  assert.equal(await retry.count(),0);
});
