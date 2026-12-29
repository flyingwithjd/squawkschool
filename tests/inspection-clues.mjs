// Evidence stays visible before a decision. Only the debrief highlights it.
// Check the illustrated detail, marker on the aircraft and feedback together.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {majors,SUBS} from "../js/viz/skyhawk-parts.js";
import {reasoning as intro} from "../data/text/gl1.js";
import {reasoning as flight} from "../data/text/fl1.js";

await diagramTest(async ({p, width, open, press, fit})=>{
  const pre=await open("fl1/pre",".p3cap");
  const seen=new Set();
  let frame=0;
  async function lessonClue(root,base,path,key) {
    const item=key===base.initialFinding?base:base.topics[key];
    assert.ok(item,key+" has a matching question");
    assert.equal(await p.locator(".opening-case p:visible").innerText(),item.question);
    assert.equal(await p.locator(".why-reading > p").textContent(),item.why);
    const link=path+(item===base?"":(path.endsWith("/2")?"/":"/1/")+key);
    assert.equal(await p.locator(".teach-link").getAttribute("href"),"/teach/"+link);
    if(process.env.DETAILS)await root.locator(".inspection-art").screenshot({path:process.env.DETAILS+frame+++".png"});
  }
  const visible=el=>el.evaluate(e=>getComputedStyle(e).visibility==="visible");
  const checkDrawing=async r=>{
    const art=r.locator(".inspection-art");
    const alt=await art.getAttribute("aria-label");
    assert.ok(alt.length>16,alt);
    seen.add(alt);
    const ring=art.locator(".inspection-ring");
    assert.equal(await visible(ring),false,"Answer given away for "+alt);
    await fit(r);
    return ring;
  };
  for(const major of majors){
    for(const key of [major,...(SUBS[major]||[])]){
      await press(pre.locator(".ctrl [data-v="+key+"]"));
      await lessonClue(pre,flight.pre,"fl1/pre",key);
      const ring=await checkDrawing(pre);
      const button=pre.locator("summary");
      await press(button);
      assert.equal(await visible(ring),true,key);
      assert.ok((await pre.locator(".inspection-detail p").innerText()).length>35,key);
      await fit(pre);
      await press(button);
      assert.equal(await visible(ring),false,key);
    }
  }
  assert.equal(seen.size,17);
  const walk=await open("gl1/walk/view/2",".walk.p3cap");
  const findings=await p.evaluate(async()=> (await import("/js/viz/walkaround.js")).STATIONS.flatMap(s=>s.f.map(f=>({art:f.art,bad:f.bad,title:f.t}))));
  assert.equal(findings.length,20);
  const buttons=walk.locator(".wk-btns button"),stage=walk.locator(".stage");
  const uncover=async f=>{
    const tire=["cords","even"].includes(f.art);
    const inspect=walk.locator(".wk-roll");
    assert.equal(await inspect.isVisible(),tire);
    if(!tire)return;
    const svg=walk.locator(".inspection-art");
    assert.match(await svg.getAttribute("aria-label"),/pavement/);
    const patch=svg.locator("[data-patch]"),hub=svg.locator("[data-bolts]");
    const line=await hub.getAttribute("transform");
    assert.equal(await patch.getAttribute("opacity"),"0");
    assert.ok(!(await buttons.first().isVisible()));
    await press(inspect);
    await buttons.first().waitFor();
    assert.equal(await patch.getAttribute("opacity"),"1");
    assert.notEqual(await hub.getAttribute("transform"),line);
    assert.match(await svg.getAttribute("aria-label"),f.bad?/cords/:/even/);
  };
  for(const [i,f] of findings.entries()){
    assert.equal(await walk.locator(".wk-f > b").innerText(),f.title);
    await uncover(f);
    await lessonClue(walk,intro["walk/2"],"gl1/walk/2",f.art);
    const ring=await checkDrawing(walk);
    await stage.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    await p.waitForTimeout(process.env.MOTION?1760:115);
    if(process.env.SHOTS)await stage.screenshot({path:process.env.SHOTS+width+"-"+i+".png"});
    const issues=await stage.evaluate(el=>{
      const box=s=>el.querySelector(s).getBoundingClientRect();
      const a=el.getBoundingClientRect(),b=box(".wk-mark"),left=box(".tl"),right=box(".tr");
      return [
        b.left<a.left-1||b.right>a.right+1||b.top<a.top-1||b.bottom>a.bottom+1?"marker outside aircraft panel":"",
        left.right>right.left+1&&right.width&&right.height?"overlapping labels":"",
        b.top<Math.max(left.bottom,right.bottom)?"marker over text":""
      ].filter(Boolean);
    });
    assert.deepEqual(issues,[],width+" "+f.art+" "+issues.join(", "));
    await press(buttons.nth(Number(!f.bad)));
    assert.equal(await walk.locator(".wk-v.yes").count(),1,f.art);
    assert.equal(await visible(ring),true,f.art);
    assert.equal(await walk.locator(".wk-mark."+(f.bad?"bad":"ok")).count(),1,f.art);
    await fit(walk);
    await press(buttons.last());
  }
  assert.equal(seen.size,33);
  assert.match(await stage.locator(".tr").innerText(),/20.*20/);
  assert.equal(await walk.locator(".wk-f > b").innerText(),findings[0].title);
  // A poor choice still identifies the safe next step.
  for(const f of findings){
    await uncover(f);
    await press(buttons.nth(Number(f.bad)));
    assert.match(await walk.locator(".wk-v.no").innerText(), f.bad?/Stop for help/:/Keep checking/);
    await press(buttons.last());
  }
  const stored=()=>p.evaluate(()=>localStorage.getItem("ppg.v1"));
  const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
  await p.goto(base+"/teach/gl1/walk/2");
  await walk.locator(".wk-roll").waitFor();
  assert.equal(await walk.locator(".wk-f > b").innerText(),"Tire tread");
  // The first screen should include the clue, even with the phone
  // navigation present. The full aircraft is still available below it.
  async function firstScreen(root){
    await p.evaluate(async()=>{await document.fonts.ready;scrollTo({top:0,behavior:"instant"});});
    const box=await root.locator(".inspection-art").boundingBox();
    assert.ok(box.width>170 && box.height>75,"inspection size at "+width);
    const bottom=box.y+box.height;
    assert.ok(bottom<=p.viewportSize().height-(width<=620?55:0),"inspection below the fold at "+width+" · "+bottom);
    if(width<690)assert.ok(bottom<=(await root.locator(".stage").boundingBox()).y);
  }
  await firstScreen(walk);
  // Check the tracked point on the aircraft as well as the SVG above.
  const point=async()=>{
    await stage.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    await p.waitForTimeout(process.env.MOTION?1050:160);
    return stage.evaluate(el=>{
      const b=el.querySelector(".wk-mark").getBoundingClientRect(),a=el.getBoundingClientRect();
      return {x:b.left-a.left+b.width/2,y:b.top-a.top+b.height/2};
    });
  };
  const start=await point();
  const before=await stored();
  await walk.locator(".wk-roll").press("Enter");
  await buttons.first().waitFor();
  assert.ok(await buttons.first().evaluate(el=>el===document.activeElement));
  const finish=await point();
  assert.ok(finish.x>start.x+12&&finish.y<start.y-12,"Aircraft tread did not follow the quarter turn at "+width);
  await press(buttons.first());
  await press(buttons.last());
  assert.match(await walk.locator(".inspection-art").getAttribute("aria-label"),/fluid/);
  assert.equal(await p.evaluate(()=>location.pathname),"/teach/gl1/walk/2/gear/");
  assert.equal(await p.locator(".teaching h1").innerText(),intro["walk/2"].topics.gear.question);
  await p.goto(base+"/teach/fl1/pre");
  await pre.locator(".inspection-detail").waitFor();
  assert.match(await pre.locator(".inspection-art").getAttribute("aria-label"),/fluid/);
  await firstScreen(pre);
  await press(pre.locator(".ctrl [data-v=wing]"));
  await press(pre.locator(".ctrl [data-v=flaps]"));
  assert.equal(await p.locator(".teaching h1").innerText(),flight.pre.topics.flaps.question);
  assert.equal(await p.locator(".teach-links a").getAttribute("href"),"/lesson/fl1/pre/view/1/flaps");
  assert.equal(await stored(),before,"teach views must not affect a student’s record");
  // Saved seat inspection from the ordinary walkaround must not win over
  // an explicit link. Likewise a link cannot advance that saved station.
  for (const [target,root,pattern] of [
    ["fl1/pre/view/1/gear",pre,/fluid/],
    ["gl1/walk/view/2/cords",walk,/pavement/],
    ["gl1/walk/view/2/compass",walk,/bubble/],
    ["fl1/pre/view/1/trimtab",pre,/rod/]
  ]){
    await p.goto(base+"/lesson/"+target);
    await root.locator(".inspection-art").waitFor();
    assert.match(await root.locator(".inspection-art").getAttribute("aria-label"),pattern);
    assert.equal(await p.locator(".study-task:visible").count(),0,"No instructions for another part on a direct inspection link");
    await firstScreen(root);
    if (target.endsWith("/gear")) {
      // Tapping clear sky or the selected chip should not lose the
      // evidence on a link to a specific question.
      await press(pre.locator(".ctrl [data-v=gear]"));
      await pre.locator(".stage canvas").click({position:{x:8,y:8}});
      assert.equal(await pre.locator(".inspection-art").count(),1);
      assert.equal(await p.locator(".opening-case p:visible").innerText(),flight.pre.question);
      assert.equal(await p.locator(".teach-link").getAttribute("href"),"/teach/fl1/pre/1/gear");
    }
    if (target.endsWith("/compass")) {
      await press(buttons.last());
      const tabs=p.locator(".switch-lesson-view button");
      await press(tabs.first());
      assert.equal(await p.locator(".study-task:visible").count(),1);
      await press(tabs.last());
      assert.equal(await p.locator(".study-task:visible").count(),0);
    }
  }
  await open("gl1/walk/view/2",".walk.p3cap");
  assert.equal(await walk.locator(".wk-f > b").innerText(),findings[0].title);
});
