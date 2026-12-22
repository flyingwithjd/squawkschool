import {diagramTest} from "./viz-driver.mjs";
import assert from "node:assert/strict";
import {SCEN} from "../data/scenarios.js";

await diagramTest(async ({open,press,fit})=>{
  const el=await open("ad2/sbt",".viz.diversion");
  const svg=el.locator(".stage svg");
  const click=key=>press(el.locator("[data-v="+key+"]"));
  const unique=new Set();
  for(const delay of [0,10]){
    if(delay)await click("wait");
    for(const shut of [false,true]){
      if(shut)await click("closed");
      for(const route of ["","alder","mill"]){
        if(route)await click(route);
        const info=await svg.getAttribute("aria-label");
        assert.ok(info.includes("Alder "+(shut?"closed":"16 min")+". Mill 26 min. "+(75-delay)+" min fuel."),info);
        const issue=shut&&route==="alder";
        if(!route||issue){
          assert.ok(info.endsWith(issue?"Alder is no longer an option.":"Which airport still fits?"),info);
          assert.equal(await svg.getByText("Choose an open airport").count(),1);
        }else {
          const arrival=75-delay-(route==="mill"?26:16);
          assert.ok(info.includes("leaves "+arrival+" min."),info);
          assert.equal(await svg.getByText(arrival+" min left",{exact:true}).count(),1);
          assert.equal(info.includes("short of"),arrival<45);
        }
        await fit(el);
        unique.add(info);
      }
      await click("mill");
    }
    await click("closed");
  }
  assert.equal(unique.size,12);
  // Walk through the cushion one minute at a time on either route.
  const delay=el.locator("input[type=range]");
  assert.equal(await delay.inputValue(),"10");
  await click("wait");
  assert.equal(await delay.inputValue(),"0");
  for(const [route,limit] of [["alder",14],["mill",4]]){
    await click(route);
    for(let n=0;n<=20;n++){
      await delay.fill(String(n));
      const left=45+limit-n;
      const info=await svg.getAttribute("aria-label");
      assert.ok(info.includes("Delay "+n+" min. ")&&info.includes("leaves "+left+" min."),info);
      assert.equal(info.includes("short of"),n>limit);
      assert.equal(info.includes("Exactly"),n===limit);
      assert.equal(info.includes("above your goal"),n<limit);
      if([1,limit,limit+1,20].includes(n))await fit(el);
    }
    await click("wait");
    assert.equal(await delay.inputValue(),"0");
  }
  const shelves=el.page().locator("details.scenario-shelf");
  const links=await shelves.locator("a").evaluateAll(all=>all.map(a=>a.getAttribute("href")));
  assert.deepEqual(links.sort(),Object.keys(SCEN).map(k=>"#/lesson/"+k+"/scn").sort());
  for(const shelf of await shelves.all()){
    await press(shelf.locator("summary"));
    assert.equal(await shelf.locator("a").first().isVisible(),true);
  }
});
