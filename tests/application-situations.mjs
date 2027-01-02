// Verify the complete unscored application path in the real quiz dialog.
// Include every response, each linked reading and the closed state of every
// diagram. tests/review-illustrations.mjs opens the diagrams separately.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
import { ORDER } from "../data/index.js";

const cases=[];
for(const unit of ORDER){
  const {situations:own,comparisons,diagrams}=await import("../data/application/"+unit+".js");
  const situations={...own,...(await import("../data/figure-practice.js")).situations[unit]};
  for(const [id,[prompt,answer]] of Object.entries(situations)){
    if(process.env.MATCH && !new RegExp(process.env.MATCH).test(id))continue;
    const diagram=diagrams.find(([, , ,ids])=>ids.includes(id));
    cases.push({id,prompt,answer,repeat:!!comparisons[id],caption:diagram?.[2]||null});
  }
}
assert.ok(cases.length>0);
console.log(cases.length,"self-checks in scope");

await diagramTest(async({open,p,width})=>{
  await open("gl1/check1",".reader .sec");
  const result=await p.evaluate(async jobs=>{
    const v=document.querySelector('meta[name="build"]').content;
    const load=x=>import("/"+x+".js?v="+v);
    const {workThrough}=await load("js/views/work-through");
    const {openStudyDialog}=await load("js/views/studyhelp");
    const {QUESTIONS,secKey}=await load("data/index");
    const {S}=await load("js/core/store");
    const save=()=>JSON.stringify([location.href,S().items,S().blind,S().lessons]);
    const host=document.querySelector(".reader .sec");
    const trigger=document.createElement("button");
    trigger.textContent="Work it out";
    host.replaceChildren(trigger);
    const state=save();
    const failed=[],read=new Set();
    await document.fonts.ready;
    for(const {id,prompt,answer,repeat,caption} of jobs){
      const item=QUESTIONS[id],key=secKey(item);
      const d=openStudyDialog(host,trigger,"Question","");
      d.classList.add("quiz-work");
      const check=(yes,issue)=>{if(!yes)failed.push([id,issue]);};
      const fits=()=>{
        check(d.scrollWidth<=d.clientWidth+1,"wide dialog");
        for(const el of d.querySelectorAll("summary, .compare-task p, .lesson-refs, .study-head, .study-body, .compare-reading .prose, h2, h3")){
          if(el.clientWidth>0)check(el.scrollWidth<=el.clientWidth+2,
            el.outerHTML.slice(0,85)+" "+el.scrollWidth+"/"+el.clientWidth);
        }
      };
      await workThrough(d,key,item,repeat);
      const q=d.querySelector(".compare-task");
      const model=q?.querySelector(".compare-model");
      check(q?.querySelector("h3")?.textContent===prompt,"unexpected prompt");
      check(model&&!model.open,"answer open at start");
      check(!d.innerText.includes(answer),"answer visible");
      check(!d.querySelector(".compare-options, .calc-part"),"unexpected graded choice");
      const diagram=d.querySelector(".compare-diagram");
      if (caption) {
        const title=diagram?.querySelector("summary > span");
        check(title?.querySelector("small")?.textContent==="Lesson example","missing lesson context");
        check(title?.lastChild?.textContent===caption,"unexpected diagram caption");
      } else check(!diagram,"unexpected diagram");
      check(!d.querySelector(".page-visual"),"mounted a hidden diagram");
      fits();
      model?.querySelector("summary")?.click();
      check(model?.open&&model?.querySelector("p")?.textContent===answer,"answer missing or wrong");
      check(model?.querySelector("a, .src")?.textContent.trim().length>0,"no visible source");
      fits();
      if(!read.has(key)){
        const section=d.querySelector(".compare-reading");
        const prose=section.querySelector(".prose");
        check(!section.open&&!prose.children.length,"loaded hidden reading");
        section.open=true;
        await section.ontoggle();
        check(prose.textContent.trim().length>10&&!prose.querySelector("[role=status]"),"reading failed "+key);
        check(!prose.textContent.includes("[["),"unresolved glossary "+key);
        fits();
        read.add(key);
      }
      for(const a of d.querySelectorAll("a[href]")){
        check(a.target==="_blank" && a.relList.contains("noopener"),"would leave quiz");
      }
      d.onclose=null;
      d.close();
      d.remove();
      if(failed.length>12)break;
    }
    if(state!==save())failed.push(["reading changed score, location or progress"]);
    return {failed,pages:read.size};
  },cases);
  assert.deepEqual(result.failed,[],width+" px "+JSON.stringify(result.failed).slice(0,1000));
  console.log(result.pages,"distinct readings");
});
