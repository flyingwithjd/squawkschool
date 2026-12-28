import assert from "node:assert/strict";
import {budget} from "../js/viz/turn-cost.js";
import {stopExample,travel} from "../js/viz/crashenergy.js";
import {diagramTest} from "./viz-driver.mjs";

assert.deepEqual(budget(4),{left:233,used:67,flown:0,arc:0});
assert.deepEqual(budget(18),{left:0,used:300,flown:42,arc:42});
assert.deepEqual(budget(64),{left:0,used:1067,flown:42,arc:180});
assert.deepEqual(budget(79),{left:0,used:1317,flown:42,arc:225});
for (let v=30;v<=100;v+=5) {
  const {scale,start,stop,ground,width,x,y}=travel(v);
  assert.ok(y+.15*width===ground);
  assert.ok(Math.abs(x+.139*width-stop)<1e-7);
  assert.ok(x-width/2>0&&x+width/2<360);
  assert.ok(Math.abs(stop-start-scale*stopExample(v).feet)<1e-7);
}
assert.deepEqual(stopExample(100),{energy:4,feet:37.6});
for(let v=30;v<=50;v+=5)assert.ok(Math.abs(stopExample(2*v).feet-4*stopExample(v).feet)<.001);
if(process.env.BROWSER)await diagramTest(async({open,press,fit})=>{
  const c=await open("gl9/kinds",".landing-choice");
  for(const power of [0,1])for(const [surface,suffix] of [""," on water"," on a runway"].entries()){
    const a=c.locator(".chips");
    await press(a.first().locator(".chip").nth(power));
    await press(a.last().locator(".chip").nth(surface));
    assert.equal(await c.locator("h3").textContent(),(power?"Forced":"Precautionary")+" landing"+suffix);
    assert.equal((await c.locator("svg.full").textContent()).includes("A runway"),surface===2);
    await fit(c);
  }
  const s=await open("gl9/safety",".impact-energy");
  const slider=s.locator("input[type=range]");
  assert.equal(await slider.inputValue(),"60");
  assert.match(await s.locator("h3").textContent(),/44% more energy/);
  for(let v=30;v<=100;v+=5){
    await slider.evaluate((el,x)=>{el.value=x;el.dispatchEvent(new Event("input",{bubbles:true}));},v);
    await fit(s);
    const text=await s.locator("h3").textContent();
    if(v===50) assert.match(text,/double/);
    else if(v===100) assert.match(text,/four times/);
    else assert.ok(text.includes(Math.abs(100-(v/5)**2)+"% "+(v>50?"more":"less")+" energy"),text);
    assert.ok((await s.locator("svg").first().getAttribute("aria-label")).includes(stopExample(v).feet.toFixed(1)+" ft"));
  }
  const t=await open("gl9/eft/view/2",".turn-cost");
  for(const [i,seconds] of [4,18,64,79].entries()){
    await press(t.locator(".chip").nth(i));
    await fit(t);
    const b=budget(seconds);
    const alt=await t.locator("svg").first().getAttribute("aria-label");
    assert.ok(alt.includes(b.flown+"°")&&alt.includes(b.left+" ft left"));
  }
});
