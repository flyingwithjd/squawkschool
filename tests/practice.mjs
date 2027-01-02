// A real hold, drag and release exercise. In particular, the click synthesized
// after pointerup must not answer the next checklist item.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
try{
  for(const [width,height] of [[1280,830],[390,844],[768,1024]]){
    const touch=width<1000;
    const page=await browser.newPage({viewport:{width,height},hasTouch:touch,reducedMotion:"reduce"});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.setDefaultTimeout(4500);
    await page.addInitScript(()=>{localStorage.setItem("sqs.access","1");localStorage.setItem("sqs.panel","r")});
    await page.goto(base+"/procedures/start/drill");
    const deck=page.locator(".sf-deck");
    await deck.locator("canvas").waitFor();
    const get=q=>deck.locator(q);
    const hit=id=>get('.sf-panel [data-id="'+id+'"] rect');
    const use=async el=>{
      await el.evaluate(e=>e.scrollIntoView({block:"center"}));
      if(touch)await el.tap();else await el.click();
    };
    const click=id=>use(hit(id));
    const btn=name=>use(deck.getByRole("button",{name,exact:true}));
    const step=async n=>assert.match(await get(".sf-card .label").textContent(),new RegExp("^Step "+n+" of "));
    const scanRamp=async n=>{
      await step(n);
      assert.ok(await get(".sf-sw").isHidden());
      for(const action of ["hold","nose","tail","call"])await use(get('.sf-ramp [data-action="'+action+'"]'));
      await step(n);
      assert.ok(await get(".sf-sw").isVisible());
    };
    const camera=()=>get(".sf-viewport").getAttribute("data-view");
    const panelBounds=()=>get(".sf-panel").evaluate(el=>{
      const r=el.getBoundingClientRect();
      return [el.getAttribute("viewBox"),r.x,Math.round(r.y+scrollY),r.width,r.height];
    });
    const input=get(".sf-operate input");
    const check=()=>use(get(".sf-check"));
    const client=touch&&!process.env.WEBKIT?await page.context().newCDPSession(page):null;
    const drag=async(id,dx,dy,hold=false)=>{
      const el=hit(id);
      // The renderer aligns hit targets on the next frame. Raw pointer
      // dispatch, unlike Playwright's tap(), does not wait for a stable hit.
      const initialScroll=await el.evaluate(async n=>{
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        n.scrollIntoView({block:"center"});
        return scrollY;
      });
      const box=await el.boundingBox();
      const x=box.x+box.width/2,y=box.y+box.height/2;
      const send=(type,points)=>client.send("Input.dispatchTouchEvent",{type,touchPoints:points});
      if(client)await send("touchStart",[{x,y}]);
      else{await page.mouse.move(x,y);await page.mouse.down()}
      if(hold)await page.waitForTimeout(620);
      if(client){
        if(!hold)for(let i=1;i<=6;i++)await send("touchMove",[{x:x+i*dx/6,y:y+i*dy/6}]);
        await send("touchEnd",[]);
      }else{
        await page.mouse.move(x+dx,y+dy,{steps:6});
        await page.mouse.up();
      }
      await page.waitForTimeout(65);
      return initialScroll;
    };
    // Guided controls should already be live. No locating tap, auto-fill
    // button or first-try scoring, even when the student needs a retry.
    assert.equal(await camera(),touch?"power":"all");
    await drag("thr",40,0);
    assert.equal(await input.inputValue(),"2");
    assert.equal(await camera(),touch?"power":"all");
    if(!touch)await use(get(".sf-focus"));
    assert.equal(await camera(),"power");
    await step(1);await check();await step(2);
    assert.equal(await camera(),"all");
    await drag("mix",-165,0);
    assert.equal(await input.inputValue(),"0");
    await check();await step(3);
    await use(get('.sf-closeup[data-item="prop"]'));
    await click("mbat");await check();await step(4);
    assert.equal(await camera(),touch?"switches":"all");
    assert.match(await get(".sf-setting-error").textContent(),/ALT/);
    await click("malt");await check();await step(5);
    assert.equal(await camera(),"all");
    await btn(/^Go to Prime,/);
    await click("pump");await check();await step(7);
    await use(get(".sf-focus"));assert.equal(await camera(),"power");
    await input.press("End");await check();await step(7);
    assert.equal(await camera(),"all");
    assert.match(await get(".sf-sequence").textContent(),/2 \/ 2 .*Cutoff/);
    await check();await step(7);
    await input.press("Home");await check();await step(8);
    await use(get(".sf-btns .ghost"));await step(7);
    assert.equal(await input.inputValue(),"0");
    assert.match(await get(".sf-sequence").textContent(),/1 \/ 2 .*Rich/);
    await btn(/^Go to Start,/);await scanRamp(9);
    await drag("key",145,0);await step(10);
    assert.equal(await input.getAttribute("aria-label"),"Mixture");
    await btn("Practice");
    assert.equal(await get(".sf-item").textContent(),"Throttle");
    const unmarked=async()=>assert.equal(await get(".sf-c.on,.sf-c.was,.sf-c.selected,.sf-c.bad,.sf-goal,.sf-goal-option").count(),0);
    await click("mix");await step(1);await unmarked();
    await btn("Show area");await step(1);await unmarked();
    assert.equal(await camera(),"power");
    await use(get(".sf-focus"));
    assert.equal(await get(".sf-goal,.sf-goal-option").count(),0);
    await use(get(".sf-focus"));await click("mix");
    assert.equal(await camera(),"power");await step(1);
    assert.equal(await get(".sf-c.on").count(),0);
    await use(get(".sf-focus"));
    await drag("thr",0,0,true);
    assert.equal(await camera(),"all");await step(1);
    assert.equal(await get(".sf-operate").isVisible(),false);
    await click("thr");await step(1);
    assert.equal(await camera(),"all");
    // Exercise an animated round trip as well as reduced-motion views.
    await page.emulateMedia({reducedMotion:"no-preference"});
    const overview=await get(".sf-panel").getAttribute("viewBox");
    await use(get(".sf-focus"));
    await page.waitForFunction(full=>document.querySelector(".sf-panel").getAttribute("viewBox")!==full,overview);
    await input.fill("4");await check();await step(1);
    await unmarked();
    assert.equal(await camera(),"power","keep the current area on an incorrect setting");
    assert.ok(await get(".sf-setting-error").isVisible());
    assert.equal(await input.inputValue(),"4");
    await input.fill("2");await check();await step(2);
    await unmarked();
    assert.equal(await camera(),"all");
    await page.waitForFunction(full=>document.querySelector(".sf-panel").getAttribute("viewBox")===full,overview);
    await page.emulateMedia({reducedMotion:"reduce"});
    await btn("Start over");
    const original=await panelBounds();
    const beforeScroll=await drag("thr",40,0);
    assert.deepEqual(await panelBounds(),original,"releasing a drag must not move or zoom the panel");
    assert.equal(await page.evaluate(()=>scrollY),beforeScroll,"no scroll when Check already fits");
    assert.equal(await input.inputValue(),"2");
    await step(1);await check();await step(2);
    assert.equal(await camera(),"all");
    await drag("mix",-165,0);
    assert.equal(await input.inputValue(),"0");
    await check();await step(3);
    await use(get(".sf-extras [data-id=prop]"));
    await click("mbat");
    assert.equal(await camera(),touch?"switches":"all");
    if(width===390){
      for(const [w,h,area] of [[844,390,"switches"],[390,844,"switches"]]){
        await page.setViewportSize({width:w,height:h});
        await get('.sf-viewport[data-view="'+area+'"]').waitFor();
        await step(4);
      }
    }
    for(const name of ["ALT","BAT"])await use(deck.getByRole("group",{name,exact:true}).getByText("On",{exact:true}));
    await check();await step(5);
    assert.equal(await camera(),"all");
    if(touch){
      assert.equal(await get('[data-area=master],[data-area=lights]').count(),0);
      await use(get('[data-area=switches]'));
      assert.equal(await camera(),"switches");await step(5);
    }
    await click("bcn");await btn("On");await check();
    assert.equal(await camera(),"all");
    await click("pump");await btn("On");await check();
    await click("mix");await input.press("End");await check();await step(7);
    assert.equal(await get(".sf-sequence").textContent(),"Part 2 / 2");
    await input.press("Home");await check();await step(8);
    await click("pump");await btn("Off");await check();
    await scanRamp(9);
    await click("key");await step(9);
    await input.fill("3");await step(9);
    await drag("key",65,0);await step(10);
    assert.ok(await get(".sf-operate").isHidden());
    await click("mix");await input.press("End");await check();
    assert.equal(await get(".sf-indication").textContent(),"1,000 RPM");
    await click("oil");await click("nav");await btn("On");await check();
    await click("avn");await btn("On");await check();await click("rad");
    await click("flp");await input.press("Home");await check();
    assert.match(await get(".sf-card").innerText(),/15 of 15 first try/i);
    if(width===390){
      await use(get('.chip[data-v="g"]'));
      await btn("Warm");
      await click("thr");await input.fill("2");await check();
      await click("mix");await input.press("Home");await check();
      await click("stby");await btn("Test");await check();await btn("Arm");await check();
      await click("oil");await use(get(".sf-extras [data-id=prop]"));
      await click("malt");
      const enable=async groups=>{
        for(const name of groups)await use(deck.getByRole("group",{name,exact:true}).getByText("On",{exact:true}));
        await check();
      };
      await enable(["ALT","BAT"]);
      await click("bcn");await btn("On");await check();
      await scanRamp(8);
      await click("key");await input.press("End");await step(9);
      await click("mix");await input.press("End");await check();
      await click("oil");await click("amm");
      await click("nav");await btn("On");await check();
      await click("bus1");await enable(["Bus 1","Bus 2"]);
      await step(14);await click("flp");
      assert.equal(await input.inputValue(),"30");
      await input.fill("10");await check();await step(14);
      assert.doesNotMatch(await get(".sf-setting-error").textContent(),/Up/);
      await drag("flp",0,-65);
      assert.equal(await input.inputValue(),"0");
      await check();
      assert.match(await get(".sf-card").innerText(),/13 of 14 first try/i);
      console.log("G1000 warm start required flaps up after avionics");
    }
    assert.deepEqual(errors,[]);
    console.log(width,client?"touch":"mouse","inspection, control travel, starter release and first-try scoring passed");
    await page.close();
  }
}finally{await browser.close()}
