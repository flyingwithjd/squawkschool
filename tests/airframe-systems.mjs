import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({p,open,press,fit})=>{
  const fig=await open("gl1/subs","figure.p3cap");
  const tag=async(names)=>{
    await fig.locator(".stage").evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}));
    await p.waitForFunction(([...names])=>{
      const boxes=[...document.querySelectorAll(".p3-systems .t3-tag")].filter(el=>el.style.opacity==="1");
      return boxes.length===names.length&&names.every(n=>boxes.some(e=>e.textContent===n));
    },names);
    const overlap=await fig.evaluate(el=>{
      const stage=el.querySelector(".stage").getBoundingClientRect();
      const tags=Array.from(el.querySelectorAll(".t3-tag,.corner"))
        .filter(t=>getComputedStyle(t).opacity!=="0"&&t.offsetWidth);
      const errors=[];
      for(const [i,t] of tags.entries()){
        const a=t.getBoundingClientRect();
        if(a.top<stage.top-1||a.left<stage.left-1||a.right>stage.right+1||a.bottom>stage.bottom+1)errors.push(t.textContent);
        for(const other of tags.slice(i+1)){
          const b=other.getBoundingClientRect();
          if(Math.min(a.right,b.right)>Math.max(a.left,b.left)+1&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1)
            errors.push([t.textContent,other.textContent]);
        }
      }
      return errors;
    });
    assert.deepEqual(overlap,[]);
    await fit(fig);
  };
  const choose=async k=>{
    const b=fig.locator('.chip[data-v="'+k+'"]');
    await press(b);
    assert.equal(await b.getAttribute("aria-pressed"),"true");
  };
  await tag(["Wing","Strut","Tail","Fuselage"]);
  await choose("brk");
  await tag(["Left cylinder","Right cylinder","Toe brakes"]);
  await choose("lines");
  await tag(["Left line","Right line","Left main","Right main"]);
  await choose("wheel");
  await tag(["Caliper","Brake line","Pads","Disc"]);
  await choose("elec");
  await tag(["Battery","Master + breakers","Alternator","Avionics","Starter"]);
  await choose("lights");
  await tag(["Landing / taxi","Nav · green","Nav · red","Nav · white","Strobe","Strobe","Beacon","Pitot heat"]);
  await choose("ctl");
  for(const [k,t] of [["ail","Aileron"],["elev","Elevator"],["rud","Rudder"],["flap","Flap"]]){
    await choose(k);
    await tag(["Aileron","Elevator","Rudder","Flap","Trim tab"]);
    assert.equal(await fig.locator(".t3-tag.on").textContent(),t);
  }
  for(const [k,l] of [["brk","wheel"],["elec","lights"],["ctl","flap"]]){
    await choose(k);
    assert.equal(await fig.locator(".sys-sub:not([hidden]) .chip.on").getAttribute("data-v"),l);
  }
});
