// Exercise the relationships students need to see, including after undo,
// changing the reference view, moving a task and losing an alternate.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {approachView} from "../js/viz/approachillusion.js";

await diagramTest(async({open,press,fit})=>{
  const choose=(fig,key)=>press(fig.locator('[data-v="'+key+'"]'));
  const texts=fig=>fig.locator(".stage svg text").allTextContents();
  const sameLine=async(fig,left,right)=>{
    const positions=await fig.locator(".stage svg text").evaluateAll((nodes,words)=>
      words.map(word=>nodes.find(n=>n.textContent===word)?.getBoundingClientRect().y),[left,right]);
    assert.ok(Math.abs(positions[0]-positions[1])<3,[left,right,positions].join(" "));
  };

  const attitude=await open("gl17/sd",".sdis");
  await choose(attitude,"spiral");
  await sameLine(attitude,"Still turning","Wings level");
  assert.match((await texts(attitude)).join(" "),/Actual bank.*Pulling can tighten/);
  await choose(attitude,"slow");
  assert.match((await texts(attitude)).join(" "),/Actual pitch.*Nose dropping.*stall/);
  await fit(attitude);
  const turn=await open("gl17/sd/view/2",".turn-sense");
  await choose(turn,"steady");
  await sameLine(turn,"Right turn","Feels straight");
  await choose(turn,"stop");
  await sameLine(turn,"Straight","Left turn");
  await fit(turn);

  const sleep=await open("gl17/stress/view/2",".sleep-log");
  const hours=async()=>(await texts(sleep)).filter(s=>s.endsWith(" h"));
  await choose(sleep,"short");
  assert.deepEqual(await hours(),["5 h","6 h","5 h","6 h"]);
  await choose(sleep,"tired");
  assert.deepEqual(await hours(),Array(4).fill("8 h"));
  await fit(sleep);

  const approach=await open("gl17/opt",".night-final");
  const canvas=approach.locator("canvas");
  // Sample the solid line immediately below the runway in CSS pixels.
  // Both the runway and its measurement should use the same perspective.
  async function checkWidth(key,revealed){
    const [w,h]=await canvas.evaluate(c=>[c.clientWidth,c.clientHeight]);
    const view=approachView(w,h,key);
    const [left,threshold]=view.surface(-view.half,0);
    const y=threshold+4+(h-threshold-4)*.25;
    const drawn=await canvas.evaluate((c,y)=>{
      const ctx=c.getContext("2d"),at=Math.floor(y*c.height/c.clientHeight);
      const row=ctx.getImageData(0,at,c.width,1).data;
      const center=Math.floor(c.width/2);
      // Daylight grass is bright too. A measurement line sits on a dark band.
      const above=ctx.getImageData(center,at-Math.round(6*c.height/c.clientHeight),1,1).data;
      const marked=i=>above[1]<60&&row[i*4+1]>100;
      let start=center,end=center;
      while(start>0&&marked(start-1))start--;
      while(end<c.width&&marked(end+1))end++;
      // The dimension extends one CSS pixel past each edge at its cap.
      return Math.max(0,(end-start)*c.clientWidth/c.width-2);
    },y);
    const expected=revealed?w-2*left:0;
    assert.ok(Math.abs(drawn-expected)<2.5,key+" measured "+drawn+" vs "+expected);
  }
  for(const [key,answer,feeling] of [["narrow","low","Feels high"],["wide","high","Feels low"]]){
    await approach.locator("select").selectOption(key);
    await checkWidth(key,false);
    await choose(approach,answer);
    await checkWidth(key,true);
    assert.ok((await approach.locator(".illusion-profile").textContent()).includes(feeling));
    await fit(approach);
    await press(approach.locator(".ctrl button"));
    await checkWidth("reference",true);
  }

  const risk=await open("gl16/risk",".risk-lab");
  await press(risk.locator(".rm-action"));
  assert.match(await risk.locator(".rm-hint").textContent(),/Same likelihood/);
  assert.equal(await risk.locator(".rm-now[aria-pressed=true]").textContent(),"Low");
  await press(risk.getByRole("button",{name:"Runway",exact:true}));
  await press(risk.locator(".rm-action"));
  assert.match(await risk.locator(".rm-hint").textContent(),/Same severity/);
  await press(risk.locator(".rm-origin"));
  assert.equal(await risk.locator(".rm-now,.rm-origin").count(),0);
  await fit(risk);

  const work=await open("gl16/work",".workload");
  await choose(work,"traffic");
  assert.ok((await texts(work)).includes("Arrival · 3 over"));
  await sameLine(work,"Arrival","1");
  await choose(work,"chart");
  await sameLine(work,"Ground","1");
  await choose(work,"weather");
  await sameLine(work,"Cruise","4");
  assert.ok((await texts(work)).includes("Arrival · 1 over"));
  await fit(work);

  const pave=await open("ad1/pave",".flight-ready");
  for(const [key,count] of [["fuel",3],["fuel",4],["ride",3],["rest",2],["fuel",1],["weather",0]]){
    await choose(pave,key);
    const label=await pave.locator(".ctrl>.label").textContent();
    if(count===0)assert.match(label,/Recheck/);
    else if(count===4)assert.match(label,/Change/);
    else assert.ok(label.startsWith(count+" concern"));
  }
  await fit(pave);

  const div=await open("ad2/sbt",".diversion");
  const remaining=async()=>(await texts(div)).filter(s=>s.endsWith("min left"));
  await choose(div,"wait");
  assert.deepEqual(await remaining(),[]);
  await choose(div,"mill");
  assert.deepEqual(await remaining(),["49 min left","39 min left"]);
  await choose(div,"closed");
  assert.deepEqual(await remaining(),["39 min left"]);
  await div.locator("input[type=range]").fill("4");
  assert.deepEqual(await remaining(),["45 min left"]);
  await fit(div);
});
