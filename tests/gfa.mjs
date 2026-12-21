import assert from "node:assert/strict";
globalThis.window={addEventListener(){},matchMedia(){return {matches:false}}};
const {crossing}=await import("../js/viz/gfa.js");
const buried=[];
for(let h=0;h<=18;h++){
  const route=crossing(h);
  assert.deepEqual(route.map(p=>p.msl),[4000,6000,3200]);
  for(const p of route){
    if(p.base===null){
      assert.equal(p.below,Infinity);
      assert.equal(p.top,null);
    }else{
      assert.ok(p.top>p.base);
      assert.equal(p.below,p.base-p.msl);
    }
    assert.equal(p.blocked,p.below<=0);
    const ceiling=[500,1000,3001].filter(z=>z>p.below).length;
    const visibility=[1,3,5.01].filter(x=>x>p.vis).length;
    assert.equal(p.cat,Math.max(ceiling,visibility));
  }
  if(route[1].blocked){
    buried.push(h);
    assert.equal(route[0].cat+route[2].cat,0);
  }
}
assert.deepEqual(buried,[5,6,7]);
assert.equal(crossing(0)[0].below,1500);
assert.equal(crossing(6)[1].base,5500);
assert.equal(crossing(8)[1].below,600);
assert.deepEqual(crossing(12).map(p=>p.cat),[0,0,1]);
console.log("19 route profiles checked");
if(process.env.BROWSER){
  const {diagramTest}=await import("./viz-driver.mjs");
  await diagramTest(async ({p,open,press,fit})=>{
    const root=await open("gl8/gfa",".viz.gfa");
    await p.evaluate(()=>document.fonts.ready);
    const range=root.locator("input[type=range]");
    const title=()=>root.locator("svg.full").getAttribute("aria-label");
    assert.match(await title(),/Day 1 · 18Z.*Pass at 6,000 ft MSL, LIFR, 0.5 SM, in cloud/);
    for(const layer of ["cat","cld","sfc"]){
      await press(root.locator('[data-v="'+layer+'"]'));
      for(let h=0;h<=18;h++){
        await range.fill(String(h));
        if(h===12)assert.match(await title(),/Day 2 · 00Z.*Airport B at 3,200 ft MSL, MVFR, 4 SM/);
        const expected=crossing(h)[1];
        const label=expected.blocked?"Pass in cloud":expected.base===null?"No deck at the pass":expected.below.toLocaleString("en-US")+" ft above the pass";
        assert.ok((await root.innerText()).includes(label),label);
        await fit(root);
      }
    }
  });
}
