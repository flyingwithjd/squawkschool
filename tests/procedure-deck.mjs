// Exercise real routes and the shared trainer. Use WEBKIT=1 for Safari's engine.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
const base=process.env.BASE||"http://127.0.0.1:8765/";
const flows=["bstart","start","runup","secure","takeoff","climb","cruise","descent","preland","landing","goaround","afterland"];
const embedded=["gl1/ground","gl1/runup","fw1/start","fw1/sec"];
try{
  for(const [width,height,flat] of [[390,844],[768,1024],[1280,760],[320,660,true]]){
    const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:"reduce"});
    p.setDefaultTimeout(6000);
    const errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    await p.addInitScript(f=>{
      localStorage.setItem("sqs.access","1");
      if(!f)return;
      const native=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(key,...args){
        return key.includes("webgl")?null:native.call(this,key,...args);
      };
    },flat);
    const deck=p.locator(".sf-deck").first();
    async function open(hash){
      await p.goto(base+"#/"+hash);
      await deck.locator("canvas").waitFor();
      await deck.locator(".sf-viewport").evaluate(el=>el.scrollIntoView({block:"center"}));
      await p.waitForFunction(()=>document.querySelector(".sf-panel").viewBox.baseVal.width!==1500);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),hash+" overflow");
    }
    const routes=width===390?flows:["start","runup"];
    // Operate the controls at their real screen positions. Camera buttons
    // must never change the checklist, or vice versa within the power bay.
    await open("procedures/start");
    const use=el=>width>=1000?el.click():el.tap();
    const step=async (number,id)=>{
      assert.ok((await deck.locator(".sf-card .label").textContent()).startsWith("Step "+number+" of "));
      assert.equal(await deck.locator(".sf-c.on").first().getAttribute("data-id"),id);
    };
    for(const panel of ["r","g"]){
      await use(deck.locator('[data-v="'+panel+'"]'));
      const view=deck.locator(".sf-viewport");
      const initial=await view.getAttribute("data-view");
      const zoom=deck.locator(".sf-focus");
      const action=deck.locator(".sf-btns .pri");
      await step(1,"thr");
      assert.match(await action.innerText(),/Open throttle/i);
      await use(zoom);
      assert.notEqual(await view.getAttribute("data-view"),initial);
      await use(zoom);
      await step(1,"thr");
      await use(deck.locator('[data-id=mix] rect'));
      await step(1,"thr");
      assert.match(await deck.locator(".sf-cue").textContent(),/Try the throttle/);
      await use(deck.locator('[data-id=thr] rect'));
      await step(2,"mix");
      assert.match(await deck.locator(".sf-cue").textContent(),/Throttle open ¼ in/);
      assert.equal(await view.getAttribute("data-view"),initial);
      const back=deck.locator(".sf-btns .ghost");
      await use(back);
      await step(1,"thr");
      await use(action);
      await step(2,"mix");
      await use(back);
      await deck.locator('[data-id=thr]').press("Enter");
      await step(2,"mix");
      await deck.locator('[data-id=mix]').press("Space");
      await step(3,panel==="g"?"stby":"prop");
    }
    let count=0;
    for(const flow of routes){
      await open("procedures/"+flow);
      for(const panel of ["r","g"]){
        const warm=flow==="start"||flow==="bstart";
        for(const engine of warm?["cold","warm"]:[""]){
          const steps=await deck.evaluate((root,{panel,engine,flow})=>{
            const get=q=>root.querySelector(q);
            const chip=k=>get('.chip[data-v="'+k+'"]').click();
            const text=()=>get(".sf-card").textContent;
            const expect=(val,why)=>{if(!val)throw new Error([flow,panel,engine,text(),why].join(" "))};
            chip("learn");chip(panel);if(engine)chip(engine);
            const answers=[];
            while(!text().includes("Flow learned")){
              const ids=[...root.querySelectorAll(".sf-c.on")].map(el=>el.dataset.id);
              expect(ids.length&&answers.length<35,"missing target");
              expect(!/NaN|undefined/.test(root.innerText),"bad value");
              expect(root.scrollWidth<=root.clientWidth+1,"horizontal overflow");
              expect(get(".sf-wrap").clientHeight<=get(".stage").clientHeight+1,"clipped controls");
              answers.push(ids);
              if(panel==="g"&&flow==="runup"&&text().includes("PFD and standby"))
                expect(ids.includes("alt")&&ids.includes("stbyAlt"),"highlight both altimeters");
              const display=get(".sf-viewport").dataset.displays;
              if(panel==="g"&&flow==="start"){
                expect(display===(answers.length<=3?"off":"pfd"),"wrong power state");
                if(text().includes("annunciator"))expect(ids.includes("ann"),"highlight annunciator");
                if(answers.length===4)expect(+get('[data-id=oil] rect').getAttribute("x")<200,"engine strip must be on PFD");
              }
              if(engine==="warm")get(".sf-btns .pri").click();
              else get(".sf-c.on").dispatchEvent(new MouseEvent("click",{bubbles:true}));
              expect(text().includes("Flow learned")||text().includes("Step "+(answers.length+1)+" of "),"did not advance exactly once");
            }
            if(flow==="runup")expect(answers.length===(panel==="r"?19:21),"run-up length");
            if(flow==="start"){
              expect(answers.length===(panel==="r"?15:16)-(engine==="warm"?3:0),"start length");
              if(panel==="g")expect(get(".sf-viewport").dataset.displays==="both"&&+get('[data-id=oil] rect').getAttribute("x")>800,"powered MFD");
            }
            chip("practice");
            for(const [i,ids] of answers.entries()){
              expect(!get(".sf-c.on"),"premature hint");
              expect(text().includes("Step "+(i+1)+" of "),"wrong prompt");
              get('[data-id="'+ids[0]+'"]').dispatchEvent(new MouseEvent("click",{bubbles:true}));
            }
            expect(text().includes(answers.length+" of "+answers.length+" first try"),"scoring");
            return answers.length;
          },{panel,engine,flow});
          count+=steps;
        }
      }
    }
    // Real touch and keyboard input, including hints and the two interactive checks.
    await open("procedures/runup");
    await deck.locator('[data-v=learn]').click();
    const tap=async el=>{await el.evaluate(n=>n.scrollIntoView({block:"center"}));await el.tap()};
    await tap(deck.locator('[data-v=r]'));
    const next=()=>tap(deck.locator(".sf-btns .pri"));
    await next();await next();await next();
    if(await deck.locator(".sf-outside").count()){
      await tap(deck.locator(".sf-outside"));
      await deck.locator('[aria-label=Pitch]').fill("80");
      assert.equal(await deck.locator(".sf-viewport").getAttribute("data-view"),"outside");
      await tap(deck.getByText("Center",{exact:true}));
      assert.equal(await deck.locator('[aria-label=Pitch]').inputValue(),"0");
      await tap(deck.locator(".sf-outside"));
    }else assert.ok(await deck.locator("[data-flat=true]").count());
    await tap(deck.getByLabel("Go to Run-up"));await next();
    for(const [pos,rpm] of [["R","1,720"],["BOTH","1,800"],["L","1,700"]]){
      await tap(deck.locator(".sf-demo").getByText(pos,{exact:true}));
      assert.equal(await deck.locator("output.sf-indication").textContent(),rpm+" RPM");
    }
    await tap(deck.locator('[data-v=practice]'));
    await tap(deck.getByText("Show me",{exact:true}));
    await tap(deck.locator(".sf-panel [data-id=brk] rect"));
    await tap(deck.locator(".sf-extras [data-id=seat]"));
    assert.match(await deck.locator(".sf-card").innerText(),/step 3 of 19/i);
    await tap(deck.locator(".sf-extras [data-id=door]"));
    await tap(deck.getByText("Show me",{exact:true}));
    await deck.locator(".sf-tools select").selectOption("controls");
    const grip=deck.locator(".sf-panel [data-id=yoke] path").first();
    await grip.evaluate(el=>el.scrollIntoView({block:"center"}));
    await p.waitForTimeout(120);
    const wheel=await grip.boundingBox();
    const over=(u,v)=>p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest("[data-id]")?.dataset.id,
      [wheel.x+u*wheel.width,wheel.y+v*wheel.height]);
    assert.equal(await over(.08,.33),"yoke");
    assert.equal(await over(.92,.33),"yoke");
    assert.equal(await over(.5,.7),"yoke");
    assert.notEqual(await over(.5,.27),"yoke","gap above the hub");
    await p.touchscreen.tap(wheel.x+.92*wheel.width,wheel.y+.33*wheel.height);
    assert.match(await deck.locator(".sf-card").innerText(),/step 5 of 19/i);
    for(const route of embedded){
      await open("lesson/"+route);
      await tap(deck.locator('[data-v=g]'));
      assert.ok(await deck.locator("[data-displays]").count());
    }
    assert.deepEqual(errors,[]);
    console.log(width,count,"steps in Learn and Practice, run-up interactions and embedded lessons passed");
    await p.close();
  }
}finally{await browser.close()}
