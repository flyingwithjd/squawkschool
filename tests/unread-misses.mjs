// An exam can include material a lesson has yet to introduce. A miss
// should lead to the exact reading without bypassing the normal wait.
import assert from "node:assert/strict";
import {QUESTIONS} from "../data/index.js";
import {historyFor} from "./study-fixture.mjs";
import {diagramTest, navigateSchool} from "./viz-driver.mjs";

const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const id = "gl6-08", reading = "/lesson/gl3/lift";
function fixture({mixed=false, recent=false}={}) {
  const s = historyFor({answers:2,miss:1});
  const [prior] = Object.values(s.items);
  const blind = Object.values(s.blind)[0];
  const miss = {...prior, h:prior.h.map(e=>({...e,s:"exam"}))};
  if(recent) {
    miss.last = blind.t = miss.h[0].t = Date.now()-3600000;
    miss.due = miss.last + 12*3600000;
  }
  s.items = {[id]:miss};
  s.blind = {[id]:blind};
  if(mixed) {
    s.items["gl1-21"]=prior;
    s.blind["gl1-21"]=blind;
  }
  return s;
}

await diagramTest(async({p,press})=>{
  await p.goto(base+"/");
  const reset = async(s, path) => {
    await p.evaluate(state=>localStorage.setItem("ppg.v1",JSON.stringify(state)),s);
    await p.goto(base+path);
  };
  const go = async(path,selector) => {
    await navigateSchool(p,path);
    await p.locator(selector).first().waitFor();
  };
  const status = async()=>p.evaluate(async()=>{
    const v=document.querySelector("meta[name=build]").content;
    const progress=await import("/js/core/progress.js?v="+v);
    return {misses:progress.blindSummary(),due:progress.dueIds()};
  });
  const follow = async()=>{
    const link=p.locator(`.bl-pending a[href="${reading}"]`);
    await link.waitFor();
    assert.equal(await p.locator(".bl-pending a").count(),1);
    assert.equal(await link.locator(".n").getAttribute("title"),"Lesson 6");
    assert.equal(await p.locator("#bl-skip, #bl-start, .quiz").count(),0);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await press(link);
    const finish=p.locator(".secnav .pg.next");
    await finish.waitFor();
    assert.equal(new URL(p.url()).pathname,reading+"/");
    assert.match(await finish.textContent(),/Finish page/);
    assert.deepEqual((await status()).due,[]);
    await press(finish);
    await p.waitForFunction(()=>!location.pathname.endsWith("/lift/"));
  };
  await reset(fixture(),"/");
  await p.locator("#blind-card").waitFor();
  assert.match(await p.locator("#blind-card .num").textContent(),/^1\s*question/);
  const expected={misses:{review:[],unread:[id],total:1},due:[]};
  assert.deepEqual(await status(),expected);
  await go("/review",'.review-new [href="/blindspots"]');
  await go("/map",`.heat a[href="${reading}"]`);
  assert.equal((await p.locator(".tile-read").first().textContent()).trim(),"Read →");
  await go("/drill/gl6.aero",`main a[href="${reading}"]`);
  assert.equal(await p.locator(".qtext").count(),0);
  await go("/blindspots/quiz",".bl-pending");
  await follow();
  assert.deepEqual(await status(),{misses:{review:[id],unread:[],total:1},due:[id]});
  await go("/review/questions",".quiz .qtext");
  assert.ok((await p.locator(".qtext").textContent()).includes(QUESTIONS[id].q.slice(0,23)));

  await reset(fixture({mixed:true}),"/blindspots/");
  await p.locator("#bl-skip").waitFor();
  assert.equal(await p.locator(".bl-pending a").count(),1);
  await press(p.locator("#bl-skip"));
  await p.locator(".quiz .qtext").waitFor();
  assert.match(await p.locator(".qright .label").textContent(),/0 \/ 1/);
  assert.deepEqual((await status()).due,["gl1-21"]);

  await reset(fixture({recent:true}),"/blindspots/");
  await follow();
  assert.deepEqual(await status(),{misses:{review:[id],unread:[],total:1},due:[]});
  await go("/blindspots/", "#bl-read");
  assert.equal(await p.locator(".bl-pending, #bl-skip").count(),0);

  // Being unsure of a correct answer recommends study, but isn't a miss.
  const uncertain=historyFor({answers:1,miss:0});
  const first=Object.values(uncertain.items)[0];
  first.h[0].c="unsure"; first.h[0].q=4; first.rw=0;
  await reset(uncertain,"/guide/");
  await p.locator("#sg-rec .sg-row").first().waitFor();
  assert.equal(await p.locator('#sg-rec a[href="/blindspots"]').count(),0);
});
