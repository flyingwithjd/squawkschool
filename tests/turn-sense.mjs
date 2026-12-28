import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
await diagramTest(async({open,press,fit})=>{
  for(const [route,type,states] of [
    ["gl17/sd",".sdis",[["leans","Wings levelBanked left"],["spiral","Still turningWings level"],["coriolis","Steady bankTumbling"],["somato","Pitch steadyNose rising"],["slow","Pitch steadyNose dropping"],["inversion","Leveled offTipping back"],["elevator","Pitch steadyPitching up"]]],
    ["gl17/sd/view/2",".turn-sense",[["straight","Straight","No turn felt"],["start","Right turn","Right turn"],["steady","Right turn","Feels straight"],["stop","Straight","Left turn"]]]
  ]){
    const diagram=await open(route,type);
    const art=diagram.locator("svg.full");
    const images=new Set();
    for(const [key,text,term] of states){
      await press(diagram.locator('[data-v="'+key+'"]'));
      await fit(diagram,44);
      const alt=await art.getAttribute("aria-label");
      assert.ok(alt?.length>85);
      const labels=await art.textContent();
      if(term){
        assert.ok(labels.includes(text+"Turnsensor"+term));
        assert.equal(await art.locator('g[transform="scale(-1 1)"]').count(),key==="start"?1:0);
      }else{
        assert.ok(labels.replace("You feel","").includes(text));
      }
      images.add(await art.innerHTML());
    }
    assert.equal(images.size,states.length);
  }
});
