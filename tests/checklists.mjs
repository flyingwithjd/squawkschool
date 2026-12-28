// Drive each published path through the real router. Every button, decision
// (including its contrary example) and rendered diagram uses the actual UI.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";
import {book,emergencies,scenarios} from "../data/checklists/catalog.js";
import {preflight} from "../data/checklists/preflight.js";
import {normal} from "../data/checklists/normal.js";
import {emergency} from "../data/checklists/emergency.js";
const base=new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const ids=Object.keys(book).filter(id=>id!=="handprop");
await diagramTest(async ({p,width})=>{
  const bad=[],failed=[];
  p.on("console",m=>{if(m.type()==="error")failed.push(m.text())});
  let completed=0;
  for(const id of ids){
    await p.goto(base+"/procedures/"+id);
    const root=p.locator(".cl-book[data-checklist="+id+"]");
    await root.locator(".cl-brief").waitFor();
    assert.ok((await p.locator(".cl-head h1").innerText()).includes(book[id].title));
    for(const panel of ["r","g"]){
      if(await root.locator(".cl-panel").inputValue()!==panel)await root.locator(".cl-panel").selectOption(panel);
      const g=panel==="g";
      for(const [variant] of scenarios[id]||[[""]]){
        if(variant&&await root.locator(".cl-temp").inputValue()!==variant)await root.locator(".cl-temp").selectOption(variant);
        const {groups}=id==="walk"?{groups:preflight(g)}:emergencies.includes(id)?emergency(id,g,variant):normal(id,g,variant==="warm");
        const lines=groups.flatMap(q=>q.items);
        const errors=await root.evaluate((root,{lines,id,panel,variant})=>{
          const err=new Set(),q=s=>root.querySelector(s);
          const tag=id+"/"+panel+"/"+variant;
          let step;
          const context=()=>tag+"/"+step;
          function require(condition,msg){
            if(!condition)throw Error(context()+" "+msg+" "+(q(".cl-focus")?.innerText||"").slice(-200));
          }
          function layout(){
            if(document.documentElement.scrollWidth>innerWidth+1||root.scrollWidth>root.clientWidth+1)err.add(context()+" page overflow");
            for(const node of root.querySelectorAll(".cl-work-buttons button,.cl-bar button,.cl-brief span,.cl-brief h2,.cl-actions button,.cl-count,.cl-tools,.cl-gumps,.cl-flag-row,.cl-line[aria-current]")){
              if(node.offsetWidth && node.scrollWidth>node.clientWidth+2)err.add(context()+" clipped "+node.textContent.trim());
            }
            const svg=q("svg.cl-part");
            if(!svg)return;
            const box=svg.getBoundingClientRect();
            const labels=Array.from(svg.querySelectorAll("text"));
            for(const [i,el] of labels.entries()){
              const b=el.getBoundingClientRect();
              if(b.x<box.x-1||b.y<box.y-1||b.bottom>box.bottom+1||b.right>box.right+1)err.add(context()+" text out "+el.textContent);
              for(const other of labels.slice(i+1)){
                const c=other.getBoundingClientRect();
                if(Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top)>1.5&&Math.min(b.right,c.right)-Math.max(b.left,c.left)>1.5)
                  err.add(context()+" "+el.textContent+" overlaps "+other.textContent);
              }
            }
          }
          function click(act,value=""){
            const b=q("[data-act='"+act+"']"+value);
            require(b && !b.disabled && b.getBoundingClientRect().height>0,"unavailable "+act+value);
            b.click();layout();
          }
          function answer(fault){
            click("answer","[data-answer='"+(fault?0:1)+"']");
            require(q(".cl-warning") && !q(".cl-line[aria-current]").classList.contains("is-done"),"wrong answer accepted");
            if(!fault) require(!q(".cl-warning").textContent.includes(q(".cl-instruction p").textContent),"observed result repeated in warning");
            click("answer","[data-answer='"+(fault?1:0)+"']");
            if(fault){
              require(q(".cl-line[aria-current].is-held")&&q(".cl-warning")&&!q("[data-act=next]"),"fault falsely cleared");
              click("fresh");
            }
          }
          const checked=()=>Number(q(".cl-count b").textContent);
          require(root.dataset.panel===panel && root.dataset.variant===variant,"wrong panel or variant");
          require(q(".cl-source a").href.includes(".pdf#page="),"missing source");
          for(const [index,line] of lines.entries()){
            step=line.id;
            require(q(".cl-line[aria-current]")?.dataset.line===line.id,"wrong active item");
            require(q(".cl-brief h2").textContent===line.name,"wrong item title");
            require(checked()===index,"progress mismatch");
            layout();
            const t=line.task;
            if(!t){click("confirm");continue}
            if(t.kind==="inspect"){
              const observe=()=>{for(let n=0;n<(Array.isArray(t.action)?t.action.length:1);n++)click("do")};
              observe();answer(t.fault);
              if(!t.fault){click("fault");observe();answer(true)}
              observe();
              click("answer","[data-answer='0']");
            }else if(t.kind==="set"){
              const pos=t.positions.indexOf(t.target);
              click("set","[data-index='"+(pos?0:1)+"']");
              require(q(".cl-warning")&&checked()===index,"wrong setting accepted");
              require(!q(".cl-warning").textContent.includes(line.how),"instructions repeated in setting warning");
              click("set","[data-index='"+pos+"']");
            }else for(const a of t.actions)click("do");
            require(q(".cl-line[aria-current].is-done")&&checked()===index+1,"missing check");
            click("next");
          }
          require(q(".cl-end h2")?.textContent==="Rehearsal complete"&&checked()===lines.length,"incomplete");
          const findings=lines.filter(l=>l.task?.kind==="inspect").length;
          require((q(".cl-discuss")?.querySelectorAll("div").length||0)===findings,"missing debrief items");
          if(findings){
            q(".cl-discuss summary").click();
            layout();
            q(".cl-discuss summary").click();
          }
          return [...err];
        },{lines,id,panel,variant});
        bad.push(...errors);
        completed++;
      }
    }
  }
  // Both panels have completed all phases. Starting over on one must
  // preserve its emergency study and every item for the other aircraft.
  await p.goto(base+"/procedures");
  const redo=p.locator("[data-new]");
  await redo.waitFor();
  const panel=p.locator(".cl-home-head select");
  assert.equal(await panel.inputValue(),"g");
  await redo.click();
  await p.locator("[data-no]").click();
  assert.ok(await redo.isVisible());
  await redo.click();
  await p.locator("[data-yes]").click();
  assert.equal(await p.locator(".cl-banner h2").innerText(),book.walk.title);
  await panel.selectOption("r");
  assert.ok(await redo.isVisible());
  const stored=await p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")).checklists.phases);
  for(const key of ["r-walk","r-lowvolts-taxi","g-wingfire","g-efroll"]){
    assert.equal(stored[key]?.done?.length,stored[key]?.total,key);
    assert.ok(stored[key]?.total>0,key);
  }
  assert.ok(!stored["g-walk"]);
  await p.goto(base+"/procedures/walk");
  await p.locator(".cl-end h2").waitFor();
  await p.locator(".cl-end [data-act=clear]").click();
  const secondWalk=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1")).checklists.phases["r-walk"]);
  const next=await secondWalk();
  assert.equal(next.samples.rsump,false);
  assert.equal(next.samples.oil,true);
  assert.equal(next.findings.length,0);
  await p.reload();
  await p.locator(".cl-brief").waitFor();
  await p.locator(".cl-restart").click();
  await p.locator(".cl-reset [data-act=clear]").click();
  assert.deepEqual((await secondWalk()).samples,next.samples);
  console.log(width,completed,"rehearsals",bad.length,"layout issues",bad.slice(0,22));
  assert.deepEqual(failed,[]);
  assert.equal(bad.length,0);
});
