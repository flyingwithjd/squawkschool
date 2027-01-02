// Recompute the locked exercises from the data students can actually read.
// Run with node tests/air-lab.mjs. Layout and input checks live in experiments.mjs.
import assert from "node:assert/strict";
import * as air from "../js/viz/models-air.js";
import {investigations} from "../data/investigations.js";
import {diagramTest} from "./viz-driver.mjs";

const labels=t=>Array.from(t.art.matchAll(/<text[^>]*>([^<]+)<\/text>/g),m=>m[1]);
const value=s=>Number(s.replaceAll(",","").replace("−","-").match(/[+-]?[\d.]+/)[0]);
const height=s=>s.includes("Level")?0:value(s)*(s.includes("below")?-1:1);
const cases={};
for(const [id,model] of Object.entries(air)){
  const checks=cases[id]=Array.from({length:120},(_,i)=>model.check(i));
  const distinct=new Set(checks.map(t=>labels(t).join("|")+t.ask));
  if(id!=="aileron"&&id!=="keel")assert.equal(distinct.size,checks.length,id);
  const ranks=[0,0,0],answers=new Map();
  for(const t of checks){
    const options=[t.answer,...t.wrong.map(([w])=>w)];
    assert.equal(new Set(options).size,3,id);
    answers.set(t.answer,(answers.get(t.answer)||0)+1);
    if(["moment","angle","gradient"].includes(id)){
      const number=id==="gradient"?height:value;
      ranks[options.filter(w=>number(w)<number(t.answer)).length]++;
    }
  }
  if(ranks.some(Boolean)){
    assert.ok(ranks.every(n=>n>=30&&n<=50),id+" has a numeric shortcut: "+ranks);
  }else{
    assert.ok(answers.size>=3&&new Set(answers.values()).size===1,id);
  }
}

for(const t of cases.aileron){
  const [left,right,yoke]=labels(t).slice(-3);
  const toLeft=yoke.endsWith("left");
  const l=left===(toLeft?"up":"down"),r=right===(toLeft?"down":"up");
  assert.equal(t.answer,l?(r?"Both ailerons":"Left aileron only"):(r?"Right aileron only":"Neither aileron"));
  assert.match(t.desc,new RegExp("Left aileron "+left+", right aileron "+right));
}
for(const t of cases.angle){
  const [p,g]=labels(t).slice(0,2).map(value);
  assert.equal(value(t.answer),p-g);
  assert.deepEqual(t.desc.match(/[+-]?\d+(?=°)/g).map(Number),[p,g]);
}
for(const t of cases.keel){
  const [,wind,,line]=labels(t);
  const fromAskedSide=wind.endsWith(t.ask.includes("left wing")?"left":"right");
  const up=line.includes("above")===fromAskedSide;
  assert.equal(t.answer,line.includes("through")?"No roll from this force":up?"It tends to rise":"It tends to drop");
  assert.match(t.art,/translate\(180 106\) rotate\(0\)/,"keep the wing level until the decision");
}
for(const t of cases.power){
  const [dragMin,powerMin,start]=labels(t).filter(s=>s.includes(" kt")).map(value);
  const [before,end]=t.ask.match(/\d+/g).map(Number);
  assert.equal(before,start);
  assert.equal(powerMin,Math.round(dragMin/Math.sqrt(Math.sqrt(3))));
  // Induced and parasite drag are equal at minimum drag. Their sum
  // changes as 1/v² + v², with speed relative to that minimum.
  const drag=v=>(dragMin/v)**2+(v/dragMin)**2;
  const change=(a,b)=>a<b?"rises":"falls";
  assert.equal(t.answer,`Drag ${change(drag(start),drag(end))}, power ${change(start*drag(start),end*drag(end))}`);
}
for(const t of cases.moment){
  const [weight,cg,aboard,station,burn,arm]=labels(t).filter(s=>/^\d/.test(s)).map(value);
  assert.ok(burn<aboard&&arm===station);
  const after=cg+(cg-arm)*burn/(weight-burn);
  assert.ok(Math.abs(value(t.answer)-after)<=.005001);
  if(after<38||after>47)assert.match(t.answer,after<38?/forward of limit/:/aft of limit/);
}

// 2,520 covers the full combination cycle of winds, speeds, rates, distances and ridge heights.
for(let n=0;n<2520;n++){
  const t=cases.gradient[n]||air.gradient.check(n);
  const [,speed,wind,knots,,plan,,actual,miles,rise]=labels(t);
  const gs=value(speed)+(wind==="Tailwind"?1:-1)*value(knots);
  const time=60*value(miles)/gs;
  assert.ok(Math.abs(height(t.answer)-(time*value(actual)-value(rise)))<=.50001);
  const answers=[t.answer,...t.wrong.map(([s])=>s)].map(height);
  assert.equal(new Set(answers).size,3,t.desc);
  assert.ok(plan!==actual);
}

const byInput=new Map();
for(const t of cases.glide){
  const [alt,wind,oak,elm]=labels(t);
  const gs=70+(wind==="Calm"?0:(wind.includes("headwind")?-1:1)*value(wind));
  const inside=field=>value(field)<value(alt)/1000*1.5*gs/70;
  assert.equal(t.answer,inside(elm)?"Both fields":inside(oak)?"Oak Field only":"Neither field");
  for(const input of [alt,wind,oak,elm]){
    if(!byInput.has(input))byInput.set(input,new Set());
    byInput.get(input).add(t.answer);
  }
}
for(const [input,outcomes] of byInput)assert.equal(outcomes.size,3,input+" gave away the decision");
const [heightControl,windControl]=air.glide.controls;
const exact=new Set();
for(let alt=heightControl.min;alt<=heightControl.max;alt+=heightControl.step){
  for(let wind=windControl.min;wind<=windControl.max;wind+=windControl.step){
    const scene=air.glide.scene({alt,wind}),distance=alt*(70+wind)*3/140000;
    for(const field of [3,6,9]){
      assert.equal(Math.sign(value(scene.title)-field),Math.sign(distance-field),"rounded across "+field+" NM");
      if(distance===field){
        exact.add(field);
        assert.match(scene.why,/no height left/);
      }
    }
  }
}
assert.equal(exact.size,3);
assert.match(air.gradient.scene({rate:500,gs:75}).title,/400 ft\/NM · 0 ft clearance/);
assert.match(air.moment.scene({cg:39,tank:1,burn:150}).title,/37.60 in · forward/);
console.log("Verified all seven air checks, numeric choice spread, ridge projections and glide limits.");

// The positions called out in the lessons must be reachable by keyboard.
// Check each live result alongside the public controls at that position.
if(process.env.BROWSER)await diagramTest(async({p,open,press,fit})=>{
  const lab=async id=>{
    const root=await open(investigations[id].lesson,'[data-subject="'+id+'"]');
    await p.evaluate(()=>document.fonts.ready);
    return root;
  };
  const key=async(slider,name,count=1)=>{
    for(let i=0;i<count;i++)await slider.press(name);
  };
  const select=async(root,name)=>{
    const button=root.getByRole("button",{name,exact:true});
    await press(button);
    assert.equal(await button.getAttribute("aria-pressed"),"true");
  };
  const title=root=>root.locator(".expt-result strong").innerText();
  const desc=root=>root.getByRole("img").getAttribute("aria-label");
  const controls=await lab("aileron");
  await select(controls,"Right");
  assert.match(await desc(controls),/Left aileron down, right aileron up/);
  await select(controls,"Reversed");
  assert.match(await desc(controls),/Left aileron up, right aileron down/);
  await fit(controls);

  const wing=await lab("angle");
  await key(wing.getByRole("slider",{name:"Flight path angle"}),"ArrowLeft",2);
  assert.match(await desc(wing),/chord \+4°.*flight path -6°/);
  assert.match(await title(wing),/\+10°/);
  await key(wing.getByRole("slider",{name:"Chord angle"}),"Home");
  assert.match(await title(wing),/ 0°$/);
  const side=await lab("keel");
  await select(side,"Below CG");
  assert.match(await title(side),/Left wing/);
  await select(side,"At CG");
  assert.match(await title(side),/No roll/);
  const curves=await lab("power");
  await key(curves.getByRole("slider"),"ArrowLeft",14);
  assert.equal(await curves.getByRole("slider").getAttribute("aria-valuetext"),"76 kt");
  assert.match(await title(curves),/Least power/);
  await fit(curves);

  const weight=await lab("moment");
  assert.match(await title(weight),/37.60 in.*forward/);
  await select(weight,"30 in");
  await key(weight.getByRole("slider",{name:"Starting CG"}),"End");
  await key(weight.getByRole("slider",{name:"Fuel burned"}),"End");
  assert.match(await title(weight),/50.00 in.*aft/);
  await fit(weight);

  const climb=await lab("gradient");
  await key(climb.getByRole("slider",{name:"Climb rate"}),"ArrowLeft");
  await key(climb.getByRole("slider",{name:"Groundspeed"}),"ArrowLeft",3);
  assert.match(await title(climb),/400 ft\/NM · 0 ft clearance/);
  const glide=await lab("glide");
  const wind=glide.getByRole("slider",{name:"Along-track wind"});
  const alt=glide.getByRole("slider",{name:"Height above fields"});
  await key(wind,"ArrowLeft",4);
  assert.match(await glide.getByRole("img").getAttribute("aria-label"),/200 ft, Short, Short/);
  assert.match(await title(glide),/^3.2 NM/);
  await key(alt,"ArrowLeft",2);
  assert.match(await title(glide),/^3.0 NM/);
  assert.match(await glide.locator(".expt-result").innerText(),/no height left/);
  await key(alt,"End");
  await key(wind,"End");
  assert.match(await title(glide),/^9.0 NM/);
  assert.match(await glide.locator(".expt-result").innerText(),/no height left/);
  await fit(glide);
},{widths:"320,1366"});
