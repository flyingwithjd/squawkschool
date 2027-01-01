import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const home=process.env.RADIO_URL || "http://127.0.0.1:8765/radio/classic.html";
const b=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]});
async function navigate(id,progressive,live=false){
  const p=await b.newPage({viewport:{width:390,height:844}});
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  p.setDefaultTimeout(8500);
  await p.route("**/radio/audio/**/*.{mp3,ogg}",r=>r.abort());
  await p.addInitScript(live=>{
    localStorage.setItem("sqs.access","1");
    localStorage.setItem("sqs.radio.v1",JSON.stringify({tail:"N172SP",mode:live?"checkride":"practice",light:true}));
    speechSynthesis.speak=u=>{u.onstart?.();setTimeout(()=>u.onend?.(),10)};
    const now=performance.now.bind(performance),frame=requestAnimationFrame;
    window.offset=0;
    performance.now=()=>now()+window.offset;
    window.requestAnimationFrame=cb=>frame(t=>cb(t+window.offset));
  },live);
  try{
    await p.goto(home+"?flight=radio-"+id);
    await p.waitForSelector("#fs-app");
    if(live)await p.click("#start-live");
    if(await p.getByText("Play call",{exact:false}).isVisible())await p.click("#fs-listen-next");
    const snapshot=()=>p.evaluate(()=>{
      const {state,step,run}=window.__rd;
      return {node:state.nodeId,finished:state.finished,marks:state.attempts.map(a=>a.score),step:step?.id,
        hint:step?.hint,atc:state.lastAtc?.text,progressive:step?.progressiveLeg,
        steps:run.steps.filter(t=>t.evalSpec).length,
        overflow:document.documentElement.scrollWidth>innerWidth+1};
    });
    const tx=async phrase=>{
      if(!await p.isVisible("#fs-type-in"))await p.click('[data-inmode="type"]');
      await p.fill("#fs-type-in",phrase);
      await p.click("#fs-type-form button[type=submit]");
    };
    const next=async old=>{
      await p.waitForFunction(id=>{
        const {step,state}=window.__rd;
        if(state.finished)return true;
        if(step?.id!==id && !state.moving && !state.waitingForContinue)return true;
        const skip=document.getElementById("fs-skip-anim");
        if(skip)skip.click();
        else if(state.moving)window.offset+=2500;
        else document.getElementById("fs-continue-btn")?.click();
        return false;
      },old);
    };
    const early=progressive==="initial" || progressive==="clarify";
    if(id==="west-ramp" && !early){
      await p.waitForFunction(()=>window.__rd.step?.evalSpec);
      const initial=await snapshot();
      await tx(initial.hint);
      await next(initial.step);
    }
    await p.waitForFunction(early=>early ? window.__rd.step?.evalSpec?.progressiveInitial :
      window.__rd.step?.evalSpec?.canProgressive,early);
    const start=await snapshot();
    assert.equal(start.steps,id==="west-ramp"?6:id==="parallel-taxi"?4:id==="taxi"?2:3);
    if(live)assert.doesNotMatch(await p.locator("body").innerText(),/request progressive taxi/i);
    else if(!early)assert.match(await p.locator("body").innerText(),/request progressive taxi/i);
    const visits=[start.node];
    if(progressive==="clarify"){
      await tx("Liberty Ground, Skyhawk 172SP at the FBO, request progressive taxi");
      await p.waitForFunction(()=>window.__rd.state.partial?.key==="atis");
      assert.equal(await p.evaluate(()=>window.__rd.state.attempts.length),0);
      await tx("Affirmative, Skyhawk 172SP");
    }else if(early)await tx("International Ground, Skyhawk 172SP at west ramp, request progressive taxi to the Zulu ramp");
    else await tx(progressive?"Ground Skyhawk 172SP, unfamiliar, request progressive taxi instructions":start.hint);
    await next(start.step);
    const first=await snapshot();
    if(progressive){
      assert.equal(first.node,start.node);
      assert.ok(first.progressive);
      assert.match(first.atc,/hold short of (?:Yankee|Charlie|Delta|Uniform|Mike)/i);
      if(id==="taxi")assert.match(first.atc,/Runway 32, taxi via Bravo/i);
      assert.ok(first.steps>start.steps);
    }else assert.ok(!first.progressive && first.node!==start.node);
    for(let i=0;i<16;i++){
      const s=await snapshot();
      if(s.finished)break;
      assert.ok(!s.overflow,s.step);
      visits.push(s.node);
      await tx(s.hint);
      await next(s.step);
    }
    const finish=await snapshot();
    assert.ok(finish.finished);
    assert.ok(finish.marks.every((score,i)=>score===(progressive==="clarify" && !i?90:100)),JSON.stringify(finish.marks));
    assert.equal(finish.marks.length,finish.steps);
    assert.deepEqual(errors,[]);
    if(progressive && id==="parallel-taxi")assert.deepEqual(visits,
      ["ramp","ramp","before_c","hs_28r_c","clear_c_s","a_before_d","hs_28c_d","clear_28c_d","s_before_m","hs_28l"]);
    if(progressive && id==="west-ramp")assert.deepEqual(visits,
      ["west_ramp","west_ramp","q_before_u","hs_28c_u","clear_28c_u","r_before_v","hs_28l_v","clear_28l_v",
        "hs_19r_z","clear_19r_z","hs_19l_z","clear_z"]);
    console.log(id,live?"checkride":"practice",early?progressive:progressive?"progressive":"full",visits.join(" → "));
  }catch(e){
    console.error(id,errors,await p.evaluate(()=>[window.__rd?.step?.id,window.__rd?.state?.nodeId,document.body.innerText.slice(-650)]));
    throw e;
  }finally{await p.close()}
}
try{
  await navigate("parallel-taxi",true);
  await navigate("yankee-tango",false);
  await navigate("taxi-in-crossings",true);
  await navigate("taxiway-limit",true);
  await navigate("west-ramp",true);
  await navigate("west-ramp","initial",true);
  await navigate("taxi","clarify");
  await navigate("west-ramp",false,true);
  await navigate("yankee-tango",true,true);
}finally{await b.close()}
