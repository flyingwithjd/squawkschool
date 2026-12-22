import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,fit,press})=>{
  const fig=await open("gl2/primary","figure.pf");
  const panel=fig.locator(".pf-body");
  const yoke=fig.locator(".pf-yoke"),pedals=fig.locator(".pf-pedals");
  await panel.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}));
  const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  async function verify(){
    await settle();
    const errors=await fig.evaluate(el=>{
      const issues=[];
      const stage=el.querySelector(".stage").getBoundingClientRect();
      const labels=[...el.querySelectorAll(".t3-tag")].filter(t=>t.style.opacity==="1");
      const points=[...el.querySelectorAll(".t3-lines circle")].filter(c=>c.style.opacity==="1");
      if(labels.length!==4||points.length!==4)issues.push("missing labels");
      for(const [i,t] of labels.entries()){
        const a=t.getBoundingClientRect();
        if(a.top<stage.top-1||a.bottom>stage.bottom+1||a.left<stage.left-1||a.right>stage.right+1)issues.push(t.textContent);
        for(const other of [...labels.slice(i+1),...points]){
          const b=other.getBoundingClientRect();
          if(Math.min(a.right,b.right)>Math.max(a.left,b.left)+1&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1)
            issues.push(t.textContent+" covers "+other.tagName);
        }
      }
      for(const c of el.querySelectorAll(".pf-wheel,.pf-pedal")){
        const a=c.getBoundingClientRect(),s=c.ownerSVGElement.getBoundingClientRect();
        // A rotated yoke has empty corners in its axis-aligned box.
        if(a.top<s.top||a.bottom>s.bottom||a.left<s.left||a.right>s.right){
          for(const path of c.querySelectorAll("path,line,rect,circle")){
            const m=path.getScreenCTM(),length=path.getTotalLength();
            for(let j=0;j<=24;j++){
              const pt=path.getPointAtLength(length*j/24).matrixTransform(m);
              if(pt.y<s.top-.5||pt.y>s.bottom+.5||pt.x<s.left-.5||pt.x>s.right+.5)
                issues.push("input clipped at "+pt.x+", "+pt.y);
            }
          }
        }
      }
      return issues;
    });
    assert.deepEqual(errors,[]);
  }
  for(const dir of [1,-1]){
    await yoke.press("0");await pedals.press("0");
    for(let n=0;n<4;n++){
      await yoke.press(dir===1?"ArrowRight":"ArrowLeft");
      await yoke.press(dir===1?"ArrowDown":"ArrowUp");
      await pedals.press(dir===1?"ArrowRight":"ArrowLeft");
    }
    assert.match(await fig.locator(".tf-chain").innerText(),dir===1?/Right aileron up.*Nose up.*Rudder right/:/Left aileron up.*Nose down.*Rudder left/);
    assert.match(await yoke.getAttribute("aria-valuetext"),dir===1?/pulled back/:/pushed forward/);
    assert.equal(await pedals.getAttribute("aria-valuenow"),dir.toFixed(2));
    const cy=await fig.locator(".pf-pedal").evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().y));
    assert.ok(dir*(cy[0]-cy[1])>0);
    await panel.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}));
    if(process.env.MOTION)await p.waitForTimeout(2100);
    for(let theta=-180;theta<=180;theta+=15){
      await fig.locator(".viewctl input").fill(String(theta));
      await verify();
    }
    await fit(fig);
  }
  await yoke.press("0");await pedals.press("0");
  await settle();
  assert.equal(await fig.locator(".tf-title").innerText(),"Hands off");
  const tw=await open("gl1/wind","figure.tw");
  await tw.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}));
  for(const [k,angle] of [["hr",40],["tl",40],["tr",-40],["head",0]]){
    await press(tw.locator(".chip[data-v="+k+"]"));
    await tw.locator(".pf-body").evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}));
    await p.waitForFunction(a=>{
      const transform=document.querySelector("figure.tw .pf-wheel")?.getAttribute("transform");
      const degrees=transform?.match(/rotate\(([^)]+)\)/)?.[1];
      return Math.abs(Number(degrees)-a)<.01;
    },angle);
  }
});
