import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
import { fuelState } from "../js/viz/fuel-state.js";
import { newCircuit } from "../js/core/circuit.js";
import { planFlight } from "../js/core/flight-plan.js";

const params={qL:0,qR:11,sel:"BOTH",flight:"slip",edp:true,aux:false};
assert.match(fuelState({...params,t:29}).warn[1],/dry/);
assert.match(fuelState({...params,t:30}).warn[1],/limit/);
for (let l=0;l<=28;l+=.5) for(let r=0;r<=28;r+=.5) {
  for(const sel of ["LEFT","BOTH","RIGHT"]) {
    const st=fuelState({...params,qL:l,qR:r,flight:"level",sel});
    assert.equal(st.remaining.L+st.remaining.R,Math.max(l-1.5,0)+Math.max(r-1.5,0));
    assert.equal(st.run,(sel!=="RIGHT"&&l>1.5)||(sel!=="LEFT"&&r>1.5));
    assert.equal(st.warn===null,st.run);
  }
}
for (let seed=0;seed<300;seed++) {
  const plan=planFlight(newCircuit(3,seed*9913));
  assert.equal(plan.steps[3].viz.opts.usable,plan.onboard);
}

await diagramTest(async({p,press,fit,width})=>{
  await p.goto(new URL(process.env.BASE||"http://localhost:8765").origin+"/flight");
  await press(p.locator('.lab-phases [data-phase="3"]'));
  const summary=p.locator(".lab-practice > summary");
  const onboard=parseFloat(await p.locator(".lab-sheet dd").first().textContent());
  await press(summary);
  const root=p.locator(".viz.fuellim");
  await root.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  const amounts=()=>root.locator(".ft-sum strong").evaluateAll(items=>items.map(el=>+el.textContent));
  const left=root.getByRole("slider",{name:"Left tank"});
  const right=root.getByRole("slider",{name:"Right tank"});
  const select=async v=>press(root.locator('[data-v="'+v+'"]'));
  const supply=()=>root.getAttribute("data-supply");
  const warning=()=>root.getAttribute("data-warning");
  assert.deepEqual(await amounts(),[onboard+3,3,onboard]);
  await fit(root);
  assert.ok((await root.boundingBox()).height < (width>=715?640:850));
  assert.equal(await root.locator("canvas").count(),0);
  const tops=()=>root.evaluate(f=>[...f.querySelectorAll(".ft-plane,input,.ft-controls button")].map(el=>Math.round(el.getBoundingClientRect().top-f.getBoundingClientRect().top)));
  const before=await tops();
  await left.fill("1.5");
  await right.fill("28");
  assert.deepEqual(await amounts(),[29.5,3,26.5]);
  assert.equal(await supply(),"R");
  assert.match(await root.locator(".ft-status").textContent(),/one tank/i);
  assert.equal(await root.locator(".ft-plane .ft-line.feeding").count(),2);
  await select("LEFT");
  assert.equal(await warning(),"starve");
  assert.equal(await supply(),"off");
  assert.deepEqual(await amounts(),[29.5,3,26.5]);
  assert.equal(await root.locator(".ft-plane .ft-line.feeding").count(),0);
  await left.fill("0");
  assert.deepEqual(await amounts(),[28,1.5,26.5]);
  await select("RIGHT");
  await select("to");
  assert.equal(await warning(),"both");
  await select("BOTH");
  await select("slip");
  assert.equal(await warning(),"dry");
  await select("level");
  await select("fail");
  assert.equal(await warning(),"edp");
  await select("on");
  assert.equal(await warning(),"");
  assert.equal(await supply(),"R");
  assert.match(await root.locator(".ft-status").textContent(),/Auxiliary/);
  await fit(root);
  const after=await tops();
  assert.ok(after.every((n,i)=>Math.abs(n-before[i])<=1),JSON.stringify([before,after]));
  await press(summary);
  await root.waitFor({state:"detached"});
  await press(summary);
  await root.waitFor();
  assert.equal(await right.inputValue(),"28");
  await press(root.getByText("Reset to plan"));
  assert.deepEqual(await amounts(),[onboard+3,3,onboard]);
  assert.equal(await supply(),"LR");
  assert.equal(await p.locator(".lab-options button:disabled").count(),0);
});
