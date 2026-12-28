// A dropped module should be recoverable in place. Keep the main drawing,
// the practice answer and the student's position in the quiz independent.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {QUESTIONS} from "../data/index.js";

await diagramTest(async({p,open,press})=>{
  const block=async(path,failures=2)=>{
    const requests=[];
    await p.route("**/"+path+".js*",r=>{
      requests.push(new URL(r.request().url()));
      return requests.length<=failures?r.abort():r.continue();
    });
    return requests;
  };
  const load=await block("viz/loadfactor",3);
  const retry=p.getByRole("button",{name:"Retry diagram",exact:true});
  await open("gl3/load","[data-viz=loadfactor] button");
  const host=p.locator("[data-viz=loadfactor]");
  assert.equal(load.length,2);
  await host.evaluate(el=>el.dataset.same="yes");
  await press(retry);
  await retry.waitFor();
  assert.equal(load.length,3);
  await press(retry);
  await host.locator(".load-factors").waitFor();
  assert.equal(await host.getAttribute("data-same"),"yes");
  assert.equal(await host.count(),1);
  assert.equal(load.length,4);
  assert.deepEqual(load.map(u=>u.searchParams.get("retry")),[null,"1","2","3"]);
  const build=await p.locator("meta[name=build]").getAttribute("content");
  const task=await block("data/application/fl1");
  const text=await block("data/text/fl1");
  const id="fl1-10",q=QUESTIONS[id];
  await p.evaluate(async({id,v})=>{
    const {session}=await import("/js/views/quiz.js?v="+v);
    const root=document.createElement("div");
    root.className="quiz-in-lesson";
    document.querySelector(".reader .sec").append(root);
    session(root,{queue:[id],mode:"learn",inLesson:true});
  },{id,v:build});
  await press(p.locator(".quiz-in-lesson .choice").filter({hasText:q.c[(q.a+1)%3]}).first());
  await press(p.locator(".quiz-in-lesson .conf .chip").last());
  const state=()=>p.evaluate(async v=>{
    const s=(await import("/js/core/store.js?v="+v)).S();
    return JSON.stringify([s.items,s.blind,s.lessons]);
  },build);
  const before=await state();
  const show=()=>press(p.locator(".quiz-compare").first());
  const dialog=p.locator("dialog.quiz-work");
  const close=async()=>{
    await press(dialog.locator("button[aria-label=Close]"));
    await dialog.waitFor({state:"detached"});
  };
  await show();
  const again=dialog.getByRole("button",{name:"Retry",exact:true});
  await again.waitFor();
  assert.equal(task.length,2);
  assert.match(await dialog.innerText(),/Your quiz is still here/);
  await press(again);
  const input=dialog.locator(".compare-task input[type=text]");
  await input.fill("30");
  assert.equal(task.length,3);
  const read=()=>press(dialog.locator(".compare-reading > summary"));
  await read();
  await dialog.getByText(/Couldn’t load the reading/).waitFor();
  assert.equal(text.length,2);
  await read();
  await read();
  await dialog.locator(".compare-reading .prose p:not([role])").first().waitFor();
  assert.equal(await input.inputValue(),"30");
  assert.equal(text.length,3);
  await close();
  await show();
  await input.waitFor();
  await read();
  await dialog.locator(".compare-reading .prose p:not([role])").first().waitFor();
  await close();
  assert.equal(await state(),before);
  assert.equal(task.length,3);
  assert.equal(text.length,3);
  assert.ok([...task,...load,...text].every(url=>url.searchParams.get("v")===build));
  assert.equal(await host.count(),1);
},{widths:"320,390,1366"});
