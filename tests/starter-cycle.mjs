// Run with node tests/starter-cycle.mjs. BROWSER=1 adds phone through desktop checks.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {starterModel,starterMessage} from "../js/viz/starter-logic.js";

for(const kind of ["normal","stuck","nostart"]){
  const m=starterModel(kind), s=m.state;
  assert(m.blocked());
  m.engage();
  assert(!s.key&&!s.tries);
  m.master();
  assert(!m.blocked());
  m.engage();
  m.master(); m.engage(); m.advance(NaN); m.advance(-1);
  assert(s.master&&s.key&&s.tries===1&&s.crank===0);
  m.advance(.8);
  m.release();
  assert(!s.running&&s.cool===20);
  m.advance(19.9);
  m.engage();
  assert(!s.key&&s.tries===1);
  m.advance(.2);
  assert(!m.blocked());
  if(kind!=="nostart"){
    m.engage(); m.advance(2.49); assert(s.key);
    m.advance(100);
    m.release(); m.master(); m.engage();
    assert(s.running&&!s.key&&s.master&&s.crank===2.5&&!s.cool&&s.tries===2);
    assert.equal(starterMessage(s)[0],kind==="stuck"?"Starter still engaged":"Engine running");
  }else{
    for(let attempt=2;attempt<=6;attempt++){
      assert(!m.blocked());
      m.engage();m.advance(9.8);
      assert(!m.blocked()&&s.key&&!s.running);
      m.advance(1);
      assert(!s.key&&s.crank===10&&s.tries===attempt);
      assert.equal(s.cool,attempt===6?0:attempt===3?600:20);
      m.master();m.master();m.engage();
      assert(!s.key&&m.blocked());
      m.advance(s.cool);
    }
    assert(m.blocked());
    assert.equal(starterMessage(s)[0],"Stop and investigate");
  }
}
console.log("Starter limits, interlocks, normal start and stuck contactor passed");
if(!process.env.BROWSER)process.exit(0);
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
  executablePath:process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
const errors=[];
try{
  for(const width of (process.env.WIDTHS||"320,390,768,1366").split(",").map(Number)){
    const touch=width<=1024;
    const p=await browser.newPage({viewport:{width,height:width<390?640:850},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
    p.setDefaultTimeout(6000);
    p.on("pageerror",e=>errors.push(e.stack));
    await p.clock.install();
    await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
    await p.goto(new URL(process.env.BASE||"http://127.0.0.1:8765").origin+"/lesson/gl2/starting");
    const root=p.locator(".viz.starter");
    const key=root.locator(".starter-actions button").nth(1);
    const press=el=>touch?el.tap():el.click();
    const on=()=>press(root.locator(".starter-actions button").first());
    const status=()=>root.locator(".starter-msg b").textContent();
    const check=async()=>{
      const issues=await root.evaluate(r=>{
        const err=[];
        if(r.scrollWidth>r.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1)err.push("page width");
        const rect=el=>el.getBoundingClientRect();
        const frame=rect(r), plot=rect(r.querySelector("svg"));
        for(const el of r.querySelectorAll("button,.starter-metrics b,.starter-metrics span")){
          if(!el.offsetWidth)continue;
          const b=rect(el);
          if(b.right>frame.right+1||b.left<frame.left-1||el.scrollWidth>el.clientWidth+1)err.push(el.textContent);
          if(el.matches("button")&&b.height<41)err.push("target "+el.textContent);
        }
        const texts=[...r.querySelectorAll("svg text")];
        for(const [i,el] of texts.entries()){
          const b=rect(el);
          if(b.top<plot.top||b.bottom>plot.bottom||b.left<plot.left||b.right>plot.right)err.push(el.textContent);
          for(const other of texts.slice(i+1)){
            const c=rect(other);
            if(Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top)>1.5&&Math.min(b.right,c.right)-Math.max(b.left,c.left)>1.5)
              err.push(el.textContent+" vs "+other.textContent);
          }
        }
        return err;
      });
      assert.deepEqual(issues,[],"width "+width+" "+issues.join(", "));
    };
    await key.waitFor();
    assert(await key.isDisabled());
    await check();
    await on();
    await press(key);
    assert.match(await status(),/Cranking/);
    await check();
    await p.clock.fastForward(2700);
    assert.equal(await status(),"Engine running");
    assert.equal(await root.locator(".starter-metrics b").first().textContent(),"None");
    await check();
    await press(root.locator('[data-v="stuck"]'));
    const cue=()=>root.locator(".starter-msg span").innerText();
    assert.match(await cue(),/small gear after/);
    assert.ok(await key.isDisabled());
    await on();
    assert.match(await cue(),/Tap START.*small gear/);
    await key.press("Enter");
    await p.clock.fastForward(2700);
    assert.equal(await status(),"Starter still engaged");
    assert(await root.locator("svg.fault.engaged").count());
    await check();
    await press(root.locator(".starter-actions button").last());
    assert.equal(await status(),"Master off");
    await press(root.locator('[data-v="nostart"]'));
    assert.match(await cue(),/crank without firing.*cooling timer/);
    await on();
    for(let attempt=1;attempt<=6;attempt++){
      if(attempt===1){
        await key.focus();await p.keyboard.down("Space");
        await p.clock.fastForward(850);await p.keyboard.up("Space");
        assert.match(await root.locator(".starter-metrics b").nth(1).textContent(),/^[01]\./);
      }else{
        await press(key);
        assert.match(await status(),/Cranking/);
        await p.clock.fastForward(10300);
      }
      assert(await key.isDisabled());
      if(attempt===6)break;
      const cooling=root.locator(".starter-metrics b").last();
      if(attempt===3)assert.equal(await cooling.textContent(),"10:00");
      else assert.match(await cooling.textContent(),/^(19|20) s/);
      await check();
      if(attempt===2)await p.clock.fastForward(21000);
      else await press(root.locator(".starter-wait button"));
      assert(await key.isEnabled());
    }
    assert.match(await status(),/Stop and investigate/);
    await check();
    await p.close();
    console.log(width,"normal, stuck, release, 6 attempts, cooling and layout passed");
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
