// Measured and drawn distances share one scale (PHAK 16, fig. 16-21).
import assert from "node:assert/strict";
import {plotState} from "../js/viz/wind-plot.js";
import {diagramTest} from "./viz-driver.mjs";
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+" != "+b);
for(const from of [45,225]){
  for(let h=70;h<=110;h++){
    assert.equal(plotState(from,from,h).valid,false);
    const {W,P,aligned,gs,offset,angle}=plotState(from,(from+180)%360,h);
    near(Math.hypot(W[0]-76,W[1]-142),60);
    near(Math.hypot(P[0]-W[0],P[1]-W[1]),180);
    assert.equal(aligned,h===(from===45?76:104));
    near(offset,(P[1]-142)/1.5);
    assert.ok(P[1]>=35&&P[1]<=249);
    if(aligned){
      near((P[0]-76)/1.5,gs);near(offset,0);
      assert.equal(Math.round(gs),from===45?88:145);
      assert.ok(Math.abs(angle-h)<.5);
    }else near(angle,h);
  }
}
if(process.env.BROWSER)await diagramTest(async({p,open,fit,press,touch})=>{
  const f=await open("gl14/wind/view/3",".wind-plot");
  const scope=f.locator(".stage svg.full");
  const pick=deg=>press(f.locator('[data-v="'+deg+'"]'));
  const dial=f.locator("input");
  const status=f.locator(".plot-goal");
  const handle=f.locator(".plot-handle");
  for(const from of [45,225]){
    assert.ok(await dial.isHidden());
    await fit(f);
    await pick(from);
    assert.ok(await dial.isHidden());
    assert.match(await status.textContent(),/into the wind/);
    await fit(f);
    const dir=(from+180)%360;
    await pick(dir);
    assert.equal(await dial.inputValue(),"90");
    const degrees=from===45?76:104;
    for(const n of [70,90,110,degrees]){
      await dial.fill(String(n));
      await fit(f);
    }
    const expected=from===45?/076°.*88 kt/:/104°.*145 kt/;
    assert.match(await status.textContent(),expected);
    await dial.fill("90");
    await scope.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    const {x,y,width,height}=await handle.boundingBox();
    const target=await scope.evaluate((el,[a,b])=>{
      const m=el.getScreenCTM();
      const {x,y}=new DOMPoint(a,b).matrixTransform(m);
      return {x,y};
    },plotState(from,dir,degrees).P);
    const start={x:x+width/2,y:y+height/2};
    if(touch&&!process.env.WEBKIT){
      const cdp=await p.context().newCDPSession(p);
      const send=(type,pt)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:pt?[pt]:[]});
      await send("touchStart",start);
      await send("touchMove",{x:start.x,y:(start.y+target.y)*.5});
      await send("touchMove",target);
      await send("touchEnd");
      await cdp.detach();
    }else{
      await p.mouse.move(start.x,start.y);
      await p.mouse.down();
      await p.mouse.move(target.x,target.y,{steps:7});
      await p.mouse.up();
    }
    assert.equal(await dial.inputValue(),String(degrees));
    assert.match(await status.textContent(),expected);
    await fit(f);
    await press(f.locator(".swap-wind"));
  }
});
