// Text is available without audio. A new call must supersede the previous
// instruction and stop the recording when answering or leaving.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {recordings} from "../radio/data/recordings.js";
import {calls} from "../js/viz/tower-final.js";
import {diagramTest,navigateSchool} from "./viz-driver.mjs";
const bank=JSON.parse(readFileSync(new URL("../radio/audio/"+recordings["tower-ksqr"]+".json",import.meta.url)));
assert.match(calls.at(-1).reply, /Skyhawk Two Sierra Papa\.$/);
for(const {line,clip} of calls){
  assert.equal(bank[line.toLowerCase().replace(/[.,]/g,"")],"takes/"+clip);
}
await diagramTest(async({p,open,fit,press})=>{
  const used=[];
  p.on("request",r=>{if(r.url().includes("/radio/audio/"))used.push(r.url());});
  await p.addInitScript(()=>{
    const Native=window.Audio;
    window.takes=[];
    window.Audio=class extends Native{
      constructor(src){super(src);this.muted=true;window.takes.push(this);}
    };
  });
  await open("gl10/classes",".worked-example");
  const tab=i=>press(p.locator(".switch-lesson-view button").nth(i));
  await tab(2);
  const tile=p.locator(".tower-final");
  const next=tile.locator(".tx-next"),listen=tile.locator(".worked-listen");
  const reply=tile.locator(".tx-answer");
  const pick=id=>tile.locator(".tx-choices button[data-id='"+id+"']");
  await tile.waitFor();
  assert.deepEqual(used,[]);
  const scenes=new Set();
  const hear=async n=>{
    await press(listen);
    await p.waitForFunction(k=>window.takes[k]?.currentTime>0&&!window.takes[k].paused,n);
    assert((await p.evaluate(()=>window.takes.at(-1).src)).endsWith(calls[n%3].clip+".mp3"));
  };
  for(const [i,call] of calls.entries()){
    await tile.locator(".tx-script").getByText("“"+call.line+"”",{exact:true}).waitFor();
    await fit(tile);
    assert(!await reply.isVisible());
    assert(!await next.isVisible());
    const view=tile.locator("svg[role=img]");
    scenes.add(await view.innerHTML());
    await hear(i);
    await press(pick(i===1?0:1));
    await p.waitForFunction(()=>window.takes.every(t=>t.paused));
    assert((await reply.textContent()).includes(call.reply));
    assert.equal(await tile.locator(".tx-choices button:disabled").count(),3);
    assert.equal(await tile.locator(".tx-choices button.missed").count(),i===1?0:1);
    assert((await pick(0).textContent()).includes("✓"));
    assert.equal(await next.evaluate(b=>b===document.activeElement),true);
    await fit(tile);
    if(i===0){
      await tab(0);
      await tab(2);
      await reply.waitFor();
      assert((await reply.textContent()).includes(call.reply));
    }
    if(i===2){
      assert.match(await view.getAttribute("aria-label"),/climbing/);
      scenes.add(await view.innerHTML());
    }
    await press(next);
  }
  assert.equal(scenes.size,4);
  await hear(3);
  await navigateSchool(p,"/course");
  await p.waitForFunction(()=>window.takes.every(t=>t.paused));
  assert(used.length>=3&&used.every(u=>calls.some(c=>u.endsWith(c.clip+".mp3"))));
});
