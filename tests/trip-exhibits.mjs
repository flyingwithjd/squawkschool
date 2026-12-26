// Browser coverage for diagrams that change with the route or the decision.
// Check each distinct exhibit and every chart orientation at both scales.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
import { trips } from "../js/core/trips/catalog.js";
import { investigations } from "../data/investigations.js";
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
const past=Date.now()-800000000;
const before=Object.fromEntries(trips.map(({id})=>[id,
  {v:1,seed:0,i:0,marks:[],started:past,due:past+10000,lastSeed:0,baseline:{notice:[1,1],decide:[1,1],verify:[1,1],compute:[1,1]}}]));
const checks=Object.fromEntries(Object.keys(investigations).map(id=>[id,{attempts:1,variant:0,due:past,stage:1}]));
await diagramTest(async({p,width,fit})=>{
  await p.addInitScript(([fieldTrips,skillChecks])=>{
    localStorage.setItem("ppg.v1",JSON.stringify({v:1,created:Date.now(),fieldTrips,skillChecks}));
  },[before,checks]);
  await p.goto(base+"/flight/trips");
  const root=p.locator(".trip-lab");
  await root.locator(".trip-cards").waitFor();
  await p.evaluate(()=>document.fonts.ready);
  await fit(root);
  const tabs=root.locator(".lab-tabs");
  assert.deepEqual(await tabs.locator(".lab-due").allTextContents(),[String(trips.length),String(Object.keys(checks).length)]);
  assert.ok(await tabs.locator("a").evaluateAll(links=>new Set(links.map(a=>a.offsetTop)).size===1),"Due labels wrap at "+width);
  const count=await root.evaluate(async r=>{
    const use=path=>import(new URL(path,location.origin).href);
    const [{trips,loadTrip},{picture,exhibit},{routeImage}]=await Promise.all([
      use("js/core/trips/catalog.js"),use("js/viz/trip-art.js"),use("js/viz/trip-chart.js")
    ]);
    const figures=new Map(),maps=new Map();
    for(const t of trips) {
      const make=await loadTrip(t.id);
      for(let n=0;n<6;n++) {
        const queue=[{}],seen=new Set();
        while(queue.length){
          const branch=queue.pop();
          const plan=make(n,branch);
          maps.set(t.id+"-"+n,exhibit(routeImage(plan.route,{position:"gate",phase:"Today"}),228));
          const append=spec=>{if(spec)figures.set(JSON.stringify(spec),picture(spec))};
          append(plan.end.picture);
          for(const q of plan.steps) {
            q.evidence.forEach(d=>append(d.picture));
            for(const o of q.options||[]) {
              if(!o.branch||branch[q.key])continue;
              const b={...branch,[q.key]:o.branch};
              const key=JSON.stringify(b,Object.keys(b).sort());
              if(!seen.has(key)){queue.push(b);seen.add(key)}
            }
          }
        }
      }
    }
    r.innerHTML='<div class="trip-stage"><div class="trip-evidence"></div></div>';
    const item=r.querySelector(".trip-evidence");
    item.innerHTML=[...maps,...figures].map(([key,svg])=>'<div class="trip-figure" data-k="'+encodeURIComponent(key)+'">'+svg+'</div>').join("");
    return [maps.size,figures.size];
  });
  assert.equal(count[0],trips.length*6);
  assert.ok(count[1]>=50);
  await fit(root);
  assert.ok(await root.locator(".trip-figure").evaluateAll(nodes=>nodes.every(n=>n.querySelector("svg")&&n.clientHeight>50)));
  console.log(count[0],"charts and",count[1],"distinct exhibits");
},{widths:"320,1140"});
