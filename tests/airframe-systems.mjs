import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({p,width,open,press,fit})=>{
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
  const part=key=>fig.locator('.stage button[data-part="'+key+'"]');
  const checkPart=async(key,text)=>{
    await press(part(key));
    assert.equal(await part(key).getAttribute("aria-pressed"),"true");
    assert.equal(await fig.locator(".t3-tag.on").count(),1);
    assert.match(await fig.locator(".explain").innerText(),text);
    await fit(fig);
  };
  for(const [key,text] of [["wing",/cabin roof/],["body",/people and bags/],["tail",/leverage/],["struts",/diagonal/i]])
    await checkPart(key,text);
  await press(part("struts"));
  assert.equal(await fig.locator(".t3-tag.on").count(),0);
  await choose("brk");
  await tag(["Left cylinder","Right cylinder","Toe brakes"]);
  await choose("lines");
  await tag(["Left line","Right line","Left main","Right main"]);
  await choose("wheel");
  await tag(["Caliper","Brake line","Pads","Disc"]);
  const turn=fig.locator(".viewctl input"),canvas=fig.locator(".stage canvas");
  assert.match(await canvas.getAttribute("aria-label"),/inboard/);
  for(const angle of [49,115,-133,-46]){
    await turn.fill(String(angle));
    const edge=angle===49||angle===-133;
    await tag(edge?["Tread","Caliper"]:angle===115?["Tire","Rim"]:["Caliper","Brake line","Pads","Disc"]);
    assert.match(await canvas.getAttribute("aria-label"),edge?/tread/:angle===115?/Outboard/:/inboard/);
    assert.equal(await turn.getAttribute("aria-valuetext"),edge?"Edge on":angle===115?"Outboard":"Inboard");
    assert.equal(await fig.locator(".t3-tag:visible").count(),edge||angle===115?2:4);
  }
  await choose("elec");
  await tag(["Battery","Master + breakers","Alternator","Avionics","Starter"]);
  assert.match(await canvas.getAttribute("aria-label"),/electrical/);
  assert.equal(await turn.getAttribute("aria-valuetext"),null);
  assert.match(await fig.locator(".corner.tr").textContent(),/Span/);
  await choose("lights");
  await tag(["Landing / taxi","Nav · green","Nav · red","Nav · white","Strobe","Strobe","Beacon","Pitot heat"]);
  await choose("ctl");
  for(const [k,t] of [["ail","Aileron"],["elev","Elevator"],["rud","Rudder"],["trim","Trim tab"],["flap","Flap"]]){
    await choose(k);
    await tag(["Aileron","Elevator","Rudder","Flap","Trim tab"]);
    assert.equal(await fig.locator(".t3-tag.on").textContent(),t);
  }
  for(const [key,text] of [["trim",/right elevator/],["ail",/yoke right/],["elev",/tail down/],["rud",/tail left/],["flap",/lower together/]]) {
    await checkPart(key,text);
    assert.equal(await fig.locator(".sys-sub:not([hidden]) .chip.on").getAttribute("data-v"),key);
  }
  for(const [k,l] of [["brk","wheel"],["elec","lights"],["ctl","flap"]]){
    await choose(k);
    assert.equal(await fig.locator(".sys-sub:not([hidden]) .chip.on").getAttribute("data-v"),l);
  }
  await open("fl1/pre","figure.p3cap");
  await press(fig.locator('.chip[data-v="gear"]'));
  await press(fig.locator(".inspection-detail summary"));
  const wheelLink=fig.locator('a[href="/teach/gl1/subs/1/wheel"]');
  await press(wheelLink);
  await p.locator(".teaching .p3-systems").waitFor();
  await tag(["Tire","Rim"]);
  if(width<=620){
    await p.evaluate(async()=>{await document.fonts.ready;scrollTo({top:0,behavior:"instant"});});
    const box=await turn.boundingBox();
    assert.ok(box.y+box.height<=p.viewportSize().height-55,"rotate the wheel on the first screen");
  }
  await turn.fill("0");
  await tag(["Caliper","Brake line","Pads","Disc"]);
  await press(p.locator('.teaching a[href="/lesson/gl1/subs/view/1/wheel"]'));
  await p.locator(".sec .p3-systems").waitFor();
  await tag(["Tire","Rim"]);
});
