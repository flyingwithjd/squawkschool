import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async({open,p,press,fit})=>{
  const fig=await open("gl2/elec",".elec3d");
  const errors=await p.evaluate(async()=>{
    const {power}=await import("/js/viz/elecsys.js");
    const errors=[];
    for(const panel of ["round","g1000"])for(const fc of ["normal","altfail","sensor","trip","reserve","lowrpm"])for(let mask=0;mask<64;mask++){
      const switches=Object.fromEntries(["land","pitot","nav","beacon","strobes","avion"].map((k,i)=>[k,!!(mask&(1<<i))]));
      const {draw,output,amps,v,lowV,stby}=power(panel,fc,switches);
      if(output<0||output>60||draw!==output-amps+(stby?2:0)||
        lowV!==(v<=24.5)||fc==="trip"&&(!lowV||output!==0))errors.push({panel,fc,mask});
    }
    return errors.slice(0,3);
  });
  assert.deepEqual(errors,[]);
  const choose=k=>press(fig.locator('[data-v="'+k+'"]'));
  const meter=()=>fig.locator(".el-g").getAttribute("aria-label");
  await fit(fig);
  await choose("g1000");
  await choose("sensor");
  assert.match(await meter(),/43 amps/);
  assert.match(await fig.innerText(),/HIGH VOLTS.*immediate.*ALT only.*OFF/i);
  await fit(fig);
  await choose("trip");
  assert.match(await meter(),/-10 amps/);
  assert.match(await fig.innerText(),/protection system disconnected.*battery took over/i);
  await fit(fig);
  await choose("lowrpm");
  assert.match(await meter(),/-2 amps/);
  await press(fig.getByRole("button",{name:"Radios"}));
  assert.match(await meter(),/ 2 amps/);
  await choose("reserve");
  assert.match(await meter(),/-4 amps.*Standby supply active/);
  await fit(fig);
});
