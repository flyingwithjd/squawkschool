// Open every instrument or walk-around target, measure rendered type and
// verify that zooming is reversible with touch, mouse and keyboard.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

await diagramTest(async({p,open,press,width})=>{
  const routes = [["gl1/insts",8],["gl2/gyro",6],["fl11/cp",8]];
  if(width<=600) routes.push(["gl1/walk",5]);
  for (const [page,count] of routes) {
    const walk = page==="gl1/walk";
    const root = await open(page,walk?".viz.sf-walkflow":".viz.instp");
    const buttons = root.locator(walk?".sf-zoom .chip":"button.ip-cell");
    const back = root.locator(".zoom-back");
    assert.equal(await buttons.count(),count,page);
    assert.ok(!await back.evaluate(b=>b.classList.contains("show")));
    const panel = root.locator(".stage");
    const height = async()=>(await panel.boundingBox()).height;
    const fullHeight = await height();
    if(!walk) {
      const ordered = await buttons.evaluateAll(a=>a.slice(0,6).map(el=>{
        const b=el.getBoundingClientRect();
        return [el.dataset.v,b.x,b.y];
      }));
      assert.deepEqual(ordered.map(a=>a[0]),["asi","ai","alt","tc","hi","vsi"]);
      assert.equal(ordered[0][2],ordered[2][2]);
      assert.equal(ordered[3][2],ordered[5][2]);
      assert.equal(ordered[0][1],ordered[3][1]);
      assert.ok(ordered[0][2]<ordered[3][2]);
    }
    for(let i=0;i<count;i++) {
      const btn = buttons.nth(i);
      await press(btn);
      await back.waitFor({state:"visible"});
      if (walk && process.env.MOTION) await p.waitForTimeout(750);
      const metrics=await panel.evaluate(el=>{
        const r = el.getBoundingClientRect(), issues=[];
        let visible=0;
        for(const t of el.querySelectorAll("svg text,.ip-name,.ip-read")){
          if(!t.textContent.trim()||t.closest("[inert]"))continue;
          const cs=getComputedStyle(t),b=t.getBoundingClientRect();
          if(!b.width||!b.height||cs.visibility==="hidden"||+cs.opacity<.1)continue;
          if(Math.min(b.right,r.right)-Math.max(b.left,r.left)<.6*b.width||
            Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)<.6*b.height) continue;
          const m=t.getScreenCTM?.();
          const size=parseFloat(cs.fontSize)*(m?Math.hypot(m.a,m.b):1);
          if(size<10.85)issues.push(t.textContent.slice(0,24)+" "+size.toFixed(1)+"px");
          visible++;
        }
        return {visible,issues};
      });
      assert.ok(metrics.visible>0,page+" "+i+" has no readable text");
      assert.deepEqual(metrics.issues,[],page+" "+i+" "+metrics.issues.join(", "));
      assert.ok(Math.abs((await height())-fullHeight)<2,page+" panel shifted on zoom "+i);
      if(!walk) {
        assert.equal(await btn.getAttribute("aria-pressed"),"true");
        assert.equal(await root.locator(".ip-cell:visible").count(),1);
      }
      if(i%2===0)await press(btn);
      else await press(back);
      if (walk && process.env.MOTION) await p.waitForTimeout(750);
      assert.ok(!await back.evaluate(b=>b.classList.contains("show")));
    }
    if(!walk) {
      await press(buttons.first());
      await press(root.getByRole("button",{name:"Previous gauge"}));
      assert.equal(await buttons.last().getAttribute("aria-pressed"),"true");
      await press(root.getByRole("button",{name:"Next gauge"}));
      await buttons.first().press("Escape");
      assert.equal(await root.locator(".ip-cell:visible").count(),count);
      assert.ok(await buttons.first().evaluate(b=>b===document.activeElement));
    }
    if(page==="gl1/insts") {
      await press(root.locator('[data-v="perf"]'));
      await press(root.locator('[data-v="nose"]'));
      assert.equal(await root.locator('[data-v="perf"]').getAttribute("aria-pressed"),"false");
      assert.equal(await root.locator('[data-v="ai"] .ip-read').innerText(),"5° up");
      await root.locator('[data-v="asi"] .ip-read').getByText("85 KIAS").waitFor();
    }
    if(page==="gl2/gyro") {
      await press(root.getByRole("button",{name:"Vacuum failure",exact:true}));
      assert.equal(await root.locator(".ip-cell.dead").count(),2);
      await press(root.getByRole("button",{name:"Electrical",exact:true}));
      assert.equal(await root.locator(".ip-cell.dead").count(),0);
    }
  }
});
