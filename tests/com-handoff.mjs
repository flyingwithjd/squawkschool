import {audioFile} from "../radio/js/voice-pack.js";
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {calls} from "../js/viz/handoff.js";
import {voiceParts} from "../radio/js/voice-pack.js";
import {diagramTest} from "./viz-driver.mjs";

for(const c of calls){
  const ids=voiceParts(c.line,c.role,null,c.speaker);
  assert.ok(ids?.length,c.line);
  for(const clip of ids)assert.ok(existsSync(new URL("../radio/audio/"+audioFile(clip),import.meta.url)),clip);
}

await diagramTest(async({p,width,press,open,fit})=>{
  await open("rc1/tech",".worked-example");
  const tab=i=>press(p.locator(".switch-lesson-view button").nth(i));
  await tab(1);
  const f=p.locator(".practice-com");
  const get=name=>f.locator(".hf-"+name);
  const all=async digits=>{for(const n of digits)await press(f.getByRole("button",{name:n,exact:true}));};
  await fit(f,44);
  await press(get("enter"));
  assert.match(await get("result").textContent(),/doesn’t match/);
  await fit(f,44);
  await all("119");
  await press(get("del"));
  assert.equal(await get("stby").textContent(),"11–.–––");
  await press(get("enter"));
  assert.match(await get("result").textContent(),/VHF/);
  await press(get("clear"));
  assert.equal(await get("stby").textContent(),"–––.–––");
  for(const [i,c] of calls.entries()){
    assert.equal(await get("script").isVisible(),false);
    assert.equal((await get("active").textContent()).replace(".",""),c.active);
    if(width===390){
      await press(f.locator(".listen-call"));
      await p.waitForFunction(i=>window.takes?.length>i,i);
      assert.ok(await p.evaluate(i=>window.takes[i],i));
      await press(f.locator(".listen-call"));
    }
    await press(get("show"));
    assert.ok((await get("script").textContent()).includes(c.line));
    if(width===1366){
      await get("clear").focus();
      await p.keyboard.type(c.target);
    }else await all(c.target.slice(0,4+i));
    if(!i){await tab(0);await tab(1);}
    assert.equal((await get("stby").textContent()).replace(".",""),c.target);
    assert.equal((await get("active").textContent()).replace(".",""),c.active);
    await press(get("enter"));
    assert.equal((await get("active").textContent()).replace(".",""),c.target);
    assert.equal((await get("stby").textContent()).replace(".",""),c.active);
    assert.ok((await get("result").textContent()).includes(c.contact));
    await fit(f,44);
    await press(get("next"));
  }
  assert.equal(await get("active").textContent(),"124.600");
},{prepare:p=>p.addInitScript(()=>{
  window.takes=[];
  const proto=window.AudioBufferSourceNode.prototype;
  const start=proto.start;
  proto.start=function(...args){
    if(this.buffer){
      window.takes.push(this.buffer.duration>1&&this.buffer.getChannelData(0).some(n=>Math.abs(n)>.02));
      this.disconnect();
    }
    return start.apply(this,args);
  };
})});
