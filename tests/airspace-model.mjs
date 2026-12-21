// Rotate all six volumes. Exercise picking, controls, drafted choices
// and label placement on both WebGL and the on-demand canvas fallback.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
const soft=!!process.env.SOFTWARE;
await diagramTest(async ({p,open,press,width})=>{
  const root=await open("gl10/overview",".as3d");
  const canvas=root.locator(".stage canvas").first();
  await canvas.waitFor();
  if(soft)assert.equal(await canvas.getAttribute("data-renderer"),"diagram");
  await p.evaluate(()=>document.fonts.ready);
  for(const c of ["B","C","D","E","G","A","all"]){
    const chip=root.locator('.chip[data-v="'+c+'"]');
    await press(c==="B"?root.locator('.let[data-v="B"]'):chip);
    assert.equal(await chip.getAttribute("aria-pressed"),"true");
    const view=root.getByRole("slider",{name:"Turn the view"});
    for(const angle of [0,-80,48,121,180]){
      await view.fill(String(angle));
      await p.waitForTimeout(97);
      const errors=await root.evaluate((r,c)=>{
        const bad=[],rect=e=>e.getBoundingClientRect();
        const stage=rect(r.querySelector(".stage"));
        const visible=[...r.querySelectorAll(".as3-tag")].filter(el=>getComputedStyle(el).visibility==="visible");
        const letters=visible.filter(el=>el.classList.contains("let")).map(el=>el.dataset.v).join("");
        if(letters!==(c==="all"?"ABCDEG":c))bad.push("letters "+letters);
        for(const [i,t] of visible.entries()){
          const b=rect(t);
          if(b.left<stage.left-1||b.right>stage.right+1||b.bottom>stage.bottom+1||b.top<stage.top+22)bad.push("edge "+t.innerText);
          for(const next of visible.slice(i+1)){
            const a=rect(next);
            if(Math.min(a.right,b.right)>Math.max(a.left,b.left)+1&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1)
              bad.push(t.innerText+" vs "+next.innerText);
          }
        }
        for(const btn of r.querySelectorAll(".chip")){
          if(btn.scrollWidth>btn.clientWidth+1||rect(btn).height<42)bad.push("clipped "+btn.innerText);
        }
        return bad;
      },c);
      assert.deepEqual(errors,[],[width,c,angle,errors].join(" "));
    }
  }
},{prepare:async p=>{
  if(soft)await p.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type.includes("webgl")?null:get.call(this,type,...args);
    };
  });
}});
