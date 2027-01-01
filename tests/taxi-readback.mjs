import {audioFile} from "../radio/js/voice-pack.js";
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {diagramTest} from "./viz-driver.mjs";
import {calls} from "../js/viz/readback.js";
import {voiceParts} from "../radio/js/voice-pack.js";

for(const {line,station} of calls){
  const ids=voiceParts(line,station.role,null,station.speaker);
  assert.ok(ids?.length,line);
  for(const id of ids)assert.ok(existsSync(new URL("../radio/audio/"+audioFile(id),import.meta.url)),id);
}
const locations=["West ramp","Short of 18","Short of 18","Short of 27","Lined up","Departing"];
await diagramTest(async({p,open,width,fit,press})=>{
  await open("ap7/twr",".worked-example");
  const select=i=>press(p.locator(".switch-lesson-view button").nth(i));
  await select(1);
  const f=p.locator(".taxi-readback"),map=f.locator("svg[data-position]");
  const place=()=>map.getAttribute("data-position");
  const at=async(x,y,cls=".tx-own")=>{
    const target=map.locator(cls);
    await map.scrollIntoViewIfNeeded();
    await p.waitForFunction(([selector,x,y])=>{
      const marker=document.querySelector(".taxi-readback "+selector);
      const m=marker?.transform.baseVal.getItem(0).matrix;
      return m&&Math.hypot(m.e-x,m.f-y)<.01;
    },[cls,x,y]);
    assert.equal(await target.count(),1);
  };
  const stops=[[47,60],[87,60],[87,60],[311,83],[286,144],[74,144]];
  const trail=()=>map.locator(".tx-track").count();
  const audio=f.locator(".listen-call");
  const checkSound=width===390;
  for(const [i,call] of calls.entries()){
    assert.equal(await place(),locations[i]);
    await at(...stops[i]);
    if(i===1)await at(87,202,".tx-other");
    assert.equal(await f.locator(".tx-choices button").count(),3);
    assert.equal(await f.locator(".tx-answer").isVisible(),false);
    if(checkSound){
      await press(audio);
      await p.waitForFunction(i=>window.takes?.length>i,i);
      assert.ok(await p.evaluate(i=>window.takes[i],i));
    }
    if(i===1){
      assert.match(await f.locator(".tx-script").innerText(),/Eight One Three/);
      assert.equal(call.reply,null);
    }else assert.match(call.reply,/Eight Three One/);
    await fit(f,44);
    await press(f.locator('button[data-id="0"]'));
    assert.equal(await place(),locations[i+1]);
    await at(...stops[i+1]);
    assert.equal(await trail(),[1,1,2,3,4][i]);
    if(i===1||i===2)await at(250,202,".tx-other");
    assert.equal(await f.locator(".tx-answer").isVisible(),true);
    assert.ok((await f.locator(".tx-answer").textContent()).includes(call.reply||"No readback"));
    if(i===2){
      await select(0);
      await select(1);
      assert.equal(await place(),locations[i+1]);
    }
    await fit(f,44);
    await press(f.locator(".tx-next"));
  }
  assert.equal(await place(),locations[0]);
  await press(f.locator('button[data-id="1"]'));
  assert.equal(await place(),locations[0]);
  assert.equal(await trail(),0,"A missed readback must not advance the track");
  await at(...stops[0]);
  assert.equal(await f.locator("button.right").count(),1);
  assert.equal(await f.locator("button.missed").count(),1);
  await fit(f,44);
  if(checkSound){
    await p.route("**/radio/audio/*",r=>r.abort());
    await press(audio);
    await f.getByText("Audio unavailable",{exact:false}).waitFor();
    assert.ok(await f.locator(".tx-script").isVisible());
  }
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
