// Exercise every public teaching link under its real responsive styles.
// Set WEBKIT, WIDTH, ONLY (path regex) or REPORT for a local audit.
import { navigateSchool } from "./viz-driver.mjs";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {appendFileSync,writeFileSync} from "node:fs";
import topics from "../data/teaching-index.js";
const {webkit,chromium}=createRequire(import.meta.url)("playwright-core");
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
  executablePath:process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
const width=+(process.env.WIDTH||390),height=+(process.env.HEIGHT||850);
const filter=new RegExp(process.env.ONLY||".");
const report=process.env.REPORT;
if(report)writeFileSync(report,"");
let key="",n=0;
const faults=[];
async function fresh(){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:"reduce",hasTouch:width<1000,isMobile:width<1000});
  p.setDefaultTimeout(6500);
  p.on("pageerror",err=>faults.push([key,err.message]));
  p.on("console",m=>{if(m.type()==="error"&&/viz failed|svg|invalid value/i.test(m.text()))faults.push([key,m.text().slice(0,140)]);});
  await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
  await p.goto(base+"/course");
  await p.locator("main h1").first().waitFor();
  return p;
}
try{
  let p=await fresh();
  for(const [path,[question]] of Object.entries(topics)){
    if(!filter.test(path))continue;
    // Browsers limit the number of history changes per tab.
    if(n&&n%38===0){await p.close();p=await fresh();}
    key=path;
    const [id,sid,tab=1,focus]=path.split("/");
    const {reasoning}=await import("../data/text/"+id+".js");
    const item=reasoning[sid+(tab>1?"/"+tab:"")];
    const reason=focus?item.topics[focus]:item;
    try{
      await navigateSchool(p, "/teach/"+path);
      await p.waitForFunction(q=>{
        const host=document.querySelector(".teaching");
        const active=host?.querySelector("[data-viz]");
        return host?.querySelector("h1")?.innerText.trim()===q&&active?.childElementCount;
      },question);
      const stats=await p.evaluate(async({id,sid,tab,focus,reason})=>{
        const host=document.querySelector(".teaching"),issues=[];
        const find=selector=>host.querySelector(selector);
        // Children of a closed details element may still have a layout
        // rectangle even when the browser skips painting the whole subtree.
        const rendered=el=>el.checkVisibility({visibilityProperty:true})&&el.getBoundingClientRect().height>0;
        const step=()=>new Promise(resolve=>requestAnimationFrame(resolve));
        await document.fonts.ready;
        await step();
        const viz=find("[data-viz]"),why=find(".teach-reveal"),second=find(".teach-second");
        const open=find(".teach-links a").pathname;
        const finding=focus||reason.initialFinding;
        const target="/lesson/"+id+"/"+sid+((finding||find(".lesson-pane"))?"/view/"+tab+(finding?"/"+finding:""):"");
        if(!rendered(viz)||viz.getBoundingClientRect().height<36)issues.push("empty illustration");
        if(open!==target)issues.push("links "+open+" rather than "+target);
        if(!find(".teach-sources").children[1])issues.push("missing reference");
        if(why.open||rendered(second)||rendered(why.querySelector("p")))issues.push("answer exposed");
        const bounds=()=>{
          if(document.documentElement.scrollWidth>innerWidth+1)issues.push("page overflow");
          for(const el of host.querySelectorAll("header a,header button,.teach-reveal summary,.switch-lesson-view button,.teach-sources a")){
            if(!rendered(el))continue;
            if(el.scrollWidth>el.clientWidth+2||el.offsetHeight<42)issues.push("clipped or small "+el.innerText.slice(0,26));
          }
        };
        bounds();
        const text=viz.innerText,heading=find("h1");
        const extra=heading.offsetHeight-[...heading.children].find(rendered).offsetHeight;
        const sourceLinks=[...host.querySelectorAll(".teach-sources a")].map(el=>el.href);
        const stage=viz.querySelector(".stage")||viz;
        const out={type:viz.dataset.viz,extra,top:Math.round(stage.getBoundingClientRect().top+scrollY),
          height:viz.offsetHeight,sourceLinks,source:reason.source,text,alt:stage.querySelector("svg,canvas")?.getAttribute("aria-label")||""};
        why.querySelector("summary").click();
        for(let k=0;k<7&&!rendered(second);k++)await step();
        if(!rendered(second)||!host.classList.contains("revealed")||why.querySelector("p").textContent!==reason.why
          ||second.querySelector("h2").textContent!==reason.change)issues.push("first reveal");
        const next=second.querySelector("details"),answer=next.querySelector("p");
        if(rendered(answer))issues.push("second answer exposed");
        next.querySelector("summary").click();
        if(!rendered(answer)||answer.textContent!==reason.answer)issues.push("second reveal");
        bounds();
        why.querySelector("summary").click();
        for(let k=0;k<7&&rendered(second);k++)await step();
        if(rendered(second)||next.open||host.classList.contains("revealed"))issues.push("did not reset");
        return {...out,issues:[...new Set(issues)]};
      },{id,sid,tab,focus,reason});
      if(stats.issues.length)faults.push([path,...stats.issues]);
      if(report)appendFileSync(report,JSON.stringify({path,question,why:reason.why,...stats})+"\n");
    }catch(e){faults.push([path,e.message.slice(0,120)]);}
    if(++n%50===0)console.log(n,"teaching views",faults.length,"issues");
  }
  assert(n>0);
  console.log({width,views:n,faults:faults.length});
  if(faults.length)console.error(faults.slice(0,30));
  assert.equal(faults.length,0);
}finally{await browser.close();}
