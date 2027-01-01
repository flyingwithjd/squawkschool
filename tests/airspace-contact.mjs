// A single recording, two different boundaries. Audio must be on demand and
// stop on changes. The full call stays readable without its optional MP3.
import assert from "node:assert/strict";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";
await diagramTest(async({p,open,press,fit})=>{
  const requests=[];
  p.on("request",r=>{if(r.url().includes("/radio/audio/"))requests.push(r.url());});
  await p.addInitScript(()=>{
    window.takes=[];
    const Base=window.Audio;
    window.Audio=class extends Base{
      constructor(src){super(src);this.muted=true; window.takes.push(this);}
    };
  });
  const panel=await open("gl10/classes",".worked-example");
  const tabs=panel.locator(".worked-choice button"), listen=panel.locator(".worked-listen");
  assert.deepEqual(requests,[]);
  const recordings=[];
  for(const [i,word] of ["Aircraft calling","Whiskey","radar contact","radar contact"].entries()){
    await press(tabs.nth(i));
    assert.match(await panel.locator(".worked-cue").textContent(),new RegExp(word));
    await fit(panel);
    await press(listen);
    await p.waitForFunction(n=>window.takes[n]?.currentTime>0 && !window.takes[n].paused,i);
    recordings.push(await p.evaluate(()=>window.takes.at(-1).src));
    assert.equal(await p.evaluate(()=>window.takes.filter(t=>!t.paused).length),1);
    if(!i) {
      await press(listen);
      assert(await p.evaluate(()=>window.takes[0].paused));
    }
  }
  assert.equal(new Set(recordings).size,3);
  assert.equal(recordings[2],recordings[3]);
  await navigateSchool(p, "/course");
  await p.waitForFunction(()=>window.takes.every(t=>t.paused));
  assert(requests.length>=3 && requests.every(r=>/\/takes\/\w+\.(?:mp3|ogg)$/.test(r)));
});
