import assert from "node:assert/strict";
globalThis.window={addEventListener(){},matchMedia(){return {matches:false}}};
const {compareLevels}=await import("../js/viz/fbcalc.js");

const rad=Math.PI/180;
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+" vs "+b);
let n=0;
for(let course=0;course<360;course+=5)for(let tas=90;tas<=140;tas+=5){
  const out=compareLevels(course,tas);
  assert.equal(out.length,4);
  const back=compareLevels((course+180)%360,tas);
  for(const [j,r] of out.entries()){
    const {direction,knots}=r.wind;
    const east=tas*Math.sin(r.heading*rad)-knots*Math.sin(direction*rad);
    const north=tas*Math.cos(r.heading*rad)-knots*Math.cos(direction*rad);
    close(east,r.gs*Math.sin(course*rad));
    close(north,r.gs*Math.cos(course*rad));
    close(r.minutes*r.gs,3600);
    close(r.gs+2*r.head,back[j].gs);
    assert.ok(r.minutes+back[j].minutes>=7200/tas-1e-8);
    n++;
  }
}
assert.equal(compareLevels(90,110)[0].gs,152);
assert.equal(compareLevels(270,110)[0].gs,68);
assert.equal(Math.round(compareLevels(0,110)[0].heading),338);
assert.equal(Math.round(compareLevels(0,110)[0].gs),102);
console.log(n+" forecast vectors matched by components");
if(process.env.BROWSER){
  const {diagramTest}=await import("./viz-driver.mjs");
  await diagramTest(async ({p,open,press,fit})=>{
    const root=await open("gl8/fbcalc",".viz.fbc");
    const read=()=>root.locator("svg.full").getAttribute("aria-label");
    await p.evaluate(()=>document.fonts.ready);
    await fit(root);
    assert.match(await read(),/heading 090° true, 152 knots, 24 minutes/);
    await press(root.getByText("Reverse course",{exact:true}));
    assert.match(await read(),/heading 270° true, 68 knots, 53 minutes/);
    await fit(root);
    await press(root.getByText("Fly north",{exact:true}));
    assert.match(await read(),/heading 338° true, 102 knots, 35 minutes/);
    await fit(root);
    const ranges=root.locator("input[type=range]");
    for(const [dir,kt] of [[10,90],[180,140],[270,90],[95,140],[355,100]]){
      await ranges.first().fill(String(dir));
      await ranges.last().fill(String(kt));
      await fit(root);
    }
  });
}
