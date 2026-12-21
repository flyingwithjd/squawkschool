import assert from "node:assert/strict";
globalThis.window={addEventListener(){},matchMedia(){return {matches:false}}};
const {zones,direct,via}=await import("../js/viz/convoutlook.js");

function category([x,y]){
  return zones.findLastIndex(({points})=>{
    let inside=false;
    for(const [i,[x0,y0]] of points.entries()){
      const [x1,y1]=points[(i+1)%points.length];
      if((y0>y)!==(y1>y)&&x<(x1-x0)*(y-y0)/(y1-y0)+x0)inside=!inside;
    }
    return inside;
  });
}
function trace(route){
  const hit=[];
  for(let i=1;i<route.length;i++){
    const [x,y]=route[i-1],[a,b]=route[i];
    for(let j=0;j<=200;j++){
      const k=category([x+(a-x)*j/200,y+(b-y)*j/200]);
      if(k!==hit.at(-1))hit.push(k);
    }
  }
  return hit;
}
for(const [i,z] of zones.entries())assert.equal(category(z.pin),i,z.code);
assert.deepEqual(trace(direct),[-1,0,1,2,3,2,1,0,-1]);
assert.deepEqual(trace(via),[-1,0,-1]);
assert.equal(category(via[1]),0);
console.log("Risk areas checked along both routes");
if(process.env.BROWSER){
  const {diagramTest}=await import("./viz-driver.mjs");
  await diagramTest(async ({p,open,press,fit})=>{
    const root=await open("gl8/outlook",".viz.cvo");
    await p.evaluate(()=>document.fonts.ready);
    const choose=k=>press(root.locator('[data-v="'+k+'"]'));
    for(const mode of ["report","direct","via"]){
      await choose(mode);
      const cap=await root.locator(".caption").innerText();
      assert.match(cap,mode==="direct"?/Enhanced/:mode==="via"?/Outside/:/TSRA/);
      assert.equal(await root.locator(".cvo-legend .chip.on").getAttribute("data-v"),mode==="direct"?"ENH":"TSTM");
      for(const z of zones){
        await choose(z.code);
        assert.ok((await root.locator(".explain").innerText()).includes(z.why));
        await fit(root);
      }
    }
  });
}
