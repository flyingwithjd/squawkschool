import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,fit,press})=>{
  const fig=await open("gl2/primary","figure.pf");
  const panel=fig.locator(".pf-body");
  const yoke=fig.locator(".pf-yoke"),pedals=fig.locator(".pf-pedals");
  await panel.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}));
  assert.equal(await yoke.locator('.pf-wheel use[href="#squawk"]').count(),1);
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
  // A right roll without rudder must visibly pull the nose left. At the
  // same bank from a rear view the ailerons move sideways in projection.
  const pose=async key=>{
    const chip=fig.locator('.chip[data-v="'+key+'"]');
    await press(chip);
    await panel.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}));
    if(process.env.MOTION)await p.waitForTimeout(2450);
    await settle();
    assert.equal(await chip.getAttribute("aria-pressed"),"true");
    return fig.locator(".t3-lines circle").evaluateAll(points=>
      points.slice(0,2).map(t=>Number(t.getAttribute("cx"))));
  };
  const headingOffset=()=>fig.locator(".pf-direction").evaluate(g=>{
    const [reference,arrow]=g.querySelectorAll("path");
    const end=reference.getPointAtLength(reference.getTotalLength());
    const tip=arrow.getPointAtLength(arrow.getTotalLength()-Math.hypot(4,7));
    return tip.matrixTransform(arrow.getScreenCTM()).x-end.matrixTransform(reference.getScreenCTM()).x;
  });
  const left=await pose("roll");
  assert.ok(await headingOffset()<-1,"The gold nose marker should move left of the reference");
  assert.equal(await fig.locator(".tf-sub").innerText(),"Yaw left");
  assert.match(await fig.locator(".tf-chain").innerText(),/rising left wing pulls the nose left/);
  assert.equal(await pedals.getAttribute("aria-valuenow"),"0.00");
  const balanced=await pose("balance");
  assert.ok(Math.abs(await headingOffset())<1,"The gold marker should line up with the reference");
  await fig.locator(".viewctl input").fill("60");
  await settle();
  const arrow=fig.locator(".pf-direction");
  assert.equal(await arrow.evaluate(n=>n.style.opacity),"0");
  await fig.locator(".viewctl input").fill("0");
  await settle();
  assert.equal(await arrow.evaluate(n=>n.style.opacity),"1");
  assert.equal(await fig.locator(".tf-sub").innerText(),"Yaw balanced");
  assert.match(await fig.locator(".tf-chain").innerText(),/rudder offsets the extra drag/);
  assert.ok(Number(await pedals.getAttribute("aria-valuenow"))>0);
  assert.ok(left.some((x,i)=>Math.abs(x-balanced[i])>1),"Nose stayed fixed");
  await fit(fig);
  await pose("center");
  await yoke.press("ArrowLeft");
  assert.equal(await fig.locator(".tf-sub").innerText(),"Yaw right");
  await yoke.press("ArrowLeft");
  await pedals.press("ArrowLeft");
  assert.equal(await fig.locator(".tf-sub").innerText(),"Yaw balanced");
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
