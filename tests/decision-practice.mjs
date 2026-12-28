// Run with BROWSER=1 (and optionally WEBKIT=1) to exercise the same cases
// on lesson pages and in the daily practice view. No microphone or WebGL needed.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
globalThis.window={addEventListener(){},matchMedia(){return{matches:false}}};
const saved=new Map();
globalThis.localStorage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
const {SCEN}=await import("../data/scenarios.js");
const {optionsFor}=await import("../js/viz/scenario.js");
const {sketch}=await import("../js/viz/case-art.js");
const {pagesOf}=await import("../js/core/flow.js");
const {parseSrc}=await import("../js/core/reading.js");
const {T5}=await import("../js/core/today.js");
const codes=new Set(JSON.parse(readFileSync(new URL("./fixtures/acs-6c.json",import.meta.url))).codes);
let seed=127;
const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let longest=0,shortest=0,count=0;
// A valid SVG can still depict the wrong problem. Guard both beats
// against switch fallthrough, and check the instrument each case needs.
const sceneOwners=new Map();
const instrumentClues={alt:"AMPS",pitot:"KNOTS",turb:"KNOTS",mag:"RPM",carb:"RPM"};
const positions=[0,0,0],sums=[0,0,0];
for (const [unit,list] of Object.entries(SCEN)){
  assert.equal(new Set(list.map(s=>s.id)).size,list.length);
  assert.ok(pagesOf(unit).some(p=>p.id==="scn"));
  for(const item of list){
    const [lid,section]=item.reading.split("/");
    assert.ok(section!=="scn"&&pagesOf(lid).find(p=>p.id===section),item.reading);
    for(const c of item.acs)assert.ok(codes.has(c),c);
    assert.ok(parseSrc(item.src).some(ref=>ref.url),item.src);
    assert.equal(item.steps.length,2);
    for(const [n,decision] of item.steps.entries()){
      count++;
      const opts=decision.o;
      const art=sketch(unit,item.id,n);
      assert.ok(art && !/NaN|Infinity|undefined/.test(art),item.id);
      if(n)assert.notEqual(art,sketch(unit,item.id,0),unit+"/"+item.id+" still shows the first situation");
      if(unit==="gl15"){
        if(item.id==="hole")assert.deepEqual([...art.matchAll(/data-papi="(\w+)"/g)].map(m=>m[1]),
          n?["red","red","red","red"]:["white","white","red","red"]);
      }
      const key=unit+"/"+item.id;
      const prior=sceneOwners.get(art);
      assert.ok(!prior||prior===key,`${key} reuses the graphic for ${prior}`);
      sceneOwners.set(art,key);
      if(instrumentClues[item.id])assert.ok(art.includes(">"+instrumentClues[item.id]+"<"),key);
      assert.equal(opts.filter(o=>o[1]==="best").length,1);
      assert.equal(opts[0][1],"best");
      assert.equal(opts.length,3);
      assert.equal(new Set(opts.map(o=>o[0])).size,3);
      for(const [i,[txt,,why]] of opts.entries()){
        assert.ok(txt.length>3 && why.length>25,item.id);
        sums[i]+=txt.length;
      }
      const lengths=opts.map(o=>o[0].length);
      if(lengths[0]>Math.max(...lengths.slice(1))) longest++;
      if(lengths[0]<Math.min(...lengths.slice(1))) shortest++;
      const seen=new Set();
      for(let trial=0;trial<60;trial++){
        const order=optionsFor(decision,rng);
        assert.deepEqual(new Set(order),new Set(opts));
        const pos=order.indexOf(opts[0]);
        positions[pos]++;
        seen.add(pos);
      }
      assert.equal(seen.size,3,item.id);
    }
  }
}
assert.equal(sceneOwners.size,count,"Every change in the situation gets a different picture");
assert.ok(count>=132);
assert.ok(longest/count<.43 && shortest/count<.43);
assert.ok(Math.max(...sums)/Math.min(...sums)<1.1);
assert.ok(positions.every(n=>Math.abs(n/count/60-1/3)<.04));
assert.equal(T5.scenario([]),null);
const day1=new Date(2026,2,21,12);
const pick=T5.scenario(["a","b"],day1);
assert.equal(T5.scenario(["a","b","c"],day1),pick);
assert.notEqual(T5.scenario(["a","b","c"],new Date(2026,2,22,12)),pick);
assert.equal(T5.scenario(["d"],day1),"d");
console.log(count,"decisions, best alone longest",longest,"shortest",shortest,"positions over 60 shuffles each",positions);

if(process.env.BROWSER) {
  const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
  const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
    executablePath:process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")
  });
  const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
  const widths=process.env.WIDTHS?.split(",").map(Number)||[320,390,768,1024,1366];
  try{
    for(const width of widths){
      const p=await browser.newPage({viewport:{width,height:width<=320?640:width<=390?844:width===1024?768:940},hasTouch:width<1200,isMobile:width<1200,reducedMotion:"reduce"});
      const errors=[];
      p.setDefaultTimeout(6500);
      p.on("pageerror",e=>errors.push(e.message));
      p.on("response",r=>{if(r.status()>=400&&!r.url().includes("favicon"))errors.push(r.url())});
      await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
      await p.goto(base+"/scenario");
      const v=p.locator(".viz.scen");
      await v.locator(".sc-opt").first().waitFor();
      assert.equal(await v.locator(".ctrl button").count(),0);
      const press=async locator=>width<1200 ? locator.tap() : locator.click();
      await press(v.locator(".sc-opt").first());
      await press(v.locator(".sc-next"));
      await press(v.locator(".sc-opt").last());
      await v.locator(".sc-again").waitFor();
      assert.ok(await p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem("sqs.today")).sod).length===1));
      assert.equal(await v.locator("a.sc-read").getAttribute("href"),"/lesson/gl1/papers");
      await press(v.locator("a.sc-read"));
      await p.waitForURL(/\/lesson\/gl1\/papers\/$/);
      await p.waitForSelector(".sec h2");
      let runs=0;
      for(const [unit,list] of Object.entries(SCEN)) {
        await p.goto(base+"/lesson/"+unit+"/scn");
        await v.locator(".sc-opt").first().waitFor();
        await p.waitForFunction(title=>document.querySelector(".scen option")?.textContent===title,list[0].t);
        await p.evaluate(()=>document.fonts.ready);
        const data=await v.evaluate((el,list)=>{
          const $=q=>el.querySelector(q),all=q=>[...el.querySelectorAll(q)];
          const issues=[];
          let marker="",played=0;
          const issue=t=>issues.push(marker+" "+t);
          function layout(){
            if(document.documentElement.scrollWidth>innerWidth+1)issue("body overflow");
            const host=el.getBoundingClientRect();
            for(const n of all("button:not(.gl),select,.sc-panel,.sc-art,.sc-context,.sc-opts,.sc-read,.sc-sources a")){
              const b=n.getBoundingClientRect();
              if(b.width===0||!n.getClientRects().length)continue;
              if(n.tagName!=="SELECT" && n.scrollWidth>n.clientWidth+1)issue("overflow "+n.className);
              if(b.left<host.left-1||b.right>host.right+1)issue("outside frame "+n.className);
              if(n.matches("select,.sc-opt,.sc-next,.sc-again") && b.height<42)issue("small target "+n.className);
            }
            if($("button button,button a"))issue("nested control");
          }
          function inspectArt(){
            const svg=$(".sc-art svg"),box=svg.getBoundingClientRect();
            const rects=[];
            for(const field of svg.querySelectorAll("text")){
              const r=field.getBoundingClientRect();
              if(r.left<box.left-1||r.right>box.right+1||r.top<box.top-1||r.bottom>box.bottom+1)issue("label outside "+field.textContent);
              if(rects.some(b=>r.top<b.bottom-1&&b.top<r.bottom-1&&r.left<b.right-1&&b.left<r.right-1))issue("overlap "+field.textContent);
              rects.push(r);
            }
          }
          function select(i){
            const picker=$("select");
            if(picker.getBoundingClientRect().width){
              picker.value=i;picker.dispatchEvent(new Event("change"));
            }else all(".chip")[i].click();
          }
          for (const [index,item] of list.entries()){
            select(index);
            for(let trial=0;trial<3;trial++) {
              for(const [step,q] of item.steps.entries()) {
                marker=item.id+"/"+trial+"/"+step;
                layout();inspectArt();
                const setup=$(".sc-context > .sc-set");
                if(!setup?.offsetHeight||setup.textContent!==item.set)issue("missing situation before decision");
                if(step>0 && !$(".sc-before"))issue("unclear which conditions changed");
                const correct=trial===0, option=q.o[trial][0],btn=all(".sc-opt").find(b=>b.lastChild.textContent===option);
                if(!btn)throw Error(marker+" missing response "+option);
                btn.click();played++;
                if(!!$(".sc-good")!==correct || !$(".sc-why"))issue("feedback");
                if(step===0&&!!$(".sc-again"))issue("ended early");
                layout();
                $(".sc-compare summary").click();
                if(all(".sc-option-note").length!==3)issue("missing comparison");
                layout();
                if(step===0){
                  $(".sc-next").click();
                  $(".sc-earlier summary").click();
                  if(!$(".sc-earlier").innerText.includes(option))issue("lost step");
                  $(".sc-earlier summary").click();
                }else{
                  $(".sc-sources summary").click();
                  layout();
                  if($(".sc-read")?.getAttribute("href")!=="/lesson/"+item.reading)issue("reading");
                  if(!$(".sc-sources a"))issue("reference");
                  if(trial<2)$(".sc-again").click();
                }
              }
            }
          }
          select(0);
          if(!$(".sc-again")||$(".sc-next"))issue("lost completed state");
          return {issues:[...new Set(issues)],played};
        },list);
        for(const a of data.issues)errors.push(unit+" "+a);
        runs+=data.played;
      }
      assert.equal(runs,count*3);
      assert.deepEqual(errors.slice(0,12),[]);
      console.log(width,runs,"responses, comparisons, sources, reading links, touch and daily case passed");
      await p.close();
    }
  }finally{await browser.close()}
}
