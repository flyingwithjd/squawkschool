import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { oxygenRule, spo2, nextRow } from "../js/viz/hypoxia.js";
import { QUESTIONS } from "../data/index.js";
for (const a of [5000,10000,12500,12501,13000,14000,14001,15000,15001,15500]) {
  for (const m of [1,20,30,31,40,60]){
    const r=oxygenRule(a,m);
    assert.equal(r.occupants,a>15000);
    assert.equal(r.use,a<=12500?0:a<=14000?Math.max(m-30,0):m);
  }
}
for(const [a,v] of [[0,96],[5000,94],[10000,90],[15000,70],[20000,62],[20001,null]])assert.equal(spo2(a),v);
for(const a of [13000,18000,20000,25000,45000])assert.equal(nextRow(a),null);
assert.deepEqual(nextRow(19000),{at:20000,time:"5–12 min",aim:true});
assert.deepEqual(nextRow(20500),{at:22000,time:"5–10 min",aim:false});
assert.deepEqual(nextRow(44500),{at:45000,time:"9–15 s",aim:false});
assert(!/paper bag/i.test(JSON.stringify(QUESTIONS)));
if (!process.env.BROWSER) {
  console.log("Cabin pressure altitude, exposure time and physiology table passed.");
} else {
  const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
  const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
  const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
    executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")
  });
  try {
    for (const [width,height] of [[320,640],[390,844],[768,1024],[1366,890]]) {
      const errors=[];
      const p=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,reducedMotion:"reduce"});
      p.setDefaultTimeout(6000);
      p.on("pageerror",e=>errors.push(e.message));
      await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
      for(const route of ["gl2/oxygen","gl17/hyp"]){
        await p.goto(base+"/lesson/"+route);
        const viz=p.locator(route==="gl17/hyp"?".cabin-oxygen:has(.oxygen-samples)":".cabin-oxygen:has(.oxygen-picker)");
        await viz.waitFor();
        await p.evaluate(()=>document.fonts.ready);
        const error=await viz.evaluate(el=>{
          const one=s=>el.querySelector(s), set=(input,n)=>{
            input.value=n;
            input.dispatchEvent(new Event("input",{bubbles:true}));
          };
          const [height,duration]=el.querySelectorAll("input");
          const pos=height.getBoundingClientRect().top+scrollY;
          const picker=one("select");
          for(const [a,time,needed] of [[12500,60,0],[13000,30,0],[13000,31,1],[14000,40,10],[14500,10,10],[15000,15,15],[15500,20,20],[45000,40,40]]){
            set(height,a); set(duration,time);
            const width=parseFloat(one(".oxygen-span").style.width);
            if(Math.abs(width-100*needed/time)>.01) return "duration";
            const scale=one(".oxygen-track").getBoundingClientRect();
            const gold=one(".oxygen-span").getBoundingClientRect();
            if(Math.abs(gold.right-scale.left-scale.width*time/60)>1||
               Math.abs(gold.width-scale.width*needed/60)>1)return "fixed hour scale";
            if(one(".oxygen-track").classList.contains("timed")!==(a>12500&&a<=14000))return "30-minute mark";
            if(one(".oxygen-why").textContent.includes("every occupant")!==(a>15000))return "occupants";
            if(Math.abs(height.getBoundingClientRect().top+scrollY-pos)>1)return "slider moved";
            const traces=new Set();
            for(const choice of picker?.options||[null]) {
              if(choice){
                picker.value=choice.value;
                picker.dispatchEvent(new Event("change",{bubbles:true}));
                const heading=one(".oxygen-hint strong").textContent;
                traces.add(one(".oxygen-trace").innerHTML);
                if(choice.value!=="air"&&heading.includes("%"))return "predicted saturation";
                if(heading.includes("cannula limit")!==(a>18000&&["pulse","cannula"].includes(choice.value)))return "cannula";
              }
              if(el.scrollWidth>el.clientWidth+1||document.documentElement.scrollWidth>innerWidth)return "width";
              if(one(".stage").scrollHeight>one(".stage").clientHeight+1)return "height";
            }
            if(picker&&traces.size!==picker.options.length)return "duplicate devices";
          }
          return null;
        });
        assert.equal(error,null,width+" "+route+" "+error);
      }
      await p.goto(base+"/lesson/gl17/hv");
      const cases=p.locator(".hvx .chip");
      await cases.first().waitFor();
      assert.equal(await cases.count(),3);
      for (const c of await cases.all()){
        await c.click();
        assert.doesNotMatch(await p.locator(".reader .sec").textContent(),/paper bag/i);
      }
      assert.deepEqual(errors,[]);
      console.log(width+"px · crew use, occupants, equipment choices and overlapping symptoms passed.");
      await p.close();
    }
  } finally { await browser.close(); }
}
