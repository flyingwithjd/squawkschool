import assert from "node:assert/strict";
import { profile } from "../js/viz/altimeter.js";
import { diagramTest } from "./viz-driver.mjs";

for(let local=2940;local<=3040;local++)for(let dial=2940;dial<=3040;dial++){
  const error=(dial-local)*10;
  assert.deepEqual(profile("fly",local/100,dial/100),{shown:3000,actual:3000-error,error});
  assert.deepEqual(profile("fixed",local/100,dial/100),{shown:3000+error,actual:3000,error});
}
const rows=[[0,60,120,170],[-10,100,200,290],[-20,140,280,420],[-30,190,380,570]];
for(const row of rows)for(let j=1;j<=3;j++){
  const shown=(j+1)*1000;
  // Do not carry a previously selected pressure error into the cold table.
  assert.deepEqual(profile("cold",29.69,29.94,row[0],j*1000),{shown,error:row[j],actual:shown-row[j]});
}
console.log("20,402 pressure combinations and 12 cold temperature cells passed");
if(process.env.BROWSER)await diagramTest(async({open,press,fit})=>{
  const f=await open("gl13/alt",".alt-lab");
  const pick=key=>press(f.locator('button[data-v="'+key+'"]'));
  const shown=()=>f.locator("svg.full").getAttribute("aria-label");
  const check=async pattern=>{
    assert.match(await shown(),pattern);
    const el=f.locator("svg.full");
    assert.ok(!/NaN|undefined/.test(await el.innerHTML()));
    await fit(f);
  };
  await check(/3,000 ft indicated.*2,750 ft true/);
  await pick("fixed");
  await check(/3,250 ft indicated.*3,000 ft true/);
  await press(f.getByRole("button",{name:"Set local"}));
  await check(/Setting matches/);
  await f.locator("input[type=range]").first().fill("30.40");
  await f.locator("input[type=range]").last().fill("29.40");
  await check(/2,000 ft indicated.*3,000 ft true/);
  await pick("fly");
  await check(/3,000 ft indicated.*4,000 ft true/);
  await pick("cold");
  const table=f.getByRole("table");
  for(const [t,...row] of rows){
    await pick(t);
    for(const [i,error] of row.entries()){
      await pick((i+1)*1000);
      assert.equal(await table.locator("td.intersection").textContent(),String(error));
      assert.equal(await table.locator("button[aria-pressed=true]").count(),2);
      assert.ok((await shown()).includes(((i+2)*1000-error).toLocaleString("en-US")+" ft true"));
    }
  }
  assert.equal(await f.locator(".slider:visible,.alt-quick:visible").count(),0);
  await pick("-30");
  await pick("1000");
  await check(/2,000 ft indicated.*1,810 ft true/);
  await pick("3000");
  await check(/4,000 ft indicated.*3,430 ft true/);
  await pick("fly");
  await check(/3,000 ft indicated.*4,000 ft true/);
  await press(f.getByRole("button",{name:"Restore example"}));
  await check(/3,000 ft indicated.*2,750 ft true/);
});
