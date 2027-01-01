// Set RADIO_URL to the local /radio/ page. WEBKIT=1 exercises mobile Safari's engine.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {frequencyFields} from "../radio-live/fields.js";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const executablePath=process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome");
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath,args:["--mute-audio"]});
const home=new URL("../radio-live/",process.env.RADIO_URL||"http://127.0.0.1:8765/radio/").href;

async function exercise(width,height){
  const mobile=width<=860,errors=[];
  const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
  p.setDefaultTimeout(8000);
  p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(()=>{
    localStorage.setItem("sqs.access","1");
    window.microphones=window.played=0;
    if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=async()=>{
      window.microphones++;throw Error("Unexpected microphone request");
    };
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){window.played++;return start.apply(this,args);};
  });
  await p.route("**/radio-live/main.js*",async route=>{
    const r=await route.fetch();
    await route.fulfill({response:r,body:(await r.text()).replace("w=flight.world;","$&window.sim={w,rx,flight};")});
  });
  const press=id=>mobile?p.tap(id):p.click(id);
  const param=k=>new URL(p.url()).searchParams.get(k);
  const buttons=attr=>p.locator(`#launch button[data-${attr}]:visible`).evaluateAll((bs,k)=>bs.map(b=>b.dataset[k]).sort(),attr);
  async function fits(){
    assert.ok(await p.evaluate(async()=>{
      await document.fonts.ready;
      return document.documentElement.scrollWidth<=innerWidth+1;
    }),width+"px horizontal overflow at "+p.url());
  }
  async function choose(attr,value){
    const selector=`#launch button[data-${attr}="${value}"]`;
    await press(selector);
    assert.equal(await p.getAttribute(selector,"aria-pressed"),"true",selector);
    assert.equal(await p.locator(`#launch button[data-${attr}][aria-pressed=true]:visible`).count(),1);
  }
  async function setup(id){
    await p.waitForSelector("#all-airports");
    assert.equal(param("airport"),id);
    assert.ok(!await p.isVisible("#flight"));
    const groups=["arrival","departure","free","pattern","taxi"];
    assert.deepEqual(await buttons("group"),groups);
    await fits();
  }
  async function brief(field,mission){
    await p.waitForSelector("#start");
    assert.ok(await p.isVisible("#flight")&&!await p.isVisible("#launch"));
    assert.deepEqual([param("field"),param("flight"),param("airport")],[field,mission,null]);
    assert.deepEqual(await p.evaluate(()=>[sim.w.field.id,sim.flight.mission.id,sim.rx.paused,sim.flight.monitoring]),[field,mission,true,false]);
    await fits();
  }
  await p.goto(home);
  await p.waitForSelector("#launch button[data-airport]");
  assert.ok(!await p.isVisible("#flight"));
  assert.deepEqual(await buttons("airport"),frequencyFields.map(f=>f.id).sort());
  const groups=p.locator(".airport-column");
  assert.deepEqual(await groups.locator("h2").allTextContents(),["Towered","Non-towered"]);
  const grid=await groups.evaluateAll(cols=>cols.map(col=>[...col.querySelectorAll("button")].map(b=>{
    const {top,right,left}=b.getBoundingClientRect();
    const meta=b.querySelector(".tile-meta");
    return {id:b.dataset.airport,top,right,left,fits:meta.scrollWidth<=meta.clientWidth+1};
  })));
  assert.deepEqual(grid.map(c=>c.map(b=>b.id)),[["KSQM","KSQX"],["KSQT","KSQA"]]);
  for(const row of [0,1]){
    const [tower,ctaf]=grid.map(c=>c[row]);
    assert.ok(tower.right<ctaf.left&&Math.abs(tower.top-ctaf.top)<1);
    assert.ok(tower.fits&&ctaf.fits,"Runway and traffic level fit at "+width);
  }
  for(const f of frequencyFields){
    const card=p.locator(`button[data-airport="${f.id}"]`);
    assert.ok(await card.locator("svg").first().isVisible());
    const readable=await card.evaluate(b=>{
      const bounds=b.querySelector(".mini-chart").getBoundingClientRect();
      const other=[b.querySelector(".icao").getBoundingClientRect()];
      const ends=[...b.querySelectorAll(".mini-chart text")];
      return ends.length>0&&ends.every(label=>{
        const r=label.getBoundingClientRect();
        if(r.left<bounds.left||r.right>bounds.right||r.top<bounds.top||r.bottom>bounds.bottom||r.height<8)return false;
        if(other.some(s=>r.right>s.left&&s.right>r.left&&r.bottom>s.top&&s.bottom>r.top))return false;
        other.push(r);
        return true;
      });
    });
    assert.ok(readable,f.id+" runway labels must fit separately from the identifier at "+width);
    const label=(await card.innerText()).replace(/\s+/g," ").toLowerCase();
    for(const word of [f.id,f.name,f.density])assert.ok(label.includes(word.toLowerCase()),label);
    assert.match(label,f.metro?/4 runways/:f.id==="KSQM"?/2 runways/:/rwy \d+\/\d+/);
    const name=await card.getAttribute("aria-label");
    assert.match(name,/towered/i);
    assert.equal(/non[\s\-‐‑–]?towered/i.test(name),!f.tower,name);
  }
  await fits();
  await press("#home-help");
  await p.waitForSelector("#home-guide[open]");
  await press("#home-guide .primary");
  assert.ok(!await p.isVisible("#home-guide"));
  await press("#first-field");await setup("KSQM");
  assert.equal(await p.getAttribute('[data-practice="taxi"]',"aria-pressed"),"true");
  await press("#all-airports");await p.waitForSelector("button[data-airport]");
  for(const id of ["KSQX","KSQM","KSQT","KSQA"]){
    await press(`button[data-airport="${id}"]`);
    await setup(id);
    const tower=id==="KSQX"||id==="KSQM";
    if(mobile){
      await press("#toggle-diagram");
      assert.ok(await p.isVisible("#field-channels")&&await p.isVisible("#diagram-panel svg"));
      await fits();
      await press("#toggle-diagram");
    }
    await choose("group","taxi");
    assert.deepEqual(await buttons("practice"),id==="KSQX"?["exit-crossing","taxi","taxi-in"]:["taxi","taxi-in"]);
    assert.equal(await p.innerText("#listen-now"),tower?"Listen to Ground":"Listen to CTAF");
    await choose("group","departure");
    assert.equal((await buttons("practice")).includes("delay"),tower);
    if(tower){
      await choose("practice","delay");
      assert.equal(await p.innerText("#listen-now"),"Listen to Tower");
      await p.selectOption("#home-direction","west");
      await press("#open-brief");await brief(id,"delay");
      assert.deepEqual(await p.evaluate(()=>[sim.w.tuned,sim.w.own.phase,sim.flight.config.direction,sim.w.need]),
        ["tower","hold","west","departure"]);
      await p.goBack();await setup(id);
    }
    await choose("group","arrival");
    assert.ok(!await p.isVisible("#home-direction"));
    const arrivals=await buttons("practice");
    for(const task of ["transit","straight"])assert.equal(arrivals.includes(task),tower,task);
    for(const task of ["midfield","overfly"])assert.equal(arrivals.includes(task),!tower,task);
    await fits();
    if(id==="KSQA"){
      await choose("practice","midfield");
      assert.ok(await p.isVisible('[data-traffic="quiet"]'));
      await choose("practice","overfly");
      assert.ok(await p.isVisible('[data-traffic="busy"]'));
    }
    if(id==="KSQX"){
      await choose("group","taxi");
      // The late crossing starts with Tower on Bravo after leaving
      // 5R or 23L, even though both parking drills start on Ground.
      await p.selectOption("#home-wind","140");
      await choose("practice","exit-crossing");
      assert.equal(await p.inputValue("#home-wind"),"");
      assert.equal(await p.innerText("#listen-now"),"Listen to Tower");
      const winds=await p.locator("#home-wind option").evaluateAll(items=>items.slice(1).map(x=>+x.value));
      assert.deepEqual(winds.sort((a,b)=>a-b),[30,50,80,200,230,250]);
      await p.selectOption("#home-wind","230");
      await press("#open-brief");await brief(id,"exit-crossing");
      assert.deepEqual(await p.evaluate(()=>[sim.w.tuned,sim.w.field.rw,sim.w.need,sim.w.exitCrossing?.runway]),
        ["tower","23L","exitReport","23R"]);
      await p.goBack();await setup(id);
      assert.equal(await p.inputValue("#home-wind"),"230");
      await choose("practice","taxi-in");
      await p.selectOption("#home-wind","140");
      await press("#open-brief");await brief(id,"taxi-in");
      assert.equal(param("wind"),"140");
      assert.deepEqual(await p.evaluate(()=>[played,microphones]),[0,0]);
      await p.goBack();await setup(id);
      assert.equal(await p.getAttribute('[data-practice="taxi-in"]',"aria-pressed"),"true");
      assert.equal(await p.inputValue("#home-wind"),"140");
      await p.goForward();await brief(id,"taxi-in");
      assert.equal(param("wind"),"140");
      await press("#new");
      assert.equal(await p.locator("#sheet [data-field]").count(),4);
      await press("#close");
    }else if(id==="KSQT"){
      await choose("group","free");
      assert.deepEqual(await buttons("position"),["arrival","clear","hold","inbound","ramp"]);
      await choose("position","clear");
      assert.equal(await p.getAttribute('[data-position="clear"]',"aria-pressed"),"true");
      await choose("position","inbound");
      await press("#open-brief");await brief(id,"free");
      assert.equal(param("start"),"inbound");
    }else{
      if(tower){
        await choose("group","departure");await choose("practice","departure");
        await p.selectOption("#home-direction","east");
      }
      await press("#listen-now");await p.waitForSelector("#join-btn");
      assert.deepEqual(await p.evaluate(()=>{
        sim.rx.mute(true);window.listener=sim;
        return [sim.w.field.id,sim.w.tuned,sim.flight.monitoring,sim.rx.paused];
      }),[id,tower?"tower":"ctaf",true,false]);
      if(tower)assert.equal(param("direction"),"east");
    }
    await p.goBack();await setup(id);
    assert.ok(await p.evaluate(()=>!window.listener||listener.rx.paused));
    await press("#all-airports");await p.waitForSelector("button[data-airport]");
    assert.equal(param("airport"),null);
  }
  // The chooser starts a free-flight listener on Tower. Join must
  // prepare the ramp frequency and Back must close an open help sheet.
  await press('button[data-airport="KSQX"]');await setup("KSQX");
  await press("#listen-now");await p.waitForSelector("#join-btn");
  assert.equal(await p.evaluate(()=>sim.w.tuned),"tower");
  await press("#join-btn");
  await p.waitForFunction(()=>!sim.flight.monitoring,undefined,{timeout:30000});
  assert.deepEqual(await p.evaluate(()=>[sim.w.tuned,sim.w.own.phase]),["ground","ramp"]);
  await press("#help");await p.waitForSelector("#sheet[open]");
  await p.goBack();await setup("KSQX");
  assert.ok(!await p.isVisible("#sheet"));
  assert.ok(await p.evaluate(()=>sim.rx.paused));
  await p.goForward();await brief("KSQX","free");
  await press("#airports");await p.waitForSelector("[data-airport]");
  assert.equal(param("field"),null);
  assert.equal(await p.evaluate(()=>microphones),0);
  await p.goto(home+"?field=KSQX&flight=taxi-in&wind=140&seed=3");
  await brief("KSQX","taxi-in");
  assert.deepEqual(await p.evaluate(()=>[sim.w.seed,sim.w.weather.windDir,played,microphones]),[3,140,0,0]);
  assert.deepEqual(errors,[]);
  await p.close();
}
try{
  await exercise(1366,820);
  await exercise(320,680);
  console.log("Airport chooser, setup, monitoring, history and deep links passed.");
}finally{await browser.close();}
