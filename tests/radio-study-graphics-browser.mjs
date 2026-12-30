// Render every guide call and alternative using the site's own typeface.
// Exercise native SVG transforms and text metrics, including mirrored maps.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const home=process.env.RADIO_URL||"http://127.0.0.1:8765/radio/classic.html";
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
  executablePath:process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--disable-webgl"]});
try{
  const page=await browser.newPage({viewport:{width:1200,height:820}});
  await page.addInitScript(()=>localStorage.setItem("sqs.access","1"));
  await page.goto(home);
  await page.waitForSelector("#sc-open");
  const results=await page.evaluate(async()=>{
    const {scenarios,buildScenario}=await import("./data/scenario-lessons.js");
    const {studyGraphic}=await import("./js/scenario-visual.js");
    const {attachMotion}=await import("./js/call-motion.js");
    const {pavementMetrics,trafficButtons}=await import("./js/frequency-map.js");
    const {createFrequency}=await import("./js/frequency-world.js");
    const issues=[],entries=[],moves={},labels=[];
    const w=createFrequency({seed:100,start:"hold"}),frame=w.frame;
    const strip=document.createElement("section");
    strip.className="fq-room";
    strip.style.cssText="position:fixed;left:0;top:0;padding:0;pointer-events:none";
    document.body.append(strip);
    await document.fonts.ready;
    const tags=w.fleet.map((a,i)=>{
      const button=document.createElement("button"),name=document.createElement("span"),detail=document.createElement("small");
      button.className="fs-traffic";
      button.append(name,detail);strip.append(button);
      return {id:a.id,label:a.call,button,name,detail,px:i*150,py:i%2?640:-240};
    });
    for(const [width,height] of [[288,146],[300,171],[370,200],[620,315],[768,590]]){
      for(let i=1;i<=tags.length;i++){
        const shown=tags.slice(0,i);
        trafficButtons(w,shown,width,height);
        for(const [j,t] of shown.entries()){
          const h=t.button.offsetHeight;
          if(t.left<0||t.top<0||t.left+t.button.offsetWidth>width||t.top+h>height||
             t.top<height/2+24&&t.top+h>height/2-24||t.name.scrollWidth>t.name.clientWidth+1||
             shown.slice(j+1).some(b=>b.top===t.top&&t.left+t.button.offsetWidth>b.left)){
            issues.push("3D traffic overlaps at "+width+" / "+i+" / "+t.label);
          }
        }
      }
    }
    for(const t of tags){
      t.inspecting=true;
      trafficButtons(w,[t],288,146);
      if(!t.name.textContent.includes(t.label)||t.name.scrollWidth>t.name.clientWidth+1||
          t.button.getAttribute("aria-label")!=="Return to my aircraft")issues.push("Inspection control "+t.label);
    }
    strip.remove();
    for(const compact of [false,true])for(let k=.1;k<4.5;k+=.025){
      const m=pavementMetrics(frame,k,compact);
      if(m.stop-m.mark-2*m.step-m.scale*16<4)issues.push("Hold line touches aircraft at "+k);
    }
    const pilot={type:"Skyhawk",tail:"N198TX"};
    for(const item of scenarios){
      const main=buildScenario(item,pilot);
      for(const mode of ["full",...main.taxiOptions.map(t=>t.value)]){
        const scene=mode==="full"?main:buildScenario(item,pilot,mode);
        for(const [i,call] of scene.calls.entries()){
          const name=`${item.id}/${mode}/${i+1}`,svg=studyGraphic(item,scene,call,i);
          if(!svg||/undefined|NaN|Infinity|<title>/.test(svg))issues.push(name+" invalid SVG");
          entries.push({name,svg:svg.replaceAll('id="call-','id="call-'+entries.length+'-')
            .replaceAll('url(#call-','url(#call-'+entries.length+'-')});
        }
      }
    }
    const host=document.createElement("main");
    host.className="sc-school";
    document.body.replaceChildren(host);
    await document.fonts.ready;
    const bounds=e=>e.getBoundingClientRect();
    const center=(svg,elem)=>{
      const c=svg.getScreenCTM().inverse().multiply(elem.getScreenCTM());
      return {x:c.e,y:c.f};
    };
    for(let i=0;i<entries.length;i+=32){
      const batch=entries.slice(i,i+32);
      host.innerHTML=batch.map(({svg})=>`<section style="width:286px"><div class="sc-visual">${svg}</div><div class="sc-strip"><span>CTAF 122.7</span><span>Skyhawk</span></div></section>`).join("");
      if(!i)await document.fonts.ready;
      const rendered=[...host.querySelectorAll("section")];
      for(const [j,section] of rendered.entries()){
        const {name}=batch[j],svg=section.querySelector("svg"),r=bounds(svg);
        if(!r.width||!svg.getAttribute("aria-label"))issues.push(name+" missing graphic");
        const caption=[...svg.querySelectorAll("text")],objects=[...svg.querySelectorAll("[data-hold-mark],[data-own-plane],[data-other-plane]")];
        for(const [n,x] of caption.entries()){
          const a=bounds(x),line=x.textContent;
          if(a.left<r.left-.5||a.right>r.right+.5||a.top<r.top-.5||a.bottom>r.bottom+.5)
            issues.push(name+" clipped "+line);
          for(const y of [...caption.slice(n+1),...objects]){
            const b=bounds(y);
            if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>.35&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.35)
              issues.push(name+" overlap "+line+" / "+(y.textContent||y.getAttributeNames().at(-1)));
          }
        }
        const own=svg.querySelector("[data-own-plane]");
        const state=svg.querySelector("[data-position]")?.dataset.position;
        if(state){
          const paint=svg.querySelector("[data-hold-mark]"),bars=paint.querySelectorAll("rect");
          if(bars.length!==13||+bars[1].getAttribute("width")!==64||+bars[2].getAttribute("width")!==64||
            +bars[1].getAttribute("y")>=+bars[3].getAttribute("y"))issues.push(name+" incorrect hold marking");
          const p=center(svg,own);
          if(state==="hold"&&bounds(own).bottom+1>=bounds(paint).top)issues.push(name+" over the line");
          if(state!=="hold"&&Math.abs(p.y-214)>.1)issues.push(name+" off centerline");
          if(name.startsWith("lineup-check/"))labels.push([state,Math.round(p.x)]);
        }
      }
      // Step through each route in a controlled frame, without waiting
      // for every demonstration to play in real time.
      const raf=window.requestAnimationFrame,caf=window.cancelAnimationFrame;
      let next;
      window.requestAnimationFrame=fn=>{next=fn;return 1;};
      window.cancelAnimationFrame=()=>{next=null;};
      try{
        for(const [j,section] of rendered.entries()){
          const name=batch[j].name;
          const visual=section.querySelector(".sc-visual"),svg=visual.firstChild;
          const path=svg.querySelector("[data-replay-path]");
          if(!path)continue;
          const kind=path.dataset.replayPath,own=svg.querySelector("[data-own-plane]");
          moves[kind]=(moves[kind]||0)+1;
          if(!own||!(path.getTotalLength()>1)){issues.push(name+" missing route");continue;}
          const clean=attachMotion(visual);
          const button=section.querySelector("button.sc-motion");
          const t=performance.now(),duration=Number(path.dataset.time);
          button.click();
          const moving=svg.querySelector("[data-moving-plane]");
          if(!moving||button.getAttribute("aria-pressed")!=="true")issues.push(name+" no playback");
          for(const f of [0,.4,.68,.88,1.03]){
            next(t+f*duration);
            const p=center(svg,moving);
            if(!Number.isFinite(p.x+p.y)||p.x<0||p.x>540||p.y<0||p.y>360)issues.push(name+" off chart");
            if(kind==="lineup"&&(p.x<284.9||p.y>214.1||f===0&&p.y>=75||f>1&&Math.hypot(p.x-285,p.y-214)>.12))issues.push(name+" lineup continued past stop");
            if(kind==="exit"&&p.y>78&&/clear of runway/i.test(svg.querySelector("[data-motion-label]").textContent))issues.push(name+" tail still on runway");
          }
          next(t+duration*1.25);
          if(own.hasAttribute("visibility")||moving.isConnected||svg.hasAttribute("data-replaying"))issues.push(name+" replay did not reset");
          button.click();
          clean();
          if(section.querySelector("[data-moving-plane],button.sc-motion")||own.hasAttribute("visibility"))issues.push(name+" replay survived navigation");
        }
      }finally{window.requestAnimationFrame=raf;window.cancelAnimationFrame=caf;}
    }
    return {n:entries.length,moves,labels,issues};
  });
  assert.deepEqual(results.issues,[]);
  assert.deepEqual(results.labels,[["lined",285],["verify",285],["rolling",185]]);
  for(const key of ["taxi","lineup","flight","exit","circuit"])assert.ok(results.moves[key]>0,key);
  console.log(results.n+" views and "+Object.values(results.moves).reduce((a,b)=>a+b,0)+" replays checked for labels, hold lines, runway position and reset.");
}finally{await browser.close()}
