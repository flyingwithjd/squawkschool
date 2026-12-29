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
},{widths:"390"});
