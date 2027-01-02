// Check the FAA-H-8083-2A Figure 4-1 intersections and all lesson transitions.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
globalThis.window={addEventListener(){},matchMedia(){return {matches:false}}};
const {examples,riskLevel}=await import("../js/viz/riskmatrix.js");
const chart=["HHSM","HSML","SMML","MMML"];
for(let r=0;r<4;r++)for(let c=0;c<4;c++)assert.equal(riskLevel(r,c)[0],chart[r][c]);
const cases=examples.map(ex=>[riskLevel(...ex.start),riskLevel(...ex.end)]);
assert.deepEqual(cases,[["Serious","Medium"],["High","Serious"],["Serious","Low"]]);
assert.equal(examples[0].start[1],examples[0].end[1]);
assert.equal(examples[2].start[0],examples[2].end[0]);
assert.match(examples[1].revised,/still a no-go/);
console.log("Risk matrix, 16 cells and three changes verified");
if(process.env.BROWSER){
  const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
  const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
    executablePath:process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")
  });
  const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
  try{
    for(const [width,height] of [[320,568],[360,720],[390,844],[410,660],[530,700],[590,700],[740,740],[768,1024],[844,390],[1024,768],[1280,720],[1366,870]]){
      const p=await browser.newPage({viewport:{width,height},hasTouch:width<1200,isMobile:width<1200,reducedMotion:"reduce"});
      const errors=[];
      p.on("pageerror",e=>errors.push(e.message));
      await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
      await p.goto(base+"/lesson/gl16/risk");
      const v=p.locator(".risk-lab");
      await v.waitFor();
      await p.evaluate(()=>document.fonts.ready);
      const fills=await v.locator(".rm-grid").evaluate(g=>["high","serious","medium","low"].map(k=>getComputedStyle(g.querySelector(".rm-"+k)).backgroundColor));
      assert.equal(new Set(fills).size,4,"Each risk level has its own color");
      if(width>=1280)assert.equal(await v.locator(".rm-head abbr:visible").count(),0,"Full headers on desktop");
      const read=()=>v.locator(".rm-result h4").textContent();
      const active=()=>v.locator(".rm-grid [aria-pressed=true]");
      const check=async()=>{
        const issues=await v.evaluate(root=>{
          const rows=[];
          for(const e of root.querySelectorAll(".stage,.rm-grid,.hv-body,button,.rm-action,.rm-head,.rm-result")){
            if(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1)rows.push([e.className,e.textContent.slice(0,16),e.scrollWidth,e.clientWidth,e.scrollHeight,e.clientHeight]);
            if(e.tagName==="BUTTON"&&(e.clientHeight<42||e.clientWidth<40))rows.push(["target",e.textContent,e.clientWidth,e.clientHeight]);
          }
          return rows;
        });
        assert.deepEqual(issues,[],width+" px "+JSON.stringify(issues));
      };
      for(const [i,ex] of examples.entries()){
        await v.getByRole("button",{name:ex.key,exact:true}).click();
        const [from,to]=cases[i];
        assert.equal(await read(),from+" risk");
        assert.equal(await active().textContent(),from);
        assert.equal(await v.locator(".rm-action").textContent(),ex.action);
        await check();
        const old=await v.locator(".rm-art").innerHTML();
        await v.locator(".rm-action").click();
        assert.notEqual(await v.locator(".rm-art").innerHTML(),old);
        assert.equal(await read(),from+" → "+to+" risk");
        assert.equal(await active().textContent(),to);
        assert.equal(await v.locator(".rm-origin").textContent(),from);
        await check();
        await v.locator(".rm-action").click();
        assert.equal(await read(),from+" risk");
      }
      // Use real dispatch on the matrix and check that selection doesn't replace the focused button.
      for(let i=0;i<16;i++){
        const c=v.locator(".rm-grid button").nth(i);
        await c.focus();
        await c.press("Enter");
        assert.equal(await c.getAttribute("aria-pressed"),"true");
        assert.equal(await c.evaluate(el=>el===document.activeElement),true);
        assert.equal(await read(),"Explore · "+riskLevel(Math.floor(i/4),i%4)+" risk");
        await check();
      }
      await v.getByRole("button",{name:"Return to example"}).click();
      assert.equal(await read(),"Serious risk");
      assert.deepEqual(errors,[]);
      await p.close();
      console.log(width+" px passed");
    }
  }finally{await browser.close();}
}
