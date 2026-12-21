import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {indication} from "../js/viz/vor.js";
import {radial} from "../js/viz/models-nav.js";

// Independent vector projection. Positive displacement to the right of
// the selected direction must command a needle to the left on the CDI.
const vec=a=>[Math.sin(a*Math.PI/180),Math.cos(a*Math.PI/180)];
for(let r=1;r<=360;r++)for(let c=1;c<=360;c++){
  const [x,y]=vec(r),[a,b]=vec(c);
  const along=x*a+y*b;
  const cross=Math.round(Math.asin(Math.max(-1,Math.min(1,y*a-x*b)))*180/Math.PI);
  const {flag,needle}=indication(r,c);
  assert.equal(flag,Math.abs(along)<1e-6?"":along>0?"FROM":"TO");
  assert.equal(needle,Math.min(10,Math.max(-10,cross))||0);
  assert.equal(needle+indication(r,c+180).needle,0);
}
for(let i=0;i<120;i++){
  const t=radial.check(i);
  assert(t.wrong.every(([v])=>v!==t.answer));
  assert(t.desc.includes(" FROM")!==radial.check(i+12).desc.includes(" FROM"));
}
console.log("129,600 VOR position and course pairs passed");
if(process.env.BROWSER)await diagramTest(async({open,fit,press})=>{
  const f=await open("gl14/vor",".navaid");
  const read=f=>f.locator(".stage svg").getAttribute("aria-label");
  const set=(f,i,x)=>f.locator("input").nth(i).fill(String(x));
  assert.match(await read(f),/004°.*360° FROM.*2 dots left/);
  await fit(f);
  await set(f,2,180);
  assert.match(await read(f),/Heading 180°.*360° FROM.*2 dots left/);
  await press(f.locator(".chip").last());
  assert.match(await read(f),/004°.*Heading 180°.*180° TO.*2 dots right/);
  for(const [r,c,h] of [[360,180,180],[90,360,21],[91,360,38],[218,222,118],[7,183,2],[180,179,50]]){
    await set(f,0,r);await set(f,1,c);await set(f,2,h);
    for(const i of [0,1]){await press(f.locator(".chip").nth(i));await fit(f)}
  }
  const b=await open("gl14/vor/view/3",".navaid");
  assert.match(await read(b),/100°.*070°.*030°/);
  for(const [r,h] of [[100,100],[30,320],[240,7],[248,69],[180,360],[27,28]]){
    await set(b,0,r);await set(b,1,h);
    for(const i of [0,1]){
      await press(b.locator(".chip").nth(i));
      const head=String(i?r:(r-h+360)%360).padStart(3,"0");
      assert((await read(b)).includes((i?"Mag ":"Rel ")+head+"°"));
      await fit(b);
    }
  }
});
