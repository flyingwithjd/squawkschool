// Serve the site, then run with NODE_PATH pointing to playwright-core.
// SHOTS=/tmp/course captures one stage per visualization family. ALL_SHOTS=1
// captures every occurrence. Set WIDTH to audit another responsive layout.
// FULL_SHOTS includes the controls and explanation. REPORT links each
// photo to a reading and pane, even if an earlier mount failed.
import { navigateSchool } from "./viz-driver.mjs";
import {exerciseControls} from "./visual-response.mjs";
import {createRequire} from "node:module";
import {mkdirSync,appendFileSync,writeFileSync} from "node:fs";
import {LESSONS} from "../data/index.js";
import {ACTIVITIES, OPENERS} from "../data/activities.js";
import {PROMPTS} from "../data/lesson-prompts.js";
import {illustrationCheck} from "../data/illustration-checks.js";
import {ANSWERS} from "../data/lesson-answers.js";
import assert from "node:assert/strict";
import {mergeSections} from "../js/views/merge-sections.js";
import {PAGE_ORDER} from "../data/order.js";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const width=+(process.env.WIDTH||390),height=+(process.env.HEIGHT||900);
const out=process.env.SHOTS, base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
const all=[];
for(const [id,l] of Object.entries(LESSONS)){
  const a=await import("../data/text/"+id+".js");
  const b=l.textx?await import("../data/text/x/"+id+".js"):null;
  mergeSections(a.default.sections,b?.default.sections||[],PAGE_ORDER[id]).forEach((s,i)=>{
    const name=id+"/"+s.id, viz=[].concat(s.viz||[]).map(v=>v.type);
    const cue=PROMPTS[name], tips=ACTIVITIES[name], answer=ANSWERS[name];
    if (viz.includes("scenario")) {
      assert(!cue&&!answer&&!tips, name+" should use the built-in scenario question");
    } else {
      assert(cue?.[0] && cue[1] && answer?.length>32,name+" needs a question, passage and answer");
      if (cue[2]!=null) assert(viz[cue[2]],name+" references a missing pane");
      if (!s.viz?.opts?.ramp && viz.length)
        assert(tips?.length===viz.length && tips.every(t=>t.trim()),name+" needs a cue for each view");
    }
    const first=cue && illustrationCheck(name,viz,0,cue,answer,a.reasoning?.[s.id]);
    all.push({name,route:"/lesson/"+id+"/"+i,title:s.title,viz,cue:first&&[first.question,first.phrase],tips,answer:first?.answer});
  });
}
const ids = new Set(all.map(e=>e.name));
for(const collection of [ACTIVITIES,OPENERS,PROMPTS,ANSWERS]){
  for(const key of Object.keys(collection))assert(ids.has(key),"orphan page "+key);
}
const seen=new Set(),report=process.env.REPORT;
if(out)mkdirSync(out,{recursive:true});
if(report)writeFileSync(report,"");
const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
let count=0,n=0,errors=0,flags=0,actions=0;
try{
  const messages=[];
  async function fresh(){
    const page=await b.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:"reduce"});
    page.setDefaultTimeout(6000);
    await page.addInitScript(()=>localStorage.setItem("sqs.access","1"));
    // Let the control audit read the last rendered WebGL frame, even
    // when a paused illustration has already been composited by Chrome.
    if(process.env.CONTROLS)await page.addInitScript(()=>{
      const native=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,options,...args){
        if(/^webgl2?$/.test(type))options={...options,preserveDrawingBuffer:true};
        return native.call(this,type,options,...args);
      };
    });
    page.on("pageerror",e=>messages.push(e.message));
    page.on("console",m=>{if(m.type()==="error"&&m.text().includes("viz failed"))messages.push(m.text())});
    await page.goto(base+"/course");
    await page.waitForSelector("main h1");
    // Keep sticky navigation out of element captures without changing its layout.
    if(out)await page.addStyleTag({content:"body > header, body > nav {visibility:hidden}"});
    return page;
  }
  let page=await fresh();
  for(const entry of all){
    if(process.env.ONLY && !new RegExp(process.env.ONLY).test([entry.name,...entry.viz].join(" ")))continue;
    // This test opens hundreds of independent deep links in seconds.
    // Bound the history rate per tab on WebKit. Trail tests keep one tab.
    if(process.env.WEBKIT && n && n%40===0){await page.close();page=await fresh();}
    ++n;messages.length=0;
    const problems=[], pictures=[];
    try{
      await navigateSchool(page, entry.route);
      await page.waitForFunction(({title,viz})=>{
        const nodes=document.querySelectorAll(".sec [data-viz]");
        return document.querySelector(".sec h2")?.textContent===title&&nodes.length===Math.min(1, viz.length)&&[...nodes].every(n=>n.childElementCount);
      },entry);
      await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
      // Every reading has a route to the supporting passage and, if
      // applicable, a diagram. A decision scenario has its own question.
      problems.push(...await page.evaluate(({viz,cue,answer})=>{
        const issues=[], sec=document.querySelector(".sec");
        const ask=sec.querySelector(".study-ask"), pager=sec.querySelector(".secnav");
        const extras=sec.querySelector(".lesson-extras");
        if (extras && (extras.open || !extras.querySelector("summary") || !extras.querySelector("a")))
          issues.push("optional activities should start collapsed and have a destination");
        if (sec.querySelector(":scope > :is(.cockpit-trip,.flight-link,.figlinks,.course-practice)"))
          issues.push("optional activity outside Explore beyond this lesson");
        if(viz.length>1){
          const names=[...sec.querySelectorAll(".switch-lesson-view button")].map(b=>b.textContent.trim());
          if(new Set(names).size!==viz.length||names.some(name=>!name||/^View \d+$/.test(name)))
            issues.push("give each illustration a distinct name");
        }
        const flow=sec.querySelector(".study-flow");
        if (!flow || !pager || !flow.querySelector(".prose")) issues.push("missing reading or pager");
        if (viz.includes("scenario")) {
          if(ask) issues.push("duplicate prompt on decision");
        } else {
          const buttons=ask?.querySelectorAll(".study-links button");
          if(!buttons || buttons.length!==1+Number(viz.length>0) || buttons[0].textContent!=="Find in text")
            issues.push("missing passage or activity link");
          if(ask?.nextElementSibling!==pager && !(ask?.nextElementSibling?.matches(".section-pace") && ask.nextElementSibling.nextElementSibling===pager)) issues.push("detour between question and pager");
          const check=sec.closest(".reader").querySelector(".study-nav [aria-label='Check yourself']");
          const toggle=ask?.querySelector(".answer-toggle"), panel=ask?.querySelector(".study-answer");
          if(!toggle || !panel?.hidden || !check || panel.textContent!==answer || ask.querySelector("p")?.textContent!==cue[0]){
            issues.push("missing or exposed model answer");
          } else if (buttons?.length) {
            check.click();
            const top=toggle.getBoundingClientRect().top, y=scrollY;
            toggle.click();
            if(panel.hidden || !panel.offsetHeight || toggle.getAttribute("aria-expanded")!=="true")
              issues.push("answer did not expand");
            if(Math.abs(toggle.getBoundingClientRect().top-top)>1 || Math.abs(scrollY-y)>1)
              issues.push("answer moved the controls");
            buttons[0].click();
            const match=document.activeElement;
            const clean=s=>s.replace(/[’‘]/g,"'").replace(/\s+/g," ").toLowerCase();
            if(!match?.matches(".study-focus") || cue[1] && !clean(match.textContent).includes(clean(cue[1])))
              issues.push("Find in text missed its passage");
            const bar=document.querySelector(".prog");
            if(match?.getBoundingClientRect().bottom<bar.getBoundingClientRect().bottom-2 ||
              match?.getBoundingClientRect().top>innerHeight-10)issues.push("passage outside the viewport");
            bar.querySelector(".study-jump").click();
            if(document.activeElement!==buttons[0]||panel.hidden||Math.abs(scrollY-y)>2)
              issues.push("question lost focus, answer or position on return");
            toggle.click();
            if(!panel.hidden || toggle.getAttribute("aria-expanded")!=="false")
              issues.push("answer did not close");
          }
        }
        for(const b of document.querySelectorAll(".study-nav button,.recall-actions button,.study-part,.reader .prog-trig,.study-jump,.secnav .pg")) {
          if(b.offsetWidth && (b.offsetHeight<44 || b.scrollWidth>b.clientWidth+1))
            issues.push("small or clipped navigation "+b.textContent.trim().slice(0,20));
        }
        return issues;
      },entry));
      for(const [i,type] of (entry.viz.length ? entry.viz : [null]).entries()){
        if(i>0) {
          await page.locator(".sec .switch-lesson-view button").nth(i).click();
          await page.waitForFunction(i=>document.querySelectorAll(".sec [data-viz]")[i]?.childElementCount, i);
        }
        if (type) {
          const viz=page.locator(".sec [data-viz]").nth(i);
          if(entry.tips && await page.locator(".sec .task-tip").textContent()!==entry.tips[i])
            problems.push("missing or stale cue in view "+(i+1));
          await viz.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
          const first=!seen.has(type);
          seen.add(type);count++;
          if(out&&(first||process.env.ALL_SHOTS)){
            const stage=viz.locator(".stage").first();
            await page.waitForTimeout(155);
            const target=!process.env.FULL_SHOTS&&await stage.count()?stage:viz;
            const file=String(count).padStart(3,"0")+"-"+type+".jpg";
            // The reader toolbar can float over an element while Playwright
            // scrolls to a tall figure. Suppress it only for this capture.
            await target.screenshot({path:out+"/"+file,quality:88,timeout:5100,
              style:".reader > .prog { visibility:hidden !important }"});
            pictures.push({file,pane:i+1});
          }
        }
        problems.push(...await page.evaluate(()=>{
          // Check the current view before switching. Also lay out optional
          // lesson text, including the full reference tables and notes.
          for (const el of document.querySelectorAll(".sec .lesson-depth, .sec .lesson-key, .sec .lesson-extras, .sec .worked")) el.open = true;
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
            if (labels.length) for (const text of stage.querySelectorAll("svg text")) {
              if (!text.textContent.trim()) continue;
              const b=text.getBoundingClientRect();
              if (!b.width || !b.height || !labels.some(a=>{
                const x=Math.min(a.right,b.right)-Math.max(a.left,b.left);
                const y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
                return x>2 && y>2 && x*y>.1*Math.min(a.width*a.height,b.width*b.height);
              })) continue;
              if (text.checkVisibility && !text.checkVisibility({opacityProperty:true,visibilityProperty:true})) continue;
              issues.push(name+" caption overlaps "+text.textContent.slice(0,40));break;
            }
            for(const el of host.querySelectorAll(".ctrl,.explain,.chips,button")){
              // The leader line drawn outside these tags counts toward scrollWidth.
              if(el.classList.contains("overfly-tag"))continue;
              if(el.clientWidth>0&&el.scrollWidth>el.clientWidth+3&&/hidden|visible|clip/.test(getComputedStyle(el).overflowX)){
                issues.push(name+" "+(el.className||el.tagName)+" overflow");break;
              }
            }
          }
          return issues;
        }));
        if(type && process.env.CONTROLS) {
          const result=await page.locator(".sec [data-viz]").nth(i).evaluate(exerciseControls);
          actions+=result.actions;
          problems.push(...result.issues);
        }
      }
      if(entry.cue && entry.viz.length) {
        problems.push(...await page.evaluate(({viz,cue})=>{
          const issues=[];
          document.querySelector(".study-nav [aria-label='Check yourself']").click();
          document.querySelector(".study-links button:last-child").click();
          const chosen=document.querySelector(".lesson-pane:not([hidden]) [data-viz],.page-visual > [data-viz]");
          const activity=document.querySelector(".page-visual");
          if(document.activeElement!==activity || (chosen || activity.querySelector("[data-viz]"))?.dataset.viz!==viz.at(-1))
            issues.push("question missed its activity");
          document.querySelector(".study-dismiss").click();
          if(document.querySelector(".study-nav").hidden || !document.querySelector(".study-jump").hidden)
            issues.push("no way to stay in activity");
          return issues;
        },entry));
      }
    }catch(e){messages.push(e.message.split("\n")[0])}
    if(messages.length||problems.length)console.log(entry.name,...messages,...problems);
    if(report)appendFileSync(report,JSON.stringify({...entry,pictures,problems,errors:messages})+"\n");
    if(messages.length)errors++;
    if(problems.length)flags++;
    if(n%50===0)console.log(n,"sections",count,"visuals");
  }
}finally{await b.close()}
console.log({width,sections:n,visuals:count,types:seen.size,errors,flags});
if(process.env.CONTROLS) console.log(actions,"controls exercised");
if(errors||flags)process.exitCode=1;
