// Exercise real taps, arrow corrections, protected scores, keyboard and timeout.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {QUESTIONS} from "../data/index.js";
const {webkit,chromium}=createRequire(import.meta.url)("playwright-core");
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")
});
const home=new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const ids=Object.keys(QUESTIONS).filter(id=>QUESTIONS[id].type==="order");
const errors=[];
try {
  for(const width of (process.env.WIDTHS||"320,390,768,1366").split(",").map(Number)) {
    const touch=width<=1024;
    const p=await browser.newPage({viewport:{width,height:width===320?640:850},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
    const first=s=>p.locator(s).first();
    const press=b=>touch?b.tap():b.click();
    const snap=name=>process.env.SHOTS?p.locator(".quiz").screenshot({path:process.env.SHOTS+"/sequence-"+width+"-"+name+".png"}):null;
    p.on("pageerror",e=>errors.push(String(e)));
    p.setDefaultTimeout(6500);
    await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
    await p.goto(home+"/lesson/gl1/check1");
    await p.locator(".reader .sec").waitFor();
    await p.evaluate(async()=>{
      const version=document.querySelector("meta[name=build]").content;
      const load=ref=>import("/"+ref+".js?v="+version);
      const {session}=await load("js/views/quiz");
      const {S}=await load("js/core/store");
      const root=document.createElement("div");
      root.className="quiz-in-lesson";
      document.querySelector(".reader .sec").replaceChildren(root);
      document.querySelector(".secnav")?.remove();
      let active;
      window.run=(queue,mode="learn")=>{
        active?.destroy();root.replaceChildren();
        active=session(root,{queue,mode,minutes:mode==="exam"?2:0,inLesson:true});
      };
      window.state=S;
    });
    const q=QUESTIONS["em1-14"];
    await p.evaluate(id=>window.run([id]),q.id);
    await first(".order-pick").waitFor();
    assert.equal(await first(".conf").isVisible(),false);
    const select=text=>press(p.locator(".order-pick").filter({hasText:text}));
    await select(q.items[0]);await select(q.items[1]);
    const picked=()=>p.locator('.order-pick[aria-pressed="true"]').allTextContents();
    assert.equal((await picked()).length,2);
    await snap("pick");
    await select(q.items[0]);
    assert.deepEqual(await picked(),["1"+q.items[1]]);
    await press(first(".order-clear"));
    assert.deepEqual(await picked(),[]);
    for(const i of [1,0,2,3,4,5])await select(q.items[i]);
    assert.equal(await first(".conf").isVisible(),true);
    await snap("review");
    await press(first(".order-clear"));
    assert.deepEqual(await picked(),[]);
    assert.equal(await first(".conf").isVisible(),false);
    for(const i of [1,0,2,3,4,5])await select(q.items[i]);
    await press(first(".order-item .mv button:enabled"));
    assert.deepEqual(await p.locator(".order-item > span:nth-child(2)").allTextContents(),q.items);
    assert.equal(await p.evaluate(id=>window.state().items[id]?.n||0,q.id),0);
    await press(first(".conf .chip:last-child"));
    assert.equal(await p.locator(".order-item.ok").count(),q.items.length);
    assert.equal(await p.evaluate(id=>window.state().items[id].n,q.id),1);
    await snap("correct");
    assert.equal(await p.locator(".order-list button").count(),0);
    const other=ids.filter(id=>id!==q.id);
    await p.evaluate(list=>window.run(list),other);
    await first(".order-pick").focus();
    await p.keyboard.press("Space");
    assert.equal((await picked()).length,1);
    await p.keyboard.press("Enter");
    assert.deepEqual(await picked(),[]);
    for(const [idx,id] of other.entries()){
      const question=QUESTIONS[id];
      await p.evaluate(({items,wrong})=>{
        const all=s=>[...document.querySelectorAll(".quiz "+s)];
        if(wrong)items.reverse();
        for(const item of items.slice(0,-1)){
          all(".order-pick").find(el=>el.lastChild.textContent===item).click();
        }
        document.querySelector(".quiz .conf .chip:last-child").click();
      },{items:question.items,wrong:idx===0});
      if(idx===0){
        assert.deepEqual(await p.locator(".verdict ol li").allTextContents(),question.items);
        assert((await p.locator(".order-item.bad").count())>=2);
      }else assert.equal(await p.locator(".order-item.ok").count(),question.items.length,id);
      if(idx<other.length-1)await first(".verdict .btn.pri").click();
    }
    await p.evaluate(id=>{
      window.run([id],"exam");
      const now=Date.now();
      Date.now=()=>now+121000;
      document.querySelector(".order-pick").click();
    },q.id);
    await first(".quiz-results").waitFor();
    assert.match(await first(".quiz-results").innerText(),/No answers submitted/);
    assert.equal(await p.evaluate(id=>window.state().items[id].n,q.id),1);
    assert.deepEqual(errors,[]);
    console.log(width+"px · all "+ids.length+" sequences, one recorded attempt, corrections and timeout");
    await p.close();
  }
} finally {await browser.close();}
