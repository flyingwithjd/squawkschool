import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

// Same ten drawings, two different retrieval tasks. Exercise the answer
// once, try to score it twice, then check the next situation and reset.
await diagramTest(async ({p,open,fit,press})=>{
  for(const [id,count] of [["ad1",5],["gl16",3]]){
    const card=await open(id+"/att",".viz.attitude");
    const thoughts=await p.evaluate(async n=>{const m=await import("/js/viz/attitude.js");return n===3?m.SUBTLE:m.THOUGHTS;},count);
    const seen=new Set(),svg=new Set();
    const next=card.locator("[role=status] button"), all=card.locator(".mn-l");
    for(let i=0;i<thoughts.length;i++){
      const statement=await card.locator(".att-thought h3").textContent();
      const [q,key,pic,action]=thoughts.find(([t])=>"“"+t+"”"===statement);
      assert.ok(q&&!seen.has(pic));
      seen.add(pic);
      svg.add(await card.locator(".att-picture svg").innerHTML());
      assert.equal(await all.count(),count);
      assert.equal(await all.locator("small").count(),id==="ad1"?5:0);
      assert.equal(await card.locator(".att-next").count(),0);
      assert.equal(await card.locator(".mn-row .on").count(),0);
      await fit(card);
      const right=card.locator(`.mn-l[data-id="${key}"]`);
      const wrong=card.locator(`.mn-l:not([data-id="${key}"])`).first();
      const submit=i%2?right:wrong;
      if(i===0)await press(submit);
      else await submit.evaluate(el=>el.click());
      assert.equal(await right.getAttribute("aria-disabled"),"true");
      assert.equal(await submit.getAttribute("aria-pressed"),"true");
      assert.equal(await card.locator(".mn-l.on").getAttribute("data-id"),key);
      assert.equal(await card.locator(".att-next").innerText(),action);
      if(count===3)assert.equal("“"+await right.textContent()+"”",await card.locator("[role=status] h4").textContent());
      const result=await card.locator("[role=status]").innerText();
      assert.doesNotMatch(result,/null|undefined|NaN/);
      assert.ok(result.includes(Math.floor((i+1)/2)+" of "+(i+1)+" correct"));
      await right.evaluate(el=>el.click());
      assert.equal(await card.locator("[role=status]").innerText(),result);
      await fit(card);
      if(i===0)await press(next);
      else await next.evaluate(el=>el.click());
    }
    assert.equal(seen.size,10);
    assert.equal(svg.size,seen.size);
    assert.match(await card.locator(".att-thought").textContent(),/Thought 1 \/ 10/);
  }
});
