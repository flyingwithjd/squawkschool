// Pure geometry checks and optional browser smoke test. Use BROWSER=1
// with the site served and playwright-core installed. WEBKIT=1 for Safari's engine.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { PATHS, PA, OFF, RWL, build } from "../js/viz/pattern-path.js";
import { curveAt } from "../js/viz/powercurve.js";

const power = 3 ** (-.25);
for (let v=.53; v<=1.34; v+=.001) {
  const sample = curveAt(v);
  assert.equal(sample.power, sample.drag*v);
  assert.ok(sample.drag >= curveAt(1).drag);
  assert.ok(sample.power >= curveAt(power).power);
}
assert.ok(curveAt(.9).drag > curveAt(1).drag && curveAt(.9).power < curveAt(1).power);

for (const [name, path] of Object.entries(PATHS)) {
  const right = build(path, 1).S;
  const left = build(path, -1).S;
  assert.equal(right.length, left.length);
  const first = leg => right.find(q => q.tag === leg);
  for (let i=0; i<right.length; i++) {
    const {p, yaw, bank, pitch, tag, s} = right[i];
    assert.ok(Math.abs(left[i].p[2] + p[2]) < 1e-7);
    assert.ok(Math.abs(left[i].bank + bank) < 1e-7);
    assert.ok(Math.abs(bank)<=30 && Math.abs(pitch)<23 && p[1]>=0);
    if (i>0) {
      const delta = ((yaw-right[i-1].yaw+540)%360)-180;
      assert.ok(s>right[i-1].s && Math.abs(delta)<5, name+" jump "+delta);
      if (name==="circuit" && ["xw","dw","base","final"].includes(tag))
        assert.ok(delta>-.01, name+" reversal on "+tag);
    }
    if (tag==="xw") assert.ok(p[0]>RWL && p[1]>=PA-15);
    if (tag==="join" && name!=="circuit") assert.equal(p[1], PA);
    if (name==="high" && p[1]>PA && p[1]<PA+24.9) assert.ok(p[2] > OFF * 2);
    if (tag==="dep" && name==="out" && yaw > 1) assert.ok(p[1]>=PA && p[0]>RWL);
  }
  if (name==="circuit") {
    assert.ok(first("dw").p[1]===PA);
    const final = right.find(q=>q.tag==="final" && Math.abs(q.yaw)<1);
    assert.ok(-final.p[0]*20 >= 6076/4);
  }
  if (name==="high" || name==="mid") {
    const cross = right.find(q => q.p[2]>=0);
    assert.equal(cross.p[0], RWL/2);
    assert.equal(cross.p[1], name==="high" ? PA+25 : PA);
    if (name==="high") {
      // Cross high, clear downwind by about 2 miles, descend wings level,
      // then make the return turn and curve onto the 45 (AFH Fig 8-3A).
      const miles=q=>(q.p[2]-OFF)*20/5280;
      const halfway=right.find(q=>q.p[1]<=PA+12.5);
      assert.ok(miles(halfway)>1.7&&miles(halfway)<2.4,"descent about 2 miles out");
      assert.ok(Math.max(...right.map(miles))<3,"compact return");
      const returning=right.filter(q=>q.tag==="turn");
      assert.ok(returning.length>1);
      for(const q of returning)assert.equal(q.p[1],PA);
      const descent=right.filter(q=>q.tag==="descend"&&q.p[1]>PA+.01);
      for(const q of descent)
        assert.ok(Math.abs(q.yaw-descent[0].yaw)<1e-6&&Math.abs(q.bank)<.01);
      assert.ok(returning.some(q=>Math.abs(q.bank)>3));
      assert.ok(Math.abs(first("join").yaw+135)<3,"turn ends on the 45");
    }
  }
}
console.log("Passed power and drag minima and six flight paths in both directions.");

if (process.env.BROWSER) {
  const { chromium, webkit } = createRequire(import.meta.url)("playwright-core");
  const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
    executablePath: process.env.CHROME_PATH || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
    args:["--enable-unsafe-swiftshader"]
  });
  const root = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
  const errors = [];
  try {
    for (const [width,height] of [[320,640],[390,844],[768,1024],[1366,880]]) {
      const page = await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,reducedMotion:"reduce"});
      page.setDefaultTimeout(12000);
      await page.addInitScript(()=>localStorage.setItem("sqs.access","1"));
      page.on("pageerror",e=>errors.push(e.message));
      const act = locator => width<1000 ? locator.tap() : locator.click();
      await page.goto(root+"/lesson/gl4/entry");
      const stage = page.locator(".pt3 .stage");
      const fit = async () => {
        await stage.evaluate(e=>{ e.scrollIntoView({block:"center"}); });
        await page.waitForTimeout(330);
      };
      const seek = page.locator(".pt3 input[type=range]");
      await fit();
      await act(page.locator('.pt3 button[data-v="1"]'));
      for (const mode of ["e45","mid","high","out","si","circuit"]) {
        const b = page.locator(`.pt3 button[data-v="${mode}"]`);
        await act(b);
        await fit();
        assert.equal(await b.getAttribute("aria-pressed"),"true");
        if (mode==="high") assert.match(await seek.getAttribute("aria-valuetext"),/1500 feet/);
        const profile=page.locator(".pt3 .path-altitude svg");
        const text=await profile.getAttribute("aria-label");
        if(mode==="high"||mode==="mid"){
          assert.ok(text.includes(mode==="high"?"1,500 ft":"1,000 ft"),text);
          const mark=await profile.locator("circle").evaluateAll(els=>els.map(c=>c.getBoundingClientRect()));
          assert.equal(mark.length,2);
          assert.ok(Math.abs(mark[0].x-mark[1].x)<4&&Math.abs(mark[0].y-mark[1].y)<4);
        }
        if(mode==="high"){
          for(const dir of ["1","-1","1"]){
            if((await page.locator(".pt3 [data-v='1']").getAttribute("aria-pressed"))!==String(dir==="1")){
              await act(page.locator(`.pt3 [data-v="${dir}"]`));
              await fit();
            }
            const stops=stage.locator(".overfly-tag");
            assert.ok(await stops.evaluateAll(nodes=>nodes.length===4&&nodes.every(n=>{
              const b=n.getBoundingClientRect(), f=n.parentElement.getBoundingClientRect();
              return b.left>=f.left-1&&b.right<=f.right+1&&b.top>=f.top&&b.bottom<=f.bottom;
            })),width+" entry label outside diagram");
            for(const [tag,test] of [["descend",/Descend clear, about 12\d0 feet/],["turn",/Level return, about 1000 feet/],["join",/Join level, about 1000 feet/],["cross",/Cross above, about 1500 feet/]]){
              await act(stage.locator(`.overfly-tag[data-k="${tag}"]`));
              assert.match(await seek.getAttribute("aria-valuetext"),test);
            }
          }
        }
        // Loading the canvas and projecting labels alone cannot prove that the
        // camera still sees the flight path. Count actual amber track pixels.
        const png = await stage.screenshot({style:".pt3-tag,.pt3 .corner {visibility:hidden!important}"});
        const amber = await page.evaluate(async b64 => {
          const img=new Image();
          img.src="data:image/png;base64,"+b64;
          await img.decode();
          const canvas=document.createElement("canvas");
          canvas.width=img.width;
          canvas.height=img.height;
          const ctx=canvas.getContext("2d");
          ctx.drawImage(img,0,0);
          const {data}=ctx.getImageData(0,0,img.width,img.height);
          let count=0;
          for(let i=0;i<data.length;i+=4) if(data[i]>140 && data[i]>data[i+2]+60 && data[i+1]>70) count++;
          return count;
        },png.toString("base64"));
        assert.ok(amber>16, `${width} ${mode} path not visible, ${amber} amber pixels`);
      }
      await seek.focus();
      await seek.press("End");
      await page.waitForFunction(()=>document.querySelector(".path-phase")?.textContent==="Runway");
      assert.match(await seek.getAttribute("aria-valuetext"),/Runway/);
      const play = page.locator(".path-time button");
      await act(play);
      await page.waitForTimeout(300);
      assert.ok(+(await seek.inputValue())>0 && +(await seek.inputValue())<999);
      await act(play);
      const value = await seek.inputValue();
      await page.waitForTimeout(250);
      assert.equal(await seek.inputValue(),value);
      // Capture the first displayed camera, before a later frame or
      // resizing could conceal a clipped label on compact screens.
      const overflow=await page.evaluate(async()=>{
        await import("/js/core/route.js").then(({navigate})=>navigate("/lesson/gl4/legs"));
        const frames=[];
        for(let i=0;i<120&&frames.length<6;i++){
          await new Promise(requestAnimationFrame);
          const el=document.querySelector(".pt3 .stage:has(button.pt3-tag)");
          if(!el||!el.clientWidth)continue;
          if(!frames.length)el.scrollIntoView({block:"center"});
          frames.push(el.scrollWidth-el.clientWidth);
        }
        return frames;
      });
      assert.equal(overflow.length,6);
      assert.ok(Math.max(...overflow)<=3,`${width} first frames fit: ${overflow}`);
      const above=async()=>page.evaluate(()=>{
        const y=k=>document.querySelector('button.pt3-tag[data-k="'+k+'"]').getBoundingClientRect().top;
        return y("dw")<y("final");
      });
      assert.ok(await above());
      await act(page.locator('.pt3 button[data-v="1"]'));
      await fit();
      assert.ok(!await above());
      await act(page.locator('.path-legs [data-v="base"]'));
      await page.waitForFunction(()=>document.querySelector(".path-phase")?.textContent==="Base");
      assert.equal(await play.textContent(),"Play");
      await fit();
      for (const [key,leg] of [["xw","Crosswind"],["final","Final"],["dep","Departure"],["dw","Downwind"],["base","Base"]]) {
        const tag = page.locator(`button.pt3-tag[data-k="${key}"]`);
        const target=await tag.boundingBox();
        assert.ok(target.width>=24 && target.height>=24,"Traffic pattern target is too small at "+width+" on "+leg);
        await act(tag);
        assert.equal(await tag.getAttribute("aria-pressed"), "true");
        assert.equal(await page.locator(".path-phase").innerText(),leg);
        assert.equal(await page.locator(".path-legs .on").innerText(),leg);
        assert.equal(await play.textContent(),"Play");
        const inside = await page.locator(".path-time").evaluate(el => {
          const r = el.getBoundingClientRect();
          return Array.from(el.children).every(child => child.getBoundingClientRect().right <= r.right+1 && child.clientWidth+1>=child.scrollWidth);
        });
        assert.ok(inside, `${width} timeline fits at ${leg}`);
      }
      await act(play);
      assert.equal(await page.locator(".path-legs .on").innerText(),"Follow");
      assert.equal(await page.locator("button.pt3-tag[aria-pressed=true]").count(),0);
      await page.goto(root+"/lesson/gl5/cruise");
      const demo = page.locator(".curve-demo");
      for(const [n, text] of [[0,"Behind"],[1,"Least power"],[2,"Least drag"]]) {
        await act(demo.locator("button").nth(n));
        assert.ok((await demo.locator(".worked-ask").innerText()).startsWith(text));
      }
      await demo.locator("input").press("ArrowLeft");
      assert.match(await demo.locator("input").getAttribute("aria-valuetext"),/disagree/);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      console.log(width, "playback, visible routes, leg selection and airspeed control passed");
      await page.close();
    }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
}
