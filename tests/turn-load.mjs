import assert from "node:assert/strict";
import {turnLoad} from "../js/viz/loadfactor.js";
import {diagramTest} from "./viz-driver.mjs";

for (const flaps of ["up","10","30"]) {
  const base=turnLoad(0,flaps,true);
  for (let bank=0;bank<=80;bank++) {
    const pull=turnLoad(bank,flaps,true),ease=turnLoad(bank,flaps,false);
    assert.ok(Math.abs(pull.vertical-1)<1e-7);
    assert.ok(Math.abs(pull.n*ease.vertical-1)<1e-7);
    assert.ok(Math.abs(pull.kcas**2/base.kcas**2-pull.n)<1e-6);
    assert.equal(ease.n,1);
    assert.equal(ease.kias,base.kias);
    assert.equal(pull.kias!==undefined,[0,30,45,60].includes(bank));
    assert.equal(pull.over,bank>=(flaps==="up"?75:71));
  }
}
// 172S NAV III figure 5-3. Compare every printed cell with its matching row.
for(const cg of ["aft","forward"]){
  const flap10=cg==="aft"?[[42,50],[45,54],[50,59],[59,71]]:[[43,51],[46,55],[51,61],[61,72]];
  for(const [flaps,cells] of Object.entries({up:[[48,53],[52,57],[57,63],[68,75]],10:flap10,30:[[40,48],[43,52],[48,57],[57,68]]})){
    for(const [i,bank] of [0,30,45,60].entries()){
      const point=turnLoad(bank,flaps,true,cg);
      assert.deepEqual([point.kias,Math.round(point.kcas)],cells[i]);
    }
  }
}
assert.equal(turnLoad(60,"up",true).kias,68);
assert.equal(turnLoad(60,"up",false).kias,48);
assert.ok(Math.abs(turnLoad(60,"up",false).vertical-.5)<1e-7);

await diagramTest(async({open,press,fit})=>{
  const fig=await open("gl3/load","figure.load-factors");
  const check=async(expr)=>{
    await fit(fig);
    assert.match(await fig.locator(".stage svg").getAttribute("aria-label"),expr);
  };
  const set=async v=>press(fig.locator(`[data-v="${v}"]`));
  await check(/60°.*2.00 G.*75 knots calibrated.*68 knots indicated/);
  await set("45");await check(/45°.*1.41 G.*63 knots calibrated.*57 knots indicated/);
  await set("60");
  await set("unload");await check(/60°.*1.00 G.*50%.*53 knots calibrated.*48 knots indicated/);
  // No CG button to press when the two handbook rows are identical.
  assert.equal(await fig.locator('[data-v="aft"], [data-v="forward"]').count(),0);
  const shown=()=>fig.locator(".stage svg").textContent();
  const both=async(aft,fwd,kias="—")=>{
    assert.match(await shown(),new RegExp("KCAS"+aft+"/"+fwd+"KIAS"+kias));
    await check(new RegExp(aft+" knots calibrated at the aft.*"+fwd+" knots calibrated at the forward"));
  };
  await set("10");await both(50,51,"42/43");
  await set("level");await both(71,72,"59/61");
  await set("45");await both(59,61,"50/51");
  await set("full");await check(/57 knots calibrated at both.*48 knots indicated/);
  assert.doesNotMatch(await shown(),/\d\/\d/);

  // Flap effects remain visible between handbook columns and never
  // interpolate an indicated speed or extrapolate above the table.
  const range=fig.locator("[type=range]");
  await range.fill("51");
  await check(/Estimated stall speed 61 knots calibrated.*No charted indicated speed/);
  assert.match(await shown(),/KCAS61KIAS—/);
  await set("10");await both(63,64);
  await set("up");await check(/Estimated stall speed 67 knots calibrated/);
  await range.fill("80");
  await check(/5.76 G.*Above/);
  assert.equal(await fig.locator('[aria-label="Flaps"] button:disabled').count(),3);
  await set("60");
  await set("10");await both(71,72,"59/61");

  const chart=await open("gl5/stallchart","figure.read-column");
  const table=chart.locator(".stall-column");
  const choose=async v=>press(chart.locator(`[data-v="${v}"]`));
  // KCAS leads each pair on screen. Read back as KIAS, KCAS to match the printed cells.
  const read=async()=>table.locator("td").evaluateAll(cells=>cells.map((_,i)=>Number(cells[i^1].textContent)));
  assert.deepEqual((await table.locator("thead th").allTextContents()).slice(2),["KCAS","KIAS"]);
  for(const [bank,expected] of [
    [0,[48,53,42,50,43,51,40,48]],[30,[52,57,45,54,46,55,43,52]],
    [45,[57,63,50,59,51,61,48,57]],[60,[68,75,59,71,61,72,57,68]]
  ]){
    await choose(bank);
    assert.deepEqual(await read(),expected);
    for(const value of ["up","10","full"]){
      await choose(value);
      assert.equal(await table.locator(".reading button[aria-pressed=true]").getAttribute("data-v"),value);
    }
  }
  await choose("10");
  await choose("unload");
  assert.match(await table.locator("caption").innerText(),/1 G/);
  assert.deepEqual(await read(),[48,53,42,50,43,51,40,48]);
  await choose("level");
  assert.deepEqual(await read(),[68,75,59,71,61,72,57,68]);
  await fit(chart);
});
