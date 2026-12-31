import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,fit,p,width})=>{
  const root=await open("gl3/left",".viz.prop-effects");
  const image=root.locator("svg.full"),plane=root.locator("canvas.flight-scene");
  const progress=root.getByRole("slider",{name:"Animation progress"});
  const choose=key=>press(root.locator("[data-v="+key+"]"));
  const view=name=>press(root.getByRole("button",{name,exact:true}));
  const snapshot=()=>plane.evaluate(canvas=>{
    const sample=document.createElement("canvas");
    sample.width=180;sample.height=125;
    sample.getContext("2d").drawImage(canvas,0,0,180,125);
    return sample.toDataURL();
  });
  const didChange=async(prev,cue)=>assert.ok(await snapshot()!==prev,cue);
  assert.ok(await plane.isVisible());
  assert.ok(await image.isHidden());
  assert.ok(await root.locator(".trace-control").isHidden());
  await progress.fill("340");
  for(const [key,control,pairs] of [
    ["slip","Power",[[20,"Tail right",/left side of the fin/],[100,"Nose left",/tail right/]]],
    ["torque","Power",[[10,"rolls left",/left wing/],[100,"clockwise",/clockwise/]]],
    ["pf","Axis above airflow",[[15,"More thrust",/descending blade/],[0,"balanced",/Thrust is centered/]]],
    ["gyro","Tail motion",[[10,"yaws left",/Tail rises.*90°/],[0,"No gyroscopic yaw",/axis steady/],[-10,"yaws right",/Tail drops.*90°/]]]
  ]) {
    await choose(key);
    if(width<=390)assert.ok(await plane.evaluate(el=>{
      const bounds=el.getBoundingClientRect();
      const rail=el.closest(".reader").querySelector(":scope > .prog");
      return bounds.top>=rail.getBoundingClientRect().bottom-1 && bounds.bottom<innerHeight;
    }),key+" scene under toolbar");
    const input=root.getByRole("slider",{name:control});
    assert.equal(await root.getByRole("slider").count(),2);
    await progress.fill("340");
    const before=await snapshot();
    await view("Step forward");
    await didChange(before,key+" animation");
    for(const [n,cue,alt] of pairs){
      const prev=await snapshot();
      await input.fill(String(n));
      assert.match(await plane.getAttribute("aria-label"),alt);
      await didChange(prev,key+" control");
      await fit(root,44);
    }
    const prev=await snapshot();
    await plane.press("ArrowRight");
    await didChange(prev,key+" orbit");
    for(const name of ["Quarter","Rear","Above","Side"]){
      const shot=await snapshot();
      await view(name);
      await didChange(shot,key+" "+name);
    }

    // The original SVG stays in sync with the 3D view in both directions.
    await view("Diagram");
    assert.ok(await image.isVisible());
    assert.ok(await plane.isHidden());
    assert.equal(await root.getByRole("slider").count(),1);
    for(const [n,cue] of pairs){
      const prev=await image.innerHTML();
      await input.fill(String(n));
      assert.ok((await image.textContent()).includes(cue),cue);
      assert.notEqual(await image.innerHTML(),prev);
      assert.ok(await image.getAttribute("aria-label"));
      await fit(root,44);
    }
    await view("Quarter");
    assert.match(await plane.getAttribute("aria-label"),pairs.at(-1)[2]);
  }
  const pausedAt=await progress.inputValue();
  await view("Play");
  await p.waitForFunction(value=>document.querySelector(".prop-effects .flight-timeline input").value!==value,pausedAt);
  await view("Pause");
  const goAround=await open("fl4/exec",".viz.prop-effects");
  assert.equal(await goAround.locator('.ctrl [aria-pressed=true]:visible').getAttribute('data-v'),"slip");
  assert.equal(await goAround.getByRole("button",{name:"Above"}).getAttribute("aria-pressed"),"true");
  await fit(goAround,44);
  const pitch=goAround.locator("[data-v=trim]");
  await press(pitch);
  const chart=goAround.getByRole("img");
  assert.match(await chart.getAttribute("aria-label"),/nose swings/i);
  assert.match(await chart.textContent(),/Power added/);
  assert.equal(await goAround.getByRole("slider").count(),0);
  assert.ok(await goAround.locator(".flight-strip").isHidden());
  await press(goAround.locator("[data-v=hold]"));
  await goAround.getByText("Forward pressure limits the rise",{exact:true}).waitFor();
  await fit(goAround,44);
  await press(goAround.locator("[data-v=free]"));
  await press(goAround.locator("[data-v=slip]"));
  assert.equal(await goAround.getByRole("slider").count(),2);
  assert.match(await chart.getAttribute("aria-label"),/tail right/);
  await press(goAround.locator(".flight-diagram"));
  assert.match(await chart.textContent(),/Tail right/);
  await p.goto(new URL(process.env.BASE||"http://127.0.0.1:8765").origin+"/teach/fl4/exec");
  const teaching=p.locator(".teaching .prop-effects");
  await teaching.waitFor();
  assert.equal(await teaching.locator("[data-v=trim]").getAttribute("aria-pressed"),"true");
  assert.ok(await teaching.locator(".flight-strip").isHidden());
  await fit(teaching,44);
});
