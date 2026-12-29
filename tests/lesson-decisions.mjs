// Aircraft-specific equipment can be more restrictive than the day VFR
// list. Keep the data and the answer synchronized across both lesson panes.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {CASES} from "../data/worked.js";
import {relative} from "../js/viz/bearing.js";
import {verdict} from "../js/viz/koel.js";
import {balanceChange} from "../js/viz/arm.js";
import {layerAt} from "../js/viz/efloor.js";
// Every possible arm and weight, including the two training examples.
// Cross-check displacement by computing the two complete loading states.
for(let arm=40;arm<=100;arm+=5)for(let weight=5;weight<=45;weight+=5){
  const {total,moment,delta,shift,before,cg:after}=balanceChange(arm,weight);
  const empty=1985;
  const cg=x=>(empty*42.3 + x*weight)/(empty+weight);
  assert.equal(total,empty+weight);
  assert.equal(moment,arm*weight);
  assert.equal(delta,arm*weight-weight*40);
  assert(Math.abs(shift-(cg(arm)-cg(40)))<1e-10);
  assert.equal(before,cg(40));assert.equal(after,cg(arm));
}
console.log("PASS · 117 bag loads compared with moment and CG from scratch");
for (const night of [false,true]) for (const east of [false,true]) {
  for (let alt=4400; alt<=5600; alt+=100) {
    const floor=east?4700:5200, r=layerAt(alt,east,night);
    assert.equal(r.agl,alt-4000);
    assert.equal(r.delta,alt-floor);
    assert.equal(r.weather,alt>floor?"E":"G");
    assert.equal(r.visibility,night || alt>floor ? 3:1);
    assert.equal(r.clear,!night && alt<=floor);
    assert.equal(r.student,night?5:3);
  }
}
const headings=["day","night","ifr","ifrNight"];
for(const [item,counts] of Object.entries({pos:"0101",land:"0000",ai:"0011",strobe:"1111",taxi:"0000",main:"1111",comm:"0011"})) {
  for(const [i,flight] of headings.entries()) {
    const expected=counts[i]==="1" ? "Required for this flight" : "More checks needed";
    assert.equal(verdict(flight,item)[0],expected);
    assert.equal(verdict(flight,item,false,true)[0],"Prohibited");
    if (item==="land") assert.equal(verdict(flight,item,true)[0],i%2 ? "Required for this flight":"More checks needed");
  }
}
const targets=[];
for(let i=0;i<4;++i) {
  const fixed=[];
  for(const side of [-1,1]) {
    const start=relative(i,side,0);
    const stop=relative(i,side,20);
    if(Math.abs(stop.bearing-start.bearing)<.001) {
      assert.ok(stop.distance<.45*start.distance);
      fixed.push(side);
    } else assert.ok(Math.abs(stop.cx-start.cx)>40);
    for(let s=0;s<20;s+=.25) {
      const q=relative(i,side,s);
      assert.ok(q.cx>40 && q.cx<560 && q.z>0);
    }
  }
  assert.equal(fixed.length,1);
  targets.push(fixed[0]<0?"Left":"Right");
}
console.log("PASS · equipment requirements and four traffic geometries");
// The two 12 kt examples use different headings but the same personal limit.
// Components also drive the accessible description, independent of zoom.
const runways=CASES["gl16/pave"].states;
assert.deepEqual(runways.map(({runway,wind,across,head,personal})=>[runway,wind,across,head,personal]),[
  [36,9,9,0,10], [36,12,12,0,10], [30,12,6,10,10]
]);
runways.forEach(({alt,across,head})=>{
  assert.ok(alt.includes(`Left crosswind ${across} knots. Headwind ${head} knots.`));
});
const crossing=CASES["gl16/sa"].states;
assert.deepEqual(crossing.map(s=>s.seconds),[80,60,30]);
assert.deepEqual(crossing.map(s=>s.nm-s.projected),[.5,0,-1]);
for(const {nm,gs,seconds,projected,alt} of crossing){
  assert.equal(gs*seconds/3600,nm);
  assert.equal(projected,gs/60);
  assert.ok(alt.includes(projected+" nautical miles"));
}
// Project 90 kt along an eastbound course past the fixed (75,20) alternate.
const trip=CASES["gl16/p5"].states;
assert.deepEqual(trip.map(s=>s.distance),[56,21,43]);
for(const {minutes,east,other,distance,alt} of trip){
  assert.equal(east,minutes*90/60);
  assert.deepEqual(other,[75,20]);
  assert.equal(distance,Math.round(Math.sqrt((75-east)**2+20**2)));
  assert.ok(alt.includes(distance+" nautical miles away"));
}
if (process.env.BROWSER) {
  const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
  const home=new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
  const b=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
    executablePath:process.env.CHROME_PATH || (process.platform==="darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome")
  });
  try {
    for (const [width,height] of [[320,640],[390,844],[768,1024],[1366,880]]) {
      const touch=width<1100, errors=[];
      const page=await b.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
      page.setDefaultTimeout(5000);
      page.on("pageerror",e=>errors.push(e.message));
      await page.addInitScript(()=>localStorage.setItem("sqs.access","1"));
      const tap=el=>touch ? el.tap() : el.click();
      const use=(selector)=>tap(page.locator(selector));
      const choose=(text)=>tap(page.locator(".inop-check .on").getByRole("button",{name:text,exact:true}));
      const out=page.locator(".inop-check .hv-out");
      await page.goto(home+"/lesson/gl2/koel");
      await page.locator(".ko-flights").waitFor();
      const art=page.locator(".ko-sketch");
      const ids=new Set();
      for(const [item,ref] of Object.entries({land:67,ai:68,comm:65,taxi:67,strobe:67,main:68,pos:67})){
        await page.locator(".ko-fault select").selectOption(item);
        ids.add(await art.getAttribute("aria-label"));
        const link=await page.locator(".ko-handbook").getAttribute("href");
        assert.equal(new URL(link).hash,"#page="+ref,item);
        assert.ok(link.includes("dcl-poh.pdf"));
        assert.ok(await art.evaluate(svg=>[...svg.querySelectorAll("text")].every(t=>{
          const b=t.getBoundingClientRect();
          return b.left>=svg.getBoundingClientRect().left-1&&b.right<=svg.getBoundingClientRect().right+1;
        })),item+" diagram");
      }
      assert.equal(ids.size,7);
      for(const [item,code,pdf] of [["ai","34-02-R",218],["comm","23-03-R",213]]){
        await page.locator(".ko-fault select").selectOption(item);
        await use(".ko-flights [data-v=day]");
        assert.ok((await page.locator(".ko-result").innerText()).includes(code));
        assert.equal(new URL(await page.locator(".ko-entry").getAttribute("href")).hash,"#page="+pdf);
        await use(".koel .btn");
        await choose("No");
        const evidence=page.locator('.inop-prompts > div:not([aria-hidden]) .evidence');
        assert.ok((await evidence.innerText()).includes(code));
        for(const response of ["No","No","No","Unsure","Yes"]){
          await choose(response);
          assert.match(await out.innerText(),/maintenance/);
          assert.equal(await page.locator(".inop-check .done").count(),0);
        }
        await use(".switch-lesson-view button:first-child");
        await use(".switch-lesson-view button:last-child");
        assert.ok((await evidence.innerText()).includes(code));
        await choose("No");
        assert.match(await out.innerText(),/Section 6/);
        await use(".switch-lesson-view button:first-child");
      }
      const resumed=await page.evaluate(async()=>{
        const {mount}=await import("/js/viz/inopflow.js");
        const host=document.createElement("div");
        const view=mount(host,{equipment:{selection:{item:"ai",flight:"night"}},
          resume:{name:"Standby attitude indicator · Night VFR",step:4}});
        const message=host.querySelector(".hv-out").textContent;
        view.destroy();
        return message;
      });
      assert.match(resumed,/Section 6/);
      await page.locator(".ko-fault select").selectOption("pos");
      await use(".ko-flights [data-v=ifr]");
      assert.match(await page.locator(".ko-result").innerText(),/day columns read zero/);
      assert.deepEqual(await page.locator(".ko-flights b").allTextContents(),["0","1","0","1"]);
      assert.ok(await page.locator(".koel .btn").isVisible());
      await page.locator(".ko-fault select").selectOption("ai");
      assert.match(await page.locator(".ko-result").innerText(),/both attitude indicators/);
      assert.ok(await page.locator(".koel .btn").isHidden());
      await use(".switch-lesson-view button:nth-child(2)");
      await choose("No"); await choose("No");
      assert.deepEqual(await page.locator(".inop-meter text").allTextContents().then(a=>a.filter(t=>["Design","List","Rules","ADs"].includes(t))),["Design","List","Rules","ADs"]);
      assert.match(await out.innerText(),/requires one/);
      await use(".switch-lesson-view button:first-child");
      await page.locator(".ko-fault select").selectOption("land");
      await use(".ko-flights [data-v=night]");
      const hire=page.locator(".ko-options input").first();
      await tap(hire);
      assert.match(await page.locator(".ko-result").innerText(),/for hire/i);
      await tap(hire);
      assert.ok(await page.locator(".koel .btn").isVisible());
      await use(".koel .btn");
      assert.match(await page.locator(".inop-intro").innerText(),/Landing light.*Night VFR.*0/);
      await choose("Unsure");
      assert.match(await out.innerText(),/certification basis/);
      const row=page.locator(".inop-check .on .hv-row");
      const measure=()=>row.evaluate(e=>e.getBoundingClientRect().top+scrollY);
      const y=await measure();
      await choose("No");
      assert(Math.abs(await measure()-y)<2, "the next step moved the answers");
      // Returning directly to pane 2 should keep both the selected item
      // and the decision. The first pane hasn't loaded yet on this visit.
      await choose("Unsure");
      await page.reload();
      await out.waitFor();
      assert.match(await page.locator(".inop-intro").innerText(),/Landing light.*Night VFR.*0/);
      assert.match(await out.innerText(),/supplements/);
      await use(".switch-lesson-view button:first-child");
      assert.equal(await page.locator(".ko-fault select").inputValue(),"land");
      await use(".switch-lesson-view button:last-child");
      assert.match(await out.innerText(),/supplements/);
      for(let i=1;i<4;++i) {
        assert(Math.abs(await measure()-y)<2, "the answer row moved on step "+(i+1));
        await choose("No");
      }
      assert.match(await out.innerText(),/no hazard/);
      await tap(page.locator(".inop-check").getByRole("button",{name:"Back"}));
      await choose("Yes");
      assert.match(await out.innerText(),/cannot use/);
      await use(".switch-lesson-view button:first-child");
      await tap(page.locator(".ko-options input").last());
      await use(".switch-lesson-view button:nth-child(2)");
      assert.match(await out.innerText(),/prohibits/);
      assert.equal(await page.locator(".inop-check .hv-step").count(),0);
      await page.goto(home+"/lesson/gl4/see");
      const screen=page.locator(".lookout"), time=screen.locator('input[type="range"]');
      const timer=screen.locator(".lookout-watch");
      await time.waitFor();
      for (const side of targets) {
        assert.equal(await time.inputValue(),"0");
        await tap(screen.locator(".lookout-step"));
        assert.equal(await time.inputValue(),"5");
        assert.match(await time.getAttribute("aria-valuetext"),/5\.0 seconds.*Left traffic.*Right traffic/);
        await time.press("End");
        assert.equal(await time.inputValue(),"20");
        await tap(screen.getByRole("button",{name:side,exact:true}));
        assert.match(await screen.locator(".explain").innerText(),/^Yes\./);
        await tap(screen.getByRole("button",{name:"New view"}));
      }
      await page.emulateMedia({reducedMotion:"no-preference"});
      await screen.evaluate(el=>el.scrollIntoView({block:"center"}));
      await tap(timer);
      await page.waitForFunction(()=>+document.querySelector(".lookout input")?.value>0);
      await tap(timer);
      const t=await time.inputValue();
      await page.waitForTimeout(150);
      assert.equal(await time.inputValue(),t);
      assert.ok(+t<20);
      await page.goto(home+"/lesson/gl5/terms");
      const bag=page.locator(".bag-arm");
      const move=bag.getByRole("slider",{name:"Arm"});
      await move.waitFor();
      assert.match(await bag.innerText(),/600 lb-in/);
      const x0=await bag.locator("svg g").last().evaluate(g=>g.getBoundingClientRect().x);
      await move.press("ArrowRight");
      await move.press("ArrowRight");
      assert.equal(await move.inputValue(),"50");
      assert.match(await bag.innerText(),/0\.075 in aft/);
      assert.equal(await bag.locator(".balance-detail strong").innerText(),"42.283 → 42.358 in");
      await move.press("End");
      assert.equal(await move.inputValue(),"100");
      assert.match(await bag.innerText(),/1,500 lb-in[\s\S]*adds 900 lb-in[\s\S]*0.45 in aft/);
      const plane=await bag.locator("svg image").boundingBox();
      const x1=await bag.locator("svg g").last().evaluate(g=>g.getBoundingClientRect().x);
      assert(Math.abs((x1-x0) - plane.width/6)<1);
      await bag.getByRole("slider",{name:"Bag"}).press("ArrowRight");
      assert.match(await bag.innerText(),/20 lb × 100 in = 2,000 lb-in/);
      const track=bag.locator(".balance-detail");
      assert.equal(await track.locator("strong").innerText(),"42.277 → 42.876 in");
      await bag.getByRole("slider",{name:"Bag"}).press("End");
      const shift=await track.locator("line").evaluate(e=>e.x2.baseVal.value-e.x1.baseVal.value);
      assert.ok(Math.abs(shift-122*(45*60/2030))<.001);
      const errs=await bag.locator("svg").evaluateAll(list=>list.flatMap(s=>{
        const a=s.getBoundingClientRect();
        return [...s.querySelectorAll("text")].filter(t=>{
          const b=t.getBoundingClientRect();
          return b.left<a.left-1 || b.right>a.right+1 || b.bottom>a.bottom+1 || b.top<a.top-1;
        }).map(t=>t.textContent);
      }));
      assert.deepEqual(errs,[]);
      await page.goto(home+"/lesson/gl10/eg");
      const layers=page.locator(".efloor"), dial=layers.locator("input");
      const rule=layers.locator(".ef-rule"), label=layers.locator("svg");
      await dial.waitFor();
      assert.match(await label.getAttribute("aria-label"),/West at 4,900\sft MSL/);
      assert.match(await rule.innerText(),/Class G by day requires 1 SM/);
      await tap(layers.getByRole("button",{name:"East"}));
      assert.match(await rule.innerText(),/Class E by day requires 3 SM/);
      await dial.press("ArrowLeft");
      await dial.press("ArrowLeft");
      assert.match(await rule.innerText(),/exact base[\s\S]*Class G by day requires 1 SM/);
      await tap(layers.getByRole("button",{name:"Night"}));
      assert.match(await rule.innerText(),/Class G at night requires 3 SM[\s\S]*at least 5 SM/);
      await dial.press("ArrowRight");
      assert.match(await rule.innerText(),/Class E at night/);
      const metrics=await layers.evaluate(host=>{
        const alt=host.querySelector("input"), el=host.querySelector("svg");
        const positions=[];
        for(let h=4400; h<=5600; h+=100) {
          alt.value=h;
          alt.dispatchEvent(new Event("input",{bubbles:true}));
          const r=el.querySelector("g").getBoundingClientRect();
          const frame=el.getBoundingClientRect();
          const errors=[...el.querySelectorAll("text")].filter(n=>{
            const a=n.getBoundingClientRect();
            return a.left<frame.left || a.right>frame.right ||
              a.left<r.right && a.right>r.left && a.top<r.bottom && a.bottom>r.top;
          }).map(n=>n.textContent);
          positions.push([h, r.top, errors]);
        }
        return positions;
      });
      for(const [i,row] of metrics.entries()){
        assert.deepEqual(row[2],[],JSON.stringify(row));
        if(i)assert(metrics[i-1][1]>row[1]);
      }
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      assert.deepEqual(errors,[]);
      console.log(width+"px equipment, deferral, bearing, stepped and continuous playback, weight and balance, airspace floors OK");
      await page.close();
    }
  } finally { await b.close(); }
}
