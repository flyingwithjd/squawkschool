import assert from "node:assert/strict";
import {steady,standardBank} from "../js/viz/turncoord.js";
import {diagramTest} from "./viz-driver.mjs";
for(const dir of [1,-1])for(const speed of [90,120]){
  const bank=standardBank(speed);
  assert.ok(Math.abs(steady(speed,bank,"coord",dir).rate-3*dir)<1e-10);
  for(let tenth=50;tenth<=200;tenth++){
    const roll=tenth/10;
    const data=["slip","coord","skid"].map(k=>steady(speed,roll,k,dir));
    assert.deepEqual(data.map(x=>x.ball),[dir,0,-dir]);
    const [slow,center,fast]=data.map(x=>x.rate*dir);
    assert.ok(slow>0 && slow<center && fast>center && fast<5.4);
    assert.ok(data.every(x=>x.roll===roll*dir));
  }
}
console.log("604 banks and speeds checked in three coordination states");
if(process.env.BROWSER)await diagramTest(async({open,press,fit})=>{
  const f=await open("gl13/turn",".turn-lab");
  const pick=k=>press(f.locator('button[data-v="'+k+'"]'));
  const bank=f.locator("input");
  const label=()=>f.locator("svg.full").getAttribute("aria-label");
  async function check(dir,ball){
    const pos=Number(await f.locator('[data-pointer="ball"]').getAttribute("cx"));
    const angle=await f.locator('[data-pointer="turn"]').getAttribute("transform");
    assert.equal(Math.sign(pos),ball);
    assert.equal(Math.sign(Number(angle.slice(7,-1))),dir);
    await fit(f);
  }
  await check(1,0);
  assert.match(await label(),/13.9° bank, 3.0° per second/);
  await pick(120);
  assert.match(await label(),/13.9° bank, 2.3° per second/);
  await pick("skid");
  await check(1,-1);
  await press(f.locator(".standard-rate"));
  assert.match(await label(),/18.2° bank, 3.0° per second/);
  await check(1,0);
  for(const dir of [1,-1]){
    await pick(dir);
    await pick(90);
    await bank.fill("20");
    await pick("skid");
    await check(dir,-dir);
    await pick("slip");
    await check(dir,dir);
    await pick("taxi");
    assert.equal(await bank.isVisible(),false);
    await check(dir,-dir);
    await pick(120);
    assert.equal(await bank.inputValue(),"20");
    await check(dir,dir);
  }
});
