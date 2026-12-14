// Serve the site, then run with NODE_PATH pointing to playwright-core.
// SHOTS=/tmp/course captures one stage per visualization family. ALL_SHOTS=1
// captures every occurrence. Set WIDTH to audit another responsive layout.
import {createRequire} from "node:module";
import {mkdirSync,appendFileSync,writeFileSync} from "node:fs";
import {LESSONS} from "../data/index.js";
import {mergeSections} from "../js/views/merge-sections.js";
import {PAGE_ORDER} from "../data/order.js";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const width=+(process.env.WIDTH||390),height=+(process.env.HEIGHT||900);
const out=process.env.SHOTS, base=process.env.BASE||"http://127.0.0.1:8765/";
const all=[];
for(const [id,l] of Object.entries(LESSONS)){
  const a=await import("../data/text/"+id+".js");
  const b=l.textx?await import("../data/text/x/"+id+".js"):null;
  mergeSections(a.default.sections,b?.default.sections||[],PAGE_ORDER[id]).forEach((s,i)=>{
    all.push({name:id+"/"+s.id,route:"#/lesson/"+id+"/"+i,title:s.title,viz:[].concat(s.viz||[]).map(v=>v.type)});
  });
}
const seen=new Set(),report=process.env.REPORT;
if(out)mkdirSync(out,{recursive:true});
if(report)writeFileSync(report,"");
const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
let count=0,n=0,errors=0,flags=0;
try{
  const page=await b.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:"reduce"});
  page.setDefaultTimeout(6000);
  await page.addInitScript(()=>localStorage.setItem("sqs.access","1"));
  const messages=[];
  page.on("pageerror",e=>messages.push(e.message));
  page.on("console",m=>{if(m.type()==="error"&&m.text().includes("viz failed"))messages.push(m.text())});
  await page.goto(base+"#/course");
  await page.waitForSelector("main h1");
  // Keep sticky navigation out of element captures without changing its layout.
  if(out)await page.addStyleTag({content:"body > header, body > nav {visibility:hidden}"});
  for(const entry of all){
    if(process.env.ONLY && !new RegExp(process.env.ONLY).test([entry.name,...entry.viz].join(" ")))continue;
    ++n;messages.length=0;
    const problems=[];
    try{
      await page.evaluate(hash=>{location.hash=hash},entry.route);
      await page.waitForFunction(({title,viz})=>{
        const nodes=document.querySelectorAll(".sec [data-viz]");
        return document.querySelector(".sec h2")?.textContent===title&&nodes.length===Math.min(1, viz.length)&&[...nodes].every(n=>n.childElementCount);
      },entry);
      await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
      for(const [i,type] of (entry.viz.length ? entry.viz : [null]).entries()){
        if(i>0) {
          await page.locator(".sec .switch-lesson-view button").nth(i).click();
          await page.waitForFunction(i=>document.querySelectorAll(".sec [data-viz]")[i]?.childElementCount, i);
        }
        if (type) {
          const viz=page.locator(".sec [data-viz]").nth(i);
          await viz.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
          const first=!seen.has(type);
          seen.add(type);count++;
          if(out&&(first||process.env.ALL_SHOTS)){
            const stage=viz.locator(".stage").first();
            await page.waitForTimeout(155);
            const target=await stage.count()?stage:viz;
            await target.screenshot({path:out+"/"+String(count).padStart(3,"0")+"-"+type+".jpg",quality:80,timeout:4000});
          }
        }
        problems.push(...await page.evaluate(()=>{
          // Check the current view before switching. Also lay out optional
          // lesson text, including the full reference tables and notes.
          for (const el of document.querySelectorAll(".sec .lesson-depth, .sec .lesson-key, .sec .worked")) el.open = true;
          const issues=[];
          if(document.documentElement.scrollWidth>innerWidth+2)issues.push("page overflow");
          // Navigation can wrap between words, including at 320px. A split
          // word is invisible to scrollWidth checks, so measure its line boxes.
          for(const el of document.querySelectorAll(".pg-t,.pg-l,.prog-ttl,.prog-topic,.sec .btn,.sec .chip,summary.label")){
            if(!el.offsetWidth || el.closest("[hidden]"))continue;
            if(el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2)
              issues.push("clipped control "+el.innerText.slice(0,40));
            const nodes=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
            const range=document.createRange();
            for(let t=nodes.nextNode();t;t=nodes.nextNode()){
              for(const word of t.data.matchAll(/[a-zA-Z0-9]{2,}/g)){
                range.setStart(t,word.index);
                range.setEnd(t,word.index+word[0].length);
                const boxes=[...range.getClientRects()].filter(r=>r.width>0);
                if(boxes.length>1 && Math.abs(boxes.at(-1).top-boxes[0].top)>4)
                  issues.push("split button word "+word[0]);
              }
            }
          }
          for(const host of document.querySelectorAll(".sec [data-viz]")){
            if(host.closest("[hidden]"))continue;
            const name=host.dataset.viz;
            const rect=host.getBoundingClientRect();
            if(rect.height<5||/visualization could not start|interactive view is unavailable/i.test(host.textContent))issues.push(name+" empty");
            const stage=host.querySelector(".stage");
            if(!stage)continue;
            const sb=stage.getBoundingClientRect();
            // On short/wide screens a viewport cap intended for canvas scenes
            // can cut off an HTML exercise, even though the page itself fits.
            const styles=getComputedStyle(stage);
            if(/hidden|clip/.test(styles.overflowY)&&stage.scrollHeight>stage.clientHeight+3)
              issues.push(name+" clipped stage height "+stage.scrollHeight+"/"+stage.clientHeight);
            if(/hidden|clip/.test(styles.overflowX)&&stage.scrollWidth>stage.clientWidth+3)
              issues.push(name+" clipped stage width "+stage.scrollWidth+"/"+stage.clientWidth);
            for (const label of stage.querySelectorAll("svg.full text")){
              if(!label.textContent.trim()||getComputedStyle(label).visibility==="hidden")continue;
              const box=label.getBoundingClientRect();
              if(box.width&&box.right>sb.left&&box.left<sb.right&&(box.right>sb.right+3||box.left<sb.left-3||box.top<sb.top-3||box.bottom>sb.bottom+3))
               issues.push(name+" clipped SVG label "+label.textContent.slice(0,45));
            }
            const labels=[...stage.querySelectorAll(":scope > .corner,:scope > .caption .label,:scope > .caption .big")].filter(el=>el.textContent.trim()).map(el=>el.getBoundingClientRect()).filter(r=>r.width);
            if(labels.some(r=>r.left<sb.left-2||r.right>sb.right+2))issues.push(name+" label bounds");
            if(labels.some((a,i)=>labels.slice(i+1).some(b=>a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-2&&b.top<a.bottom-2)))issues.push(name+" labels overlap");
            for(const el of host.querySelectorAll(".ctrl,.explain,.chips,button")){
              if(el.clientWidth>0&&el.scrollWidth>el.clientWidth+3&&/hidden|visible|clip/.test(getComputedStyle(el).overflowX)){
                issues.push(name+" "+(el.className||el.tagName)+" overflow");break;
              }
            }
          }
          return issues;
        }));
      }
    }catch(e){messages.push(e.message.split("\n")[0])}
    if(messages.length||problems.length)console.log(entry.name,...messages,...problems);
    if(report)appendFileSync(report,JSON.stringify({...entry,problems,errors:messages})+"\n");
    if(messages.length)errors++;
    if(problems.length)flags++;
    if(n%50===0)console.log(n,"sections",count,"visuals");
  }
}finally{await b.close()}
console.log({width,sections:n,visuals:count,types:seen.size,errors,flags});
if(errors||flags)process.exitCode=1;
