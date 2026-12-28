// Exercise every guided follow-up in the review sheet with real controls.
// The two-click alternatives remain for decisions, never for calculations.
import { diagramTest } from "./viz-driver.mjs";
import { transfers } from "../data/transfer.js";
import { QUESTIONS } from "../data/index.js";
import { answerMatches, readAnswer } from "../js/core/answer-entry.js";
import { runwayFields } from "../js/core/runway-math.js";
import assert from "node:assert/strict";

const queue=[];
for (const [id, [prompt,answer,other]] of Object.entries(transfers)) {
  const {entries}=await import("../data/application/"+QUESTIONS[id].lesson+".js");
  assert.equal(!other, !!entries[id], id);
  if(!entries[id]){
    queue.push({id,answer,other,prompt});
    continue;
  }
  const fields=typeof entries[id]==="string"?runwayFields(entries[id]):entries[id];
  assert.ok(fields.some(f=>!f.options), id);
  const responses=fields.map(f=>{
    const value=f.time?String(f.value).padStart(4,"0"):String(f.value);
    assert.equal(readAnswer(f,""),null,id);
    if(!f.options&&!f.decimal&&/to the nearest/.test(prompt)) {
      for(const delta of [-1,1])assert.ok(!answerMatches(f,f.value+delta),id+" nearest whole unit");
    }
    assert.equal(readAnswer(f,"+"+"?"),null,id);
    assert.ok(answerMatches(f,readAnswer(f,value)),id+" "+value);
    if(f.time) assert.ok(answerMatches(f,readAnswer(f,value.slice(0,2)+":"+value.slice(2))),id);
    if(f.options) assert.ok(f.options.filter(opt=>opt!==value).every(opt=>!answerMatches(f,opt)),id);
    return value;
  });
  queue.push({id,answer,prompt,responses});
}
assert.equal(queue.length,360);
assert.equal(queue.filter(q=>q.responses).length,75);
await diagramTest(async({open,p,width})=>{
  await open("gl1/check1",".reader .sec");
  const payload=await p.evaluate(async cases=>{
    const v=document.querySelector('meta[name=build]').content;
    const load=x=>import("/"+x+".js?v="+v);
    const {workThrough}=await load("js/views/work-through");
    const {openStudyDialog}=await load("js/views/studyhelp");
    const {QUESTIONS,secKey}=await load("data/index");
    const {S}=await load("js/core/store");
    const save=()=>JSON.stringify([S().items,S().blind,S().lessons]);
    const state=save();
    const trigger=document.createElement("button");
    const host=document.querySelector(".reader .sec");
    host.replaceChildren(trigger);
    const fail=[];
    await document.fonts.ready;
    for (const {id,prompt,answer,other,responses} of cases){
      const d=openStudyDialog(host,trigger,"Check", "");
      d.classList.add("quiz-work");
      const it=QUESTIONS[id];
      await workThrough(d,secKey(it),it);
      const task=d.querySelector(".compare-task");
      const fits=()=>{
        if(d.scrollWidth>d.clientWidth+1)fail.push([id,"wide"]);
        for(const el of d.querySelectorAll("button, input, label, .calc-select span, .compare-feedback, summary, h3")) {
          if(el.clientWidth && el.scrollWidth>el.clientWidth+2)fail.push([id,el.outerHTML.slice(0,200),el.scrollWidth,el.clientWidth]);
        }
      };
      const check=ok=>{if(!ok)fail.push([id,"Unexpected exercise state"]);};
      check(task?.querySelector('h3')?.textContent===prompt);
      fits();
      if(responses) {
        check(!d.querySelector(".compare-options") && !task.querySelector(".compare-feedback").textContent);
        const submit=task.querySelector(".calc-check");
        submit.click();
        check(!!task.querySelector('[aria-invalid=true]') && !submit.hidden);
        const controls=[...task.querySelectorAll(".calc-part")];
        check(controls.length===responses.length);
        controls.forEach((c,i)=>{
          const box=c.querySelector("input[type=text]");
          if(box)box.value=responses[i];
          else {
            submit.click();
            check(!submit.hidden && !!task.querySelector(".calc-notice").textContent);
            c.querySelector(`input[value="${responses[i]}"]`).click();
          }
        });
        submit.click();
        check(task.querySelector(".compare-feedback strong").textContent==="Correct · "+answer);
        check(task.querySelectorAll(".calc-part.right").length===controls.length);
        check(!task.querySelector("input:enabled") && submit.hidden);
      } else {
        const opts=[...task.querySelectorAll(".compare-options button")];
        check(opts.length===2);
        opts.find(btn=>btn.textContent===other).click();
        check(task.querySelector(".right").textContent==="✓"+answer);
      }
      check(task.querySelector(".compare-feedback p")?.textContent.length>20);
      fits();
      d.onclose=null;
      d.close();
      d.remove();
      if(fail.length>15)break;
    }
    checkProgress();
    function checkProgress(){if(state!==save())fail.push(["progress changed"]);}
    return fail;
  },queue);
  assert.deepEqual(payload,[],width+" px "+JSON.stringify(payload).slice(0,900));
});
