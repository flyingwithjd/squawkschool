// Run with BROWSER=1 to play the age slider and compare views on each layout.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
globalThis.window={addEventListener(){}, matchMedia(){return {matches:false}}};
const {snapshot}=await import("../js/viz/radarage.js");
for(let age=0;age<=15;age++){
  const clock=snapshot(age);
  assert.equal(clock.scan,"16:00Z");
  assert.equal(clock.built,"16:09Z");
  assert.equal(clock.now,"16:"+String(9+age).padStart(2,"0")+"Z");
  assert.equal(clock.elapsed,age+9);
}
console.log("Sixteen scan, mosaic and display times matched");
if(process.env.BROWSER){
  const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
  const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
    executablePath:process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")
  });
  const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
  try{
    for(const [width,height] of [[320,640],[390,844],[540,720],[768,1024],[1024,768],[1366,890]]){
      const p=await browser.newPage({viewport:{width,height},hasTouch:width<1200,isMobile:width<1200,reducedMotion:"reduce"});
      const errors=[];
      p.on("pageerror",e=>errors.push(e.message));
      await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
      await p.goto(base+"/lesson/gl8/sources");
      const v=p.locator(".radar-age");
      const control=v.locator("input");
      await control.waitFor();
      const set=n=>control.evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event("input"));},n);
      await p.evaluate(()=>document.fonts.ready);
      const contour=()=>v.locator("svg g path").first().getAttribute("d");
      const old=await contour();
      for(const mode of ["compare","display"]){
        await v.locator("button[data-v="+mode+"]").click();
        for(const n of [0,3,9,15]){
          await set(n);
          const data=snapshot(n);
          assert.equal(await contour(),old,"actual scan stays fixed");
          assert.equal(await v.locator("h3").innerText(),"Scan age "+data.elapsed+" min");
          assert.deepEqual(await v.locator(".wx-times b").allTextContents(),[data.scan,data.built,data.now]);
          assert.equal(await v.locator("g path[stroke-dasharray]").count(),mode==="compare"?1:0);
          const report=await v.evaluate(f=>{
            const issue=[];
            for(const el of f.querySelectorAll(".stage,.chip,.slider,.wx-times,.ctrl")){
              if(el.scrollWidth>el.clientWidth+1)issue.push(el.className);
            }
            const box=f.querySelector(".stage").getBoundingClientRect();
            const items=[...f.querySelectorAll(".stage svg text,.stage svg image")];
            for(const [i,t] of items.entries()){
              const b=t.getBoundingClientRect();
              if(b.left<box.left||b.top<box.top||b.right>box.right||b.bottom>box.bottom)issue.push(t.textContent+" outside");
              for(const p of items.slice(0,i)){
                const a=p.getBoundingClientRect();
                if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)issue.push(p.textContent+" over "+t.textContent);
              }
            }
            return issue;
          });
          assert.deepEqual(report,[],[width,mode,n,report].join(" "));
        }
      }
      assert.deepEqual(errors,[]);
      console.log(width,"display, comparison and time labels passed");
      await p.close();
    }
  }finally{await browser.close();}
}
