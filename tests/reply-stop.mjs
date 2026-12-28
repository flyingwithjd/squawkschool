// The Entry calls and On final illustrations stay mounted when hidden.
// The old transmission must end before the next one can start.
import assert from "node:assert/strict";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";

await diagramTest(async({p,open,press})=>{
  await p.addInitScript(()=>{
    const Native=window.Audio;
    window.takes=[];
    window.Audio=class extends Native {
      constructor(src){super(src);this.muted=true;window.takes.push(this);}
    };
  });
  const root=await open("gl10/classes",".page-visual");
  const tab=name=>press(root.locator(".switch-lesson-view").getByRole("button",{name,exact:true}));
  const entry=root.locator(".worked-example .worked-listen");
  const tower=root.locator(".tower-final .worked-listen");
  const active=()=>p.evaluate(()=>window.takes.filter(t=>!t.paused).length);
  const hear=async button=>{
    await press(button);
    await p.waitForFunction(()=>window.takes.at(-1)?.currentTime>0&&!window.takes.at(-1).paused);
    assert.equal(await active(),1);
  };
  await hear(entry);
  await tab("On final");
  assert.equal(await active(),0);
  assert.match(await entry.textContent(),/Play reply/);
  await hear(tower);
  await tab("Satellite airport");
  assert.equal(await active(),0);
  assert.match(await tower.textContent(),/Hear Tower/);
  await tab("Entry calls");
  assert.equal(await active(),0);
  await hear(entry);
  await navigateSchool(p,"/course");
  await p.locator('main[data-page="course"]').waitFor();
  assert.equal(await active(),0);
});
