// Check the actual rendered controls and the alternate keyboard path.
// Advancing an observation and changing a setting are different operations.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,p,touch,fit})=>{
  const deck=await open("fw1/start",".sf-deck");
  const get=q=>deck.locator(q);
  const art=get(".sf-closeup");
  const view=get(".sf-viewport");
  const full=get(".sf-panel");
  const focus=get(".sf-focus");
  const check=()=>press(get(".sf-check"));
  const select=label=>press(get(".sf-rocker").getByRole("button",{name:label,exact:true}));
  const button=()=>get('.sf-rocker button[aria-pressed="true"]').innerText();
  const see=async key=>{
    assert.equal(await view.getAttribute("data-view"),"detail");
    assert.equal(await art.getAttribute("data-item"),key);
    assert.ok(await art.isVisible()&&!(await full.isVisible()));
    assert.ok(!(await get(".sf-extras").isVisible()),"no duplicate action under the close-up");
    await fit(art);
  };
  const point=async(x,y)=>{
    await art.evaluate(n=>n.scrollIntoView({block:"center"}));
    const q=await art.evaluate((el,[x,y])=>{
      const pos=new DOMPoint(x,y).matrixTransform(el.getScreenCTM());
      return {x:pos.x,y:pos.y};
    },[x,y]);
    if(touch)await p.touchscreen.tap(q.x,q.y);
    else await p.mouse.click(q.x,q.y);
  };
  for(const panel of ["r","g"]){
    await press(get('[data-v="'+panel+'"]'));
    await see("pre");
    await press(focus);
    assert.equal(await view.getAttribute("data-view"),"all");
    assert.ok(await full.isVisible()&&await get(".sf-extras").isVisible());
    await press(focus);
    await see("pre");
    await press(art);await see("brief");
    await get(".sf-btns .pri").press("Enter");await see("seat");
    assert.ok(await get(".sf-btns .pri").evaluate(n=>document.activeElement===n));
    await press(art);
    await select("Set");await check();
    await press(get(".sf-btns .pri"));
    await check();await check();
    await see("fsel");
    assert.equal(await button(),"Both");
    await press(art.getByText("LEFT",{exact:true}));
    assert.equal(await button(),"Left");
    assert.match(await art.getAttribute("aria-label"),/Left/);
    await check();await see("fsel");
    assert.ok(await get(".sf-setting-error").isVisible());
    await point(210,190);
    assert.equal(await button(),"Left","blank space does not select a tank");
    await press(art.getByText("RIGHT",{exact:true}));
    assert.equal(await button(),"Right");
    await press(focus);await press(focus);
    assert.match(await art.getAttribute("aria-label"),/Right/);
    await press(art.getByText("BOTH",{exact:true}));
    assert.equal(await button(),"Both");await check();
    await see("fsh");
    assert.equal(await button(),"On");
    await point(192,105);
    assert.equal(await button(),"Off");
    assert.match(await art.getAttribute("aria-label"),/pulled out/);
    await check();await see("fsh");
    assert.ok(await get(".sf-setting-error").isVisible());
    await point(305,183);
    assert.equal(await button(),"Off","state label must not move the knob");
    await point(296,106);
    assert.equal(await button(),"On");
    await check();
    assert.ok(!(await art.isVisible())&&await full.isVisible());
    await press(get('[data-v=practice]'));
    assert.equal(await art.locator("*").count(),0);
    assert.equal(await get('.sf-tools option[value=detail]').count(),0);
    assert.ok(await full.isVisible());
    await press(get('[data-v=learn]'));
  }
  await open("fw1/sec",".sf-deck");
  for(const panel of ["r","g"]){
    await press(get('[data-v="'+panel+'"]'));
    await press(get(".sf-ph").filter({hasText:"Secure"}));
    await see("lock");
    await press(art);await see("fsel");
    await check();
    assert.ok(await get(".sf-setting-error").isVisible());
    const tank=panel==="r"?"Left":"Right";
    await select(tank);
    assert.ok((await art.getAttribute("aria-label")).includes(tank));
    await check();
    assert.match(await get(".sf-card").innerText(),/flow learned/i);
    assert.ok(!(await art.isVisible()));
    await press(get(".sf-btns .pri"));
  }
});
