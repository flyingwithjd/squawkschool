// Opening a timed set should not start a test or fetch its answers.
// Hold the real owner requests and advance the clock before releasing them.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const owner = /\/data\/questions\/(?!index\.)[\w-]+\.js/;

await diagramTest(async ({p,press})=>{
  await p.addInitScript(()=>{
    const now=Date.now;
    window.delay=0;
    Date.now=()=>now()+window.delay;
  });
  const files=[];
  p.on("request",r=>files.push(new URL(r.url()).pathname));
  for(const [url,selector,time] of [
    ["/ktest/",".kt-sum + .btns button","2:00:00"],
    ["/check/s1/written/","#begin-set","1:00:00"],
    ["/presolo/",".solo-test button",null]
  ]) {
    files.length=0;
    let release;
    const hold=new Promise(resolve=>{release=resolve;});
    const block=async r=>{ await hold; await r.continue(); };
    await p.route(owner,block);
    const start=p.locator(selector);
    await p.goto(base+url);
    await start.waitFor();
    assert.deepEqual(files.filter(name=>owner.test(name) || /\/(?:data\/index|js\/views\/quiz-engine)\.js$/.test(name)),[],url);
    try {
      await Promise.all([p.waitForRequest(owner),press(start)]);
      assert.ok(await start.isDisabled(),url);
      assert.equal(await p.locator(".quiz,.q-clock").count(),0,url);
      await p.evaluate(()=>{window.delay=25000;});
    } finally { release(); }
    await p.locator(".quiz .qtext").first().waitFor();
    const clock=p.locator(".q-clock");
    if (time) assert.equal(await clock.textContent(),time,url);
    else assert.equal(await clock.count(),0,url);
    assert.ok(!files.includes("/data/index.js"),url);
    assert.equal(files.filter(name=>name==="/js/views/quiz-engine.js").length,1,url);
    const requested=files.filter(name=>owner.test(name));
    assert.equal(new Set(requested).size,requested.length,url);
    assert.ok(requested.length>0,url);
    await p.unroute(owner,block);
  }
},{widths:"390,1366"});
