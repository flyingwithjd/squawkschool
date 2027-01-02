// Use a fresh browser profile and the production worker. Only the permission
// request is replaced. A truncated model must fail before any mic can open.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {files} from "../radio/js/pilot-pack.mjs";
import {tails} from "../radio-live/cast.js";
import {readWords} from "../radio-live/phonetics.js";
const head=Object.keys(files).find(x=>x.startsWith("head-"));
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const url=new URL("../radio/",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/").href;
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const b=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT_PATH}):
  await chromium.launch({executablePath,args:["--mute-audio"]});
try{
  const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
  p.setDefaultTimeout(45000);
  const errors=[],assets=[],requests=[];
  p.on("pageerror",e=>errors.push(e.message));
  p.on("request",r=>{
    const {pathname}=new URL(r.url());
    if(pathname.includes("/asr/p1/"))assets.push(pathname.split("/").pop());
    if(r.method()==="POST")requests.push(pathname);
  });
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    window.openings=0;
    Object.defineProperty(navigator,"mediaDevices",{configurable:true,value:{
      async getUserMedia(){window.openings++;throw new DOMException("Denied","NotAllowedError");}
    }});
  });
  const button=p.locator("#test-mic");
  const phase=name=>p.waitForSelector('#test-mic[data-phase="'+name+'"]');
  await p.goto(url);
  await phase("needed");
  assert.match(await button.innerText(),/Download voice[\s\S]*58 MB[\s\S]*mic/i);
  for(const width of [320,360,390,540,768,841,900,1024,1380]){
    await p.setViewportSize({width,height:830});
    assert.ok(await p.evaluate(async()=>{
      await document.fonts.ready;
      return document.documentElement.scrollWidth<=innerWidth&&
        Array.from(document.querySelectorAll(".warmups button")).every(el=>
          el.offsetHeight>=44&&el.clientWidth+1>=el.scrollWidth&&el.clientHeight+1>=el.scrollHeight);
    }),"Check button layout at "+width);
  }
  await p.click("#phonetic-test");
  assert.match(await p.innerText("#practice-start"),/Download voice/);
  await p.click("#practice-hint");
  await p.click("#practice-next");
  await p.click("#end-practice");
  assert.deepEqual(assets,[]);
  assert.deepEqual(requests,[]);
  const first=()=>assets.filter(name=>name==="pilot.bin").length;
  await p.route(url=>url.pathname.endsWith("/"+head),r=>r.fulfill({body:Buffer.alloc(64)}),{times:1});
  await button.click();
  await phase("error");
  assert.match(await button.innerText(),/Retry download/);
  assert.equal(first(),1);
  await button.press("Enter");
  await phase("ready");
  assert.match(await button.innerText(),/Test microphone/);
  assert.ok(!await p.locator("#warmup").isVisible());
  assert.equal(first(),1,"Verified model data should survive a retry");
  assert.equal(assets.filter(name=>name===head).length,2);
  await button.click();
  await p.waitForSelector("#warmup[open]");
  const reading=await p.textContent("#practice-target");
  assert.ok(tails.includes(reading));
  assert.match(reading,/^\d{3}[A-Z]{2}$/);
  assert.equal(await p.textContent("#practice-tip"),readWords(reading));
  assert.equal(await p.evaluate(()=>window.openings),0);
  await p.click("#practice-start");
  await p.waitForFunction(()=>document.querySelector("#practice-feedback").textContent.includes("Allow microphone access"));
  assert.equal(await p.evaluate(()=>window.openings),1);
  assert.equal(await p.textContent("#practice-target"),reading);
  await p.click("#end-practice");
  assert.deepEqual(requests,[]);
  const count=assets.length;
  await p.reload();
  await phase("cached");
  assert.equal(assets.length,count,"A cache check must not load the speech engine");
  await button.click();
  await phase("ready");
  assert.equal(await p.evaluate(()=>window.openings),0);
  assert.ok(!assets.slice(count).some(name=>name.endsWith(".bin")));
  assert.deepEqual(errors,[]);
  assert.deepEqual(requests,[]);
  console.log("Voice setup, integrity failure, retry, permission refusal, reuse and nine layouts passed.");
}finally{await b.close();}
