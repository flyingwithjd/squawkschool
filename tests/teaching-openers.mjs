// A shared teaching address must show the example in the question, even
// when the same exercise usually draws its first example from a deck.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {SIGNS} from "../js/viz/signs.js";

const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
await diagramTest(async({p,press,fit})=>{
  const teach=async(key,selector)=>{
    await p.goto(base+"/teach/"+key);
    const f=p.locator(".teaching "+selector);
    await f.waitFor();
    await p.evaluate(()=>document.fonts.ready);
    await fit(f);
    return f;
  };
  // Start where the question is happening. The inner case and the broader
  // discussion must have distinct controls and reveal independently.
  for(const [key,selection] of [
    ["fl1/crm","Traffic"],
    ["gl2/combust","Hot spot"],
    ["ap5/rwy","Lights out"],
    ["wx3/mech","More wind"],
    ["gl6/what","30 lb"],
    ["fl7/what","From left"],
    ["fl7/talk","Drifting"],
    ["gl8/adv","18Z"],
    ["rg3/fuel","Wind"],
    ["gl9/kinds/2","Autoland"],
    ["gl9/systems/2","Both screens"],
    ["fl10/poweron","Sinking"],
    ["gl14/fp","Parked"],
    ["gl15/prep","Route"],
    ["gl16/sa","30 s later"],
    ["gl16/hf/2","Today"],
    ["gl18/how","Notice"]
  ]){
    const link=key.split("/").slice(0,2).join("/");
    await p.goto(base+"/teach/"+key);
    await p.locator('.teaching .teach-links a[href^="/lesson/'+link+'"]').waitFor();
    const example=p.locator(".teaching .worked-example:visible").first();
    await example.waitFor();
    assert.equal(await example.locator('.worked-choice button[aria-pressed="true"]').innerText(),selection,key);
    await press(example.getByRole("button",{name:"Check this case",exact:true}));
    assert.ok(await example.locator(".worked-reason").isVisible(),key);
    assert.equal(await p.locator(".teach-reveal[open]").count(),0,key);
    if(key==="gl9/systems/2")assert.match(await example.locator("svg").first().getAttribute("aria-label"),/failed attitude source/);
    await fit(example);
    await press(example.getByRole("button",{name:"Hide case answer",exact:true}));
    assert.ok(await example.locator(".worked-reason").isHidden(),key);
  }
  const calls=await teach("gl4/dir",".call-exercise");
  assert.match(await calls.locator(".call-field svg").getAttribute("aria-label"),/right traffic, Runway 27.*on the north side/i);
  assert.match(await calls.locator(".call-script").textContent(),/right downwind Runway Two Seven/i);
  await press(calls.getByRole("button",{name:"Left",exact:true}));
  assert.match(await calls.locator(".call-field svg").getAttribute("aria-label"),/left traffic, Runway 27.*on the south side/i);
  const signs=await teach("ap4/learn","figure.signs");
  assert.equal(await signs.locator("select").inputValue(),"same");
  const meanings=[
    ["toff",/White 22 on red/],
    ["rloc",/Yellow 22 on black/],
    ["to22",/Black 22 and a right arrow on yellow/]
  ];
  for(const [id,expected] of meanings){
    await press(signs.locator('.sg-btn[data-sign="'+id+'"]'));
    assert.match(await signs.locator(".sg-scene").getAttribute("aria-label"),expected);
    await fit(signs);
  }
  await signs.locator("select").selectOption("all");
  assert.equal(await signs.locator(".sg-wall .sg-btn").count(),SIGNS.length);

  const drill=await teach("ap4/drill","figure.signs.sg-drill");
  const sign=drill.locator(".sg-scene");
  const first=await sign.getAttribute("aria-label");
  assert.match(first,/arrow and A.*yellow B.*C and right arrow/);
  await press(drill.getByRole("button",{name:"Show choices"}));
  await press(drill.locator('.sg-choices [data-sign="dir"]'));
  await press(drill.locator(".sg-details .pri"));
  assert.notEqual(await sign.getAttribute("aria-label"),first);

  const wx=await teach("gl8/catgame",".wxg"), report=wx.locator(".wg-rep");
  const a=await report.innerText();
  assert.match(a,/10SM SCT008/);
  for(const cat of ["VFR","IFR"]){
    if(cat==="IFR")assert.equal(await report.innerText(),a.replace("SCT008","BKN008"));
    await press(wx.getByRole("button",{name:cat,exact:true}));
    assert.match(await wx.locator(".wg-out strong").first().textContent(),new RegExp("Correct · "+cat+"$"));
    await fit(wx);
    await press(wx.locator(".wg-more button"));
  }
  assert.equal(await wx.locator(".mt-prog").textContent(),"2 / 2 correct");
  assert.equal(await wx.locator(".wg-choices [aria-pressed=true]").count(),0);
  await press(wx.locator('[data-v="taf"]'));
  assert.match(await report.innerText(),/^TAF/);

  for(const id of ["gl16","ad1"]){
    const f=await teach(id+"/att",".attitude");
    const scene=await f.locator(".att-picture").innerHTML();
    const options=await f.locator(".mn-row button").allTextContents();
    for(const [i,key] of ["macho","inv"].entries()){
      assert.equal(await f.locator(".att-picture").innerHTML(),scene);
      assert.deepEqual(await f.locator(".mn-row button").allTextContents(),options);
      assert.equal(await f.locator(".att-thought .label").textContent(),"Pilot "+(i+1)+" / 2");
      await press(f.locator('[data-id="'+key+'"]'));
      assert.match(await f.locator("[role=status]").innerText(),new RegExp((i+1)+" of "+(i+1)+" correct"));
      await fit(f);
      await press(f.locator("[role=status] button"));
    }
    assert.equal(await f.locator(".att-thought .label").textContent(),"Thought 1 / 10");
    assert.equal(await f.locator(".mn-row .on").count(),0);
  }
});
