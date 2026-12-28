// Exercise real routes and the shared trainer. Use WEBKIT=1 for Safari's engine.
import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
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
    async function open(path){
      await p.goto(base+"/"+path+(path.startsWith("procedures/")?"/drill":""));
      await deck.locator("canvas").waitFor({state:"attached"});
      await deck.locator(".sf-viewport :is(canvas,.sf-closeup):visible").first().waitFor();
      await deck.locator(".sf-viewport").evaluate(el=>el.scrollIntoView({block:"center"}));
      await p.waitForFunction(()=>document.querySelector(".sf-panel").viewBox.baseVal.width!==1500);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+" overflow");
    }
    const routes=width===390?flows:["start","runup"];
    // Camera buttons must never change the checklist. A successful Check
    // returns to the full panel, even within the same group of controls.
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
      const action=deck.locator(".sf-check");
      const slider=deck.locator(".sf-operate input");
      await step(1,"thr");
      assert.equal(await deck.locator(".sf-btns .pri").count(),0,"no automatic completion");
      assert.match(await deck.locator(".sf-sequence").textContent(),/¼ in/);
      assert.equal(await slider.inputValue(),"0");
      assert.equal(await deck.locator(".sf-goal").count(),1);
      await use(zoom);
      assert.notEqual(await view.getAttribute("data-view"),initial);
      await use(zoom);
      await step(1,"thr");
      await use(deck.locator('[data-id=mix] rect'));
      await step(1,"thr");
      assert.match(await deck.locator(".sf-cue").textContent(),/Try the throttle/);
      await use(deck.locator('[data-id=thr] rect'));
      await step(1,"thr");
      await slider.fill("4");await use(action);
      await step(1,"thr");
      assert.match(await deck.locator(".sf-setting-error").textContent(),/½ in.*¼ in/);
      await slider.fill("2");await use(action);
      await step(2,"mix");
      assert.match(await deck.locator(".sf-cue").textContent(),/Throttle open ¼ in/);
      assert.equal(await view.getAttribute("data-view"),"all");
      await slider.fill("40");
      await use(deck.locator(".sf-btns .ghost"));
      await step(1,"thr");assert.equal(await slider.inputValue(),"0");
      await deck.locator('[data-id=thr]').press("Enter");
      await step(1,"thr");
      await slider.press("ArrowRight");await slider.press("ArrowRight");await slider.press("Enter");
      await step(2,"mix");assert.equal(await slider.inputValue(),"100");
      await deck.locator('[data-id=mix]').press("Space");await step(2,"mix");
      await slider.press("Home");await slider.press("Enter");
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
            function scanRamp(){
              expect(get(".sf-ramp")&&get(".sf-sw").inert,"missing propeller decision");
              for(const action of ["hold","tail","nose","call"])get('.sf-ramp [data-action="'+action+'"]').click();
              expect(!get(".sf-ramp")&&!get(".sf-sw").inert,"ramp still blocked");
              expect(get(".sf-viewport").dataset.view==="all","check did not return to the full panel");
            }
            function operate(number,ids,learn,prompt){
              if(!learn&&engine&&ids[0]==="key")scanRamp();
              if(learn&&(flow==="afterland"&&number===1||flow==="landing"&&prompt.startsWith("Braking"))){
                expect(ids[0]==="pedals"&&get(".sf-closeup").dataset.item==="pedals","wheel braking must use toe pedals");
              }
              const stage=get(".sf-operate");
              const stillHere=()=>text().includes("Step "+number+" of ");
              if(!learn||stage.hidden){
                if(learn&&engine==="warm")get(".sf-btns .pri").click();
                else get('[data-id="'+ids[0]+'"]').dispatchEvent(new MouseEvent("click",{bubbles:true}));
              }
              if(["mix","thr","key","flp","pump"].includes(ids[0])&&!prompt.includes("friction"))
                expect(stillHere()&&!stage.hidden,"location alone credited");
              for(let part=0;stillHere();part++){
                expect(!stage.hidden,"missing editor");
                if(learn){
                  expect(!get(".sf-btns .pri")&&get(".sf-c.selected.on"),"missing guided control");
                  expect(get(".sf-sequence")?.textContent.length>10,"missing instructions");
                }else{
                  expect(!get(".sf-goal,.sf-goal-option,.sf-c.on,.sf-c.selected,.sf-c.was"),"leaked target");
                  expect(get(".sf-item").textContent===prompt.split(":")[0],"unexpected practice cue");
                }
                expect(part<4,"could not complete adjustment");
                expect(root.scrollWidth<=root.clientWidth+1&&stage.scrollWidth<=stage.clientWidth+1,"adjustment overflow");
                const knob=stage.querySelector("input");
                if(knob?.getAttribute("aria-label")==="Roll"){
                  for(const axis of stage.querySelectorAll("input")){
                    for(const v of [-100,100,0]){axis.value=v;axis.dispatchEvent(new Event("input"))}
                  }
                }else if(knob){
                  const kind=knob.getAttribute("aria-label");
                  if(engine&&kind==="Flaps"){
                    expect(knob.value==="30"&&prompt.includes("RETRACT"),"flaps must start down");
                    if(panel==="g")expect(prompt.includes("Before taxi"),"missing pre-taxi cue");
                  }
                  if(flow==="takeoff"&&panel==="g"&&kind==="Flaps"){
                    expect(knob.value==="0","confirmed flaps up changed between steps");
                    stage.querySelector(".sf-check").click();
                    expect(!stillHere(),"could not verify flaps up");
                    continue;
                  }
                  if(learn&&flow==="landing"&&panel==="g"&&kind==="Flaps"){
                    knob.value=20;
                    knob.dispatchEvent(new Event("input"));
                    stage.querySelector(".sf-check").click();
                    expect(stillHere()&&!get(".sf-setting-error").hidden,"accepted partial flaps before full-flap speed check");
                  }
                  const v=kind==="Throttle"?(/1\/4/.test(prompt)?2:/1800/.test(prompt)?1800:
                    /IDLE/.test(prompt)?(part?1000:800):flow==="descent"?1700:flow==="cruise"?2400:2500):
                    kind==="Mixture"?(/FULL RICH until/.test(prompt)?(part?0:100):/CUTOFF/.test(prompt)?0:flow==="cruise"?70:100):
                    kind==="Ignition"?(flow==="runup"?[1,3,2,3][part]:flow==="secure"?0:4):
                    kind==="Flaps"?(flow==="goaround"?(prompt.includes("20°")?20:prompt.includes("10°")?10:0):
                      flow==="landing"?(panel==="g"?30:20):/RETRACT|UP$/.test(prompt)?0:10):0;
                  knob.value=v;
                  knob.dispatchEvent(new Event("input"));
                  if(kind==="Ignition"&&v===4){
                    knob.dispatchEvent(new Event("change"));
                    expect(!stillHere(),"key failed to spring back");
                    continue;
                  }
                }else{
                  for(const group of stage.querySelectorAll(".sf-rocker")){
                    const name=group.getAttribute("aria-label");
                    const desired=name==="Standby"?(flow==="secure"?"Off":part?"Arm":"Test"):
                      name==="Fuel"?(flow==="secure"?"Left":"Both"):name==="Brake"?(/RELEASE/.test(prompt)?"Release":"Set"):
                      /OFF/.test(prompt)?"Off":"On";
                    const control=[...group.querySelectorAll("button")].find(b=>b.textContent===desired);
                    expect(control,"missing switch position "+desired);
                    control.click();
                  }
                }
                stage.querySelector(".sf-check").click();
                expect(!stillHere()||stage.querySelector(".sf-setting-error").hidden,"correct setting rejected");
                if(get(".sf-ramp")){
                  expect(engine&&get(".sf-sw").hidden&&get(".sf-ramp").dataset.ramp==="visitor","missing outside view");
                  continue;
                }
                const offPanel=learn&&(get(".sf-extras .sf-c.on")||flow==="secure"&&get(".sf-c.on[data-id=yoke]"));
                expect(get(".sf-viewport").dataset.view===(offPanel?"detail":"all"),"check did not show the next area");
              }
            }
            const answers=[];
            const startLength=(panel==="r"?15:17)-(engine==="warm"?3:0);
            while(!text().includes("Flow learned")){
              if(get(".sf-ramp"))scanRamp();
              const ids=[...root.querySelectorAll(".sf-c.on")].map(el=>el.dataset.id);
              expect(ids.length&&answers.length<35,"missing target");
              expect(!/NaN|undefined/.test(root.innerText),"bad value");
              expect(root.scrollWidth<=root.clientWidth+1,"horizontal overflow");
              expect(get(".sf-wrap").clientHeight<=get(".stage").clientHeight+1,"clipped controls");
              const prompt=get(".sf-item").textContent;
              answers.push({ids,prompt});
              if(panel==="g"&&flow==="runup"&&text().includes("PFD and standby"))
                expect(ids.includes("alt")&&ids.includes("stbyAlt"),"highlight both altimeters");
              const display=get(".sf-viewport").dataset.displays;
              if(panel==="g"&&flow==="start"){
                expect(display===(answers.length<=3?"off":answers.length===startLength?"both":"pfd"),"wrong power state");
                if(text().includes("annunciator"))expect(ids.includes("ann"),"highlight annunciator");
                if(answers.length===4)expect(+get('[data-id=oil] rect').getAttribute("x")<200,"engine strip must be on PFD");
              }
              operate(answers.length,ids,true,prompt);
              expect(text().includes("Flow learned")||text().includes("Step "+(answers.length+1)+" of "),"did not advance exactly once");
            }
            if(flow==="runup")expect(answers.length===(panel==="r"?19:21),"run-up length");
            if(flow==="secure")expect(answers.length===(panel==="r"?8:11),"securing length");
            if(engine){
              expect(answers.length===startLength+(flow==="bstart"?(panel==="r"?10:9):0),"start length");
              expect(answers.at(-1).ids.includes("flp"),"missing before-taxi flap check");
              if(panel==="g")expect(get(".sf-viewport").dataset.displays==="both"&&+get('[data-id=oil] rect').getAttribute("x")>800,"powered MFD");
            }
            chip("practice");
            for(const [i,{ids,prompt}] of answers.entries()){
              expect(!get(".sf-c.on,.sf-c.was,.sf-c.selected"),"premature hint");
              expect(text().includes("Step "+(i+1)+" of "),"wrong prompt");
              operate(i+1,ids,false,prompt);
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
    const check=()=>tap(deck.locator(".sf-check"));
    await tap(deck.locator(".sf-goal-option"));await check();
    await next();await next();
    if(await deck.locator(".sf-outside").count()){
      await tap(deck.locator(".sf-outside"));
      await deck.locator('[aria-label=Pitch]').fill("80");
      assert.equal(await deck.locator(".sf-viewport").getAttribute("data-view"),"outside");
      await tap(deck.getByRole("button",{name:"Center",exact:true}));
      assert.equal(await deck.locator('[aria-label=Pitch]').inputValue(),"0");
      await tap(deck.locator(".sf-outside"));
    }else assert.ok(await deck.locator("[data-flat=true]").count());
    await tap(deck.getByLabel("Go to Run-up"));
    const lever=deck.locator(".sf-operate input");
    await lever.fill("1800");await check();
    for(const [value,pos,rpm] of [[1,"R","1,720"],[3,"BOTH","1,800"],[2,"L","1,700"],[3,"BOTH","1,800"]]){
      assert.equal(await lever.getAttribute("aria-description"),"Target "+pos);
      await lever.fill(String(value));
      assert.equal(await deck.locator("output.sf-indication").textContent(),rpm+" RPM");
      await check();
    }
    await tap(deck.locator('[data-v=practice]'));
    await tap(deck.getByText("Show area",{exact:true}));
    assert.equal(await deck.locator(".sf-viewport").getAttribute("data-view"),"switches");
    assert.equal(await deck.locator(".sf-c.on,.sf-c.was,.sf-c.selected").count(),0);
    await tap(deck.locator(".sf-panel [data-id=brk] rect"));
    await tap(deck.getByRole("button",{name:"Set",exact:true}));
    await tap(deck.locator(".sf-check"));
    await tap(deck.locator(".sf-extras [data-id=seat]"));
    assert.match(await deck.locator(".sf-card").innerText(),/step 3 of 19/i);
    await tap(deck.locator(".sf-extras [data-id=door]"));
    await tap(deck.getByText("Show area",{exact:true}));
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
    await tap(deck.locator(".sf-check"));
    assert.match(await deck.locator(".sf-card").innerText(),/step 4 of 19/i);
    for(const axis of ["Roll","Pitch"]){
      await deck.getByLabel(axis,{exact:true}).fill("-100");
      await deck.getByLabel(axis,{exact:true}).fill("100");
    }
    await tap(deck.getByRole("button",{name:"Center",exact:true}));
    await tap(deck.locator(".sf-check"));
    assert.match(await deck.locator(".sf-card").innerText(),/step 5 of 19/i);
    // Check the far ends of the combined shelf at real tap coordinates.
    // One live load must fail the electrical check even with all lights off.
    await open("procedures/secure");
    for(const panel of ["r","g"]){
      await tap(deck.locator('[data-v="'+panel+'"]'));
      await tap(deck.locator('[data-v=learn]'));
      await tap(deck.locator(".sf-goal-option"));await check();
      if(panel==="g"){
        await step(2,"taxi");
        await tap(deck.locator(".sf-goal-option"));await check();
        await step(3,"thr");
        await deck.locator(".sf-operate input").press("Home");await check();
      }
      assert.equal(await deck.locator(".sf-c.on[data-id=pitot]").count(),1);
      await deck.locator(".sf-tools select").selectOption("switches");
      await p.waitForFunction(()=>document.querySelector(".sf-panel").viewBox.baseVal.width<1500);
      assert.equal(await deck.locator('.sf-tools option:is([value=master],[value=lights])').count(),0);
      for(const id of ["key","mbat","bcn","pitot"]){
        const box=await deck.locator('[data-id="'+id+'"] rect').boundingBox();
        const viewport=await deck.locator(".sf-viewport").boundingBox();
        assert.ok(box.x>=viewport.x&&box.x+box.width<=viewport.x+viewport.width,id+" outside the switch view");
      }
      for(const button of await deck.locator(".sf-goal-option").all())await tap(button);
      const heat=deck.locator('[data-id=pitot] rect');
      await tap(heat);await check();
      assert.match(await deck.locator(".sf-setting-error").innerText(),/Pitot heat/);
      await tap(heat);await check();
      assert.match(await deck.locator(".sf-item").textContent(),/avionics/i);
      assert.equal(await deck.locator(".sf-viewport").getAttribute("data-view"),"all");
    }
    for(const route of embedded){
      await open("lesson/"+route);
      await tap(deck.locator('[data-v=g]'));
      assert.ok(await deck.locator("[data-displays]").count());
    }
    await p.goto(base+"/procedures/walk");
    const walk=p.locator(".cl-walk");
    await walk.locator(".cl-brief").waitFor();
    await tap(walk.locator("[data-act=map]"));
    await tap(walk.locator('[data-station="1"]'));
    assert.match(await walk.locator(".cl-kicker").textContent(),/Station 2 of 8/);
    assert.equal(await walk.locator(".cl-line.is-done").count(),0,"finding a station is not completing a check");
    assert.equal(await walk.locator(".cl-part:visible").count(),1);
    assert.deepEqual(errors,[]);
    console.log(width,count,"steps in Learn and Practice, run-up interactions and embedded lessons passed");
    await p.close();
  }
}finally{await browser.close()}
