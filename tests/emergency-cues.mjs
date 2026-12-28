import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {clue} from "../js/viz/emergency-clues.js";

const groups=[["gl9/fire","fire",3],["gl9/ctrl","ctrl",3],["gl9/systems","sys",3],["gl9/imc","imc",1],["gl15/emerg","night",2]];
const seen=new Set();
for(const [,key,count] of groups)for(let i=0;i<count;i++){
  const [art,alt]=clue(key,i);
  assert.ok(art.includes("<path")&&alt.length>24);
  assert.doesNotMatch(art,/NaN|undefined|Infinity/);
  assert.ok(!seen.has(art));
  seen.add(art);
}
if(process.env.BROWSER)await diagramTest(async({open,press,fit})=>{
  for(const [route,key,count] of groups){
    const f=await open(route,".em-flow");
    for(let i=0;i<count;i++){
      if(count>1)await press(f.locator(".chip").nth(i));
      await fit(f,40);
      assert.equal(await f.locator(".em-clue").getAttribute("aria-label"),clue(key,i)[1]);
      if(key==="imc"){
        const prompt=f.locator(".hv-q");
        assert.ok(await prompt.isVisible());
        assert.match(await prompt.innerText(),/feel level.*attitude indicator.*right bank/i);
      }
      const buttons=f.locator(".em-choices button");
      assert.equal(await buttons.count(),3);
      const steps=f.locator(".em-steps");
      assert.ok(await steps.isHidden());
      await press(buttons.first());
      assert.equal(await f.locator(".em-choices .correct").count(),1);
      assert.equal(await f.locator(".em-clue").getAttribute("aria-label"),clue(key,i,true)[1]);
      if(key==="night"&&!i) assert.match(clue(key,i,true)[1],/Power lines.*lake/);
      let shown=1;
      while(await steps.locator(".pri").isVisible()){
        assert.equal(await steps.locator(".hv-step").count(),shown++);
        assert.ok(shown<11);
        await press(steps.locator(".pri"));
      }
      await fit(f,40);
      assert.ok(shown>=3);
      assert.equal(await steps.locator(".hv-step").count(),shown);
      await press(steps.locator("button:not(.pri)"));
      assert.ok(await steps.isHidden());
      assert.equal(await f.locator(".em-choices .correct").count(),0);
      assert.equal(await f.locator(".em-clue").getAttribute("aria-label"),clue(key,i)[1]);
    }
  }
});
