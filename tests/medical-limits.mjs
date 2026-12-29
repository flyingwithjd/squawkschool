import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {duration} from "../js/viz/medexpiry.js";
for(let year=2000;year<=2100;year++){
  for(let month=0;month<12;month++){
    for(const older of [false,true]){
      const end=year+(older?2:5),next=new Date(end,month+1,1);
      const last=new Date(next-1);
      const d=duration(year,month,older,last);
      assert.equal(d.last,last.getDate());
      assert.equal(d.passed,false);
      assert.equal(d.first,new Date(end,month,1).getDay());
      assert.equal(duration(year,month,older,next).passed,true);
    }
  }
}
assert.equal(duration(2026,1,true).through,"February 29, 2028");
if(process.env.BROWSER)await diagramTest(async({open,press,fit})=>{
  const cal=await open("gl17/med",".med-calendar");
  const year=+(await cal.locator('[aria-label="Exam year"]').inputValue());
  assert.equal(year,2026);
  assert.equal(await cal.locator('[aria-label="Exam month"]').inputValue(),"2");
  assert.ok((await cal.locator("svg.full").textContent()).includes("March 31, 2031"));
  for(const older of [true,false]){
    await press(cal.locator('[data-v="'+(older?"o":"u")+'"]'));
    for(const month of [1,2,8,11]){
      await cal.locator('[aria-label="Exam month"]').selectOption(String(month));
      await fit(cal,44);
      const d=duration(year,month,older);
      const s=await cal.locator("svg.full").textContent();
      assert.ok(s.includes(d.through));
      assert.ok((await cal.locator(".explain").textContent()).includes(d.count+" calendar months"));
    }
  }
  const b=await open("gl17/med/view/2",".basicmed");
  for(const n of [8,7])for(const w of [12500,12600]){
    await press(b.locator('[data-v="'+n+'"]'));
    await press(b.locator('[data-v="'+w+'"]'));
    for(const pax of [0,1,6]){
      await b.locator("input").evaluate((s,k)=>{s.value=k;s.dispatchEvent(new Event("input"));},pax);
      await fit(b,44);
      const s=await b.locator("svg.full").textContent();
      assert.ok(s.includes((pax+1)+" of "+n));
      const title=await b.locator(".explain h3").textContent();
      assert.ok(title.startsWith(n===8?(w>12500?"Both":"Too many"):(w>12500?"Check":"Within")));
    }
  }
});
