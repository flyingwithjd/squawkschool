// With motion ON, a mouse-down must keep the ivory preview. The first
// selected frames must honor the result without brightening the airframe.
// Wrong picks stay ivory. Only a correct pick or Show me earns gold.
// Test the rendered canvas rather than just a class name or a timer.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

process.env.MOTION="1";
const software=!!process.env.SOFT;
await diagramTest(async({p,open})=>{
  const tour=await open("gl1/parts",".ramp-figure");
  const cv=tour.locator("canvas").first();
  const choices=tour.locator(".ramp-answers button");
  const hovered=()=>cv.getAttribute("data-hover-part");
  const frame=async()=>{
    const png=await cv.screenshot();
    return p.evaluate(async png=>{
      const image=new Image();
      image.src="data:image/png;base64,"+png;
      await image.decode();
      const c=document.createElement("canvas");
      c.width=image.width;c.height=image.height;
      const ctx=c.getContext("2d");
      ctx.drawImage(image,0,0);
      const pixels=ctx.getImageData(0,0,c.width,c.height).data;
      let gold=0,ivory=0,context=0;
      for(let i=0;i<pixels.length;i+=4){
        const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
        if(r>138&&g>110&&b<r*.72)gold++;
        if(r>148&&b>148)ivory++;
        if(b>88&&r<=b&&b>=g)context++;
      }
      return {gold,ivory,context};
    },png.toString("base64"));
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
  const ivory="rgb(242, 241, 236)", gold="rgb(255, 218, 101)";
  // Selecting a wrong choice should leave the preview exactly as drawn,
  // even after the pointer leaves the choice and the animation settles.
  await choices.nth(2).hover();
  await p.waitForTimeout(180);
  const hint=await frame();
  const tail=await hold("tail");
  await p.mouse.move(2,2);
  await p.waitForTimeout(1350);
  const settled=await frame();
  console.log({bare,tail,settled});
  assert.deepEqual(tail,hint,"No second reveal or gold on a miss");
  assert.deepEqual(settled,hint,"Missed target stays ivory on leave");
  assert.ok(tail.ivory>20);
  assert.equal(await color(choices.nth(2)),ivory);
  assert.equal(await tour.locator(".ramp-panel .btn.pri").isVisible(),false);
  assert.ok(tail.context<=settled.context+10,"No brightening on release");
  // Confirm the actual correct choice. The ailerons move, but they must
  // stay highlighted as the incorrect preview clears.
  await choices.nth(1).hover();
  await p.waitForTimeout(150);
  const second=await frame();
  assert.ok(second.ivory<tail.ivory,"A second preview must replace the first");
  await p.mouse.move(2,2);
  await p.waitForTimeout(125);
  assert.deepEqual(await frame(),hint,"Restore the last guess when no other part is hovered");
  await choices.nth(1).hover();
  const right=await hold("ailerons");
  assert.equal(await color(choices.nth(1)),gold);
  assert.equal(await choices.nth(1).getAttribute("aria-pressed"),"true");
  await p.waitForTimeout(950);
  const correct=await frame();
  console.log({right,correct});
  assert.ok(right.gold>=correct.gold*.7&&correct.gold>10);
  // Keep most of the unselected structure legible, with enough separation
  // to distinguish the selected surfaces from the surrounding wires.
  for (const stage of [right,correct]) {
    const retained=stage.context/bare.context;
    assert.ok(retained>.63 && retained<.95,"Airframe context during selection: "+retained);
  }
  // Direct picking has its own pointerup path.
  await tour.locator(".ramp-feedback .btn, .ramp-panel .btn.pri").first().click();
  await p.mouse.move(2,2);
  await p.waitForTimeout(1410);
  unmarked(await frame());
  const rect=await cv.boundingBox();
  let found=false;
  for(const x of [.72,.27,.22,.76,.79,.24,.74,.7,.3,.68,.32]){
    for(const y of [.47,.5,.45,.55,.42,.53,.58]){
      await p.mouse.move(rect.x+x*rect.width,rect.y+y*rect.height);
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      if(await hovered()==="tail"){found=true;break}
    }
    if(found)break;
  }
  assert.ok(found,"Tail should be reachable on the model");
  const direct=await hold("tail");
  await p.waitForTimeout(1300);
  const end=await frame();
  console.log({direct,end});
  assert.ok(end.gold>20&&direct.gold>=end.gold*.93,"Canvas click must retain focus");
  assert.ok(direct.context<=end.context+10);
  // Each location gets a distinct preview. Only the correct location
  // turns gold, even when confirmed from the keyboard.
  await tour.locator(".ramp-panel .btn.pri").click();
  await p.mouse.move(2,2);
  await p.waitForTimeout(1200);
  unmarked(await frame());
  await choices.nth(0).click();
  await p.mouse.move(2,2);
  await p.waitForTimeout(550);
  const wrongGear=await frame();
  await choices.nth(1).focus();
  await p.keyboard.press("Enter");
  await p.waitForTimeout(310);
  const wrongWing=await frame();
  unmarked(wrongGear);
  unmarked(wrongWing);
  assert.notDeepEqual(wrongWing,wrongGear,"Wingtip and tail previews should differ");
  assert.equal(await color(choices.nth(1)),ivory);
  await choices.nth(2).focus();
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  const solvedGear=await frame();
  console.log({wrongGear,solvedGear});
  assert.ok(solvedGear.gold>20 && wrongGear.gold<solvedGear.gold && wrongWing.gold<solvedGear.gold);
  assert.equal(await color(choices.nth(2)),gold);

  // Hovering a detail within a gold assembly must change the wires, not
  // just the label. Keep only the detail gold and the explanation in place.
  await tour.locator(".ramp-panel .btn.pri").click();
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
