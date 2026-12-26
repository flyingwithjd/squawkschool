// A station is a locator. The visible inspection and the reading, not a
// remembered order on a numbered plan, determine the checklist state.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
await diagramTest(async({p,open,press})=>{
  const flow=await open("gl1/walk",".cl-walk");
  const q=s=>flow.locator(s);
  const go=async el=>{await el.evaluate(n=>n.scrollIntoView({block:"center",behavior:"instant"}));await press(el)};
  const act=name=>go(q("[data-act="+name+"]"));
  const station=i=>q(`[data-id=s${i}]`);
  const select=async n=>{
    await act("map");
    if(n%2)await go(station(n));else await station(n).press(n===4?"Space":"Enter");
    assert.equal(await station(n).getAttribute("aria-pressed"),"true");
    assert.equal(await q(".cl-map-button").getAttribute("aria-pressed"),"false");
    assert.match(await q(".cl-kicker").innerText(),new RegExp("Station "+n+" of 8","i"));
  };
  const count=async n=>assert.equal(await q(".cl-count b").textContent(),String(n));
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")).checklists.phases["r-walk"]);
  await q(".cl-plan image").evaluate(async node=>{
    const img=new Image();img.src=node.href.baseVal;await img.decode();
  });
  assert.equal(await q(".cl-plan button").count(),8);
  assert.equal(await q("[data-v=practice]").count(),0);
  for(const n of [7,5,3,1,8,2,6,4]){
    await select(n);
    await count(0);
  }
  async function pick(key) {
    if(await q(".cl-list-btn").isVisible())await act("list");
    const row=q("[data-line="+key+"]");
    if(!await row.isVisible())await go(row.locator("../..").locator(".cl-group-toggle"));
    await go(row);
    assert.equal(await row.getAttribute("aria-current"),"step");
    assert.equal(await q(".cl-focus").isVisible(),true);
  }
  const barHeight=()=>q(".cl-bar").evaluate(el=>el.offsetHeight);
  const startHeight=await barHeight();
  await pick("rsump");
  await act("do");
  assert.equal(await q("[data-cup]").count(),5);
  await go(q('[data-cup="3"]'));
  assert.match(await q("[data-cup=all]").getAttribute("aria-label"),/colorless layer/);
  await go(q("[data-cup=all]"));
  await go(q('[data-cup="1"]'));
  assert.match(await q("[data-cup=all]").getAttribute("aria-label"),/one clear blue/);
  await go(q("[data-cup=all]"));
  await go(q("[data-answer='0']"));
  await count(0);
  assert.match(await q(".cl-warning").innerText(),/water|grade|contaminat/i);
  await go(q("[data-answer='1']"));
  await count(0);
  assert.deepEqual((await saved()).issues,["rsump"]);
  assert.equal(await barHeight(),startHeight,"Flagging a check moved the toolbar");
  await act("skip");
  await p.goto(base+"/procedures");
  await go(p.getByRole("link",{name:/Review flagged items/}));
  await q("[data-jump=rsump]").waitFor();
  await go(q("[data-jump=rsump]"));
  await act("fresh");await count(0);
  assert.equal(await q(".cl-held").isVisible(),true,"new sample still requires verification");
  await act("do");await go(q("[data-answer='0']"));await count(1);
  assert.deepEqual((await saved()).issues,[]);
  assert.deepEqual((await saved()).held,[]);
  await act("next");
  await act("flag");
  assert.deepEqual((await saved()).held,["rlevel"]);
  await q(".cl-panel").selectOption("g");
  await count(0);
  await q(".cl-panel").selectOption("r");
  await count(1);
  await act("reset");await act("cancel");await count(1);
  await act("reset");await act("clear");await count(0);
  assert.deepEqual((await saved()).held,[]);
  await pick("pitot");
  await act("do");await go(q("[data-answer='0']"));await count(1);
  await p.reload();
  assert.equal(await q(".cl-brief h2").innerText(),"Pitot cover");
  await count(1);
});
