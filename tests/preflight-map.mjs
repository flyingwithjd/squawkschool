// Test the rendering and the actual tap targets, not just the step data.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
try {
  for(const [width,height] of [[320,660],[390,844],[768,1024],[1366,950]]){
    const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:"reduce"});
    p.setDefaultTimeout(6000);
    const errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
    await p.goto((process.env.BASE||"http://127.0.0.1:8765/")+"#/lesson/gl1/walk");
    const flow=p.locator(".sf-walkflow"), svg=flow.locator(".sf-panel");
    await svg.waitFor();
    await svg.locator("image").evaluate(async node=>{
      const img=new Image();
      img.src=node.href.baseVal;
      await img.decode();
    });
    const station=i=>svg.locator(`[data-id=s${i}]`);
    const selected=()=>svg.locator('[aria-pressed="true"]').evaluateAll(els=>els.map(el=>el.dataset.id));
    const press=async el=>{await el.evaluate(n=>n.scrollIntoView({block:"center"}));await el.tap()};
    assert.equal(await svg.getByRole("button").count(),8);
    assert.deepEqual(await selected(),["s1"]);
    await press(station(7).locator(".sf-lab"));
    assert.deepEqual(await selected(),["s7"]);
    await station(5).press("Enter");
    assert.deepEqual(await selected(),["s5"]);
    await flow.locator(".sf-btns .pri").click();
    assert.deepEqual(await selected(),["s6"]);
    if(width<600){
      await flow.locator(".sf-zoom [data-v=lw]").click();
      assert.notEqual(await svg.getAttribute("viewBox"),"0 0 360 252");
      await press(flow.locator(".zoom-back"));
      assert.equal(await svg.getAttribute("viewBox"),"0 0 360 252");
    }
    await flow.locator("[data-v=practice]").click();
    assert.deepEqual(await selected(),[]);
    assert.equal(await svg.locator(".sf-num:visible").count(),0);
    await press(station(3).locator(".sf-body"));
    assert.deepEqual(await selected(),[],"Practice gives feedback without revealing the answer");
    assert.match(await flow.locator(".sf-card").textContent(),/Try another station/);
    for(let i=1;i<=8;i++)await press(station(i).locator(".sf-body"));
    assert.match(await flow.locator(".sf-card").textContent(),/7 of 8 first try/);
    assert.deepEqual(errors,[]);
    console.log("Preflight stations, labels, keys and practice scoring passed at",width);
    await p.close();
  }
}finally{await browser.close()}
