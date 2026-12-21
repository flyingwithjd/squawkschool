import assert from "node:assert/strict";
import { responseIndex } from "../js/viz/gyro.js";
import { diagramTest } from "./viz-driver.mjs";
for(const cw of [true,false])for(let n=0;n<4;n++){
  assert.equal(responseIndex(n,cw), cw?[1,2,3,0][n]:[3,0,1,2][n]);
  assert.equal(responseIndex(responseIndex(n,cw),!cw),n);
}
if(process.env.BROWSER)await diagramTest(async({open,press,fit})=>{
  const f=await open("gl13/gyro",".gyro-lab");
  const pick=k=>press(f.locator('button[data-v="'+k+'"]'));
  const title=()=>f.locator("svg.full").getAttribute("aria-label");
  const hours=["12","3","6","9"];
  for(const cw of [true,false]){
    await pick(cw?"cw":"ccw");
    for(const [i,n] of hours.entries()){
      const next=hours[responseIndex(i,cw)];
      await pick(n);
      assert.equal(await f.locator(".chip.effect").innerText(),next);
      assert.ok((await title()).includes("away from you at "+next+" o’clock"));
      const error=await f.locator(".rim-points button").nth(i).evaluate((button,i)=>{
        const b=button.getBoundingClientRect(), r=button.closest(".stage").querySelector("svg.full").getBoundingClientRect();
        const x=118+[0,86,0,-86][i],y=125+[-86,0,86,0][i];
        return Math.hypot(b.x+b.width/2-r.x-x*r.width/360,b.y+b.height/2-r.y-y*r.height/250);
      },i);
      assert.ok(error<2,"Rim and button out of register by "+error);
      await fit(f);
    }
  }
  await pick("rig");
  assert.equal(await f.locator(".rim-points button:visible").count(),0);
  for(const v of [-45,0,45]){
    await f.locator("input").fill(String(v));
    assert.match(await title(),v<0?/45° left/:v>0?/45° right/:/level/);
    await fit(f);
  }
  await pick("pre");
  assert.equal(await f.locator(".chip.effect").innerText(),"6");
  assert.equal(await f.locator("input:visible").count(),0);
});
