import {audioFile} from "../radio/js/voice-pack.js";
// Exercise both clearances, the route change and a recoverable audio failure.
// Real bundled speech is decoded. Disconnect before playback to keep QA quiet.
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {diagramTest,navigateSchool} from "./viz-driver.mjs";
import {calls, station} from "../js/viz/taxi-change.js";
import {voiceParts} from "../radio/js/voice-pack.js";

for(const {line} of calls){
  const clips=voiceParts(line,station.role,null,station.speaker);
  assert.ok(clips?.length,line);
  for(const id of clips)assert.ok(existsSync(new URL("../radio/audio/"+audioFile(id),import.meta.url)),id);
}
await diagramTest(async({p,open,width,press,fit})=>{
  const root=await open("gl4/incursion",".page-visual");
  const tab=i=>press(root.locator(".switch-lesson-view button").nth(i));
  await tab(1);
  const f=root.locator(".taxi-change");
  await f.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  const map=f.locator("svg.full"),note=f.locator(".tc-note"),model=f.locator(".tc-model");
  const pin=id=>f.getByRole("button",{name:new RegExp("^"+id+"\\.")});
  const pick=(title,name)=>f.getByRole("group",{name:title,exact:true}).getByRole("button",{name,exact:true});
  const check=f.locator(".ctrl > .btn");
  const aircraft=()=>map.locator(".map-plane").evaluate(el=>{
    const {e,f}=el.parentElement.transform.baseVal.getItem(0).matrix;
    return [e,f];
  });
  const end=()=>map.evaluate(el=>{
    const route=el.querySelector('path[stroke-width="4"][d^="M45 300"]');
    if(!route)return null;
    const {x,y}=route.getPointAtLength(route.getTotalLength());
    return [Math.round(x),Math.round(y)];
  });
  async function verify(){
    await fit(f,44);
    const issues=await f.evaluate(el=>{
      const rect=n=>n.getBoundingClientRect();
      const hits=[...el.querySelectorAll(".tc-pin")].filter(n=>getComputedStyle(n).visibility==="visible");
      const problems=[];
      for(const hit of hits){
        const a=rect(hit);
        if(a.width<44||a.height<44)problems.push("small pin");
        for(const t of el.querySelectorAll("svg.full text")){
          const b=rect(t);
          if(Math.min(a.right,b.right)>Math.max(a.left,b.left)&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top))
            problems.push("stop covers "+t.textContent);
        }
      }
      return problems;
    });
    assert.deepEqual(issues,[]);
  }
  const sound=f.locator(".listen-call");
  async function hear(i){
    await press(sound);
    await p.waitForFunction(i=>window.taxiAudio?.length>i,i);
    assert.ok(await p.evaluate(i=>window.taxiAudio[i],i));
    await f.getByRole("button",{name:"Stop audio"}).waitFor();
  }
  const transcript=()=>f.locator(".tc-call").innerText();
  const smallest=await f.locator("svg text").evaluateAll(all=>Math.min(...all.map(t=>{
    const m=t.getScreenCTM();
    return parseFloat(getComputedStyle(t).fontSize)*Math.hypot(m.a,m.b);
  })));
  assert.ok(smallest>=12,"Smallest label is "+smallest+" px");
  assert.equal(await transcript(),"“"+calls[0].line+"”");
  assert.deepEqual(await map.locator("text").filter({hasText:/–/}).allTextContents(),["9L–27R","9R–27L"]);
  assert.deepEqual(await aircraft(),[45,300]);
  assert.equal(await end(),null);
  await verify();
  if(width===390){
    await hear(0);
    await tab(0);
    await tab(1);
    assert.equal(await sound.innerText(),"Hear Ground");
    await hear(1);
    await press(sound);
  }
  await press(pin(3));
  assert.match(await note.innerText(),/on 27R.+enter/);
  assert.equal(await end(),null);
  assert.equal(await check.isVisible(),false);
  await verify();
  await press(pin(1));
  assert.match(await note.innerText(),/authorized that crossing/);
  assert.deepEqual(await aircraft(),[45,300]);
  if(width===1366){
    await pin(2).focus();
    await p.keyboard.press("Enter");
    assert.equal(await p.evaluate(()=>document.activeElement.textContent),"Say your readback aloud. Which runways did you use?");
  }else await press(pin(2));
  assert.deepEqual(await end(),[191,107]);
  assert.equal(await check.isEnabled(),false);
  await press(pick("Assigned","27L"));
  await press(pick("Cross at Mike","27R"));
  await press(check);
  assert.match(await note.innerText(),/departure runway/);
  await verify();
  await press(pick("Assigned","27R"));
  await press(check);
  assert.match(await note.innerText(),/after “cross/);
  assert.equal(await model.textContent(),"");
  await press(pick("Cross at Mike","27L"));
  await press(check);
  assert.equal(await model.innerText(),"“"+calls[0].reply+"”");
  assert.deepEqual(await aircraft(),[45,300]);
  await verify();
  await press(check);
  assert.equal(await transcript(),"“"+calls[1].line+"”");
  assert.equal(await end(),null,"The superseded route must disappear");
  assert.equal(await model.textContent(),"");
  if(width===390)await hear(2);
  await press(pin(2));
  assert.match(await note.innerText(),/withdrew/);
  assert.equal(await end(),null);
  assert.deepEqual(await aircraft(),[45,300]);
  assert.equal(await sound.innerText(),"Hear Ground");
  await verify();
  // The numbered button and the corresponding point both accept touch.
  await press(map.locator("rect[cursor=pointer]").first());
  assert.deepEqual(await end(),[191,258]);
  await press(pick("Your reply","Roger"));
  await press(check);
  assert.match(await note.innerText(),/call sign/);
  await press(pick("Your reply","27R"));
  await press(check);
  assert.match(await note.innerText(),/27R is still/);
  assert.deepEqual(await aircraft(),[45,300]);
  await tab(0);
  await tab(1);
  await navigateSchool(p,"/lesson/gl4/tower");
  await p.locator('[data-reading-page="gl4/tower"]').waitFor();
  await p.goBack();
  await f.waitFor();
  assert.equal(await transcript(),"“"+calls[1].line+"”");
  assert.equal(await pick("Your reply","27R").getAttribute("aria-pressed"),"true");
  await verify();
  await press(pick("Your reply","27L"));
  await press(check);
  assert.equal(await model.innerText(),"“"+calls[1].reply+"”");
  assert.match(await note.innerText(),/whole airplane behind the solid lines.+new crossing clearance/);
  assert.deepEqual(await aircraft(),[191,258]);
  assert.ok(await map.evaluate(el=>{
    const trainer=el.querySelector(".map-plane").getBoundingClientRect();
    const marks=el.querySelector('g[transform^="translate(191 225)"]').getBoundingClientRect();
    return trainer.top>marks.bottom;
  }),"The propeller must remain behind the first stripe");
  await verify();
  await press(check);
  assert.deepEqual(await aircraft(),[45,300]);
  assert.equal(await transcript(),"“"+calls[0].line+"”");
  assert.equal(await end(),null);
  if(width===390){
    await p.route("**/radio/audio/**",r=>r.abort());
    await press(sound);
    await f.getByText(/Audio unavailable/).waitFor();
    assert.equal(await transcript(),"“"+calls[0].line+"”");
    await verify();
    await press(pin(2));
    assert.equal(await pick("Assigned","27R").getAttribute("aria-pressed"),"false");
  }
  await press(p.locator(".study-nav [aria-label='Check yourself']"));
  const ask=p.locator(".study-ask");
  assert.match(await ask.innerText(),/27L/);
  await press(ask.locator(".answer-toggle"));
  assert.match(await ask.locator(".why-change").innerText(),/lands and turns off/);
  await press(ask.getByRole("button",{name:"Find in text"}));
  assert.match(await p.locator(".study-focus").innerText(),/What if Ground changes the plan/);
},{prepare:p=>p.addInitScript(()=>{
  window.taxiAudio=[];
  const proto=window.AudioBufferSourceNode?.prototype;
  if(!proto)return;
  const start=proto.start;
  proto.start=function(...args){
    if(this.buffer){
      window.taxiAudio.push(this.buffer.duration>3&&this.buffer.getChannelData(0).some(n=>Math.abs(n)>.02));
      this.disconnect();
    }
    return start.apply(this,args);
  };
})});
