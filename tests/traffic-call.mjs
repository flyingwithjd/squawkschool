import {audioFile} from "../radio/js/voice-pack.js";
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const {chromium, webkit} = createRequire(import.meta.url)("playwright-core");
const home = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"],
});
const errors=[];
import { existsSync } from "node:fs";
import { reports, positions, traffic } from "../js/viz/call-map.js";
import { voiceParts, pilotVoices } from "../radio/js/voice-pack.js";

// Expected locations in flight order from crosswind to final.
// Explicit map positions keep the test independent of the drawing transforms.
const byRunway = {
  9:  { left: ["northeast","north","northwest","west"], right: ["southeast","south","southwest","west"] },
  18: { left: ["southeast","east","northeast","north"], right: ["southwest","west","northwest","north"] },
  27: { left: ["southwest","south","southeast","east"], right: ["northwest","north","northeast","east"] },
  36: { left: ["northwest","west","southwest","south"], right: ["northeast","east","southeast","south"] }
};
const runways = [9,18,27,36];
const all=[];
for(const n of runways) for(const side of ["left","right"]) {
  const heading=n*10, turn=side==="left"?-90:90;
  for(const [i,key] of ["crosswind","downwind","base","final"].entries()){
    const t=traffic(n,side,key);
    assert.equal(t.track,(heading+(i+1)*turn+360)%360);
    assert.equal(t.where,byRunway[n][side][i]);
    for(const voice of Object.keys(pilotVoices)) {
      const clips=voiceParts(t.text,"pilot",voice);
      assert.ok(clips?.length,voice+" "+t.text);
      for(const id of clips) assert.ok(existsSync(new URL("../radio/audio/"+audioFile(id),import.meta.url)),id);
    }
    all.push(t.text);
  }
}
assert.equal(new Set(reports.map(t=>t.text)).size,14);
for(const t of reports) assert.equal(new Set(positions(t).map(o=>o.where)).size,3);

const dims=(process.env.WIDTHS||"320,390,768,1024,1366").split(",").map(Number);
try {
  for (const width of dims) {
    const touch=width<1025;
    const p=await browser.newPage({viewport:{width,height:width===320?660:850},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
    p.setDefaultTimeout(6000);
    const start=elem=>touch?elem.tap():elem.click();
    p.on("pageerror",e=>errors.push(e.message));
    await p.addInitScript(()=>{
      localStorage.setItem("sqs.access","1");
      window.played=[];
      const proto=window.AudioBufferSourceNode?.prototype;
      if(proto){
        const original=proto.start;
        proto.start=function(...args) {
          if(this.buffer) {
            window.played.push({duration:this.buffer.duration,signal:this.buffer.getChannelData(0).some(v=>Math.abs(v)>.01)});
            this.disconnect(); // Validate the real decoded samples without playing the drill aloud.
          }
          return original.apply(this,args);
        };
      }
    });
    await p.goto(home+"/lesson/gl4/dir");
    const v=p.locator(".call-exercise"), field=v.locator("svg");
    const btn=name=>v.getByRole("button",{name,exact:true});
    await v.waitFor();
    const chart=p.locator(".study-ask .check-image");
    assert.match(await chart.getAttribute("alt"),/RP 18/);
    await chart.scrollIntoViewIfNeeded();
    await chart.evaluate(img=>img.decode());
    assert.ok(await chart.evaluate(img=>img.naturalWidth>0 && img.getBoundingClientRect().right<=innerWidth+1));
    const check=async()=>{
      const issues=await v.evaluate(v=>{
        const issues=[];
        if(document.documentElement.scrollWidth>innerWidth+1)issues.push("body");
        for(const b of v.querySelectorAll("button:not([hidden])")){
          if(b.scrollWidth>b.clientWidth+1)issues.push(b.innerText);
        }
        const svg=v.querySelector("svg"),box=svg.getBoundingClientRect();
        for(const n of svg.querySelectorAll("text")){
          // Include group transforms, including the north arrow.
          const {left,top,bottom,right}=n.getBoundingClientRect();
          if(left<box.left-1||top<box.top-1||right>box.right+1||bottom>box.bottom+1)issues.push(n.textContent);
        }
        return issues;
      });
      assert.deepEqual(issues,[],String(width));
    };
    for(const rwy of runways)for(const side of ["Left","Right"]){
      await start(btn(String(rwy)));await start(btn(side));
      for(const leg of ["Base","Downwind","Crosswind","Final"]){
        await start(btn(leg));
        const t=traffic(rwy,side.toLowerCase(),leg.toLowerCase());
        assert.ok((await field.getAttribute("aria-label")).includes(t.where));
        assert.equal(await v.locator(".call-script").textContent(),"“"+t.text+"”");
        await check();
      }
    }
    const progress=await p.evaluate(()=>localStorage.getItem("ppg.v1"));
    const useAudio = width===390||width===1366||dims.length===1;
    if(useAudio) {
      await start(btn("Hear call"));
      await btn("Stop audio").waitFor();
      const played=await p.evaluate(()=>window.played);
      assert.ok(played.at(-1)?.signal&&played.at(-1).duration>2,JSON.stringify(played));
      await start(btn("Downwind"));
      await btn("Hear call").waitFor();
    }
    assert.equal(await p.evaluate(()=>localStorage.getItem("ppg.v1")),progress);
    await p.goto(home+"/lesson/ap7/ctaf");
    await v.locator(".call-location").first().waitFor();
    for (const [i,t] of reports.entries()){
      assert.equal(await v.locator(".call-script").textContent(),"“"+t.text+"”");
      assert.equal(await v.locator(".call-target").count(),3);
      const choices=await v.locator(".call-location").allTextContents();
      const id=choices.findIndex(c=>c.slice(1).toLowerCase()===t.where);
      assert.ok(id>=0);
      const use=i%2?id:(id+1)%3;
      await check();
      if(i%3===0)await start(v.locator(".call-target").nth(use));
      else await start(v.locator(".call-location").nth(use));
      assert.equal(await v.locator(".call-location.misplaced").count(),id===use?0:1);
      assert.equal((await v.locator(".located").textContent()).slice(1).toLowerCase(),t.where);
      assert.ok((await v.locator(".call-response").innerText()).includes(t.explanation));
      await check();
      await start(v.locator(".call-next"));
    }
    if(useAudio){
      await p.route("**/radio/audio/**/*.{mp3,ogg}",route=>route.abort());
      await start(btn("Hear call"));
      await v.locator(".listen-status").getByText(/unavailable/i).waitFor();
      await start(v.locator(".call-location").first());
      await v.locator(".call-next").waitFor();
    }
    console.log(width, all.length+" pattern states, "+reports.length+" calls, map and text choices", useAudio?"+ audio and offline":"");
    await p.close();
  }
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
