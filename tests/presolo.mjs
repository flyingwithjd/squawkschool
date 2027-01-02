import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {ranges} from "../data/presolo.js";
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
const seed={v:1,created:56,items:{},presolo:{airport:"KOLD",plane:"",sheets:{[JSON.stringify(["KOLD",""])]:{airport:"KOLD",plane:"",ans:{0:"Old Field",2:"27 right",7:"Wait at the hold line",11:"Check wind"}}}}};
await diagramTest(async({p,press,fit,width})=>{
  const downloads = new Set();
  p.on("request",r=>downloads.add(new URL(r.url()).pathname));
  await p.goto(base+"/presolo");
  const sheet=p.locator(".solo-sheet");
  const field=p.getByLabel("Solo airport",{exact:true});
  const type=p.getByLabel("Make and model",{exact:true});
  const saved=p.getByLabel("Saved worksheets",{exact:true});
  const text=i=>p.locator("#solo-"+i);
  await sheet.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  for(const url of ["/js/views/quiz.js","/js/views/checks.js","/data/index.js"])
    assert.ok(!downloads.has(url),"Opening the worksheet fetched "+url);
  assert.equal(await text(0).inputValue(),"Old Field");
  assert.equal(await text(7).inputValue(),"Wait at the hold line");
  assert.equal(await text(11).inputValue(),"Check wind");
  await field.fill("Field B");
  assert.equal(await text(2).inputValue(),"");
  await text(2).fill("Runways 06 and 24");
  await type.fill("C172S");
  assert.equal(await text(2).inputValue(),"");
  await text(7).fill("Wait for crossing clearance");
  await press(sheet.locator("summary").last());
  await text(15).fill("School go-around procedure");
  await fit(sheet);
  await field.fill("kold");
  assert.equal(await text(7).inputValue(),"");
  await type.clear();
  assert.equal(await text(7).inputValue(),"Wait at the hold line");
  await saved.selectOption({label:"Field B · C172S"});
  assert.equal(await text(15).inputValue(),"School go-around procedure");
  assert.equal(await saved.locator("option").count(),4);
  await press(sheet.locator('a[href="/lesson/fl8/stab"]'));
  await p.locator(".lesson-body .sec").waitFor();
  await p.goBack();
  await text(15).waitFor();
  assert.equal(await text(15).inputValue(),"School go-around procedure");
  await text(7).fill("No stale notes");
  await p.reload();
  await sheet.waitFor();
  assert.equal(await text(7).inputValue(),"No stale notes");
  await saved.selectOption({label:"Field B"});
  assert.equal(await text(2).inputValue(),"Runways 06 and 24");
  await saved.selectOption({label:"KOLD"});
  assert.equal(await text(2).inputValue(),"27 right");
  assert.equal(await text(7).inputValue(),"Wait at the hold line");
  await field.fill("Very long field identifier ".repeat(2));
  await type.fill("Sample trainer with a longer model name");
  await text(0).fill("My test");
  await fit(sheet);
  await saved.selectOption({label:"Field B · C172S"});
  if(width===1366&&!process.env.WEBKIT){
    await p.emulateMedia({media:"print"});
    await p.locator(".solo-paper").waitFor();
    const text=await p.locator(".solo-paper").innerText();
    assert.match(text,/School go-around procedure/);
    assert.ok(!text.includes("27 right"));
    if(process.env.PRINT_TO)await p.pdf({path:process.env.PRINT_TO,format:"Letter",margin:{top:"0.43in",bottom:"0.43in",left:"0.55in",right:"0.55in"}});
    await p.emulateMedia({media:"screen"});
  }
  const keys=await p.evaluate(async()=>{
    const v=document.querySelector("meta[name=build]").content;
    const {drawSolo}=await import("/js/views/presolo.js?v="+v);
    const {QUESTIONS}=await import("/data/index.js?v="+v);
    const {S}=await import("/js/core/store.js?v="+v);
    const sample=()=>drawSolo().map(id=>[id,QUESTIONS[id].t]);
    const draws=Array.from({length:20},sample);
    const prior=S().items;
    // Even when nearly everything was just reviewed, cover distinct
    // topics without filling the first section with one repeated topic.
    S().items=Object.fromEntries(Object.values(QUESTIONS).filter(q=>q.t!=="rg1.solo").map(q=>[q.id,{n:1,due:Date.now()+86400000}]));
    draws.push(sample());
    S().items=prior;
    return draws;
  });
  for(const draw of keys){
    assert.equal(draw.length,30);
    assert.equal(new Set(draw.map(([id])=>id)).size,30);
    for(const [n,topics] of ranges){
      const covered=draw.filter(([,name])=>topics.includes(name));
      assert.equal(covered.length,n);
      assert.equal(new Set(covered.map(([,name])=>name)).size,n);
    }
  }
  await press(p.locator(".solo-test button"));
  await p.locator(".q-count").waitFor();
  assert.equal(await p.locator(".q-count").innerText(),"1 / 30");
  assert.equal(await p.locator(".q-clock").count(),0);
  while(!await p.locator(".choice").count())await press(p.locator(".exam-next"));
  const at=await p.locator(".q-count").innerText();
  await press(p.locator(".choice").first());
  await press(p.locator(".exam-next"));
  await p.getByText((parseInt(at)+1)+" / 30",{exact:true}).waitFor();
  await press(p.locator(".qend"));
  await press(p.locator(".exam-submit"));
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem("ppg.v1")).sims?.at(-1)?.stage==="presolo");
  await press(p.getByRole("button",{name:"Done",exact:true}));
  await sheet.waitFor();
  assert.equal(await text(7).inputValue(),"No stale notes");
  assert.ok(await text(2).isVisible());
  assert.equal(await p.evaluate(()=>scrollY),0);
  if(width===390){
    // Both tabs can be on the same route and have different worksheets.
    const other=await p.context().newPage();
    await other.goto(base+"/presolo");
    await other.getByLabel("Solo airport",{exact:true}).fill("KOTHER");
    await other.getByLabel("Make and model",{exact:true}).clear();
    await other.locator("#solo-7").fill("New taxi route");
    await p.waitForFunction(()=>JSON.parse(localStorage.getItem("ppg.v1")).presolo?.airport==="KOTHER");
    await text(2).fill("A different runway");
    await other.waitForFunction(()=>localStorage.getItem("ppg.v1").includes("A different runway"));
    await other.locator("#solo-1").fill("Compare the elevation");
    await p.waitForFunction(()=>localStorage.getItem("ppg.v1").includes("Compare the elevation"));
    await other.close();
    await p.reload();
    await sheet.waitFor();
    await saved.selectOption({label:"KOTHER"});
    assert.equal(await text(7).inputValue(),"New taxi route");
    assert.equal(await text(1).inputValue(),"Compare the elevation");
    assert.equal(await text(2).inputValue(),"");
    await saved.selectOption({label:"Field B · C172S"});
    assert.equal(await text(2).inputValue(),"A different runway");
  }
},{prepare:p=>p.addInitScript(s=>{
  if(!localStorage.getItem("ppg.v1"))localStorage.setItem("ppg.v1",JSON.stringify(s));
},seed)});
