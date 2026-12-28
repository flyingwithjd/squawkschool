// Review reuses the lesson panels in a smaller sheet. Check every distinct
// link in the browser, even when it belongs to a different lesson.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
import { ORDER, QUESTIONS } from "../data/index.js";
import { LESSON_INFO } from "../data/references.js";

const choices=new Map(),eligible=new Set(), ids=new Set();
for (const id of ORDER) {
  const pages=(await import("../data/text/"+id+".js")).default.sections;
  const extra=LESSON_INFO[id].textx?(await import("../data/text/x/"+id+".js")).default.sections:[];
  for (const item of pages.concat(extra)) for (const spec of [].concat(item.viz||[])) {
    if(["scenario","chairfly","checklist","plane3d","startflow"].includes(spec.type))continue;
    const page=id+"/"+item.id;
    assert.ok(!eligible.has(page+"/"+spec.type), page+" requires a distinct illustration type");
    eligible.add(page+"/"+spec.type);
    if (process.env.ALL)choices.set(page+"/"+spec.type,[page,spec.type,item.title,[]]);
  }
}
for (const id of ORDER) {
  const {diagrams}=await import("../data/application/"+id+".js");
  for (const row of diagrams) {
    const [key,type,caption,items,opts]=row;
    assert.ok(eligible.has(key+"/"+type),key+" "+type);
    assert.ok(items.length&&caption?.trim(),key);
    for(const q of items){
      assert.ok(!ids.has(q),q+" has a second illustration");
      assert.equal(QUESTIONS[q]?.lesson,id,q);
      ids.add(q);
    }
    const index=key+"/"+type+(opts?JSON.stringify(opts):"");
    choices.set(index,row);
  }
}
const jobs=[...choices].filter(([key])=>!process.env.MATCH||new RegExp(process.env.MATCH).test(key)).map(([,v])=>v);
assert.ok(jobs.length>0);
console.log(ids.size+" links,",jobs.length+" distinct diagrams and initial settings");
await diagramTest(async({p,open,width})=>{
  await open("gl1/check1",".reader .sec");
  const failed=await p.evaluate(async jobs=>{
    const v=document.querySelector("meta[name=build]").content;
    const load=x=>import("/"+x+".js?v="+v);
    const {experiment,workThrough}=await load("js/views/work-through");
    const {openStudyDialog}=await load("js/views/studyhelp");
    const {QUESTIONS,secKey}=await load("data/index");
    const {S}=await load("js/core/store");
    const save=()=>JSON.stringify([S().items,S().blind,S().lessons,location.href]);
    const state=save();
    const trigger=document.createElement("button");
    const host=document.querySelector(".reader .sec");
    host.replaceChildren(trigger);
    const fail=[];
    const delay=n=>new Promise(r=>setTimeout(r,n));
    const frame=()=>new Promise(r=>requestAnimationFrame(r));
    await document.fonts.ready;
    for(const row of jobs){
      const [key,type,caption,items]=row;
      const d=openStudyDialog(host,trigger,caption,"");
      d.classList.add("quiz-work");
      if(items.length){
        const q=QUESTIONS[items[0]];
        await workThrough(d,secKey(q),q);
      } else d.querySelector(".study-body").append(experiment(d,row));
      const panel=d.querySelector(".compare-diagram");
      const note=(...details)=>fail.push([key,type,...details]);
      if (!panel || !panel.firstElementChild.textContent.includes(caption)) {
        note("missing panel",items[0]);
        d.close();d.remove();continue;
      }
      const waitFor=async check=>{
        const end=performance.now()+5000;
        while(!check()&&performance.now()<end)await delay(3);
      };
      panel.open=true;
      await waitFor(()=>panel.querySelector(".review-diagram:not([aria-busy])"));
      panel.scrollIntoView();
      await frame();
      const body=d.querySelector(".review-diagram");
      const visual=body?.querySelector("[data-viz]");
      if(!visual || visual.dataset.viz!==type || !visual.childElementCount || visual.offsetHeight<30)note("empty",body?.textContent?.slice(0,80));
      else {
        const anchors=[...visual.querySelectorAll("a[href]")].filter(a=>a.target!=="_blank");
        if (anchors.length) note("link",anchors[0].getAttribute("href"));
        // The pattern tags have an enlarged touch target. The overfly
        // tags also draw a horizontal line toward the aircraft track.
        const problem=[d,body,visual,...visual.querySelectorAll(".viz,button,input,select,.expt,[role=group]")]
          .find(el=>{
            if(el.clientWidth<=1)return false;
            if(!el.matches(".pt3 button.pt3-tag"))return el.scrollWidth>el.clientWidth+2;
            const stage=el.closest(".stage").getBoundingClientRect(),box=el.getBoundingClientRect();
            const range=document.createRange();
            range.selectNodeContents(el);
            const label=range.getBoundingClientRect();
            return box.left<stage.left-1 || box.right>stage.right+1 ||
              label.left<box.left || label.right>box.right;
          });
        if(problem)note("wide",String(problem.className),problem.clientWidth,problem.scrollWidth);
        if(!visual.querySelector("svg,canvas,img,figure,button,input,select"))note("no graphic");
        if (body.querySelector("[id]")){
          const all=Array.from(document.querySelectorAll("[id]")).map(n=>n.id);
          const dupe=Array.from(body.querySelectorAll("[id]")).find(el=>all.indexOf(el.id)!==all.lastIndexOf(el.id));
          if(dupe)note("duplicate id",dupe.id);
        }
      }
      if(type==="mnemo" && (row[4]?.letter || row[4]?.draft?.bySet)){
        const shown=body?.querySelector(".mn-item[open] .mn-w");
        if(!shown?.offsetHeight || !shown.textContent)note("memory aid hid the requested example",items[0]);
        if(shown && body.querySelector(".mn-item:not([open])"))note("unrelated memory items",items[0]);
      }
      if (state!==save()) note("changed progress");
      panel.open=false;
      await waitFor(()=>!panel.querySelector(".review-diagram"));
      if(panel.querySelector(".review-diagram"))note("did not release");
      d.close();
      d.remove();
    }
    if(state!==save()) fail.push(["final saved progress changed"]);
    return fail;
  },jobs);
  for(const err of failed)console.log(width,...err);
  assert.equal(failed.length,0);
});
