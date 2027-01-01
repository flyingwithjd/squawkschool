// Phone rotation must not hide the bottom of an exercise inside its stage.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
await diagramTest(async({p,open,press})=>{
  const rotate=async(width,height)=>{
    await p.setViewportSize({width,height});
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  };
  for (const key of ["gl17/hyp","gl5/da","gl2/oxygen","gl5/speeds/view/2","gl5/cruise/view/2"]) {
    const box=await open(key,".sec [data-viz]:visible .stage");
    await p.evaluate(()=>document.fonts.ready);
    await rotate(844,390);
    const clipped=await box.evaluate(el=>{
      const frame=el.getBoundingClientRect();
      const errors=[];
      if(el.scrollHeight>el.clientHeight+1)errors.push("stage");
      if(document.documentElement.scrollWidth>innerWidth+1)errors.push("page width");
      for(const b of el.querySelectorAll("button,input,select")){
        const rect=b.getBoundingClientRect();
        if(rect.width&&(rect.top<frame.top-1||rect.bottom>frame.bottom+1))errors.push(b.getAttribute("aria-label")||b.textContent);
      }
      return errors;
    });
    assert.deepEqual(clipped,[],key);
    if(key==="gl17/hyp"){
      const time=box.getByRole("slider",{name:"Time at altitude"});
      const value=await time.inputValue();
      await time.press("ArrowLeft");
      const changed=await time.inputValue();
      assert.notEqual(changed,value);
      await rotate(390,844);
      assert.equal(await time.inputValue(),changed);
    }else if(key==="gl5/da"){
      const compare=box.getByRole("button",{name:"Compare heights"});
      await press(compare);
      await rotate(390,844);
      assert.equal(await compare.getAttribute("aria-pressed"),"true");
    }else await rotate(390,844);
  }
  // On a small landscape phone the fixed bottom navigation sits very
  // close to the progress menu. Check opening and rotating with it open.
  const contents=await open("gl3/load",".prog-trig");
  const fits=async()=>{
    const panel=p.locator(".prog-menu");
    await panel.waitFor();
    await p.waitForFunction(()=>!document.querySelector(".prog-menu").getAnimations().length);
    assert.ok(await panel.evaluate(el=>{
      const rect=selector=>document.querySelector(selector).getBoundingClientRect();
      const row=rect(".prog-row[aria-current]"),list=rect(".prog-list");
      const frame=el.getBoundingClientRect();
      return frame.bottom<=rect("#nav").top &&
        row.top>=Math.max(list.top,frame.top)-1 && row.bottom<=Math.min(list.bottom,frame.bottom)+1;
    }),"Contents must fit above navigation with the current page in view");
  };
  await rotate(568,320);
  await press(contents);
  await fits();
  await p.keyboard.press("Escape");
  await rotate(390,844);
  await press(contents);
  await rotate(568,320);
  await fits();
  await rotate(568,280);
  await fits();
  await press(p.locator(".prog-foot .study-info"));
  await p.locator("dialog.study-help[open]").waitFor();
},{widths:"390"});
