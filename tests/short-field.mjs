import assert from "node:assert/strict";
import {shortField} from "../js/viz/perf.js";
import {diagramTest} from "./viz-driver.mjs";

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+" expected "+b);
const base={mode:"to",pa:3000,t:20,grass:false,wind:0,rwy:3000};
for(const bad of [{wind:-11},{t:-1},{t:41},{pa:8001},{pa:-1},{t:NaN},{mode:"other"}])
  assert.throws(()=>shortField({...base,...bad}),RangeError);

for(const [mode,pa,t,roll,total] of [
  ["to",0,0,860,1465],["to",3000,20,1310,2240],["to",8000,40,2450,4615],
  ["ld",0,0,545,1290],["ld",3000,20,655,1460],["ld",8000,40,840,1755],
  ["ld",2000,30,650,1455],["to",7000,10,1785,3170],
  ["to",3500,25,(1310+1410+1440+1550)/4,(2240+2420+2480+2685)/4]
]){
  const c=shortField({...base,mode,pa,t});
  near(c.roll,roll);near(c.total,total);near(c.margin,3000-total);
}
near(shortField({...base,wind:9}).total,2016);
near(shortField({...base,wind:-9}).total,3248);
let count=0;
for(const mode of ["to","ld"])for(let pa=0;pa<=8000;pa+=100)for(let t=0;t<=40;t++){
  let previous=Infinity;
  const still=shortField({...base,mode,pa,t});
  const chart=still.cells;
  assert.ok(still.roll>=Math.min(...chart.map(r=>r.roll))-1e-7&&still.roll<=Math.max(...chart.map(r=>r.roll))+1e-7);
  for(let wind=-10;wind<=30;wind++){
    const v={...base,mode,pa,t,wind};
    const a=shortField(v),g=shortField({...v,grass:true});
    const bump=a.roll*(mode==="to"?.15:.45);
    near(g.total-a.total,bump);
    near(g.roll-a.roll,bump);
    near(g.margin,3000-g.total);
    near(a.total,still.total*(1-wind/(wind<0?20:90)));
    assert.ok(a.total<previous&&a.roll>0&&a.roll<a.total&&g.total<8000);
    previous=a.total;
    for(const grass of [false,true]){
      const plain=grass?g:a;
      const up=shortField({...v,flapsUp:true,grass});
      const multiplier=mode==="ld"?1.35:1;
      near(up.roll,plain.roll*multiplier);
      near(up.total,plain.total*multiplier);
      near(up.margin,3000-plain.total*multiplier);
      assert.ok(up.total<8000);
    }
    count+=4;
  }
}
console.log(count,"wind, elevation, temperature, surface and flap selections");
await diagramTest(async({p,width,open,press,fit})=>{
  const f=await open("wx1/perf",".field-distance");
  const values=()=>f.locator(".pf-stats b").allTextContents();
  const wind=v=>f.locator("input[type=range]").nth(2).fill(String(v));
  const cone=()=>f.locator(".wind-cone g").first().evaluate(g=>g.transform.baseVal.getItem(1).angle);
  const obstacle=()=>f.locator(".field-obstacle>g").evaluate(g=>g.transform.baseVal.getItem(0).matrix.e);
  const sel=v=>press(f.locator('[data-v="'+v+'"]'));
  const check=async()=>{
    await fit(f);
    assert.ok(await f.evaluate(e=>e.querySelector(".pf-math").scrollWidth<=e.clientWidth));
    assert.ok(await f.locator("svg.full").evaluate(svg=>{
      const plane=svg.querySelector("image");
      const {x,y,width,height}=plane.getBBox();
      const tire=new DOMPoint(x+width*.361,y+height*.95).matrixTransform(plane.getScreenCTM());
      const mark=plane.parentElement.parentElement.previousElementSibling;
      const ref=new DOMPoint(mark.cx.baseVal.value,mark.cy.baseVal.value).matrixTransform(mark.getScreenCTM());
      if(Math.hypot(tire.x-ref.x,tire.y-ref.y)>1)return false;
      const b=svg.lastElementChild.getBBox();
      return b.x>=0&&b.x+b.width<=360&&b.y>=0&&b.y+b.height<=202;
    }),"distance profile fits at "+width);
  };
  assert.deepEqual(await values(),["1,900 ft","3,248 ft","-248 ft"]);
  await wind(0);
  assert.deepEqual(await values(),["1,310 ft","2,240 ft","760 ft"]);
  near(await cone(),90);
  near(await obstacle(),40+280*3000/5000);
  await wind(2);
  near(await cone(),90);
  await wind(15);
  near(await cone(),180);
  await wind(30);
  near(await cone(),180);
  await press(f.locator("summary"));
  await wind(9);
  near(await cone(),144);
  near(await obstacle(),208);
  assert.deepEqual(await values(),["1,179 ft","2,016 ft","984 ft"]);
  await press(f.locator(".pf-save"));
  await wind(-9);
  near(await cone(),36);
  assert.deepEqual(await values(),["1,900 ft","3,248 ft","-248 ft"]);
  assert.match(await f.locator(".pf-compare").textContent(),/1,232 ft farther/);
  assert.ok(await f.locator(".pf-short").count());
  await check();
  await sel("grass");
  for(const [j,v] of [8000,40,-10,1500].entries())await f.locator("input[type=range]").nth(j).fill(String(v));
  assert.deepEqual(await values(),["4,227 ft","7,474 ft","-5,974 ft"]);
  assert.match(await f.locator(".pf-note").textContent(),/ground roll exceeds/);
  await check();
  near(await obstacle(),40+280*1500/8000);
  await sel("ld");
  assert.equal(await f.locator(".field-obstacle").count(),0);
  assert.deepEqual(await values(),["1,827 ft","3,200 ft","-1,700 ft"]);
  await check();
  await f.locator("input[type=range]").first().fill("3500");
  await f.locator("input[type=range]").nth(1).fill("25");
  assert.equal(await f.locator(".pf-detail tbody tr").count(),4);
  await check();
  await press(f.locator(".pf-actions button").last());
  assert.deepEqual(await values(),["1,900 ft","3,248 ft","-248 ft"]);
  assert.equal(await f.locator(".pf-compare").isVisible(),false);
  assert.equal(await f.locator(".pf-detail tbody tr").count(),1);
  await check();
  const lesson=await open("gl5/perf",".field-distance");
  assert.equal(await lesson.locator("[data-v=up]").isVisible(),true);
  await press(lesson.locator(".pf-save"));
  await sel("up");
  assert.deepEqual(await values(),["885 ft","1,971 ft","-71 ft"]);
  assert.match(await lesson.locator(".pf-compare").innerText(),/511 ft farther.*full flaps/);
  assert.match(await lesson.locator(".stage").textContent(),/70 KIAS/);
  await press(lesson.locator("summary"));
  await lesson.locator(".pf-math p").first().waitFor();
  assert.match(await lesson.locator(".pf-detail").innerText(),/9 KIAS.*35%/);
  await fit(lesson);
  await sel("to");
  assert.equal(await lesson.locator("[data-v=up]").isVisible(),false);
  assert.equal((await values())[1],"2,240 ft");
  await sel("ld");
  assert.equal((await values())[1],"1,971 ft");
  await press(lesson.locator(".pf-actions button").last());
  assert.match(await lesson.locator(".stage").textContent(),/61 KIAS/);
  assert.deepEqual(await values(),["655 ft","1,460 ft","440 ft"]);
  await open("wx4/eff",".field-distance");
  await wind(18);
  await press(p.locator(".switch-lesson-view button").last());
  await press(p.locator(".switch-lesson-view button").first());
  assert.equal((await values())[1],"1,792 ft");
});
