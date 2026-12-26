import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
import { lessonReturn } from "../js/core/lesson-return.js";
import { flightLink } from "../radio/data/school.js";
import { AIRPORTS } from "../radio/data/airports.js";
import fields from "../landing/fields.js";

const paired=[
  ["sqf-inbound","gl4/entry ap7/entry"],
  ["sqf-pattern-first","gl4/legs ap7/ctaf rc1/tech"],
  ["municipal-arrival","gl4/tower ap7/twr gl10/classes"],
  ["municipal-departure","ap3/twy rc1/call"],
  ["sqr-holdshort-hs1","gl4/incursion ap3/hold ap3/hs"],
  ["county-go-around","fl4/exec"],
  ["high-mesa","fl8/xwind wx1/comp"],
  ["valley","fl8/normal"],
  ["harvest-field","fl5/what fl5/fwd em1/fly"],
  ["pine-hollow","fl8/short"],
  ["capstone","gl5/terms gl5/calc gl5/wbgraph gl5/shift gl5/effects gl5/da gl5/perf gl5/tochart gl5/runway gl8/metar gl8/brief gl7/cloud gl14/wind gl14/calc gl14/plan gl14/xc"]
];


for(const invalid of ["other/madeup","gl4/madeup","gl4/entry?bad","gl4/entry/","../../","https://example.org","//example.org","constructor/foo","gl4/entry#test","gl4%2Fentry",null]) {
  assert.equal(lessonReturn(invalid),null);
}
const root=new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await diagramTest(async({p,press,width})=>{
  await p.addInitScript(()=>localStorage.setItem("sqs.radio.v1",JSON.stringify({light:true,tail:"N172SP",mode:"practice",radioVolume:0,trafficVolume:0})));
  const back=p.locator("#fs-exit");
  const courses=p.locator("#landing-home");
  const page=key=>p.locator(`[data-lesson-page="${key}"]`);

  // Check the actual lesson footer, including secondary routes to each activity.
  // Exercise every unique Radio and Landing round trip on desktop, and a
  // representative flight and full landing review on touch devices.
  for(const [id,keys] of paired){
    const field=Object.values(fields.airports).find(f=>f.slug===id);
    const capstone=id==="capstone";
    const mission=!field&&!capstone&&flightLink(id,false);
    if(!field&&!capstone)assert.equal(mission?.id,id);
    for(const [i,key] of keys.split(" ").entries()){
      assert.ok(lessonReturn(key),key);
      const url=root+"/lesson/"+key;
      await p.goto(url);
      await page(key).waitFor();
      const extras=p.locator(".lesson-extras");
      const link=extras.locator(".course-practice");
      await link.waitFor({state:"attached"});
      assert.equal(await link.isVisible(),false,"Optional activity starts collapsed on "+key);
      await press(extras.locator("summary").first());
      await link.waitFor();
      const source="lesson="+encodeURIComponent(key);
      const dest=capstone?"/flight/trips/capstone":field?"/landing/"+id+"/?"+source:"/radio/?flight="+id+"&"+source;
      assert.equal(await link.evaluate(a=>a.href),root+dest,key);
      if(i || capstone || (width<=1024 && !["high-mesa","sqf-inbound"].includes(id)))continue;
      await press(link);
      if(mission){
        await back.waitFor();
        assert.match(await back.textContent(),/Lesson/);
        assert.equal(await p.locator(".fs-field-name").textContent(),"· "+AIRPORTS[mission.airportId].name);
        await p.waitForFunction(id=>JSON.parse(localStorage.getItem("sqs.radio.v1")).resume?.id===id,id);
        await press(back);
      }else{
        await p.locator(".sim[data-mode=ready] #fly").waitFor({timeout:15000});
        assert.equal(await p.locator("#phase").textContent(),field.name);
        assert.match(await courses.textContent(),/Lesson/);
        if(id==="high-mesa")await reviewLanding();
        else await press(courses);
      }
      await page(key).waitFor();
      assert.equal(p.url(),url+"/");
    }
  }
  await p.goto(root+"/radio/?flight=sqf-inbound&lesson=gl4%2Fbogus");
  await back.waitFor();
  assert.match(await back.textContent(),/Radio/);
  await p.goto(root+"/landing/high-mesa/?lesson=https://example.org");
  await courses.waitFor();
  assert.match(await courses.textContent(),/Courses/);

  async function reviewLanding(){
    await p.evaluate(()=>{
      const raf=requestAnimationFrame, queue=[];
      try {
        window.requestAnimationFrame=f=>queue.push(f);
        document.querySelector("#watch").click();
        const start=performance.now();
        for(let i=0;i<680 && queue.length && document.querySelector("#overlay").hidden;i++){
          for(const fn of queue.splice(0))fn(start+i*100);
        }
      }finally{
        window.requestAnimationFrame=raf;
        queue.forEach(fn=>requestAnimationFrame(fn));
      }
    });
    const actions=p.locator("#options");
    const lesson=actions.getByRole("button",{name:"Back to lesson"});
    await lesson.waitFor();
    assert.ok(await actions.evaluate(el=>el.scrollWidth<=el.clientWidth+1),"Review actions fit at "+width);
    await press(lesson);
  }
},{widths:"320,1280"});
