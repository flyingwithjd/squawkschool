// Task sessions teach selected readings. A focused visit cannot mark an entire
// ACS topic complete or change the sequence of a regular lesson.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { diagramTest } from "./viz-driver.mjs";
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem:()=>null,setItem(){}};
const version=readFileSync(new URL("../index.html",import.meta.url),"utf8").match(/name="build" content="([^"]+)"/)[1];
const load=p=>import("../"+p+".js?v="+version);
const {S,reset}=await load("js/core/store");
const {review}=await load("js/core/srs");
const {taskStudy,taskPage}=await load("js/core/task-study");
const {REFLECTION}=await load("data/acs-reflection");
const {EARLY}=await load("data/acs-routes-early");
const {LATE}=await load("data/acs-routes-late");
const {ACS_TASKS}=await load("data/acs");
const routes={...EARLY,...LATE};
const tasks=Object.keys(ACS_TASKS);
assert.deepEqual(Object.keys(routes).sort(),tasks.slice().sort());
assert.deepEqual(Object.keys(REFLECTION).sort(),tasks.slice().sort());
assert.equal(taskStudy("constructor"),undefined);
for(const code of tasks) {
  reset();
  let t=taskStudy(code);
  assert.deepEqual(t.pages.map(p=>p.key),routes[code]);
  assert.equal(new Set(routes[code]).size,routes[code].length);
  assert.ok(REFLECTION[code].includes("?"));
  assert.equal(t.read,0);
  for(const p of t.pages) {
    assert.equal(taskStudy(code).queue.length,0);
    assert.equal(taskStudy(code).next.key,p.key);
    const [id,sid]=p.key.split("/");
    (S().lessons[id]||={read:[]}).read.push(sid);
    taskStudy(code).complete(p.key);
  }
  t=taskStudy(code);
  assert.ok(t.queue.length>0 && t.queue.length<=5,code);
  t.startQuiz();
  const snapshot=t.queue;
  for(const [i,id] of snapshot.entries()){
    review(id,{ok:i>0,conf:"sure"});
    assert.deepEqual(taskStudy(code).queue,snapshot.slice(i+1));
  }
  assert.equal(taskStudy(code).done,true);
  assert.equal(taskPage(code,"invalid"),undefined);
}
console.log(tasks.length+" ACS sessions, "+Object.values(routes).flat().length+" reading links, bounded quiz resumption passed.");
const root=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
await diagramTest(async({p,press,fit})=>{
  const click=s=>press(p.locator(s));
  const code="PA.I.F";
  const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")));
  const start=".session-explain .btn";
  await p.goto(root+"/acs/"+code);
  await click(".task-invite a");
  await p.locator(start).waitFor();
  assert.equal((await save())?.taskSessions,undefined);
  await fit(p.locator(".task-session"));
  await click(start);
  for(const [i,key] of routes[code].entries()){
    const href="/lesson/"+key+"/task/"+code;
    await p.waitForURL(root+href+"/");
    await p.locator(".pg.next").waitFor();
    assert.match(await p.locator(".pg.prev").innerText(),/session/i);
    if(i===1) {
      await p.reload();
      await click(".pg.prev");
      await p.locator(start).waitFor();
      assert.equal((await save()).taskSessions[code].read.length,1);
      assert.equal(await p.locator(start).getAttribute("href"),href);
      await click(start);
    }
    await click(".pg.next");
  }
  await p.locator(start).waitFor();
  assert.equal(await p.locator(".session-stops .done").count(),routes[code].length);
  assert.deepEqual((await save()).taskSessions[code].read,routes[code]);
  await click(start);
  for(let i=0;i<5;i++){
    await p.locator(".qtext").waitFor();
    if(await p.locator(".choice").count()) await press(p.locator(".choice").first());
    else await p.locator(".order-pick").evaluateAll(a=>a.slice(0,-1).forEach(b=>b.click()));
    await click(".conf .chip:last-child");
    await click(".verdict .btn.pri");
    if(!i)await p.reload();
  }
  await click(".next-btns .pri");
  await p.locator(".task-session").waitFor();
  assert.equal(Object.keys((await save()).items).length,5);
  assert.equal(await p.locator(start).count(),0);
  assert.match(await p.locator(".session-explain").innerText(),/instructor/);
  await click(".session-return");
  await p.locator(".task-invite").waitFor();
  assert.match(await p.locator(".task-invite").innerText(),/6 of 6/);
  await p.goto(root+"/lesson/gl5/terms");
  await p.locator(".pg.next").waitFor();
  assert.equal(await p.locator(".pg.prev").count(),0);
},{widths:"320,1366"});
