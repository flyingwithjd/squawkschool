import assert from "node:assert/strict";
import {lightCase} from "../js/viz/sunset-light.js";
import {equipmentCase} from "../js/viz/koel.js";
import {diagramTest} from "./viz-driver.mjs";

// Two different questions. The day entry stays zero. The use rule
// takes effect before the night column begins to apply.
for(const flight of ["day","ifr","night","ifrNight"]){
  assert.equal(equipmentCase({flight,item:"pos"}).minimum,Number(flight==="night"||flight==="ifrNight"));
}
for(let m=1080;m<=1230;m++){
  assert.equal(lightCase(m).title.split(" ")[0],m<1170?"Keep":m<1200?"Still":"Both");
}

if(process.env.BROWSER)await diagramTest(async({p,open,fit,press})=>{
  const pane=await open("gl11/inop/view/2",".sunset-light");
  const minutes=[1125,1185,1215];
  for(const [i,m] of minutes.entries()){
    await press(pane.locator(".chip").nth(i));
    await fit(pane);
    assert.equal(await pane.locator("h3").innerText(),lightCase(m).title);
  }
  const tabs=p.locator(".switch-lesson-view button");
  await press(tabs.first());
  const other=p.locator(".inop-check");
  const q=name=>other.getByRole("button",{name,exact:true});
  await press(q("Unsure"));
  assert.match(await other.innerText(),/certification basis/);
  for(let i=0;i<4;i++)await press(q("No"));
  assert.match(await other.innerText(),/Two more checks/);
  await press(tabs.nth(1));
  await pane.locator('.chip[data-v="1215"].on').waitFor();
});
