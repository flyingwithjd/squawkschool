// Read each locked exhibit as a student would. Work the answer from its
// measurements, without depending on the generator's case order.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {investigations} from "../data/investigations.js";
import {fix,static as ports,modes,avoid,radial,horizon,fuel} from "../js/viz/models-nav.js";

assert.doesNotMatch(fix.source,/mirror|share|same (GPS|receiver)/i);
assert.doesNotMatch(modes.source,/green|white|armed|active/i);
assert.match(fix.check(2).answer,/One GPS position agrees/); // saved guided example in lab-checks
const minute=z=>Number(z.slice(0,2))*60+Number(z.slice(2,4));
const bearings=new Set(),positions=new Set(),banks=new Set(),matches=new Set(),turns=new Set();
const conflicts=new Set(),ranks=[0,0,0];

for(let n=0;n<120;n++){
  const gps=fix.check(n);
  const displays=[...gps.desc.matchAll(/input GPS (\d), symbol (at|3 NM (?:west|east) of) the bridge/g)];
  assert.equal(displays.length,2);
  if(gps.desc.includes("Last fix")){
    const [,span,time,gs]=gps.desc.match(/bridge (\d+) NM\. Elapsed (\d+) minutes at (\d+) knots/).map(Number);
    const offset=time*gs/60-span;
    assert.equal(gps.answer,offset===0?"Directly over the bridge":Math.abs(offset)+" NM "+(offset>0?"east":"west")+" of the bridge");
    positions.add(displays[0][2]+"/"+offset);
    assert.doesNotMatch(gps.art+gps.desc,/directly below/i);
  }else if(gps.desc.includes("directly below")){
    const ids=new Set(displays.filter(m=>m[2]==="at").map(m=>m[1]));
    assert.equal(gps.answer.split(" ")[0],["No","One","Two"][ids.size]);
    matches.add(ids.size);
  }else{
    assert.doesNotMatch(gps.art+gps.desc,/visual fix|sighting|stopwatch/i);
    assert.match(gps.answer,/stopwatch/);
  }

  const panel=ports.check(n);
  const [,shown,actual]=panel.desc.replaceAll(",","").match(/read (\d+) ft. Actual altitude (\d+) ft/).map(Number);
  assert.equal(panel.desc.includes("blocked"),shown!==actual);
  assert.equal(panel.answer,shown===actual?"VSI tracks the change, airspeed normal":
    "VSI near zero, airspeed reads "+(actual>shown?"low":"high"));
  assert.equal(panel.art.match(new RegExp(">"+shown+"<","g")).length,2);

  const mode=modes.check(n);
  assert.doesNotMatch(mode.desc,/armed|active|captures?|steer/i);
  assert.doesNotMatch(mode.art,/>Active<|>Armed</);
  if(mode.ask.includes("HDG key")){
    const [,head,bug]=mode.desc.match(/Heading (\d+)°, heading bug (\d+)°/).map(Number);
    const turn=(bug-head+360)%360;
    assert.ok(turn===30||turn===330);
    assert.match(mode.answer,turn===30?/right/:/left/);
    turns.add(turn);
  }else{
    const active=mode.art.match(/fill="#8fe3bf"[^>]*>(HDG|GPS)</)[1];
    const armed=/fill="#eef2f5"[^>]*>GPS</.test(mode.art);
    assert.equal(mode.answer,active+" active, "+(armed?"GPS":"nothing")+" armed");
  }

  const tfr=avoid.check(n);
  const [on,off,start,end]=tfr.desc.match(/\d{4}Z/g).map(minute);
  const occupied=Array.from({length:end-start},(_,i)=>start+i).filter(v=>on<=v&&v<off);
  assert.doesNotMatch(tfr.art,/stroke-width="5"|>Route</);
  assert.match(tfr.answer,occupied.length?/overlap/:end<on?/before/:/after/);
  if(occupied.length)assert.ok(tfr.why.includes(occupied.length+" minutes of overlap"));
  conflicts.add(occupied.length?(start<on?"begin":end>off?"end":"whole"):end<on?"before":"after");

  const vor=radial.check(n);
  assert.doesNotMatch(vor.art,/stroke-dasharray/,"The actual spoke belongs only in Explore");
  assert.doesNotMatch(vor.art,/>Radial /);
  const obs=Number(vor.desc.match(/with (\d+)°/)[1]);
  const angle=(obs+(vor.desc.includes(" TO")?180:0))%360||360;
  assert.equal(parseInt(vor.answer),angle);
  bearings.add(angle+vor.desc.split("° ").at(-1));

  const night=horizon.check(n);
  const tilt=night.desc.split("The white horizon ")[1];
  assert.ok(!night.desc.includes(night.answer));
  assert.equal(night.answer,tilt.startsWith("rises")?"10° right bank":tilt.startsWith("falls")?"10° left bank":"Wings level");
  if(night.desc.includes("appear level"))banks.add(night.answer);

  const log=fuel.check(n);
  const [flown,time,remaining,now,rate]=log.desc.match(/\d+(?:\.\d+)?/g).map(Number);
  const ground=60*flown/time,burn=remaining/ground*rate;
  assert.equal(log.answer,(now-burn).toFixed(1)+" gal");
  assert.ok(Math.abs(Number(burn.toFixed(1))+parseFloat(log.answer)-now)<1e-9);
  assert.doesNotMatch(log.art+log.desc,/Target|Need|arrival/i);
  assert.ok(log.wrong.every(([v])=>parseFloat(v)>0&&parseFloat(v)<now));
  ranks[log.wrong.filter(([v])=>parseFloat(v)<parseFloat(log.answer)).length]++;
}
assert.equal(positions.size,9,"Each GPS position must allow all three dead reckoning estimates");
assert.equal(matches.size,3);
assert.equal(turns.size,2);
assert.equal(conflicts.size,5);
assert.equal(bearings.size,24);
assert.equal(banks.size,3,"Level-looking lights must be possible in either bank or wings level");
assert.ok(ranks.every(n=>n>=25),"Fuel remaining must appear above, below and between plausible mistakes");

for(let alt=2000;alt<=4000;alt+=100){
  assert.ok(ports.scene({alt,block:0}).desc.includes("read "+alt.toLocaleString("en-US")+" ft"));
  assert.match(ports.scene({alt,block:1}).desc,/read 3,000 ft/);
}
assert.match(ports.scene({alt:2500,block:1}).art,/>500 ft<.*>high</);
assert.match(ports.scene({alt:3500,block:1}).art,/>500 ft<.*>low</);
assert.match(avoid.scene({t:810}).art,/>7 min</);
assert.match(modes.scene({k:1}).art,/>Armed</);
assert.doesNotMatch(modes.scene({k:2}).art,/>Armed</);
assert.equal(fix.scene({error:1,feed:0}).art.match(/>3 NM east</g).length,2);
assert.match(fix.scene({error:1,feed:1}).art,/>3 NM east<.*>At bridge</);
assert.match(fuel.scene({t:30,f:12}).art,/>3.0 short</);
for(const to of [0,1]){
  const north=radial.scene({r:360,to,hdg:360}),south=radial.scene({r:360,to,hdg:180});
  assert.notEqual(north.art,south.art);
  assert.match(north.art,/>Radial 360°</);
  assert.equal(north.desc.split("Centered ")[1],south.desc.split("Centered ")[1]);
  assert.match(south.desc,to?/180° TO/:/360° FROM/);
}
console.log("840 navigation checks passed, including GPS source changes, time overlaps and independent fuel math.");

// BROWSER=1 adds the source selector, keyboard boundaries and low-fuel
// cases to the general lesson and saved-progress checks in experiments.mjs.
if(process.env.BROWSER)await diagramTest(async({p,open,press,fit})=>{
  const lab=async id=>{
    const root=await open(investigations[id].lesson,'[data-subject="'+id+'"]');
    await p.evaluate(()=>document.fonts.ready);
    return root;
  };
  const chart=root=>root.getByRole("img").getAttribute("aria-label");
  const nightLab=await lab("horizon");
  const guide=nightLab.getByRole("button",{name:"Show horizon"});
  await nightLab.getByRole("slider",{name:"Actual bank"}).fill("-10");
  assert.match(await chart(nightLab),/lights appear level.*falls 10°/);
  await press(guide);
  assert.match(await chart(nightLab),/dashed horizon guide/);
  await nightLab.getByRole("slider",{name:"Road slope"}).fill("10");
  assert.match(await chart(nightLab),/lights fall 20°.*falls 10°/);
  await fit(nightLab,44);
  await press(nightLab.getByRole("button",{name:"Lights only"}));
  assert.doesNotMatch(await chart(nightLab),/dashed horizon guide/);

  const title=root=>root.locator(".expt-result strong").innerText();
  const gps=await lab("fix");
  assert.match(await chart(gps),/GPS 1.*3 NM east.*GPS 1.*3 NM east/);
  await press(gps.getByRole("button",{name:"GPS 2"}));
  assert.match(await chart(gps),/GPS 1.*3 NM east.*GPS 2, symbol at the bridge/);
  await press(gps.locator(".expt-toggle"));
  assert.doesNotMatch(await gps.locator(".expt-note").innerText(),/mirror|share|same receiver/i);
  await press(gps.locator(".expt-toggle"));
  assert.equal(await gps.getByRole("button",{name:"GPS 2"}).getAttribute("aria-pressed"),"true");
  await fit(gps);

  const vor=await lab("radial");
  const heading=vor.getByRole("slider",{name:"Aircraft heading"});
  await press(vor.getByRole("button",{name:"Inbound"}));
  for(const k of [90,180,270,360]){
    await vor.getByRole("slider",{name:"Aircraft position on radial"}).fill(String(k));
    await heading.fill(String(k));
    const before=(await chart(vor)).split("Centered ")[1];
    await fit(vor);
    await heading.press("ArrowLeft");
    assert.equal((await chart(vor)).split("Centered ")[1],before);
  }

  const tfr=await lab("avoid"),departure=tfr.getByRole("slider",{name:"Departure time"});
  for(const [time,key] of [[803,"ArrowRight"],[875,"ArrowLeft"]]){
    await departure.fill(String(time));
    assert.equal(await title(tfr),"No time buffer");
    await departure.press(key);
    assert.equal(await title(tfr),"1 min inside the active TFR");
  }

  const log=await lab("fuel");
  await press(log.getByRole("button",{name:"30 NM example"}));
  await log.getByRole("slider",{name:"Usable fuel now"}).fill("12");
  const time=log.getByRole("slider",{name:"Time for the last 30 NM"});
  await time.fill("24");
  assert.match(await title(log),/No fuel margin/);
  await time.press("ArrowRight");
  assert.match(await title(log),/run out/);
  assert.match(await chart(log),/75 minutes and 12.5 gal/);
  await fit(log);
});
