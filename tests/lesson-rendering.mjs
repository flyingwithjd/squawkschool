// Exercise the same lesson cameras with and without hardware acceleration.
// The CPU path must produce real geometry, stay within its buffer budget,
// keep working after changing the width, and stay out of ordinary downloads.
import assert from "node:assert/strict";
import {diagramTest, navigateSchool} from "./viz-driver.mjs";
import {LESSONS} from "../data/index.js";
import {mergeSections} from "../js/views/merge-sections.js";
import {PAGE_ORDER} from "../data/order.js";

const models=new Set(("plane3d axes forces3d combustion structure controls flaptypes engine4 magcheck carbice prop fuel3d elecsys gear3d ap3d stability pattern airspace front").split(" "));
const scenes=[];
for(const [id,lesson] of Object.entries(LESSONS)){
  const text=await import("../data/text/"+id+".js");
  const more=lesson.textx?await import("../data/text/x/"+id+".js"):null;
  const pages=mergeSections(text.default.sections,more?.default.sections||[],PAGE_ORDER[id]);
  for(const page of pages){
    for(const [index,spec] of [].concat(page.viz||[]).entries()){
      if(models.has(spec.type)&&!(spec.type==="controls"&&spec.opts?.mode==="secondary"))scenes.push({route:id+"/"+page.id,type:spec.type,index,title:page.title});
    }
  }
}
assert.equal(new Set(scenes.map(x=>x.type)).size,models.size);
const soft=!process.env.GPU;
await diagramTest(async({p,width,open,press})=>{
  let imports=0;
  const errors=[];
  p.on("request",r=>{if(r.url().includes("/line-plot.js"))imports++;});
  p.on("console",msg=>{if(msg.type()==="error")errors.push(msg.text().slice(0,140));});
  const root=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
  await p.goto(root+"/course");
  await p.locator("#cq").waitFor();
  for(const {route,type,index,title} of scenes){
    // When two models share a lesson, switch panes on the same page.
    const path="/lesson/"+route;
    if(p.url()!==root+path+"/")await navigateSchool(p, path);
    await p.waitForFunction(title=>document.querySelector(".sec h2")?.textContent===title,title);
    if(index){
      await p.locator(".sec .switch-lesson-view button").nth(index).click();
    }
    const host='.sec [data-viz="'+type+'"]';
    const c=p.locator(host+' .stage canvas').first();
    await c.waitFor();
    await c.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    if(soft){
      const ok=async()=>{
        await p.waitForFunction(selector=>{
          const el=document.querySelector(selector+" .stage canvas[data-renderer=diagram]");
          if(!el||el.width<80||el.height<60)return false;
          const bytes=el.getContext("2d").getImageData(0,0,el.width,el.height).data;
          let n=0;
          for(let i=0;i<bytes.length;i+=4){
            if(bytes[i]>60&&bytes[i+3]>30&&++n>120)return true;
          }
          return false;
        },host);
        const area=await c.evaluate(el=>el.width*el.height);
        assert(area>3000&&area<482000,route+" "+area);
      };
      try{await ok();}catch(e){throw new Error(route+" "+type+" "+e.message+" "+errors.join(", "));}
      if(route==="gl1/axes"){
        const before=await c.evaluate(el=>el.toDataURL());
        const button=p.locator(host+' button[data-v="pitch"]');
        await press(button);
        await p.waitForTimeout(175);
        const after=await c.evaluate(el=>el.toDataURL());
        assert.notEqual(before===after,true,"Pitch view should change the rendered model");
        const old=p.viewportSize();
        await p.setViewportSize({width:width<500?761:390,height:old.height});
        await ok();
        await p.setViewportSize(old);
      }
    }else{
      assert.equal(await c.getAttribute("data-renderer"),null,route);
    }
    assert.deepEqual(errors,[],route);
  }
  assert.equal(imports,soft?1:0);
  const count=await p.evaluate(()=>window.__lessonContextCount);
  assert.ok(soft?count===0:count>0&&count<=3,"Context count "+count);
  console.log(scenes.length,"scene mounts in",soft?"software":"WebGL");
},{
  prepare:async p=>{
    await p.addInitScript(soft=>{
      const seen=new WeakSet();
      window.__lessonContextCount=0;
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        if(soft&&type.includes("webgl"))return null;
        const ctx=get.call(this,type,...args);
        if(ctx&&type.includes("webgl")&&!seen.has(ctx)){
          seen.add(ctx);
          window.__lessonContextCount++;
        }
        return ctx;
      };
    },soft);
  }
});
