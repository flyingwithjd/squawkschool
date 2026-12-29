// The labels are inputs, and tapping the drawing selects the same part.
// Exercise touch, mouse and keyboard, including selection after a preview.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async ({p,touch,open,press,fit})=>{
  const center=async el=> {
    await el.evaluate(n=>n.scrollIntoView({block:"center",behavior:"instant"}));
    await p.waitForTimeout(process.env.MOTION?950:120);
  };
  async function point(root,index){
    const stage=root.locator(".stage");
    await center(stage);
    const pos=await stage.locator(".t3-lines circle").nth(index).boundingBox();
    assert.ok(pos?.width,"Missing target on airplane");
    const x=pos.x+pos.width/2,y=pos.y+pos.height/2;
    if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
  }
  async function pickMesh(fig,x,y){
    const canvas=fig.locator("canvas").first();
    await center(canvas);
    const b=await canvas.boundingBox();
    const pos=[b.x+b.width/2+x*b.height,b.y+y*b.height];
    if(touch)await p.touchscreen.tap(...pos);else await p.mouse.click(...pos);
  }
  // The left main is just aft of the cabin and its tire is in the lower
  // fifth of the view. Picking it should open that inspection directly.
  const walk=await open("gl1/walk/view/2",".walk.p3cap");
  await pickMesh(walk,.28,.835);
  assert.equal(await walk.locator(".chip[aria-pressed=true]").innerText(),"4 Main gear");
  assert.equal(await walk.locator(".wk-roll").isVisible(),true);
  assert.equal(await walk.locator(".wk-btns button:visible:not(:last-child)").count(),0);
  // The rudder is on the trailing edge of the vertical tail.
  const axes=await open("gl1/axes",".viz.manual-axis");
  const b=await axes.locator("canvas").first().boundingBox();
  await pickMesh(axes,.155*b.width/b.height,.665);
  assert.equal(await axes.locator(".chip[aria-pressed=true]").innerText(),"Yaw");
  assert.match(await axes.locator(".axis-key").innerText(),/rudder/i);

  const tour=await open("gl1/c172","figure.p3cap");
  const tag=name=>tour.locator('button[data-feature="'+name+'"]');
  const live=tour.locator('[role="status"]');
  const verify=async name=>{
    assert.equal(await tag(name).getAttribute("aria-pressed"),"true",name);
    assert.equal(await tour.locator('[data-feature][aria-pressed=true]').count(),1);
    assert.equal(await tour.locator(".t3-lines circle.on").count(),1);
    assert.equal(await tour.locator(".t3-lines line.on").count(),1);
    assert.equal(await tag(name).evaluate(b=>getComputedStyle(b).color),"rgb(255, 218, 101)");
  };
  await center(tour.locator(".stage"));
  for(const [key,meaning] of Object.entries({
    wing:/wingtip/,engine:/2,700/,propeller:/arc/,flaps:/indicator/,fuel:/reserve/,gear:/steerable nosewheel/i
  })){
    if(key==="fuel")await tag(key).press("Enter");
    else await press(tag(key));
    await verify(key);
    assert.match(await live.innerText(),meaning);
    await fit(tour);
  }
  await tour.locator(".viewctl input").fill("60");
  await verify("gear");
  await press(tag("gear"));
  assert.equal(await tour.locator(".t3-lines circle.on").count(),0);
  await tour.locator(".viewctl input").fill("0");
  await point(tour,5);
  await verify("gear");

  // Even a thin strut or a trim tab should respond at its anchor point.
  const systems=await open("gl1/subs","figure.p3cap");
  async function onAnchor(name) {
    const label=systems.locator('button.t3-tag[data-part="'+name+'"]');
    const index=await label.evaluate(t=>[...t.closest(".stage").querySelectorAll(".t3-tag")].indexOf(t));
    await point(systems,index);
    assert.equal(await systems.locator(".t3-tag.on").getAttribute("data-part"),name,
      "Selected the wrong part at the "+name+" anchor");
    assert.equal(await label.getAttribute("aria-pressed"),"true",name);
  }
  for(const name of ["wing","struts","body","tail"]) await onAnchor(name);
  await press(systems.locator('button.chip[data-v="ctl"]'));
  await press(systems.locator('button.chip[data-v="rud"]'));
  for(const name of ["flap","elev","trim","rud","ail"])await onAnchor(name);

  const panel=await open("gl2/primary","figure.pf");
  const yoke=panel.locator(".pf-yoke"),pedals=panel.locator(".pf-pedals");
  const pressPart=async key=>{
    const el=panel.locator('[data-surface="'+key+'"]:visible').first();
    await center(panel.locator(".stage"));
    await press(el);
    assert.equal(await el.getAttribute("aria-pressed"),"true",key);
    await fit(panel);
  };
  const reset=()=>press(panel.locator('button[data-v="center"]'));
  await pressPart("elevator");
  assert.match(await yoke.getAttribute("aria-valuetext"),/pulled back/);
  assert.match(await panel.locator(".tf-chain").innerText(),/Nose up/);
  await pressPart("rudder");
  assert.match(await yoke.getAttribute("aria-valuetext"),/centered/);
  assert.equal(await pedals.getAttribute("aria-valuenow"),"1.00");
  assert.match(await panel.locator(".tf-chain").innerText(),/nose swings right/);
  await pressPart("ailerons");
  assert.equal(await pedals.getAttribute("aria-valuenow"),"0.00");
  assert.match(await yoke.getAttribute("aria-valuetext"),/right/i);
  assert.equal(await panel.locator('[data-surface=ailerons].on').count(),2);
  await reset();
  await point(panel,0);
  assert.equal(await panel.locator('[data-surface=ailerons].on').count(),2);
  assert.match(await panel.locator(".tf-sub").innerText(),/Yaw left/);
});
