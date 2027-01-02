import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {divert,fixes} from "../js/viz/chartread.js";
import {AP,railX,hwyY,riverY,VOR} from "../js/viz/nav-map.js";
const [[x,y],,[rx,ry]]=fixes.map(f=>f.p);
assert.equal(railX(y),x);
assert(Math.abs(hwyY(x)-y)<1e-8);
assert.equal(riverY(rx),ry);
assert.match(fixes[1].cue,/10 NM southeast/);
for(const f of fixes){
  const a=(parseFloat(f.radial)+6)*Math.PI/180;
  assert(Math.hypot(VOR[0]+2*f.range*Math.sin(a)-f.p[0],VOR[1]-2*f.range*Math.cos(a)-f.p[1])<.4);
}
for(let i=0;i<3;i++)for(const k of Object.keys(AP)){
  const v=divert(i,k);
  assert.equal(v.tag==="Best choice",k===["twr","soft","pine"][i]);
  assert(v.reason.length>25);
  assert(Math.abs(v.mins*8.5/60-v.fuel)<.01);
  assert(Math.abs((v.tc-v.mc+360)%360-6)<.01);
}
assert.match(divert(2,"pine").alerts.join(" "),/Class D/);
assert.match(divert(1,"pvt").alerts.join(" "),/R-4401/);
assert.match(divert(2,"pvt").alerts.join(" "),/tower/);
if(process.env.BROWSER)await diagramTest(async({open,p,fit,press,touch})=>{
  const f=await open("gl14/lost",".chartrd");
  const next=f.locator(".chart-actions .pri"),t=k=>f.locator('[data-point="'+k+'"]').first();
  const chart=f.locator(".stage>svg");
  const caption=()=>f.locator(".caption").innerText();
  await fit(f);
  // The lesson opens on the lost-procedures tab.
  assert.equal(await f.locator(".chips button").nth(2).getAttribute("aria-pressed"),"true");
  await press(f.locator(".chips button").first());
  await press(t("soft"));
  await press(t("twr"));
  assert.match(await caption(),/first-try score 0/i);
  await press(next);
  await press(t("soft"));
  assert.match(await caption(),/first-try score 1/i);
  // Chart buttons describe printed marks. Feedback names the feature after Enter.
  const clues={
    vor:[/compass rose.*hexagon/,/VORTAC/],
    clsd:[/Dashed blue circle.*30/,/Class D/],
    mef:[/large blue 2.*raised 5/,/Maximum elevation figure/],
    vig:[/Magenta band.*fading/,/Class E/],
    rail:[/short strokes across/,/Railroad/]
  };
  for(const k of ["pvt","vor","tall","rst","clsd","wpt","mef","iso","vig","rail"]){
    await next.press("Enter");
    if(!clues[k])continue;
    const [mark,answer]=clues[k];
    const option=chart.getByRole("button",{name:mark});
    assert.equal(await chart.getByRole("button",{name:answer}).count(),0);
    await option.press("Enter");
    assert.match(await f.locator(".explain").innerText(),answer);
    assert.equal(await option.evaluate(el=>el===document.activeElement),true);
  }
  assert.match(await caption(),/first-try score 6/i);
  const tabs=f.locator(".chips button");
  await press(tabs.nth(1));
  assert.equal(await t("twr").getAttribute("aria-label"),"Riverton");
  for(const [i,d] of ["twr","soft","pine"].entries()){
    if(i)await press(next);
    await press(t(d));await fit(f);
    assert.match(await f.locator(".explain").innerText(),/Best choice/);
  }
  await press(tabs.nth(2));
  for(const [i,fix] of fixes.entries()){
    if(i)await press(next);
    await press(f.locator(".ctrl>.chip"));
    assert((await f.locator(".ctrl>.chip").textContent()).includes(fix.radial));
    await chart.evaluate(el=>el.scrollIntoView({block:"center"}));
    const rect=await chart.boundingBox();
    const position={x:rect.width*fix.p[0]/100,y:rect.height*3.6*fix.p[1]/325};
    if(touch)await chart.tap({position});else await chart.click({position});
    await fit(f);
    assert.match(await caption(),/found/i);
  }
  await press(next);
  await chart.focus();
  for(const k of ["Shift+ArrowLeft","Shift+ArrowDown","Shift+ArrowDown","Enter"])await p.keyboard.press(k);
  assert.match(await caption(),/found/i);
});
