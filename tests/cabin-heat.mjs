import assert from "node:assert/strict";
import { ALARM, cleanCabin, airStep, airAdvice } from "../js/viz/cabin-co.js";
import { diagramTest } from "./viz-driver.mjs";
for(const fresh of [0,1,2]){
  const m=cleanCabin();
  m.air=fresh>0;m.vents=fresh===2;
  m.heat=false;m.crack=true;
  airStep(m,99);
  assert.equal(m.ppm,0);
  assert.equal(m.exposed,false);
  m.heat=true;
  airStep(m,.1);
  assert(m.exposed&&m.ppm<ALARM);
  assert.match(airAdvice(m)[1],/symptoms/);
  airStep(m,30);
  assert.equal(airAdvice(m)[0],"CO warning");
  m.heat=false;
  const previous=m.ppm;
  airStep(m,1);
  assert(m.ppm<previous);
  assert.match(airAdvice(m)[1],/land as soon as possible/i);
  assert.equal(airAdvice(m)[0],["Heat off · air closed","Cabin air on","Cabin ventilated"][fresh]);
  airStep(m,0,true);
  assert.equal(m.ppm,0);
  assert(m.exposed);
  assert.match(airAdvice(m)[1],/land as soon as possible/i);
}
console.log("Cabin heat and ventilation states passed");
if(process.env.BROWSER)await diagramTest(async({p,open,press,fit})=>{
  const v=await open("gl2/heat",".viz.heat3d,.viz.cabinheat");
  const status=v.locator(".caption");
  const choose=txt=>press(v.locator("button").filter({hasText:new RegExp("^"+txt+"$")}));
  const label=async txt=>{
    await status.getByText(txt,{exact:true}).waitFor();
    await fit(v);
  };
  const vent=v.getByRole("button",{name:"Ventilate",exact:true});
  await label("Cabin heat on");
  assert.ok(await vent.isEnabled());
  await choose("Air only");await label("Heat and air on");
  await choose("All open");await label("Heat on · vents open");
  assert.ok(await vent.isEnabled());
  await choose("Ventilate");
  await label("Heat off · vents open");
  assert.ok(await vent.isDisabled());
  await choose("Closed");
  assert.ok(await vent.isEnabled());
  await choose("On");
  await choose("Off");await label("Heat and air off");
  await choose("Simulate leak");await label("Leak behind a closed valve");
  await choose("On");await label("CO warning");
  await choose("Off");await label("Heat off · air closed");
  await choose("Air only");await label("Cabin air on");
  await choose("All open");await label("Cabin ventilated");
  assert.ok(await vent.isDisabled());
  await choose("Reset example");await label("Cabin heat on");
  await choose("Simulate leak");await label("CO warning");
  assert.ok(await vent.isEnabled());
  await choose("Ventilate");await label("Cabin ventilated");
  assert.ok(await vent.isDisabled());
  assert.match(await status.textContent(),/medical help/);
  assert.equal(await v.locator("button[data-v=all]").getAttribute("aria-pressed"),"true");
},{prepare:async p=>{
  if(process.env.LOW_GRAPHICS)await p.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type.includes("webgl")?null:get.call(this,type,...args);
    };
  });
}});
