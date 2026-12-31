import assert from "node:assert/strict";
import { responseIndex } from "../js/viz/gyro.js";
import { viewAt,wheelFrame } from "../js/viz/gyro-rotor.js";
import { diagramTest } from "./viz-driver.mjs";
for(const cw of [true,false])for(let n=0;n<4;n++){
  assert.equal(responseIndex(n,cw), cw?[1,2,3,0][n]:[3,0,1,2][n]);
  assert.equal(responseIndex(responseIndex(n,cw),!cw),n);
  const spokes=[[0,-1],[1,0],[0,1],[-1,0]];
  const away=responseIndex(n,cw), tilt=wheelFrame(away,29);
  assert.ok(Math.abs(tilt(...spokes[n])[2])<1e-10,"The push diameter stays in place");
  assert.ok(tilt(...spokes[away])[2]<0&&tilt(...spokes[(away+2)%4])[2]>0);
  for(const angle of [-48,-15,0,38,48]){
    const project=viewAt(angle);
    const [x,y,z]=project(...tilt(0,0,1));
    assert.ok(z>0&&Math.abs(Math.hypot(x,y,z)-1)<1e-10,"Keep the camera on the front side");
  }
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
        const b=button.getBoundingClientRect(), dial=button.closest(".stage").querySelector("[data-dial]");
        const pt=new DOMPoint([0,120,0,-120][i],[-120,0,120,0][i]).matrixTransform(dial.getScreenCTM());
        return Math.hypot(b.x+b.width/2-pt.x,b.y+b.height/2-pt.y);
      },i);
      assert.ok(error<2,"Rim and button out of register by "+error);
      await fit(f);
    }
  }
  await pick("rig");
  assert.equal(await f.locator(".rim-points button:visible").count(),0);
  for(const v of [-45,0,45]){
    await f.locator('input[aria-label="Bank"]').fill(String(v));
    assert.match(await title(),v<0?/45° left/:v>0?/45° right/:/level/);
    await fit(f);
  }
  await pick("pre");
  assert.equal(await f.locator(".chip.effect").innerText(),"6");
  assert.equal(await f.locator("input:visible").getAttribute("aria-label"),"Camera");
});
