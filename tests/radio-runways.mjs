import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),args:["--enable-unsafe-swiftshader"]});
const home=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/classic.html";
const airports=[
  ["KSQA","sqf-pattern-first","24","122.7","left"],
  ["KSQT","sqf-inbound","30","122.8","right"],
  ["KSQM","municipal-arrival","32","127.4","right"],
  ["KSQR","sqr-cold-dep","28R","127.4","right"],
  ["KSQI","international-taxi","22R","127.4","right"]
];
try {
  for(const width of [320,768,1366]){
    const p=await b.newPage({viewport:{width,height:850}});
    p.setDefaultTimeout(8000);
    const errors=[];
    p.on("pageerror",e=>{errors.push(e);console.error(e)});
    await p.addInitScript(()=>{
      localStorage.setItem("sqs.access","1");
      // Old custom headings should not override fresh flights in the school.
      localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N831FW",light:innerWidth<1000,runways:{field:9,tower:36}}));
      speechSynthesis.speak=u=>{u.onstart?.();setTimeout(()=>u.onend?.(),10)};
    });
    await p.goto(home);
    assert.equal(await p.locator(".rd-runways").count(),0);
    for(const [id,mission,runway,freq,side] of airports){
      await p.click("#choose-flight");
      const select=p.locator("#choose-stage");
      await select.waitFor({state:"attached"});
      if(await select.isVisible())await select.selectOption(id);
      else await p.click("[data-stage="+id+"]");
      const stage=p.locator("#stage-"+id);
      const listed=id==="KSQI"?"22R/C/L · 13L/R":id==="KSQR"?"28L/R":runway;
      assert.ok((await stage.innerText()).includes("RWY "+listed));
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await stage.locator("[data-mission="+mission+"]").click();
      await p.waitForSelector("#fs-dock");
      const info=await p.evaluate(()=>{
        const {airport,run}=window.__rd;
        return [airport.id,airport.activeRunway,run.startFreq,airport.patternSide];
      });
      assert.deepEqual(info,[id,runway,freq,side]);
      if(id==="KSQA"){
        assert.match(await p.textContent("#fs-gps-telem"),/1,000 FT/);
        assert.equal(await p.evaluate(()=>window.__rd.step.evalSpec.runway),runway);
        await p.click("[data-inmode=type]");
        await p.fill("#fs-type-in","Butler County traffic Skyhawk 831FW left downwind runway two four Butler County");
        await p.click("#fs-type-form button");
        assert.match(await p.innerText(".fs-fb"),/Excellent/);
      } else if(id==="KSQI"){
        assert.match(await p.evaluate(()=>window.__rd.step.broadcast.tts),/two two right, departing runway two two left/i);
      }
      await p.click("#fs-exit");
      if(id==="KSQA"){
        await p.click("#launch");
        await p.waitForSelector("#fs-dock");
        assert.equal(await p.evaluate(()=>window.__rd.airport.activeRunway),runway);
        await p.click("#fs-exit");
      }
    }
    assert.deepEqual(errors,[]);
    console.log(width,"airport selection, pattern direction and resume passed");
    await p.close();
  }
} finally {await b.close()}
