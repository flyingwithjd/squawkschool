// Check the actual phone viewport. A screenshot of the canvas alone will
// scroll it into view even if changing technique left the wheels off screen.
import {diagramTest} from "./viz-driver.mjs";
import assert from "node:assert/strict";

const phones={568:320,667:375,736:414,760:320,768:360,812:375,844:390,915:412};
await diagramTest(async({p,width,open,press})=>{
  const height=phones[width];
  if(!height)throw new Error("Use WIDTHS from "+Object.keys(phones).join(","));
  await p.setViewportSize({width,height});
  const root=await open("fl5/what",".slip-scene");
  await p.evaluate(()=>document.fonts.ready);
  const assertVisible=async viz=>{
    const rects=await viz.evaluate(r=>{
      const bounds=el=>el.getBoundingClientRect();
      const nav=document.querySelector(".top .nav");
      const top=bounds(document.querySelector(".top")).bottom;
      const bottom=nav&&getComputedStyle(nav).position==="fixed"?bounds(nav).top:innerHeight;
      return [...r.querySelectorAll(".flight-scene,.flight-strip button,.flight-strip input")].filter(el=>el.offsetWidth).map(el=>{
        const b=bounds(el);
        return {name:el.title||el.innerText||el.tagName,visible:b.top>=top-1&&b.bottom<=bottom+1&&b.left>=0&&b.right<=innerWidth};
      });
    });
    assert.ok(rects.length>=5);
    assert.deepEqual(rects.filter(r=>!r.visible),[],width+" px");
  };
  await press(root.locator('[data-v="side"]'));
  await assertVisible(root);
  const bar=root.locator('.flight-timeline input');
  if(!process.env.MOTION){
    assert.equal(await bar.inputValue(),"580");
    await press(root.getByRole("button",{name:"Play",exact:true}));
    assert.ok(+await bar.inputValue()<300,"First play starts from the entry");
  }
  await bar.fill("999");
  await press(root.getByRole("button",{name:"Step forward"}));
  assert.equal(await bar.inputValue(),"1000");
  await assertVisible(root);
  await press(root.getByRole("button",{name:"Above",exact:true}));
  await assertVisible(root);
  await bar.fill("720");
  await press(root.getByRole("button",{name:"Play",exact:true}));
  assert.ok(+await bar.inputValue()>=720,"Resume preserves the selected frame");

  const wake=await open("gl3/vortex",".wake-flow");
  await press(wake.locator('[data-v="xw"]'));
  await assertVisible(wake);

  const twist=await open("gl3/plan/view/2",".wing-stall");
  await press(twist.locator('[data-v="1"]'));
  await assertVisible(twist);
},{widths:Object.keys(phones).join(",")});
