import {createRequire} from "module";
import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)("playwright-core");
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),args:["--enable-unsafe-swiftshader","--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"]});
try {
  const p=await b.newPage({viewport:{width:1280,height:800}});
  const errors=[];
  p.on("pageerror",e=>{errors.push(e);console.error(e)});
  p.setDefaultTimeout(12000);
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N831FW",type:"Archer",inputMode:"builder",tap:true}));
  });
  // Run the real microphone capture, level meter and replay. Fix only the
  // worker result because Chromium's fake audio device supplies a tone.
  await p.route("**/asr/p1/worker.mjs*",route=>route.fulfill({
    contentType:"text/javascript",
    body:[
      'let calls=0;',
      'self.onmessage=({data})=>postMessage(data.init?{ready:true}:++calls===1?',
      '{id:data.id,confidence:1,text:"butler county traffic archer eight three one foxtrot whiskey left downwind two four butler county"}:',
      '{id:data.id,confidence:0.74,text:"twin star traffic archer eight three one foxtrot whiskey crossing midfield at two five hundred four eight teardrop to right downwind runway three zero twin star",alternatives:["twin star traffic archer eight three one foxtrot whiskey crossing midfield at one five hundred four eight teardrop to right downwind runway three zero twin star"]});'
    ].join(" ")
  }));
  await p.goto("http://127.0.0.1:8765/radio/classic.html");
  const click=s=>p.locator(s).first().click();
  await click("#pilot-asr");
  await p.waitForSelector(".rd-asr[data-phase=ready]");
  await click("#audio-open");
  assert.equal(await p.locator("#lighting,#haze").count(),0);
  await p.check("#record");
  if(!await p.isVisible("#single-list")){
    await click("#find-situation");
    await click("[data-library='4']");
  }
  const pattern=p.locator("#single-list details").filter({hasText:"Downwind to landing"});
  await pattern.locator("summary").click();
  await pattern.locator(".rd-answer").first().click();
  await p.waitForSelector("#fs-canvas canvas");
  await p.waitForTimeout(1300);
  await p.screenshot({path:"/tmp/radio-downwind.png"});
  assert.match(await p.innerText("#fs-ptt-btn"),/Hold to Talk/);
  assert.equal(await p.locator("[data-inmode=builder],#fs-type-in").count(),0);
  const size=async selector=>p.locator(selector).boundingBox();
  for (const [width,height] of [[390,844],[320,568],[1280,800]]) {
    await p.setViewportSize({width,height});
    const talk=await size("#fs-ptt-btn"),type=await size("[data-inmode=type]");
    assert.ok(talk.width>type.width*1.7 && type.height>=44 && talk.x+talk.width<=type.x);
  }
  await p.locator("#fs-ptt-btn").hover();
  await p.mouse.down();
  await p.waitForSelector('#fs-ptt-btn[style*="--level"]');
  await p.waitForTimeout(1700);
  await p.mouse.up();
  await p.waitForSelector("#fs-continue-btn");
  await p.waitForTimeout(500);
  await click("#fs-continue-btn");
  await click(".rd-review summary");
  await p.waitForSelector("audio");
  assert.match(await p.getAttribute("audio","src"),/^blob:/);
  await p.evaluate(()=>document.querySelector("audio").play());
  await click("#rd-back-hub");
  // The editable review and the score must agree even on low confidence.
  if(!await p.isVisible("#single-list")){
    await click("#find-situation");
    await click("[data-library='4']");
  }
  const crossing=p.locator("#single-list details").filter({hasText:"Announce crossing midfield at 1,500"});
  await crossing.locator("summary").click();
  await crossing.locator("button").filter({hasText:"Announce crossing midfield at 1,500"}).click();
  await p.locator("#fs-ptt-btn").click({delay:800});
  await p.waitForSelector(".fs-review-call");
  const review=p.locator(".fs-review-call");
  assert.match(await review.innerText(),/2,500 ft/);
  assert.match(await review.locator("audio").getAttribute("src"),/^blob:/);
  assert.match(await p.inputValue("#fs-type-in"),/two five hundred/);
  for (const [width,height] of [[1280,800],[390,844],[320,568]]){
    await p.setViewportSize({width,height});
    assert.ok(await review.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await p.waitForTimeout(350);
    assert.ok(await p.locator("#fs-ptt-btn").evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
    if(process.env.RADIO_SHOTS)await p.screenshot({path:process.env.RADIO_SHOTS+"/review-"+width+".png"});
  }
  await p.setViewportSize({width:1280,height:800});
  await p.locator("[data-reading]").first().press("Space");
  await click("[data-reading]");
  assert.match(await p.inputValue("#fs-type-in"),/two five hundred/);
  await click("[data-reading]");
  assert.match(await p.inputValue("#fs-type-in"),/one five hundred for a teardrop to right downwind/);
  assert.equal(await p.evaluate(()=>window.__rd.state.attempts.length),0);
  await click(".fs-review-call button[type=submit]");
  await p.waitForSelector("#fs-continue-btn");
  assert.equal(await p.evaluate(()=>window.__rd.state.attempts[0].score),100);
  assert.match(await p.innerText(".fs-fb"),/one thousand five hundred/);
  assert.match(await p.evaluate(()=>window.__rd.state.attempts[0].original),/two five hundred/);
  await click("#fs-continue-btn");
  await click("#rd-back-hub");
  await p.waitForSelector(".rd-asr[data-phase=ready]");
  assert.ok(await p.isVisible("#mic-test"));
  assert.ok(await p.isVisible("#single-list"));
  await click('[data-tab="0"]');
  await click("[data-stage=KSQI]");
  await click("[data-mission='international-arrival']");
  await p.waitForSelector("#fs-canvas canvas");
  assert.equal(await p.locator("#fs-cam-btn").count(),0);
  await p.keyboard.press("c");
  assert.equal(await p.evaluate(()=>window.__rd.scene.getState().camMode),undefined);
  await p.waitForTimeout(1600);
  await p.screenshot({path:"/tmp/radio-international.png"});
  assert.deepEqual(errors,[]);
  console.log("Voice pack setup, local recorded playback and automatic camera passed");
} finally {await b.close()}
