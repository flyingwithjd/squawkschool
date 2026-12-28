// Verify navigation in the large local dictionary, including direct URLs,
// repeated destinations and loading beyond the initial batch.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
import { loadDictionary } from "../js/core/dictionary.js";

const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const dictionary = await loadDictionary();
const lessons = [...dictionary.values()].filter(entry=>entry.page).length;
await diagramTest(async ({p, width, press, fit})=>{
  await p.goto(base+"/glossary");
  const input = p.getByRole("searchbox");
  const entries = p.locator(".glossary-entries");
  const rows = entries.locator("article");
  const first = rows.first();
  const next = p.locator(".glossary-entries + button");
  const expand = p.locator(".glossary-all");
  await first.waitFor();
  const batch = await rows.count();
  assert.ok(batch>10 && batch<80);
  assert.equal(await entries.locator("article:has(.glossary-detail a[target='_blank'][rel='noopener'][href^='https://'])").count(),batch);
  const choices=entries.locator('details.answer-refs').first();
  await press(choices.locator('summary'));
  assert.ok(await choices.locator("a").first().isVisible());
  await fit(entries);
  await press(choices.locator('summary'));
  await input.fill("momment");
  const offer=entries.locator(".search-spelling");
  await offer.waitFor();
  assert.equal(await input.inputValue(),"momment");
  await press(offer);
  assert.equal(await input.inputValue(),"Moment");
  assert.equal(await offer.count(),0);
  await first.locator('a[href="/lesson/gl5/terms"]').waitFor();
  await press(expand);
  assert.equal(await input.inputValue(),"");
  assert.equal(await rows.count(),batch);
  await press(next);
  assert.equal(await rows.count(),2*batch);
  assert.ok(await rows.nth(batch).evaluate(e=>document.activeElement===e));
  // Choose the second link with the same target to catch restores by URL alone.
  const id=await entries.evaluate((root,n)=>{
    const seen=new Set();
    for (const [i,a] of [...root.querySelectorAll("a.glossary-lesson")].entries()) {
      if (i>=n && seen.has(a.href)) return a.id;
      seen.add(a.href);
    }
  },batch);
  assert.ok(id);
  const origin=entries.locator(`a[id="${id}"]`);
  await origin.evaluate(a=>{a.scrollIntoView({block:"center",behavior:"instant"});a.focus({preventScroll:true});});
  const y = await p.evaluate(()=>scrollY);
  await p.keyboard.press("Enter");
  await p.locator(".prog-trig").waitFor();
  await p.goBack();
  await origin.waitFor();
  await p.waitForFunction(([id,y])=>Math.abs(scrollY-y)<3&&document.activeElement?.id===id,[id,y]);
  assert.equal(await rows.count(),batch*2);
  await input.fill("mo");
  assert.match(await expand.textContent(),/Show all/);
  for(const [q,term,page] of [
    ["CO₂","Carbon dioxide","gl17/types"],["CO","CO","gl2/heat"],
    ["A.C.","Alternating current","gl2/elec"],["AC","AC","gl11/system"],
    ["Δ","Delta","gl5/terms"],["ΔPEAK","Lean Assist","gl2/mixture"]
  ]){
    await input.fill(q);
    assert.equal(await first.locator("h2").textContent(),term,q);
    assert.equal(await first.locator(".glossary-lesson").getAttribute("href"),"/lesson/"+page,q);
  }
  await input.fill("TACAN");
  assert.equal(await first.locator("h2").textContent(),"Tactical air navigation");
  assert.ok(await next.isHidden());
  await fit(entries);
  await input.fill("Keel effect");
  assert.equal(await first.locator("a.glossary-lesson").getAttribute("href"),"/lesson/gl3/stab");
  assert.ok(await first.locator(".concept-show").isVisible());
  await input.fill("nonsense 7834");
  assert.equal(await rows.count(),0);
  assert.ok(await next.isHidden());
  assert.equal(await expand.textContent(),"Clear search");
  await press(expand);
  assert.equal(await input.inputValue(),"");
  assert.equal(await rows.count(),batch);
  await press(expand);
  assert.ok(await expand.isHidden());
  assert.ok(await next.isHidden());
  assert.equal(await rows.count(),dictionary.size);
  assert.equal(await entries.locator("a.glossary-lesson").count(),lessons);
  assert.deepEqual(await entries.evaluate(root=>{
    const ids=new Set();
    const bad=[];
    for(const item of root.querySelectorAll("article")) {
      if(ids.has(item.id)||item.scrollWidth>item.clientWidth+1)bad.push(item.id);
      ids.add(item.id);
      if(!item.querySelector('.glossary-detail a[target="_blank"][rel="noopener"][href^="https://"]'))bad.push(item.id);
      for(const a of item.querySelectorAll("a.glossary-lesson,.answer-ref a,summary")){
        if(a.offsetHeight<44||a.scrollWidth>a.offsetWidth+1)bad.push(item.id);
      }
    }
    return bad;
  }),[]);
  await p.goto(base+"/glossary?term=hot-spot");
  await entries.locator("#g-hot-spot.hit").waitFor();
  assert.equal(p.url(),base+"/glossary/?term=hot-spot");
  assert.equal(await input.inputValue(),"Hot spot");
  assert.equal(await first.locator("a.glossary-lesson").getAttribute("href"),"/lesson/ap3/hs");
  await fit(entries);
  await press(first.locator("a.glossary-lesson"));
  await p.locator('[data-reading-page="ap3/hs"]').waitFor();
  await p.goBack();
  await entries.locator("#g-hot-spot.hit").waitFor();
  assert.equal(p.url(),base+"/glossary/?term=hot-spot");
  assert.equal(await input.inputValue(),"Hot spot");
  await p.goto(base+"/lesson/gl1/parts");
  const term = p.locator('.sec .gl[data-term="rudder"]').first();
  await p.locator(".ramp-figure").waitFor();
  await p.evaluate(()=>document.fonts.ready);
  await term.waitFor();
  await term.evaluate(el=>{el.scrollIntoView({block:"center",behavior:"instant"});el.focus();});
  await p.keyboard.press("Enter");
  const pop=p.locator("#pop");
  await pop.waitFor();
  assert.ok(await pop.locator("a[target='_blank'][rel='noopener'][href^='https://']").count());
  const link=pop.locator('a[href="/lesson/gl2/primary"]');
  assert.ok(await link.isVisible());
  for(let i=0;i<3&&!await link.evaluate(a=>document.activeElement===a);i++)await p.keyboard.press("Tab");
  assert.ok(await link.evaluate(a=>document.activeElement===a),await p.evaluate(()=>[document.activeElement?.outerHTML.slice(0,130), document.querySelector("#pop").hidden].join(" ")));
  await p.keyboard.press("Shift+Tab");
  assert.ok(await pop.locator('a[href^="/glossary?term="]').evaluate(a=>document.activeElement===a));
  await p.keyboard.press("Escape");
  assert.ok(await term.evaluate(e=>document.activeElement===e));
  assert.ok(await pop.isHidden());
  if (width <= 390) {
    await p.setViewportSize({width:667,height:375});
    await term.evaluate(el => {
      el.blur();
      el.scrollIntoView({block:"center",behavior:"instant"});
      el.focus({preventScroll:true});
    });
    await pop.waitFor();
    const boxes = await term.evaluate(el => {
      const a=el.getBoundingClientRect(), b=document.querySelector("#pop").getBoundingClientRect();
      return {
        clear: b.left >= a.right || b.right <= a.left || b.top >= a.bottom || b.bottom <= a.top,
        fits: b.top >= document.querySelector("#top").getBoundingClientRect().bottom &&
          b.bottom <= document.querySelector("#nav").getBoundingClientRect().top,
        focused: document.activeElement===el
      };
    });
    assert.deepEqual(boxes,{clear:true,fits:true,focused:true},"Keep the focused term and navigation visible in landscape");
    await p.keyboard.press("Escape");
    assert.ok(await pop.isHidden());
  }
  console.log(width,dictionary.size,"definitions,",lessons,"lesson links and Back navigation passed");
});
