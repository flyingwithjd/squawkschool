import assert from "node:assert/strict";
import {avoid} from "../js/viz/models-nav.js";
import {diagramTest} from "./viz-driver.mjs";

for(let t=780;t<=890;t++){
  const {title,art}=avoid.scene({t});
  const minutes=Array.from({length:12},(_,i)=>t+25+i).filter(m=>m>=840&&m<900).length;
  if(minutes){
    assert.equal(title,minutes+" min inside the active TFR");
    assert.match(art,/stroke-width="5"/);
  }else if(t+37===840||t+25===900)assert.equal(title,"No time buffer");
  else assert.match(title,/^(Enter|Clear) /);
}
if(process.env.BROWSER)await diagramTest(async({p,open,press,fit})=>{
  const tfr=await open("gl10/other/view/3",".expt");
  assert.match(await tfr.innerText(),/7 min inside/);
  const tabs=p.locator(".switch-lesson-view button");
  await press(tabs.first());
  const m=p.locator(".mtr-view");
  for(const id of ["IR21","VR1207"]){
    await press(m.locator('[data-v="'+id+'"]'));
    for(const dist of [5,2]){
      await press(m.locator('[data-v="'+dist+'"]'));
      await press(m.locator("[data-v=map]"));
      assert.match(await m.locator("h3").innerText(),/^Does the line/);
      await press(m.locator("[data-v=detail]"));
      assert.match(await m.locator("h3").innerText(),dist===2?/Already inside/:/2 NM to/);
      assert.match(await m.locator(".assumptions").innerText(),id==="IR21"?/IR021/:/1,200/);
      await fit(m);
    }
  }
  await press(tabs.nth(1));
  const routes=p.locator(".vfr-routes");
  for(const [i,title] of ["Below the shelf","In an excluded passage","Inside Class B"].entries()){
    await press(routes.locator(".chip").nth(i));
    assert.equal(await routes.locator("h3").innerText(),title);
    await fit(routes);
  }
  await press(tabs.first());
  await m.locator("[data-v=detail].on").waitFor();
});
