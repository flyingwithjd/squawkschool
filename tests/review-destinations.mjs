// Follow the student's actual recap link. Alternate examples on a single
// page must override the prior selection, even when it is saved on reload.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {QUESTIONS, secKey} from "../data/index.js";

const visits = [
  ["gl18-04","gl14/wind/view/2","mnemo"],
  ["gl7c-12","gl7/cloud/view/3","experiment"],
  ["rc1-09","rc1/tech/view/2","handoff"],
  ["gl14c-22","gl14/lost/example/2","worked",2],
  ["gl14-38","gl14/lost/example/1","worked",1],
  ["mn1-24","mn1/reg/view/1/pilotdocs","mnemo"],
  ["gl6-05","gl3/load","loadfactor"]
];
await diagramTest(async ({p,open,press})=>{
  for (const [id,route,viz,example] of visits) {
    await open("gl3/check1",".reader .sec");
    await p.evaluate(async id=>{
      const build=document.querySelector("meta[name=build]").content;
      const {session}=await import("/js/views/quiz.js?v="+build);
      const host=document.createElement("div");
      host.className="page";
      document.querySelector("main").replaceChildren(host);
      session(host,{queue:[id],mode:"exam"});
    },id);
    const q=QUESTIONS[id];
    await press(p.locator(".choice").filter({hasText:q.c[(q.a+1)%q.c.length]}).first());
    await press(p.locator(".exam-next"));
    await press(p.locator(".exam-submit"));
    await press(p.locator(".quiz-results details.missed > summary").first());
    await press(p.locator("details.exam-question > summary"));
    const link=p.locator(".exam-question .revisit-page");
    assert.equal(await link.getAttribute("href"),"/lesson/"+route,id);
    const readings=()=>p.evaluate(async key=>{
      const v=document.querySelector("meta[name=build]").content;
      const {S}=await import("/js/core/store.js?v="+v);
      return S().lessons[key.split("/")[0]]?.read || [];
    },secKey(q));
    const before=await readings();
    await press(link);
    const active=p.locator('.reader .sec [data-viz="'+viz+'"]:not([data-mounting]):visible').first();
    await active.waitFor();
    assert.ok((await active.boundingBox()).height>36,id);
    assert.equal(await active.getByText("Retry diagram",{exact:true}).count(),0,id);
    const pane=route.match(/\/view\/(\d+)$/)?.[1];
    if (pane) assert.equal(await p.locator(".switch-lesson-view button").nth(Number(pane)-1).getAttribute("aria-pressed"),"true",id);
    if (example) assert.equal(await active.locator(".worked-choice button").nth(example-1).getAttribute("aria-pressed"),"true",id);
    if (id==="mn1-24") assert.match(await active.innerText(),/pilot’s documents/i);
    assert.deepEqual(await readings(),before,"Recap link must not mark the page read "+id);
  }
},{widths:"320,1366"});
