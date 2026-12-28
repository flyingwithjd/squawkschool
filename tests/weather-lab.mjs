// Work from the same evidence students receive. Use BROWSER=1 for the
// extra interaction checks. tests/experiments.mjs covers the full UI.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {investigations} from "../data/investigations.js";
import {barb,beam,cover,freezing,margin,mass,rayHeight,timing} from "../js/viz/models-weather.js";

const number=s=>parseInt(s.replaceAll(",",""),10);
const tally=(values)=>Object.values(Object.groupBy(values,k=>k)).map(a=>a.length);
const choices=t=>[t.answer,...t.wrong.map(([opt])=>opt)];
const windKeys=[], ranks=[], types=[], passes=[], limits=[];
for(let n=0;n<120;n++){
  // The clock description, drawn staff and reading must agree.
  const wind=barb.check(n);
  const from=+wind.desc.match(/toward (\d+) o’clock/)[1]*30%360;
  const speed=(wind.desc.includes("pennant")?50:0)+Number(wind.desc.match(/(\d+) full/)?.[1]||0)*10+
    (wind.desc.includes("half-barb")?5:0);
  assert.doesNotMatch(wind.art,/WIND KEY| kt</);
  assert.ok(wind.art.includes("rotate("+from+")"));
  assert.equal((wind.art.includes("l20 -6 -20 17Z")?50:0)+(wind.art.match(/L20 -/g)||[]).length*10+
    (wind.art.match(/L10 -/g)||[]).length*5,speed);
  const drift=wind.ask.includes("balloon");
  const angle=(from+(drift?180:0))%360||360;
  assert.equal(wind.answer,(drift?"Toward ":"From ")+String(angle).padStart(3,"0")+"° at "+speed+" kt");
  const [degrees,knots]=wind.answer.split(" at ");
  windKeys.push(choices(wind).filter(s=>s.startsWith(degrees)).length+"-"+
    choices(wind).filter(s=>s.endsWith(" "+knots)).length);

  // Read the undecoded sky groups and station elevation. Neither
  // shading nor the middle of the three numbers should identify the key.
  const sky=cover.check(n);
  const [,field,amount,lo,hi]=sky.desc.match(/elevation ([\d,]+) ft MSL\. METAR (SCT|FEW|BKN)(\d{3}) OVC(\d{3})/);
  assert.equal(number(sky.answer),number(field)+100*(amount==="BKN"?+lo:+hi));
  assert.doesNotMatch(sky.art,/ceiling|#ffcd69|ft AGL/);
  assert.doesNotMatch(sky.desc,/eighths|ceiling/);
  ranks.push(sky.wrong.filter(([s])=>number(s)<number(sky.answer)).length);

  // Trace the actual temperature curve from top to bottom. Count each
  // crossing of freezing and compare the depth below the second crossing.
  const profile=freezing.check(n);
  const zero=+profile.art.match(/<text x="(\d+)"[^>]+>0 °C/)[1];
  const points=[...profile.art.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g)].map(([,x,y])=>[+x,+y]);
  const levels=points.filter(([x])=>x===zero).map(([,y])=>y);
  const surface=points.at(-1)[1];
  assert.equal(profile.answer,levels.length===0?"Snow":levels.length===1?"Rain":
    surface-levels[1]<levels[1]-levels[0]?"Freezing rain":"Ice pellets");
  assert.match(profile.art,/>\?<\/text>/);
  assert.doesNotMatch(profile.desc,/ice pellets|freezing rain|melts completely/i);
  types.push(profile.answer);

  const radar=beam.check(n);
  const [,range,low,high,top]=radar.desc.match(/At (\d+) NM.+about ([\d,]+) to ([\d,]+) ft.+to ([\d,]+) ft/);
  assert.ok(radar.art.includes(low+"–"+high+" ft")&&radar.art.includes("Rain top  "+top+" ft"));
  const index=Number(number(top)>number(low))+Number(number(top)>number(high));
  assert.match(radar.answer,[/above the rain/,/partway/,/full beam/][index]);
  passes.push(index);

  const gap=margin.check(n);
  const [,code,elev,floor]=gap.desc.match(/BKN(\d{3}), field ([\d,]+) ft MSL.+altitude ([\d,]+) ft MSL/);
  const result=Math.sign(number(elev)+100*Number(code)-500-number(floor));
  assert.match(gap.answer,[/^No altitude/,/^Only the floor/,/^There’s room/][result+1]);
  assert.doesNotMatch(gap.art+gap.desc,/<image|500 ft below|#ee9b70/);
  limits.push(result);

  // The wind and answer classes are decoded separately in fronts.mjs
  // and weather-reports.mjs. Exercise the locked view here.
  const taf=timing.check(n);
  assert.doesNotMatch(taf.art,/<image|stroke-width="4"/);
  for(const text of choices(taf))assert.match(text,/^\d{3}° at \d+ kt · (?:over 6|2) SM · (?:broken|scattered) at [\d,]+ ft$/);
  assert.doesNotMatch(mass.check(n).art,/Heating|Cooling|#ffcd69.*°C/);
}
for(const group of [windKeys,ranks,passes,limits])assert.deepEqual(tally(group),[40,40,40]);
assert.deepEqual(tally(types),[30,30,30,30]);

for(const [amount,id,base] of [[1,"FEW",6000],[4,"SCT",6000],[5,"BKN",2000],[8,"OVC",2000]]){
  const state=cover.scene({amount,low:2000});
  assert.equal(state.title,id+" · ceiling "+base.toLocaleString("en-US")+" ft AGL");
  assert.equal(state.art.includes("OVC060"),amount<8);
}
// Independent short-range approximation from the NWS Radar Applications
// Course. Also check that rounded, equal-looking heights are called out.
for(let d=20;d<=120;d+=5){
  const r=d*1852;
  for(const a of [0,.5,1]){
    const approx=(r*Math.sin(a*Math.PI/180)+r*r/(2*6371000*4/3))/.3048;
    assert.ok(Math.abs(rayHeight(d,a)-approx)<10);
  }
  for(let top=3000;top<=12000;top+=500){
    const lo=rayHeight(d,0),hi=rayHeight(d,1);
    if([lo,hi].some(h=>Math.round(h/100)*100===top))assert.match(beam.scene({d,top}).title,/near a beam edge/);
  }
}
console.log("PASS weather lab evidence, choice balance and boundary cases");

if(process.env.BROWSER)await diagramTest(async({p,open,fit,press})=>{
  const lab=async id=>{
    const root=await open(investigations[id].lesson,'[data-subject="'+id+'"]');
    await p.evaluate(()=>document.fonts.ready);
    return root;
  };
  const wind=await lab("barb");
  const speed=wind.getByRole("slider",{name:"Wind speed"});
  const dir=wind.getByRole("slider",{name:"Wind from"});
  await speed.press("Home");
  assert.equal(await dir.count(),0);
  assert.match(await wind.getByRole("img").getAttribute("aria-label"),/no shaft/);
  await speed.press("ArrowRight");
  assert.equal(await dir.getAttribute("aria-valuetext"),"090°");
  assert.equal(await speed.getAttribute("aria-valuetext"),"5 kt");
  await fit(wind);
  const ice=await lab("freezing");
  await press(ice.getByRole("button",{name:"Deep cold"}));
  await press(ice.getByRole("button",{name:"Cold throughout"}));
  assert.equal(await ice.getByRole("button",{name:"Deep cold"}).count(),0);
  await press(ice.getByRole("button",{name:"Warm layer"}));
  assert.match(await ice.locator(".expt-result").innerText(),/Ice pellets/);
  await fit(ice);
  const floor=await lab("margin");
  const base=floor.getByRole("slider",{name:"Broken base"});
  await base.fill("2200");
  assert.match(await floor.locator(".expt-result").innerText(),/no margin/);
  await base.press("ArrowLeft");
  assert.match(await floor.locator(".expt-result").innerText(),/100 ft short/);
  await fit(floor);
});
