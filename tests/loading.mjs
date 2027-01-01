import assert from "node:assert/strict";
import {createRequire} from "node:module";
globalThis.window={addEventListener(){},matchMedia(){return {matches:false}}};
const {loads,loading,maxBurn}=await import("../js/viz/weight.js");
const {totals,forwardEdge,seatCases}=await import("../js/viz/loadgraph.js");
assert.equal(forwardEdge[12][0],85.5);
assert.equal(forwardEdge[24][0],104.55);
const snap={front:340,rear:170,bagA:60,fuel:40};
assert.equal(totals(snap).index,104.81);
for (const [load,failure,weight,limit,cg] of [
  [seatCases.pair,"forward",2360,39.1,38.76],
  [seatCases.back,"aft",2546,47.3,47.66]
]){
  const d=totals(load);
  assert.equal(d.warning,failure);
  assert.equal(d.w,weight);
  assert.equal(+d.cg.toFixed(2),cg);
  const aligned=totals({...load,frontArm:37});
  assert.equal(aligned.w,d.w);
  assert.equal(aligned.warning,"");
  assert.ok((d.cg-limit)*(aligned.cg-limit)<0);
  assert.ok(Math.abs((aligned.index-d.index)*1000-load.front*(37-load.frontArm))<1e-8);
}
assert.equal(totals({...snap,rear:0,bagA:0}).index,86.7);
for(const w of [0,5,90,120]){
  const moved=totals({...snap,front:340-w,bagA:w});
  assert.equal(moved.w,2392);
  assert.ok(Math.abs(moved.index-(99.11+w*(95-37)/1000))<.00001);
}
const top=totals({front:400,rear:400,bagA:120,fuel:53});
assert.equal(top.warning,"heavy");
assert.equal(top.w,2880);
assert.equal(top.index,133.264);

const base=loads.sample;
const r=loading(base);
assert.deepEqual([r.ramp.w,r.ramp.m,r.takeoff.w,r.takeoff.m],[2558,113210,2550,112826]);
assert.equal(r.takeoff.cg.toFixed(1),"44.2");
assert.equal(r.normal,true);
assert.equal(r.utility,false);
assert.equal(loading(loads.heavy).normal,false);
assert.equal(loading({...loads.heavy,bagA:56}).normal,true);
assert.equal(loading(loads.trip).landing.w,2406);
assert.equal(loading(loads.trip).landing.m,105914);
assert.equal(loading(loads.utility).utility,false);
// A small taxi allowance can put the aircraft over takeoff weight despite
// a legal ramp weight and a CG well inside the envelope at 2,200 lb.
const nearLimit={...loads.utility,bagA:0,front:355,taxiLb:4};
const takeoffOnly=loading(nearLimit);
assert.equal(takeoffOnly.ramp.w,2207);
assert.equal(takeoffOnly.normal,true);
assert.equal(takeoffOnly.utility,false);
assert.equal(takeoffOnly.takeoff.utility,"heavy");
assert.match(takeoffOnly.utilIssue,/Takeoff weight is 3 lb over the 2,200 lb/);
assert.equal(loading({...nearLimit,front:352}).utility,true);
assert.match(loading({...nearLimit,front:357}).utilIssue,/Ramp weight is 1 lb over/);
assert.equal(loading({...loads.utility,bagA:0}).utility,true);
assert.equal(loading({...loads.utility,bagA:0,rear:1}).utility,false);
assert.equal(loading({...loads.utility,bagA:0,bagB:1}).utility,false);
assert.equal(loading({...loads.utility,bagA:75,bagB:46}).normal,false);
assert.equal(loading({...loads.utility,bagA:74,bagB:46}).normal,true);
for(const bad of [{empty:0},{index:NaN},{front:0},{empty:Infinity},{index:Infinity},{empty:-500},{index:0},{bagA:-1},{burn:31,fuel:31},{fuel:54},{fuel:0},{fuel:1}]){
  const d=loading({...base,...bad});assert.ok(d.error);assert.equal(d.takeoff,undefined);
}
for(const [w,fwd,aft,which] of [[1950,35,40.5,"utility"],[2110,36.6,40.5,"utility"],[2200,37.5,40.5,"utility"],[2400,39.5,47.3,"normal"],[2550,41,47.3,"normal"]]){
  const front=w===1950?240:300, fuel=w===1950?20:35;
  const v={...base,front,fuel,rear:0,bagA:0,empty:w+8-front-fuel*6};
  for(const [target,ok] of [[fwd,true],[fwd-.01,false],[aft,true],[aft+.01,false]]){
    const index=(target*w-front*37-(fuel*6-8)*48)/1000;
    assert.equal(loading({...v,index})[which],ok,`${w} lb at ${target} in`);
  }
  const over=loading({...v,index:(w*((fwd+aft)/2)-front*37-(fuel*6-8)*48)/1000,front:front+1});
  if(w===2550||w===2200)assert.equal(over[which],false);
}
// An eight-pound allowance is not eight pounds burned. Exercise all supported
// occupant arms and allowance settings and compare the phase totals directly.
for (let taxiLb=0;taxiLb<=12;taxiLb++){
  for(let frontArm=34;frontArm<=46;frontArm++){
    const v={...base,taxiLb,frontArm};
    const d=loading(v);
    assert.equal(d.normal,taxiLb>=8);
    assert.equal(d.ramp.w,2558);
    assert.equal(d.takeoff.w,2558-taxiLb);
    assert.equal(d.takeoff.m,113210+340*(frontArm-37)-48*taxiLb);
    assert.ok(!d.issues.join("").includes("Ramp"));
    const m=maxBurn(v.fuel,taxiLb);
    assert.ok(loading({...v,burn:m+1}).error);
    assert.equal(loading({...v,burn:m}).remaining,(210-taxiLb)%6/6);
  }
}
for(const edit of [{frontArm:33},{frontArm:47},{frontArm:NaN},{taxiLb:-1},{taxiLb:13},{taxiLb:Infinity}])
  assert.ok(loading({...base,...edit}).error);
assert.match(loading({...base,bagA:58,taxiLb:11}).issues.join(" "),/^Ramp weight[^.]+\.$/);
const before={...loads.utility,empty:1500,index:49.525,front:150,bagA:0,fuel:48,burn:0};
assert.equal(loading(before).utility,true);
const low=loading({...before,burn:30});
assert.equal(low.landing.normal,"forward");
assert.ok(!low.utility&&!low.normal);
let tries=0;
for(let fuel=2;fuel<=53;fuel++){
  assert.equal(maxBurn(fuel),fuel-2);
  assert.ok(loading({...base,fuel,burn:maxBurn(fuel)+1}).error);
  for(let burn=0;burn<=maxBurn(fuel);burn++){
    const {remaining,landing,takeoff}=loading({...base,fuel,burn});
    assert.ok(remaining>=0 && landing.w>=base.empty);
    assert.equal(landing.w+6*burn,takeoff.w);
    assert.equal(landing.m+6*48*burn,takeoff.m);
    tries++;
  }
}
console.log("PASS limits, landing-only exclusion, worksheet and",tries,"fuel combinations");
if (process.env.BROWSER) {
  const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
  const browser=process.env.WEBKIT ? await webkit.launch():await chromium.launch({
    executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")
  });
  try {
    for(const width of (process.env.WIDTHS||"320,360,390,440,460,540,768,810,1024,1366").split(",").map(Number)){
      const touch=width<1200, height=width<370?640:width<720?844:width<900?1024:820;
      const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
      const errors=[];
      p.setDefaultTimeout(8000);p.on("pageerror",e=>errors.push(e.message));
      await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
      await p.goto(new URL(process.env.BASE||"http://127.0.0.1:8765").origin+"/lesson/gl5/calc");
      const panel=p.locator(".viz.wb-lab");
      const press=selector=>touch?panel.locator(selector).tap():panel.locator(selector).click();
      await panel.waitFor();await p.evaluate(()=>document.fonts.ready);
      const sketch=panel.locator(".wb-cabin");
      const cue=panel.locator(".wb-cue");
      assert.match(await cue.innerText(),/At the takeoff weight limit/);
      const scale=await panel.locator(".stage svg text").allTextContents();
      for(const value of ["2,550","2,200"])assert.equal(scale.filter(label=>label===value).length,1);
      const active=()=>sketch.getAttribute("aria-label");
      assert.match(await active(),/Front.*340 pounds at 37 inches.*12580/);
      await panel.getByRole("slider",{name:"Rear seats"}).focus();
      assert.match(await active(),/Rear.*310 pounds at 73 inches.*22630/);
      await panel.getByRole("slider",{name:"Bag B"}).focus();
      assert.match(await active(),/Bag B.*0 pounds at 123 inches.*0/);
      await press("summary");
      await panel.getByRole("slider",{name:"Start + taxi"}).fill("4");
      assert.match(await active(),/taxi.*-4 pounds at 48 inches.*-192/);
      assert.match(await cue.innerText(),/Takeoff · 4 lb over/);
      assert.match(await panel.locator(".wb-result p").innerText(),/Takeoff weight is 4 lb/);
      assert.match(await panel.locator(".wb-points b").first().innerText(),/2,554 lb/);
      await panel.getByRole("slider",{name:"Front arm"}).fill("46");
      assert.match(await panel.locator(".wb-points b").first().innerText(),/45.45 in/);
      assert.match(await active(),/Front.*340 pounds at 46 inches.*15640/);
      await press('[data-v="heavy"]');
      assert.match(await active(),/Bag A.*76 pounds at 95 inches.*7220/);
      assert.equal(await panel.getByRole("slider",{name:"Front arm"}).inputValue(),"37");
      assert.match(await panel.locator(".wb-result p").innerText(),/20 lb/);
      assert.match(await cue.innerText(),/Ramp · 20 lb over/);
      assert.equal(await cue.getAttribute("data-tone"),"warning");
      await press('[data-v="trip"]');
      assert.match(await active(),/In flight|Fuel burned.*-144 pounds at 48 inches.*-6912/);
      assert.match(await panel.locator(".wb-result h3").innerText(),/forward/);
      assert.match(await cue.innerText(),/CG moves 0\.2\d in forward/);
      assert.equal(await cue.getAttribute("data-tone"),"normal");
      const range=panel.locator('input[type="range"]');
      await range.nth(4).fill("5");
      assert.equal(await range.nth(5).inputValue(),"3");
      await range.nth(4).fill("0");
      assert.equal(await range.nth(5).isDisabled(),true);
      assert.equal(await panel.locator(".wbtable tr").count(),0);
      assert.match(await cue.innerText(),/Check the inputs/);
      await press('[data-v="utility"]');
      assert.equal(await range.nth(5).inputValue(),"16");
      await range.nth(2).fill("0");
      assert.match(await panel.locator(".wb-result h3").innerText(),/Fits the utility/);
      await panel.locator('input[type="number"]').first().fill("");
      assert.equal(await panel.locator(".wb-points b").first().textContent(),"—");
      const issues=await panel.evaluate(el=>{
        const issues=[];
        function check(){
          for(const x of [el,...el.querySelectorAll("*")]){
            if (x.clientWidth && (x.scrollWidth>x.clientWidth+2 || x.tagName==="BUTTON"&&(x.scrollHeight>x.clientHeight+1||x.clientHeight<42))) issues.push([x.tagName,x.className,x.clientWidth,x.scrollWidth]);
          }
          for(const svg of el.querySelectorAll("svg")){
            const wrap=svg.getBoundingClientRect();
            for(const t of svg.querySelectorAll("text,circle")){
              const box=t.getBoundingClientRect();
              if (box.right>wrap.right+1||box.left<wrap.left-1||box.bottom>wrap.bottom+1||box.top<wrap.top-1) issues.push(["clip",t.textContent]);
            }
          }
          if (el.textContent.match(/Infinity|NaN/))issues.push("invalid");
        }
        check();
        const set=(i,value)=>{i.value=value;i.dispatchEvent(new Event("input"))};
        for(const opt of el.querySelectorAll(".wb-options .chips button")){
          opt.click();check();
          const [weight,m]=el.querySelectorAll('input[type="number"]');
          for (const w of [1500,2200]) for(const i of [45,110]){
            set(weight,w);set(m,i);check();
          }
        }
        return issues.slice(0,8);
      });
      assert.deepEqual(issues,[],"width "+width+" "+JSON.stringify(issues));
      await p.goto(new URL(process.env.BASE||"http://127.0.0.1:8765").origin+"/lesson/gl5/wbgraph");
      const flow=p.locator(".viz.wbg");
      await flow.locator(".wb-trace b").waitFor();
      assert.equal(await flow.locator(".wb-trace b").innerText(),"11.52");
      const chartIssues=await flow.evaluate(el=>{
        const issues=[],controls=el.querySelector(".ctrl");
        const toggle=getComputedStyle(el.querySelector(".wb-steps")).display!=="none";
        const go=()=>{
          for(const x of [el,...el.querySelectorAll("*")]){
            if (x.clientWidth && (x.scrollWidth>x.clientWidth+2 || x.tagName==="BUTTON"&&(x.scrollHeight>x.clientHeight+1||x.clientHeight<42))) issues.push([x.tagName,x.className,x.clientWidth,x.scrollWidth]);
          }
          const svg=el.querySelector("svg"),wrap=svg.getBoundingClientRect(),rects=[];
          for(const text of svg.querySelectorAll("text")){
            const a=text.getBoundingClientRect();
            if(a.right>wrap.right+1||a.left<wrap.left-1||a.bottom>wrap.bottom+1||a.top<wrap.top-1)issues.push(["clip",text.textContent]);
            if(rects.some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))issues.push(["collision",text.textContent]);
            rects.push(a);
          }
          const pts=svg.querySelectorAll("circle");
          if(pts.length!==(toggle?2:4))issues.push(["markers",pts.length]);
          for(const marker of pts){
            const a=marker.getBoundingClientRect();
            if(a.right>wrap.right+1||a.left<wrap.left-1||a.bottom>wrap.bottom+1||a.top<wrap.top-1)issues.push(["point",a.top,a.left]);
          }
          if(el.textContent.match(/Infinity|NaN/))issues.push("invalid answer");
        };
        for(const station of controls.querySelectorAll(".chips button")){
          station.click();
          const active=controls.querySelectorAll(".slider:not([hidden]) input");
          if(active.length!==(station.dataset.v==="front"?2:1))throw Error("stations");
          const range=active[0];
          for(const n of [range.min,range.max]){
            range.value=n;
            range.dispatchEvent(new Event("input"));
            if(toggle)for(const mode of el.querySelectorAll(".wb-steps button")){mode.click();go()}
            else go();
          }
        }
        if(!el.querySelector(".wb-trace").textContent.includes("133.264"))issues.push(["lost adjustments"]);
        controls.querySelector(":scope>button").click();
        if(el.querySelector(".wb-trace b").textContent!=="11.52")issues.push(["reset"]);
        for(const [index,why,initial,ok] of [[0,"forward","38.76","39.26"],[1,"aft","47.66","47.13"]]){
          controls.querySelectorAll(".wb-cases button")[index].click();
          const result=el.querySelector(".wb-trace p:last-child");
          const arm=el.querySelector('input[aria-label="Front arm"]');
          if(!arm.clientWidth || !result.textContent.includes(why) || !result.textContent.includes(initial) || !el.querySelector(".wb-limits").clientWidth)issues.push(["load",result.textContent]);
          go();
          for(const a of [34,39,46,37]){
            arm.value=a;
            arm.dispatchEvent(new Event("input"));
            if(toggle)for(const mode of el.querySelectorAll(".wb-steps button")){mode.click();go()}
            else go();
          }
          if(result.dataset.warn!=="false" || !result.textContent.includes(ok))issues.push(["seat",result.textContent]);
        }
        return issues.slice(0,8);
      });
      assert.deepEqual(chartIssues,[],"graph "+width+" "+JSON.stringify(chartIssues));

      assert.deepEqual(errors,[]);
      await p.close();console.log(width,"presets, adjustment, reset, worksheet and plot");
    }
  }finally{await browser.close()}
}
