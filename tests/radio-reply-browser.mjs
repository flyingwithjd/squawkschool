// Exercise the full set with local audio. Mark them missed up front so
// Review walks them in order and a misrouted question cannot pass by luck.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {replyDeck,buildReply} from "../radio/js/reply-round.js";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const home=process.env.RADIO_URL||"http://127.0.0.1:8765/radio/classic.html";
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
  executablePath:process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--disable-webgl"]});
const errors=[];
try{
  const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
  p.setDefaultTimeout(13000);
  p.on("pageerror",e=>errors.push(String(e)));
  p.on("response",r=>{if(r.status()>=400&&r.url().includes("/radio/"))errors.push(r.url())});
  const store={mode:"practice",tail:"N816CM",type:"Skyhawk",light:true,realism:"real",
    drills:Object.fromEntries(replyDeck.map(q=>[q.id,false]))};
  await p.addInitScript(store=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.v1",JSON.stringify(store));
    window.takes=[];
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      // Ignore the looping static bed, squelch and unlock clips.
      if(!this.loop && this.buffer?.duration>.65 && args.length<=2 && (args[1]??0)===0)window.takes.push(this.buffer.duration);
      return start.apply(this,args);
    };
  },store);
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("sqs.radio.v1")));
  const tap=s=>p.locator(s).first().click();
  const fits=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
  const heard=n=>p.waitForFunction(n=>window.takes.length>=n,n);
  const shot=async name=>{
    if(process.env.RADIO_SHOTS)await p.screenshot({path:process.env.RADIO_SHOTS+"/"+name+".png"});
  };
  await p.goto(home+"?training=listening");
  const review=p.locator('[data-drill="review"]');
  await review.waitFor();
  assert.match(await review.innerText(),/48/);
  await shot("reply-home");
  await review.click();
  let n=0;
  for(const [i,card] of replyDeck.entries()){
    const q=buildReply(card,store);
    if(i===9)await p.setViewportSize({width:320,height:650});
    if(i===24)await p.setViewportSize({width:1366,height:860});
    if(i===32)await p.setViewportSize({width:390,height:844});
    await heard(++n);
    assert.equal(await p.locator(".rd-drill h1").textContent(),q.prompt);
    assert.equal(await p.locator("#drill-text").isVisible(),false);
    assert.equal(await p.locator("#hear-reply").count(),0);
    assert.ok(await fits(),q.id+" before answering");
    if(i===0||q.breakup){
      await tap("#transcript");
      assert.equal(await p.locator("#drill-text").textContent(),q.text);
      await tap("#listen");
      await heard(++n);
    }
    if(q.step==="bravo-sixteen-1")await shot("reply-before");
    const choice=p.getByRole("button",{name:i===0?q.other:q.answer,exact:true});
    await choice.click();
    assert.equal(await p.locator(".rd-reply p").textContent(),q.reply.text);
    assert.equal(await p.locator("#study-reply").getAttribute("href"),q.reply.href);
    assert.equal((await state()).drills[q.id],i!==0);
    await tap("#hear-reply");
    await heard(++n);
    if(q.step==="bravo-sixteen-1")await shot("reply-after");
    assert.ok(await fits(),q.id+" after answering");
    assert.equal(await p.locator("#reply-status").innerText(),"");
    if(i+1<replyDeck.length)await tap("#next");
  }
  assert.match(await p.locator("#coach h2").innerText(),/47 of 48/);
  await tap("#again");
  await heard(++n);
  await p.getByRole("button",{name:replyDeck[0].answer,exact:true}).click();
  assert.equal((await state()).drills[replyDeck[0].id],true);
  await tap("#home");
  assert.equal(await review.count(),0);
  await tap('[data-drill="reply"]');
  const set=new Set();
  for(let i=0;i<10;i++){
    await heard(++n);
    await tap(".rd-answer");
    const url=await p.locator("#study-reply").getAttribute("href");
    assert.ok(!set.has(url),url);
    set.add(url);
    if(i<9)await tap("#next");
  }
  await tap("#home");
  await p.goto(home+"?training=practice");
  await p.locator("#situations-search").waitFor();
  assert.ok(await fits());
  assert.deepEqual(errors,[]);
  console.log(`48 prompts and pilot recordings, 4 replays, 1 retry and 2 fresh rounds. ${n} audio starts verified.`);
}finally{await browser.close()}
