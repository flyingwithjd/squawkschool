import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({open,press,fit})=>{
  const instruments=await open("gl2/pitot",".pitot-lesson");
  const choose=(root,id)=>press(root.locator('button[data-v="'+id+'"]').first());
  const airspeeds={
    level:[100,100,0,100,103],
    climb:[100,78,0,118,103],
    return:[100,90,0,109,103],
    descend:[100,118,0,78,103],
    slow:[75,75,0,100,79]
  };
  const references={level:[4500,0],climb:[4700,500],return:[4600,-500],descend:[4300,-500],slow:[4500,0]};
  for(const [point,expected] of Object.entries(airspeeds)){
    await choose(instruments,point);
    const [normal,rate]=references[point];
    for(const [index,mode] of ["ok","static","pitot","pitotdrain","alt"].entries()){
      await choose(instruments,mode);
      const out=await instruments.locator(".ps-gauge").evaluateAll(els=>els.map(e=>+e.dataset.indicated));
      assert.ok(Math.abs(out[0]-expected[index])<=1,[point,mode,...out].join(" "));
      assert.equal(out[1],mode==="static"?4500:mode==="alt"?normal+30:normal);
      assert.equal(out[2],mode==="static"?0:rate);
      assert.equal(await instruments.locator(".ps-error").count(),out.filter((val,i)=>val!==[expected[0],normal,rate][i]).length);
      if(point==="return")await fit(instruments);
    }
  }
  const panel=await open("gl2/gyro",".ippow");
  const fail=async mode=>{
    await press(panel.locator('.chips[aria-label="Failure"] button[data-v="'+mode+'"]'));
    return panel.locator(".ip-cell.dead .ip-flag").allTextContents();
  };
  assert.deepEqual(await fail("ps"),["CHECK","STUCK","ZERO"]);
  assert.match(await panel.innerText(),/low above.*high below/);
  assert.deepEqual(await fail("vac"),["CHECK","CHECK"]);
  assert.deepEqual(await fail("elec"),["GYRO"]);
  assert.deepEqual(await fail("none"),[]);
});
