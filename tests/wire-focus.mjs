// With motion ON, a mouse-down must keep the ivory preview. The first
// selected frames must honor the result without brightening the airframe.
// A click, tap or keyboard selection turns the chosen parts gold.
// Test the rendered canvas rather than just a class name or a timer.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

process.env.MOTION="1";
const software=!!process.env.SOFT;
await diagramTest(async({p,open})=>{
  const tour=await open("gl1/parts",".ramp-figure");
  const cv=tour.locator("canvas").first();
  const choices=tour.locator(".ramp-inputs button");
  const hovered=()=>cv.getAttribute("data-hover-part");
  const frame=async()=>{
    const png=await cv.screenshot();
    const wheel=(await tour.locator(".stage").getAttribute("data-wheel")).split(",").map(Number);
    return p.evaluate(async ([png,[wx,wy]])=>{
      const image=new Image();
      image.src="data:image/png;base64,"+png;
      await image.decode();
      const c=document.createElement("canvas");
      c.width=image.width;c.height=image.height;
      const ctx=c.getContext("2d");
      ctx.drawImage(image,0,0);
      const pixels=ctx.getImageData(0,0,c.width,c.height).data;
      let gold=0,ivory=0,context=0,wheelGold=0;
      for(let i=0;i<pixels.length;i+=4){
        const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
        if(r>138&&g>110&&b<r*.72){
          gold++;
          // Count only pixels around the left main wheel.
          // A gold rudder alone must never pass the wheel regression.
          const n=i/4;
          if(Math.abs(n%c.width-wx)<30&&Math.abs(Math.floor(n/c.width)-wy)<16)wheelGold++;
        }
        if(r>148&&b>148)ivory++;
        if(b>88&&r<=b&&b>=g)context++;
      }
      return {gold,ivory,context,wheelGold};
    },[png.toString("base64"),wheel]);
  };
  await cv.waitFor();
  await p.mouse.move(2,2);
  await p.waitForTimeout(1140);
  const bare=await frame();
  // A few gold pixels belong to the parking marks under the airplane.
  const unmarked=(s)=>assert.ok(s.gold<s.context*.004,"No gold answer before a choice");
  unmarked(bare);
  const hold=async key=>{
    await p.waitForTimeout(140);
    assert.equal(await hovered(),key);
    const before=await frame();
    await p.mouse.down();
    await p.waitForTimeout(90);
    assert.equal(await hovered(),key);
    const held=await frame();
    assert.deepEqual(held,before,"Mouse-down must preserve the ivory preview");
    await p.mouse.up();
    await p.waitForTimeout(95);
    return frame();
  };
  const color=el=>el.evaluate(b=>getComputedStyle(b).borderTopColor);
  const gold="rgb(255, 218, 101)";
  const gear=choices.nth(3);
  const rect=await cv.boundingBox();
  // Pick the tire itself. Measure the canvas without the overlay labels.
  await p.addStyleTag({content:".ramp-figure .t3-tag,.ramp-figure .t3-lines{display:none!important}"});
  const [wx,wy]=(await tour.locator(".stage").getAttribute("data-wheel")).split(",").map(Number);
  await p.mouse.move(rect.x+wx,rect.y+wy);
  await p.waitForTimeout(165);
  const peek=await frame();
  assert.ok(peek.ivory>20);
  assert.equal(peek.wheelGold,0);
  const direct=await hold("gear");
  await p.mouse.move(2,2);
  await p.waitForTimeout(900);
  const selected=await frame();
  console.log({bare,peek,direct,selected});
  assert.equal(await color(gear),gold);
  assert.equal(await gear.getAttribute("aria-pressed"),"true");
  assert.ok(direct.wheelGold>20&&selected.wheelGold>20,"The wheels must turn gold on release and stay gold");
  assert.ok(direct.gold>=selected.gold*.7,"No delayed confirmation");
  // A temporary preview should leave the selected wheels alone.
  await choices.first().hover();
  await p.waitForTimeout(150);
  const both=await frame();
  assert.ok(both.ivory>selected.ivory && both.wheelGold===selected.wheelGold);
  await p.mouse.move(2,2);
  await p.waitForTimeout(140);
  assert.deepEqual(await frame(),selected,"Hovering another control must not change the selection");
  await choices.first().hover();
  const right=await hold("ailerons");
  await p.waitForTimeout(950);
  const rolled=await frame();
  console.log({right,rolled});
  assert.equal(await color(choices.first()),gold);
  assert.ok(right.gold>=rolled.gold*.7&&rolled.gold>10&&rolled.wheelGold===0);
  // Keep the airframe legible whenever a control is selected.
  for (const stage of [direct,selected,right,rolled]) {
    const retained=stage.context/bare.context;
    assert.ok(retained>.63 && retained<.95,"Airframe context during selection: "+retained);
  }
  await p.mouse.move(2,2);
  for(const [i,id] of ["flaps","elevator","gear"].entries()){
    const key=choices.nth(i+1);
    await key.focus();
    await p.keyboard.press("Enter");
    await p.waitForTimeout(640);
    const active=await frame();
    assert.equal(await color(key),gold);
    assert.ok(active.gold>10,id+" did not highlight");
    if(id==="gear")assert.ok(active.wheelGold>20,"Keyboard selection must also light the wheels");
  }
  await tour.locator(".ramp-reset").click();
  await p.mouse.move(2,2);
  await p.waitForTimeout(740);
  unmarked(await frame());

  // Hovering a detail within a gold assembly must change the wires, not
  // just the label. Keep only the detail gold and the explanation in place.
  await tour.locator(".ramp-switch").click();
  await tour.locator('.tour-nav [data-v=powerplant]').click();
  await p.mouse.move(2,2);
  await p.waitForTimeout(1750);
  const full=await frame();
  const chip=key=>tour.locator('.tour-detail [data-v="'+key+'"]');
  for(const key of ["engine","cowling","propeller"]){
    await chip(key).hover();
    await p.waitForTimeout(150);
    const peek=await frame();
    assert.equal(await hovered(),key);
    assert.equal(await tour.locator(".tour-text h3").innerText(),"Powerplant");
    assert.ok(peek.gold>full.gold*.07 && peek.gold<full.gold*.65,key+" alone stays gold");
    assert.ok(peek.ivory>full.ivory+500,key+" turns the other wires white");
  }
  await p.mouse.move(2,2);
  await p.waitForTimeout(160);
  assert.deepEqual(await frame(),full,"Restore all three gold parts on leave");
  await chip("engine").click();
  await p.waitForTimeout(400);
  const exposed=await frame();
  // WebKit on macOS uses Option+Tab to include buttons.
  await chip("engine").focus();
  await p.keyboard.press(process.env.WEBKIT && process.platform==="darwin" ? "Alt+Tab" : "Tab");
  await p.waitForTimeout(160);
  assert.equal(await hovered(),"cowling");
  assert.ok((await frame()).ivory>exposed.ivory+300,"Keyboard focus can preview the hidden cowling");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(400);
  const closed=await frame();
  await chip("engine").hover();
  await p.waitForTimeout(160);
  assert.ok((await frame()).ivory>closed.ivory+300,"The engine is visible through a selected cowling");
  await p.mouse.move(2,2);
  await p.waitForTimeout(160);
  assert.deepEqual(await frame(),closed,"Close the temporary cutaway on leave");
},{widths:"1366",prepare:async p=>{
  if(!software)return;
  await p.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type.includes("webgl")?null:get.call(this,type,...args);
    };
  });
}});
