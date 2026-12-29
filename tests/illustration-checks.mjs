// Test the actual lesson panels at phone or desktop width, including
// reopening a check after switching examples or consulting the reading.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {citationLinks} from "../js/core/publications.js";
import {LESSON_INFO} from "../data/references.js";
import {mergeSections} from "../js/views/merge-sections.js";
import {PAGE_ORDER} from "../data/order.js";
import {PROMPTS} from "../data/lesson-prompts.js";
import {ANSWERS} from "../data/lesson-answers.js";
import {illustrationCheck, CHECKS} from "../data/illustration-checks.js";
const pages=[], used=new Set();
for (const [id,l] of Object.entries(LESSON_INFO)) {
  const {default:lesson,reasoning}=await import("../data/text/"+id+".js");
  const extra=l.textx ? (await import("../data/text/x/"+id+".js")).default.sections : [];
  for (const page of mergeSections(lesson.sections||[],extra,PAGE_ORDER[id])) {
    if (!Array.isArray(page.viz) || page.viz.length<2) continue;
    const key=id+"/"+page.id, types=page.viz.map(v=>v.type);
    const checks=types.map((kind,i)=>{
      const reason=reasoning[page.id+(i?"/"+(i+1):"")];
      const check=illustrationCheck(key,types,i,PROMPTS[key],ANSWERS[key],reason);
      assert(check.question && check.answer && reason.source, key+"/"+kind);
      if(check.question===CHECKS[key+"/"+kind]?.[0]) used.add(key+"/"+kind);
      // A study copy can display the same panel name for different
      // chapters. Check every link on the selected pane, down to the page.
      const refs=citationLinks(reason.source);
      const book=refs.find(r=>r.book==="Cessna");
      const source=book && refs.every(r=>r.book==="POH" || r.host===book.host)
        ? "172S handbook · "+book.panel : reason.source;
      const urls=refs.filter(r=>r.url).map(r=>r.url);
      assert(urls.length,key+"/"+kind);
      return {...check,change:reason.change,reason:reason.answer,source,urls};
    });
    assert.equal(new Set(checks.map(c=>c.question)).size,types.length,key);
    assert.equal(checks.filter(c=>c.question===PROMPTS[key][0] && c.answer===ANSWERS[key]).length,1,key);
    pages.push({key,checks});
  }
}
assert.deepEqual(Object.keys(CHECKS).filter(k=>!used.has(k)),[]);
console.log(pages.length+" pages · "+pages.flatMap(p=>p.checks).length+" views · "+used.size+" additional checks");
if (process.env.STATIC) process.exit(0);
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const width=+(process.env.WIDTH||390), base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
  executablePath:process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]});
const issues=[];
try {
  const fresh=async()=>{
    const p=await browser.newPage({viewport:{width,height:850}, hasTouch:width<1000,reducedMotion:"reduce"});
    await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
    p.on("pageerror",e=>issues.push(String(e)));
    await p.goto(base+"/course");
    await p.waitForSelector("main h1");
    return p;
  };
  let p=await fresh(), count=0;
  for(const {key,checks} of pages){
    if(process.env.ONLY && !new RegExp(process.env.ONLY).test(key))continue;
    if(count && count%32===0){await p.close();p=await fresh();}
    count++;
    await p.goto(base+"/lesson/"+key);
    await p.waitForFunction(k=>document.querySelector(".sec[data-reading-page]")?.dataset.readingPage===k,key,{timeout:6000});
    for(const [i,check] of checks.entries()){
      const errors=await p.evaluate(({i,check})=>{
        const failures=[],expect=(v,msg)=>{if(!v)failures.push(msg)};
        const a=document.querySelector(".study-ask");
        const selected=document.querySelectorAll(".switch-lesson-view button")[i];
        selected.click();
        const answer=a.querySelector(".study-answer"), toggle=a.querySelector(".answer-toggle");
        const [reading,view]=a.querySelectorAll(".study-links button");
        const change=a.querySelector(".why-change"), details=change.querySelector("details");
        expect(a.querySelector("p").textContent===check.question,"question");
        expect(a.querySelector(".check-subject").textContent===selected.textContent,"tab");
        expect(answer.hidden&&change.hidden&&!details.open,"answer leaked");
        expect(answer.textContent===check.answer,"answer");
        const sources=document.querySelector(".why-reading .reason-source");
        expect(sources.querySelector(".answer-ref a,summary").textContent.replace(/ ↗$/,"")===check.source,"source");
        const links=[...sources.querySelectorAll('a[target="_blank"][rel="noopener"][href^="https://"]')];
        expect(links.length===check.urls.length && links.every((l,j)=>l.getAttribute("href")===check.urls[j]),"source links");
        toggle.click();
        expect(!answer.hidden&&!change.hidden,"reveal");
        expect(change.querySelector("p").textContent===check.change&&details.querySelector("p").textContent===check.reason,"application");
        details.open=true;
        reading.click();
        const target=document.activeElement,clean=t=>t.toLowerCase().replace(/’/g,"'").replace(/\s+/g," ");
        expect(target.matches(".study-focus"),"passage focus");
        if(check.phrase)expect(clean(target.textContent).includes(clean(check.phrase)),"missing "+check.phrase);
        document.querySelector(".study-jump").click();
        expect(document.activeElement===reading&&!answer.hidden&&details.open,"reading return");
        view.click();
        expect(selected.getAttribute("aria-pressed")==="true","diagram changed");
        document.querySelector(".study-jump").click();
        expect(document.activeElement===view&&!answer.hidden&&details.open,"diagram return");
        expect(a.scrollWidth<=a.clientWidth+1,"overflow");
        return failures;
      },{i,check});
      if(errors.length) issues.push([key,i+1,errors]);
    }
  }
  console.log(count+" lesson visits at "+width+"px");
} finally { await browser.close(); }
assert.deepEqual(issues,[]);
