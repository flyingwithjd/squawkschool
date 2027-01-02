// Exercise a real reading and check sequence without fabricating credit.
import assert from "node:assert/strict";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";
const url = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await diagramTest(async({p,press,fit})=>{
  const click = selector=>press(p.locator(selector));
  const saved = ()=>p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")));
  const next = ".session-hero .btn";
  await p.goto(url+"/");
  await click(".session-link");
  await p.locator(next).waitFor();
  assert.equal((await saved())?.studySession,undefined);
  const stops=await p.locator(".session-stops li").count();
  assert.ok(stops>=2);
  await fit(p.locator(".study-session"));
  await click(next);
  await p.locator(".ramp-inputs").waitFor();
  const frozen=(await saved()).studySession;
  assert.deepEqual((await saved()).lessons.gl1.read,[]);
  await click(".pg.next");
  await click(".session-return");
  await p.locator(next).waitFor();
  await p.reload();
  await p.locator(next).waitFor();
  assert.equal(await p.locator(next).getAttribute("href"),"/lesson/gl1/c172");
  assert.deepEqual((await saved()).studySession,frozen);
  await click(next);
  const answer=async()=>{
    await p.locator(".qtext").waitFor();
    if(await p.locator(".choice").count()) await press(p.locator(".choice").first());
    else await p.locator(".order-pick").evaluateAll(a=>a.slice(0,-1).forEach(b=>b.click()));
    await click(".conf .chip:last-child");
    await click(".verdict .btn.pri");
  };
  let total=0;
  for(let i=0;i<stops;i++){
    while(!/check\d/.test(p.url())){ const at=p.url(); await click(".pg.next"); await p.waitForURL(u=>u.href!==at); }
    const size=Number((await p.locator(".cp-msg").innerText()).match(/\d+/)[0]);
    total+=size;
    await click(".cp-btns .btn.pri");
    for(let j=0;j<size;j++) {
      await answer();
      if(i===0 && j===0) {
        await navigateSchool(p, "/session");
        await p.locator(next).waitFor();
        assert.equal(await p.locator(next).getAttribute("href"),"/lesson/gl1/check1");
        assert.match(await p.locator(".session-stops .current").innerText(),/2 questions/);
        await click(next);
        await click(".cp-btns .btn.pri");
      }
    }
    // After a confident miss, Work it out is intentionally the primary
    // action. Follow the actual Continue or recap control in either case.
    if (i===stops-1) await click('.next-btns a[href="/session"]');
    else { const at=p.url(); await press(p.locator(".next-btns").getByRole("button",{name:/^Continue ·/})); await p.waitForURL(u=>u.href!==at); }
  }
  await click(".session-explain summary");
  await p.locator(".session-explain a").waitFor();
  assert.equal(await p.locator(".session-stops .done").count(),stops);
  assert.equal((await saved()).lessons.gl1.read.at(-1),frozen.stops.at(-1).end);
  assert.equal(Object.keys((await saved()).items).length,total);
  await fit(p.locator(".study-session"));
  // A new day picks up pending work instead of silently continuing the old plan.
  await p.evaluate(async()=>{
    const version=document.querySelector('meta[name="build"]').content;
    const {S,save}=await import("/js/core/store.js?v="+version);
    const state=S();
    state.studySession.day="2000-01-01";
    const [id,it]=Object.entries(state.items)[0];
    it.due=Date.now()-1;
    it.last-=10*864e5; for(const e of it.h) e.t-=10*864e5;
    save(true);
  });
  await p.reload();
  await p.locator(next).waitFor();
  assert.equal(await p.locator(next).getAttribute("href"),"/session/review");
  assert.match(await p.locator(".session-stops .current").innerText(),/1 question left/);
  await click(next);
  await answer();
  await click(".next-btns .pri");
  await p.locator(next).waitFor();
  assert.equal(Object.values((await saved()).items).reduce((n,it)=>n+it.n,0),total+1);
  assert.match(await p.locator(next).getAttribute("href"),/^\/lesson\/gl1\//);
  assert.match(await p.locator(".session-stops .done").innerText(),/Review set complete/);
},{widths:"320,1366"});
