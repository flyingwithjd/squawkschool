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

import { reports } from "../js/viz/call-map.js";
import { examples, callParts } from "../js/viz/radio-examples.js";
import { voiceParts, pilotVoices } from "../radio/js/voice-pack.js";
import { PHONETIC, DIGITS_WORD } from "../radio/js/callsign.js";

const words=[...Object.values(PHONETIC),...DIGITS_WORD,"Skyhawk"];
const sentences=new Set(reports.map(r=>r.text));
for(const [key] of examples) {
  const parts=callParts(key);
  sentences.add(parts.join(", "));
  parts.forEach(line=>sentences.add(line));
}
const single=new Set();
for(const voice of Object.keys(pilotVoices)) {
  for(const text of [...words,...sentences]) {
    const clips=voiceParts(text,"pilot",voice);
    assert.equal(clips?.length,1,voice+" "+text);
    single.add(clips[0]);
  }
}

const dims=(process.env.WIDTHS||"320,390,768,1366").split(",").map(Number);
try {
  for (const width of dims) {
    const touch=width<1025;
    const p=await browser.newPage({viewport:{width,height:width===320?660:850},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
    p.setDefaultTimeout(6500);
    const tap=el=>touch?el.tap():el.click();
    p.on("pageerror",e=>errors.push(e.message));
    await p.addInitScript(()=>{
      localStorage.setItem("sqs.access","1");
      localStorage.setItem("sqs.radio.v1",JSON.stringify({pilotVoice:"am_onyx"}));
      window.played=[];
      const proto=window.AudioBufferSourceNode.prototype;
      const original=proto.start;
      proto.start=function(...args) {
        if(this.buffer) {
          window.played.push(this.buffer.duration);
          this.disconnect(); // Decode and start real samples in silence.
        }
        return original.apply(this,args);
      };
    });
    let voiceRequests=[];
    p.on("request",r=>{if(/\.(?:mp3|ogg)$/.test(r.url()))voiceRequests.push(r.url());});
    await p.goto(home+"/lesson/rc1/phon");
    const v=p.locator(".radio-words");
    const btn=name=>v.getByRole("button",{name,exact:true});
    const line=v.locator(".rd-big"),input=v.locator(".rd-in");
    await v.waitFor();
    const check=async()=>{
      const issues=await v.evaluate(v=>{
        const issues=[];
        if(document.documentElement.scrollWidth>innerWidth+1)issues.push("body");
        for(const b of v.querySelectorAll("button,select,.rd-big")){
          if(b.scrollWidth>b.clientWidth+1)issues.push(b.innerText);
        }
        return issues;
      });
      assert.deepEqual(issues,[],"Overflow "+width+" "+issues);
    };
    assert.equal(await input.inputValue(),"N172SP");
    assert.equal(await line.textContent(),"November One Seven Two Sierra Papa");
    await check();
    assert.deepEqual(voiceRequests,[]);
    await tap(btn("Hear Sierra"));
    await btn("Stop audio").waitFor();
    assert.ok(voiceRequests.some(url=>url.includes(voiceParts("Sierra","pilot","am_onyx")[0])));
    await btn("Hear all").waitFor();
    await tap(btn("Use Skyhawk"));
    assert.equal(await line.textContent(),"Skyhawk One Seven Two Sierra Papa");
    await tap(btn("Hear all"));
    await btn("Stop audio").waitFor();
    await tap(btn("Stop audio"));
    await input.fill("n3&.z");
    assert.equal(await input.inputValue(),"N3Z");
    assert.equal(await line.textContent(),"Skyhawk Three Zulu");
    await input.fill("NNNNNNNN");
    await check();
    await input.fill("");
    assert.ok(await btn("Hear all").isDisabled());
    await input.fill("N172SP");
    await tap(btn("CTAF call"));
    const select=v.getByLabel("Position",{exact:true});
    for(const [key] of examples) {
      await select.selectOption(key);
      assert.deepEqual(await v.locator(".rd-t").allTextContents(),callParts(key));
      const map=v.locator(".rd-map svg");
      const position=await map.locator(".calling-plane").evaluate(el=>{
        const matrix=el.transform.baseVal.consolidate().matrix;
        const {x,y,width,height}=el.getBBox();
        const corners=[[x,y],[x+width,y],[x+width,y+height],[x,y+height]].map(([u,v])=>new DOMPoint(u,v).matrixTransform(matrix));
        const view=el.ownerSVGElement.viewBox.baseVal;
        const inside=corners.every(p=>p.x>=view.x&&p.x<=view.x+view.width&&p.y>=view.y&&p.y<=view.y+view.height);
        return {inside,X:matrix.e,Y:matrix.f,hdg:(Math.round(Math.atan2(matrix.b,matrix.a)*180/Math.PI)+360)%360,
          bottom:Math.max(...corners.map(p=>p.y))};
      });
      assert.ok(position.inside,"caller cut off on "+key);
      assert.equal(position.hdg,({in:0,dw:90,base:45,fin:270,clr:0,dep:180})[key]);
      if(key==="dep"||key==="clr"){
        assert.ok(position.bottom<110,"airplane must remain north of both solid lines");
        assert.equal(position.X,key==="clr"?196:251);
        assert.match(await map.getAttribute("aria-label"),key==="clr"?/tail/:/Stopped/);
      }
      await check();
      await tap(v.locator("button.rd-seg").nth(2));
      await btn("Stop audio").waitFor();
      await tap(btn("Hide words"));
      assert.equal(await v.locator(".rd-seg.is-prompt").count(),4);
      assert.equal(await v.locator(".rd-t").count(),0);
      await tap(btn("Hear all"));
      await btn("Stop audio").waitFor();
      assert.ok((await p.evaluate(()=>played.at(-1)))>3);
      await tap(btn("Show words"));
      await btn("Hear all").waitFor();
    }
    await tap(btn("Phonetics"));
    assert.equal(await input.inputValue(),"N172SP");
    assert.equal(await btn("Use Skyhawk").getAttribute("aria-pressed"),"true");
    if(width===dims[0]) {
      const failed=await p.evaluate(async clips=>{
        const ctx=new OfflineAudioContext(1,24000,24000);
        const errors=[];
        for(let i=0;i<clips.length;i+=6)await Promise.all(clips.slice(i,i+6).map(async id=>{
          try {
            const r=await fetch(new URL("/radio/audio/"+id,document.baseURI));
            const audio=await ctx.decodeAudioData(await r.arrayBuffer());
            if(!r.ok || audio.duration<.16 || !audio.getChannelData(0).some(v=>Math.abs(v)>.01))errors.push(id);
          }catch(e){errors.push(id+" "+e.message);}
        }));
        return errors;
      },[...single].map(audioFile));
      assert.deepEqual(failed,[]);
    }
    await p.close();
  }
  assert.deepEqual(errors,[]);
  console.log(dims.length+" widths, "+single.size+" decoded clips, 36 letters and digits, 6 positions, whole and partial calls.");
} finally {await browser.close();}
