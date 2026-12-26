// The contact patch, phase text, height trace and explanation all describe
// one moment. Compare at the same instant after switching responses.
import assert from "node:assert/strict";
import {bouncePose} from "../js/viz/bounce.js";
import {diagramTest} from "./viz-driver.mjs";

const modes=["light","severe","nose"];
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
for(const mode of modes){
  let wasMain=false,wasNose=false;
  const hits=[];
  for(let i=0;i<=10000;i++){
    const t=i/100, q=bouncePose(mode,t);
    const a=q.pitch*Math.PI/180;
    if(t<=34&&mode==="nose")assert.deepEqual(q,bouncePose("severe",t));
    close(q.mainY+6.55+q.main,169);
    close(q.noseY+5.45+q.nose,169);
    close(q.noseY-q.mainY,1.1*Math.cos(a)-48*Math.sin(a));
    close(q.noseX-q.mainX,1.1*Math.sin(a)+48*Math.cos(a));
    assert.ok(q.main>=0&&q.nose>=0&&q.compression>=0);
    if(q.compression>0)assert.ok(q.mainOn||q.noseOn);
    if(mode==="severe"||t<(mode==="light"?99:62))assert.equal(q.noseTurn,0);
    if(t<16)assert.equal(q.mainTurn,0);
    if(q.mainOn&&!wasMain)hits.push("main");
    if(q.noseOn&&!wasNose)hits.push("nose");
    wasMain=q.mainOn;
    wasNose=q.noseOn;
  }
  assert.deepEqual(hits,{light:["main","main","nose"],severe:["main","main"],nose:["main","nose","nose"]}[mode]);
}
assert.ok(bouncePose("light",39).main<bouncePose("severe",39).main);
assert.ok(bouncePose("nose",84).main>bouncePose("nose",39).main);
assert.ok(bouncePose("severe",100).main>bouncePose("severe",80).main);
console.log("30,003 tire positions, strut load, rotation and touch order passed");
if(process.argv.includes("--static"))process.exit(0);

await diagramTest(async({p,open,press,fit})=>{
  const diagram=await open("fl4/dec/view/2",".viz.bounce");
  const buttons=diagram.locator(".bounce-jump button");
  const play=diagram.locator(".bounce-play button");
  const range=diagram.locator(".bounce-play input");
  const modesUI=diagram.locator(".chips button");
  await p.evaluate(()=>document.fonts.ready);
  const check=async(mode,t,teaching=false)=>{
    const model=bouncePose(mode,t);
    const art=await diagram.evaluate(el=>{
      const svg=el.querySelector(".stage svg");
      const shown=e=>getComputedStyle(e).visibility==="visible";
      const visible=sel=>Array.from(svg.querySelectorAll(sel),shown);
      const xy=sel=>svg.querySelector(sel).transform.baseVal.getItem(0).matrix;
      return {
        marks:visible(".contact"),labels:visible(".contact-tag"),
        cx:xy(".now").e,y:Array.from(svg.querySelectorAll(".now circle"),e=>+e.getAttribute("cy")),
        tires:[".main-wheel",".nose-wheel"].map(s=>xy(s).f),
        phase:svg.querySelector(".phase text").textContent,
        state:svg.querySelector(".phase text:last-child").textContent,
        value:el.querySelector("input").getAttribute("aria-valuetext"),
        desc:svg.getAttribute("aria-label"),why:el.querySelector(".bounce-read").textContent,
        active:el.querySelectorAll(".bounce-jump button[aria-current]").length
      };
    });
    assert.deepEqual(art.marks,[model.mainOn,model.noseOn]);
    assert.deepEqual(art.labels,art.marks);
    for(let i=0;i<2;i++){
      const axis=i?"nose":"main";
      assert.ok(Math.abs(art.y[i]-(232+i*36-.49*model[axis]))<.0001);
      assert.ok(Math.abs(art.tires[i]-model[axis+"Y"])<.0001);
    }
    assert.ok(Math.abs(art.cx-(94+2.88*t))<.0001);
    assert.equal(art.phase,art.value);
    assert.equal(art.active,1);
    assert.ok(art.desc.includes(art.phase+". "+art.state));
    assert.equal(art.desc.endsWith(art.why),!teaching);
    assert.equal(await diagram.locator(".bounce-read").isVisible(),!teaching);
    assert.equal(art.state,model.mainOn?(model.noseOn?"All down":"Mains only"):model.noseOn?"Nose first":"Airborne");
    await fit(diagram);
  };
  await check("severe",18);
  for(const [n,t] of [0,18,39,64,100].entries()){
    await press(buttons.nth(n));
    for(const [j,m] of modes.entries()){
      await press(modesUI.nth(j));
      assert.equal(+await range.inputValue(),t);
      await check(m,t);
    }
  }
  assert.equal(await play.innerText(),"Replay");
  await press(play);
  await p.waitForFunction(()=>Number(document.querySelector(".bounce-play input").value)>1);
  await press(play);
  assert.equal(await play.innerText(),"Play");
  const paused=await range.inputValue();
  await p.waitForTimeout(125);
  assert.equal(await range.inputValue(),paused);
  for(const t of [16,23,24,36,61,62,69,70,89,97]){
    await range.fill(String(t));
    await check("nose",t);
  }
  await press(play);
  await p.waitForFunction(()=>document.querySelector(".bounce-play button").textContent==="Replay");
  await check("nose",100);
  await p.goto(new URL(process.env.BASE||"http://127.0.0.1:8765").origin+"/teach/fl4/dec/2");
  await p.locator(".bounce").waitFor();
  await press(buttons.nth(3));
  await press(modesUI.last());
  await check("nose",64,true);
  await press(p.locator(".teach-reveal summary").first());
  await diagram.locator(".bounce-read").waitFor();
});
