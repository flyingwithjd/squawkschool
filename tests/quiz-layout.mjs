// Exercise the same question, answer, confidence and feedback components that
// students see in the reader. FULL=1 includes every item in the practice bank.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { FIRST_LOOK } from "../data/path.js";
import { QUESTIONS } from "../data/index.js";
const { webkit, chromium }=createRequire(import.meta.url)("playwright-core");
const url=new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const path=Object.values(FIRST_LOOK).flatMap(unit=>Object.values(unit).flat());
const ids=process.env.FULL?Object.keys(QUESTIONS):path;
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")
});
const failures=[];
try {
  for(const width of (process.env.WIDTHS||"320,390,768,1366").split(",").map(Number)){
    const p=await browser.newPage({viewport:{width,height:width===320?640:width===768?1024:844},reducedMotion:"reduce",hasTouch:width<1000,isMobile:width<1000});
    const issues=[];
    p.on("pageerror",e=>issues.push(["exception",e.message]));
    await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
    await p.goto(url+"/lesson/gl1/check1");
    await p.locator(".reader .sec").waitFor();
    await p.evaluate(()=>document.fonts.ready);
    const result=await p.evaluate(async ids=>{
      const version=document.querySelector("meta[name=build]").content;
      const load=ref=>import("/"+ref+".js?v="+version);
      const { session }=await load("js/views/quiz");
      const { QUESTIONS }=await load("data/index");
      const { S }=await load("js/core/store");
      const sec=document.querySelector(".reader .sec");
      document.querySelector(".secnav")?.remove();
      const root=document.createElement("div");
      root.className="quiz-in-lesson";
      sec.replaceChildren(root);
      const one=q=>root.querySelector(q);
      const all=q=>Array.from(root.querySelectorAll(q));
      const errors=[];
      let seen=0, pictures=0;
      function check(id,where){
        if(document.documentElement.scrollWidth>innerWidth+1)errors.push([id,where,"page",document.documentElement.scrollWidth]);
        for(const el of all(".qhead,.qtext,.choice,.order-item,.conf,.verdict,.verdict p,.verdict a,button,.figv-bar,.figv-tabs,.figv-lvl,.figv-cap")){
          if(el.clientWidth && el.scrollWidth>el.clientWidth+2)errors.push([id,where,"clipped",el.className,el.scrollWidth-el.clientWidth]);
        }
      }
      const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      for(let i=0;i<ids.length;i+=20){
        const queue=ids.slice(i,i+20);
        const view=session(root,{queue,mode:"learn",inLesson:true,onAnswer:id=>{if(id!==ids[seen++])errors.push([id,"wrong order"]);}});
        for(const [j,id] of queue.entries()){
          const q=QUESTIONS[id];
          if(!one(".qtext")||all(".choice,.order-item").length!==(q.c||q.items).length)throw Error("Question unavailable "+id);
          check(id,"start");
          if(q.fig){
            for(const [k,num] of q.fig.entries()){
              if(k)all(".figv-tabs button")[k].click();
              const img=one(".figv-box img");
              await img.decode();
              await tick();
              if(!img.src.includes("/f"+num+".") || img.clientWidth<60 || img.clientHeight<25)
                errors.push([id,"image",num]);
              one(".figv-zoom [aria-label='Zoom in']").click();
              if(one(".figv-lvl").textContent==="1×")errors.push([id,"zoom",num]);
              one(".figv-zoom button:last-child").click();
              pictures++;
            }
          }
          if(q.c)one(".choice").click();
          else all(".order-pick").slice(0,-1).forEach(b=>b.click());
          check(id,"confidence");
          one(".conf .chip:last-child").click();
          if(!one(".verdict .btn.pri")||S().items[id]?.n!==1)throw Error("Missing explanation "+id);
          check(id,"feedback");
          if(j+1<queue.length)one(".verdict .btn.pri").click();
        }
        view.destroy();
        root.replaceChildren();
        // Let scheduled layout and observer work settle between short sessions.
        await tick();
      }
      return {seen,pictures,errors};
    },ids);
    issues.push(...result.errors);
    assert.equal(result.seen,ids.length);
    assert.equal(result.pictures,ids.reduce((n,id)=>n+(QUESTIONS[id].fig?.length||0),0));
    console.log(width+"px",result.seen,"answers,",result.pictures,"figure displays,",issues.length,"layout or runtime issues");
    if(issues.length)console.log(JSON.stringify(issues.slice(0,35)));
    failures.push(...issues);
    await p.close();
  }
} finally { await browser.close(); }
assert.equal(failures.length,0);
