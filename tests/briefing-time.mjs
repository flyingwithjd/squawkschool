import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";
import { callAt } from "../js/viz/briefing-time.js";

const calls=[
  ["19Z",7,"Outlook"],
  ["20Z",6,"Outlook"],
  ["23Z",3,"Standard"],
  ["01Z",1,"Abbreviated"]
];
const kinds=["Abbreviated","Outlook","Standard"];
for(const [i,[t,hours,kind]] of calls.entries()){
  const c=callAt(i);
  assert.equal(c.now%24,parseInt(t,10));
  assert.equal(c.hours,hours);
  assert.equal(c.kind,kind.toLowerCase());
}

await diagramTest(async({open,press,fit})=>{
  const host=await open("gl8/brief",".page-visual");
  const tab=name=>press(host.locator(".switch-lesson-view").getByRole("button",{name,exact:true}));
  await tab("Call Flight Service");
  const panel=host.locator(".briefing-time");
  const click=name=>press(panel.getByRole("button",{name,exact:true}));
  const read=()=>panel.evaluate(el=>({
    result:el.querySelector(".caption").dataset.result,
    time:el.querySelector("svg.full").getAttribute("aria-label"),
    why:el.querySelector(".explain").innerText,
    pressed:[...el.querySelectorAll('button[aria-pressed=true]')].map(b=>b.textContent)
  }));
  await panel.waitFor();
  for(const [t,hours,kind] of calls){
    await click(t);
    const initial=await read();
    assert.equal(initial.result,"");
    assert.deepEqual(initial.pressed,[t]);
    assert.ok(initial.time.includes(hours+(hours===1?" hour ":" hours ")+"until departure"));
    assert.ok(initial.time.includes("call on day "+(t==="01Z"?15:14)));
    for(const label of kinds){
      await click(label);
      const result=await read();
      assert.equal(result.result,kind===label?"match":"change");
      assert.deepEqual(result.pressed,[t,label]);
      assert.ok(result.why.toLowerCase().includes(kind.toLowerCase()));
      await fit(panel);
    }
  }
  const last=await read();
  await tab("Return trip");
  await tab("Call Flight Service");
  await panel.waitFor();
  assert.deepEqual(await read(),last);
});
