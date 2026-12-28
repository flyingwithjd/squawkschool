import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {mathIndex,mathByPage} from "../data/math-index.js";
import {drills} from "../js/core/mental-math.js";
const url=process.env.BASE||"http://127.0.0.1:8765";

await diagramTest(async({p,width,press,fit,open})=>{
  await p.goto(new URL("/tools",url).href);
  await press(p.locator('a[href="/mental-math"]'));
  const card=p.locator(".math-card"),box=p.locator(".math-box");
  await card.waitFor();
  assert.equal(await card.getAttribute("data-skill"),"runway");
  const snapshot=()=>p.evaluate(()=>localStorage.getItem("ppg.v1"));
  const initial=await snapshot();
  await fit(box);
  assert.equal(await card.locator("dd").last().textContent(),"?");
  const field=card.getByLabel("Runway number");
  const shown=()=>card.locator("dd").first().textContent();
  const check=card.locator(".calc-check");
  const hidden=async()=>{
    assert.equal(await card.locator("dd").last().textContent(),"?");
    assert.equal(await card.locator(".math-equation").count(),0);
    assert.equal(await card.locator(".math-options").count(),0);
  };
  const first=await shown(),r=parseInt(first,10);
  const other=r>18?r-18:r+18,letter=({L:"R",C:"C",R:"L"})[first.at(-1)];
  assert.ok(letter);
  assert.equal(await field.getAttribute("inputmode"),"numeric");
  assert.equal(await field.inputValue(),"");
  assert.equal(await card.locator(":checked").count(),0);
  await press(card.locator(".math-hint"));
  await hidden();
  assert.match(await card.locator(".math-steps").innerText(),/half a turn/);
  for(const raw of ["","0","37","1.2","105","xx","1e1"]){
    await field.fill(raw);
    await press(check);
    await hidden();
    assert.match(await card.locator("[role=alert]").innerText(),/1 to 36/);
  }
  await field.fill(String(other).padStart(2,"0"));
  await press(check);
  assert.match(await card.locator("[role=alert]").innerText(),/Choose L/);
  const options=card.getByRole("radiogroup");
  assert.equal(await options.getAttribute("aria-invalid"),"true");
  assert.equal(await options.getAttribute("aria-describedby"),await card.locator(".calc-notice").getAttribute("id"));
  assert.equal(await options.locator('[aria-invalid]').count(),0);
  assert.equal(await card.locator(".math-labels").getAttribute("aria-hidden"),null);
  assert.equal(await card.getByRole("definition").count(),2);
  await hidden();
  await field.fill(String(other)+letter.toLowerCase());
  assert.equal(await field.inputValue(),String(other));
  assert.equal(await options.getAttribute("aria-invalid"),null);
  assert.equal(await card.locator(":checked").getAttribute("value"),letter);
  await press(card.locator(`input[value=${letter==="L"?"C":"L"}]`));
  await press(card.locator(`input[value=${letter}]`));
  await press(check);
  assert.equal(await card.locator("dd").last().textContent(),other+letter);
  assert.match(await card.locator(".math-steps").textContent(),/^Correct/);
  assert.equal(await card.locator(".right").count(),2);
  await press(card.locator(".math-next"));
  await hidden();
  assert.equal(await card.locator("input[type=radio]").count(),0);
  assert.equal(await field.inputValue(),"");
  const n=Number(await shown());
  assert.notEqual(n,other);
  assert.notEqual(n,r);
  await field.fill(String(n));
  await field.press("Enter");
  assert.match(await card.locator(".math-steps").textContent(),/^Answer/);
  assert.equal(await card.locator(".wrong").count(),1);
  const picker=box.locator(".math-menu");
  await press(picker.locator("summary"));
  await picker.locator("input").fill("CROSSwind");
  await press(picker.getByRole("button",{name:"Crosswind at 30°, 45° or 60°",exact:true}));
  assert.equal(await card.getAttribute("data-skill"),"cross");
  const numeric=card.locator(".calc-entry input[type=text]").first();
  await numeric.fill("14");
  await press(check);
  assert.equal(await card.locator(".wrong input").inputValue(),"14");
  assert.equal(await card.locator(".math-steps strong").textContent(),"Answer · 8 kt");
  const skill=async title=>{
    await press(picker.locator("summary"));
    await picker.locator("input").fill(title);
    await press(picker.getByRole("button",{name:title,exact:true}));
    assert.equal(await numeric.inputValue(),"");
  };
  await skill("Arrival past the hour");
  await numeric.fill("1473");
  await press(check);
  assert.match(await card.locator("[role=alert]").innerText(),/24-hour/);
  assert.equal(await card.locator(".math-equation").count(),0);
  await numeric.fill("15:13Z");
  await numeric.press("Enter");
  assert.equal(await card.locator(".math-steps strong").textContent(),"Correct · 1513Z");
  await skill("Standard temperature aloft");
  const sign=card.getByRole("button",{name:"Change sign"});
  await press(sign);
  assert.equal(await numeric.inputValue(),"-");
  await numeric.fill("-9");
  await press(sign);
  assert.equal(await numeric.inputValue(),"9");
  await press(check);
  assert.equal(await card.locator(".math-steps strong").textContent(),"Correct · 9°C");
  assert.ok(await sign.isDisabled());
  await fit(box);
  await press(box.locator(".math-shuffle"));
  assert.notEqual(await card.getAttribute("data-skill"),"isa");
  await press(card.locator(".math-hint"));
  assert.ok((await card.locator(".math-steps").innerText()).length);
  assert.equal(await snapshot(),initial,"Tools drills must not change a learner’s record");
  const shared=await card.getAttribute("data-skill");
  assert.equal(new URL(p.url()).search,"?topic="+shared);
  await p.reload();
  await card.waitFor();
  assert.equal(await card.getAttribute("data-skill"),shared);
  assert.equal(await card.locator(".calc-field input").first().inputValue(),"");
  assert.equal(await card.locator(".math-steps").textContent(),"");

  // Render the actual component with every topic. Exercise all three
  // answer paths in an isolated DOM, using the real CSS at this width.
  const expected=mathIndex.reduce((n,t)=>n+drills[t.id].count,0);
  const results=await p.evaluate(async(all)=>{
    const {mountMath}=await import("/js/views/mental-math.js");
    const {mathIndex}=await import("/data/math-index.js");
    const {drills}=await import("/js/core/mental-math.js");
    const root=document.querySelector(".math-box");
    const errors=[];
    let rendered=0;
    const inspect=(id,i,stage)=>{
      const r=root.getBoundingClientRect();
      if(root.scrollWidth>root.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1)errors.push(id+" "+i+" overflow");
      for(const el of root.querySelectorAll("button,a,dd,dt,svg,.math-equation,.math-task .math-prompt,.math-steps p,.calc-part,.calc-select label")){
        const rect=el.getBoundingClientRect();
        if(!rect.width)continue;
        if(el.scrollWidth>el.clientWidth+1||rect.right>r.right+1||rect.left<r.left-1||el.tagName==="BUTTON"&&rect.height<42)
          errors.push([id,i,stage,el.tagName,el.textContent.slice(0,65),rect.width,el.scrollWidth,rect.height]);
      }
    };
    for(const t of mathIndex){
      const d=drills[t.id];
      const rounds=all?d.count:Math.min(3,d.count);
      const paths=all?["hint","right","wrong"]:["cycle"];
      const examples=new Map(Array.from({length:d.count},(_,i)=>{const e=d.at(i);return [e.question,e];}));
      for(const path of paths){
        const used=new Set();
        let last=-1;
        root.replaceChildren();
        mountMath(root,[t]);
        for(let i=0;i<rounds;i++){
          const question=root.querySelector(".math-task .math-prompt").textContent;
          if(used.has(question)||!examples.has(question))errors.push(t.id+" stale question");
          used.add(question);
          const {answer,fields,art,common,work}=examples.get(question);
          if(t.id==="runway"||t.id==="inbound"){
            if(root.querySelector(".math-labels div:last-child dd")?.textContent!=="?")errors.push(t.id+" answer drawn before entry");
          }
          if(t.id==="runway"){
            if(last===art[5]%18)errors.push("One answer gives away the next");
            last=art[5]%18;
          }
          if(root.querySelector(".math-steps").textContent)errors.push(t.id+" premature answer");
          inspect(t.id,i,"before");
          const mode=path==="cycle"?["hint","right","wrong"][i]:path;
          if(mode==="hint")root.querySelector(".math-hint").click();
          {
            const form=root.querySelector(".calc-entry");
            if(!form||form.querySelector(":checked")||root.querySelector(".math-equation")||form.querySelector("input").value!=="")errors.push(t.id+" premature entry");
            const change=mode==="wrong"?i%fields.length:-1;
            fields.forEach((f,k)=>{
              const part=form.querySelectorAll(".calc-part")[k];
              if(f.options){
                const value=change===k?f.options.find(v=>v!==f.value):f.value;
                part.querySelector(`input[value="${value}"]`).click();
              }else{
                const miss=(k===0?Object.keys(common)[0]:null)??(f.time?(f.value===1200?1300:1200):f.max?f.value===1?2:f.value-1:f.value+999);
                const value=String(change===k?miss:f.value);
                part.querySelector("input").value=f.time?value.padStart(4,"0"):value;
              }
            });
            form.querySelector(".calc-check").click();
            if((t.id==="runway"||t.id==="inbound")&&root.querySelector(".math-labels div:last-child dd")?.textContent!==answer)errors.push(t.id+" missing reveal");
            if(change===0&&Object.keys(common).length&&!root.querySelector(".math-steps").textContent.includes(Object.values(common)[0]))errors.push(t.id+" missing targeted correction");
            const verdict=root.querySelector(".math-steps strong")?.textContent;
            if(verdict!==(change===-1?"Correct · ":"Answer · ")+answer||form.querySelectorAll("input:enabled").length)errors.push(t.id+" wrong verdict "+verdict);
          }
          if(!root.querySelector(".math-equation")||!!root.querySelector(".wrong")!==(mode==="wrong"))errors.push(t.id+" wrong resolution");
          const equation=root.querySelector(".math-equation");
          if(work.includes("\n")&&!equation?.innerText.includes("\n"))errors.push(t.id+" lost a calculation step");
          inspect(t.id,i,mode);
          rendered++;
          if(i+1<rounds)root.querySelector(".math-next").click();
        }
      }
    }
    return {errors:errors.slice(0,12),rendered};
  },!!process.env.ALL_MATH);
  assert.deepEqual(results.errors,[],String(width)+": "+JSON.stringify(results.errors));
  if(process.env.ALL_MATH)assert.equal(results.rendered,3*expected);
  console.log(width,results.rendered,"math screens and solutions");
  const pages=process.env.MATH_PAGES?[...mathByPage.keys()]:["ap1/num","gl14/calc"];
  for(const key of pages){
    const cue=await open(key,".math-inline");
    assert.equal(await cue.evaluate(e=>e.open),false,key);
    const main=p.locator(".page-visual [data-viz]:visible > :visible").first();
    await main.waitFor().catch(e=>{throw new Error(key+" "+e.message);});
    const handle=await main.elementHandle();
    await press(cue.locator(":scope > summary"));
    await card.waitFor();
    const topics=mathByPage.get(key);
    if(topics.length>1){
      await press(picker.locator("summary"));
      await press(picker.locator("button").last());
    }
    assert.equal(await card.getAttribute("data-skill"),topics.at(-1).id,key);
    assert.equal(new URL(p.url()).search,"",key+" a lesson drill changed the address");
    await press(card.locator(".math-hint"));
    await fit(cue);
    await press(cue.locator(":scope > summary"));
    assert.ok(await handle.evaluate(el=>el.isConnected),key+" illustration replaced");
    await handle.dispose();
    assert.equal(await cue.evaluate(e=>e.open),false,key);
  }
});
