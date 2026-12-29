// A change in elevation must move the MSL result without moving the trace.
// Fog mechanisms and wind direction remain distinguishable without animation.
import assert from "node:assert/strict";
import {estimate} from "../js/viz/cloudbase.js";
import {valleyStrip} from "../js/viz/weather-art.js";

// The first projected dash is nearest. Pavement references shrink together,
// and the end facing the pilot across the pavement is red when lit.
for(const [x,top,end,width] of [[180,177,222,58],[185,185,225,58],[162,176,208,106]]){
  const drawing=valleyStrip(x,top,end,true,width);
  const dashes=drawing.match(/d="([^"]*ZM[^"]*)"/)[1].split("Z").filter(Boolean);
  assert.equal(dashes.length,12);
  let lastLength=Infinity, lastWidth=Infinity;
  for(const dash of dashes){
    const [a,b,c]=dash.slice(1).split("L").map(pair=>pair.split(" ").map(Number));
    const h=b[1]-c[1],w=b[0]-a[0];
    assert.ok(h>0&&h<lastLength&&w>0&&w<lastWidth);
    assert.equal((a[0]+b[0])/2,x);
    lastLength=h;lastWidth=w;
  }
  assert.equal((drawing.match(/fill="#ff9382"/g)||[]).length,6);
}

// Verify every reachable pair, including off-scale convergence. Check
// the two slopes against each other rather than trusting the readout.
let states=0;
for(const [unit,min,max,low,high] of [["f",30,105,20,100],["c",0,40,-10,40]]){
  for(let t=min;t<=max;t++) for(let d=low;d<=Math.min(t,high);d++){
    const {k,height,endTemp,endDew}=estimate(unit,t,d);
    assert.equal(Math.abs(endTemp-endDew)<1e-6,k<=12);
    assert.ok(endTemp>=endDew-1e-6 && endTemp<=t && endDew<=d);
    if(unit==="c")assert.equal(height,400*(t-d));
    else assert.ok(Math.abs(height-(t-d)*1000/4.4)<=50.000001);
    states++;
  }
}
console.log(states,"cloud-base states verified");
import { diagramTest } from "./viz-driver.mjs";

await diagramTest(async ({open,press,fit})=>{
  const base=await open("gl7/moist","figure.cloud-base");
  const input=(i,n)=>base.locator("input[type=range]").nth(i).fill(String(n));
  const chart=()=>base.locator("svg").innerHTML();
  const text=()=>base.locator(".explain").innerText();
  // The first view must show the temperatures in the reading before any input.
  const inputs=()=>base.locator("input[type=range]").evaluateAll(sliders=>sliders.map(s=>Number(s.value)));
  assert.deepEqual(await inputs(),[61,72,1300]);
  assert.match(await text(),/2,500 ft AGL.*3,800 ft MSL/s);
  const first=await chart();
  const ticks=()=>base.locator("svg text").evaluateAll(nodes=>nodes.map(n=>n.textContent).filter(t=>t.includes("°")));
  const startDots=()=>base.locator("svg path[stroke-width='2.5']").evaluateAll(lines=>lines.map(l=>l.getPointAtLength(0).x));
  assert.deepEqual(await ticks(),["40 °F","50 °F","60 °F","70 °F","80 °F"]);
  const [gold,blue]=await startDots();
  await input(1,73);
  const [warmer,fixed]=await startDots();
  assert.ok(warmer>gold && fixed===blue);
  await input(1,72);
  await press(base.locator("[data-v=c]"));
  assert.deepEqual(await inputs(),[16,24,1300]);
  assert.deepEqual(await ticks(),["10 °C","15 °C","20 °C","25 °C","30 °C"]);
  assert.match(await text(),/3,200 ft AGL.*4,500 ft MSL/s);
  await input(0,18);
  assert.match(await text(),/2,400 ft AGL.*3,700 ft MSL/s);
  await input(0,16);
  await press(base.locator("[data-v=f]"));
  assert.equal(await chart(),first);
  await input(2,5400);
  assert.equal(await chart(),first);
  assert.match(await text(),/7,900 ft MSL/);
  for(const [temp,dew] of [[30,20],[105,20],[30,100],[105,100],[100,99],[85,71],[90,38],[90,37],[72,61]]) {
    await input(1,temp);
    await input(0,dew);
    const moisture=Math.min(temp,dew);
    assert.equal(Number(await base.locator("input").first().inputValue()),moisture);
    const spread=temp-moisture;
    const result=await text();
    assert.doesNotMatch(result,/likely|NaN|Infinity/);
    if(spread===0) assert.match(result,/Saturated at the surface/);
    else assert.ok(result.includes((Math.round(spread/4.4*10)*100).toLocaleString("en-US")+" ft AGL"),result);
    if(spread>52.8) assert.match(await chart(),/Above 12,000/);
    const ends=await base.locator("svg path[stroke-width='2.5']").evaluateAll(lines=>lines.map(e=>{
      const pt=e.getPointAtLength(e.getTotalLength());
      return [pt.x,pt.y];
    }));
    assert.equal(ends.length,2);
    assert.ok(ends.every(([x,y])=>x>=59 && x<=331 && y>=67 && y<=217));
    assert.equal(Math.abs(ends[0][0]-ends[1][0])<.01,spread<=52.8);
    await fit(base,39.99);
  }

  await press(base.locator("[data-v=c]"));
  assert.match(await text(),/8 °C spread × 400.*3,200 ft.*8,600 ft MSL/);
  for(const [t,d] of [[0,-10],[0,0],[40,-10],[40,40],[40,10],[30,28],[18,13]]){
    await input(1,t); await input(0,d);
    if(t!==d) assert.ok((await text()).includes(((t-d)*400).toLocaleString("en-US")+" ft AGL"));
    else assert.match(await text(),/Saturated at the surface/);
    await fit(base,39.99);
  }
  await press(base.locator("[data-v=f]"));
  assert.match(await text(),/2,500 ft AGL.*7,900 ft MSL/s);
  await press(base.locator("[data-v=c]"));
  assert.match(await text(),/2,000 ft AGL.*7,400 ft MSL/s);
  const fog=await open("gl7/fog","figure.fogt");
  const choose=async (root,id)=>{
    const b=root.locator(`button[data-v="${id}"]`);
    await press(b);
    assert.equal(await b.getAttribute("aria-pressed"),"true");
    await fit(root,39.99);
    assert.doesNotMatch(await root.locator("svg").innerHTML(),/NaN|undefined/);
  };
  for(const [key,term] of [["rad","Radiation"],["adv","Advection"],["up","Upslope"],["rain","Frontal"],["steam","Steam"],["ice","freezing"]]) {
    await choose(fog,key);
    assert.ok((await fog.locator("svg").getAttribute("aria-label")).includes(term));
  }
  assert.match(await fog.locator(".explain").innerText(),/FZFG/);
  assert.match(await fog.locator("svg").textContent(),/Ice crystals.*Liquid drops/);
  const wind=await open("gl7/local","figure.local-wind");
  for(const [key,direction] of [["valley","upslope"],["night","downslope"],["day","upslope"],["coast","onshore"]]) {
    await choose(wind,key);
    assert.ok((await wind.locator("h3").innerText()).includes(direction));
    if(key!=="coast"){
      const directions=await wind.locator("svg .stream").evaluateAll(paths=>paths.map(p=>{
        const head=p.getPointAtLength(0), tail=p.getPointAtLength(p.getTotalLength());
        return Math.sign(tail.y-head.y);
      }));
      assert.deepEqual(directions,key==="night"?[1,1,-1]:[-1,-1,1]);
    }
  }
  for(const [key,direction] of [["day","onshore"],["night","offshore"],["ridge","east"],["east","west"],["coast","offshore"]]) {
    await choose(wind,key);
    assert.ok((await wind.locator("h3").innerText()).includes(direction));
    const reversed=await wind.locator("svg [data-at]").first().evaluate(e=>e.getCTM().a<0);
    assert.equal(reversed,["night","coast","east"].includes(key),key);
  }
});
