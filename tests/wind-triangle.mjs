import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { bearing, circle, runway, windTriangle } from "../js/viz/wind-math.js";

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, `${a} != ${b}`);
const rad=Math.PI/180;
assert.equal(runway(360),"36");
assert.equal(bearing(359.7),"360°");
assert.equal(bearing(0),"360°");
const onCourse=windTriangle(360,60,20,110);
near(onCourse.gs,Math.sqrt(110**2-300)-10);
assert.equal(bearing(onCourse.heading),"009°");
near(windTriangle(180,240,18,65).cross,Math.sqrt(3)*9);
near(windTriangle(270,180,9,65).cross,-9);
let count=0;
for(let course=10;course<=360;course+=10)for(let from=0;from<360;from+=5)for(let kt=0;kt<=30;kt++){
  for(const tas of [60,110,140]){
    const {head,cross,heading,correction,gs}=windTriangle(course,from,kt,tas);
    near(Math.hypot(head,cross),kt);
    const other=windTriangle(circle(course+180),from,kt,tas);
    near(other.head,-head);
    near(other.cross,-cross);
    near(other.correction,-correction);
    near(tas*Math.sin(heading*rad)-kt*Math.sin(from*rad),gs*Math.sin(course*rad));
    near(tas*Math.cos(heading*rad)-kt*Math.cos(from*rad),gs*Math.cos(course*rad));
    assert.ok(gs>0&&gs<=tas+kt+1e-8);
    count++;
  }
}
console.log(count,"wind solutions, reciprocal runways and heading wraparound");
if(!process.env.BROWSER)process.exit(0);
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const home=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"],
});
const errors=[];
const dims=(process.env.WIDTHS||"320,360,390,600,601,768,1024,1366").split(",").map(Number);
try {
  for(const width of dims) {
    const touch=width<1025;
    const p=await browser.newPage({viewport:{width,height:width===320?635:850},hasTouch:touch,isMobile:touch,reducedMotion:width===390?"no-preference":"reduce"});
    p.setDefaultTimeout(4500);
    const tap=el=>touch?el.tap():el.click();
    p.on("pageerror",e=>errors.push(e.message));
    await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
    const v=p.locator(".wind-lab");
    const fill=(idx,val)=>v.locator("input").nth(idx).fill(String(val));
    const btn=name=>v.getByRole("button",{name,exact:true});
    const check=async()=>{
      const issues=await v.evaluate(v=>{
        const issues=[];
        if(document.documentElement.scrollWidth>innerWidth+1)issues.push("body");
        for(const n of v.querySelectorAll("button,.wind-stats div,output,.slider,.wind-note")){
          if(n.scrollWidth>n.clientWidth+1)issues.push(n.innerText);
        }
        const svg=v.querySelector("svg.full");
        const box=svg.getBoundingClientRect();
        const rects=[];
        for(const t of svg.querySelectorAll("text")){
          const r=t.getBoundingClientRect();
          if(!r.width)continue;
          if(r.left<box.left-1||r.right>box.right+1||r.top<box.top-1||r.bottom>box.bottom+1)issues.push(t.textContent);
          for(const rr of rects) if(Math.min(rr.right,r.right)-Math.max(rr.left,r.left)>1 &&
              Math.min(rr.bottom,r.bottom)-Math.max(rr.top,r.top)>1)issues.push("overlap "+t.textContent);
          rects.push(r);
        }
        return issues;
      });
      assert.deepEqual(issues,[],width+" "+issues);
    };
    await p.goto(home+"/lesson/wx1/lim");
    await v.waitFor();
    const values=()=>v.locator(".wind-stats b").allTextContents();
    const from=width<=600?"":" from";
    assert.deepEqual(await values(),["15.6 kt"+from+" right","9 kt head","12 kt"]);
    assert.equal(await v.locator(".over").count(),1);
    await check();
    await tap(btn("Compare Runway 36"));
    assert.deepEqual(await values(),["15.6 kt"+from+" left","9 kt tail","12 kt"]);
    await check();
    await fill(1,270);await fill(2,12);
    assert.match(await v.locator(".wind-note").textContent(),/At your limit/);
    assert.equal(await v.locator(".over").count(),0);
    if(width<=600)await tap(btn("Components"));
    await check();
    // Ordinary rounding to tenths would make every one of these read
    // 12 kt, in conflict with the dial's limit marker and the warning.
    for(const [wd,kt,shown,side,note] of [
      [45,17,"12.02","right","Both ends exceed"],
      [325,21,"12.05","left","Both ends exceed"],
      [85,12,"11.95","right","Below your crosswind limit"],
      [30,24,"12","right","At your limit"]
    ]) {
      await fill(1,wd);await fill(2,kt);
      assert.equal((await values())[0],shown+" kt"+from+" "+side);
      const svg=v.locator("svg.full");
      assert.ok((await svg.getAttribute("aria-label")).includes(shown+" kt from "+side+" crosswind"));
      assert.ok((await svg.locator("text").allTextContents()).includes(shown+" kt from "+side[0].toUpperCase()));
      assert.ok((await v.locator(".wind-note").textContent()).startsWith(note));
      await check();
    }
    await fill(2,0);
    assert.deepEqual(await values(),["0 kt","0 kt","12 kt"]);
    await check();
    await fill(2,30);
    for(const wd of [0,30,150,180,270,300,335]){
      await fill(1,wd);await check();
    }
    if(width<=600)await tap(btn("Plan view"));
    // Sweep every wind bearing against one runway. All other runway
    // assignments rotate the same dial in multiples of this 5° step.
    const blocked=await v.evaluate(root=>{
      const wind=root.querySelectorAll("input")[1],saved=wind.value;
      const strip=root.querySelector(".dial-runway"),tip=root.querySelector(".dial-tip");
      const failures=[];
      for(let n=0;n<360;n+=5){
        wind.value=n;
        wind.dispatchEvent(new Event("input",{bubbles:true}));
        const bounds=strip.getBBox();
        const m=strip.getCTM().inverse().multiply(tip.getCTM());
        for(let k=0;k<=24;k++){
          const p=tip.getPointAtLength(tip.getTotalLength()*k/24).matrixTransform(m);
          if(p.x>bounds.x-2&&p.x<bounds.x+bounds.width+2&&p.y>bounds.y-2&&p.y<bounds.y+bounds.height+2){
            failures.push(n);break;
          }
        }
      }
      wind.value=saved;
      wind.dispatchEvent(new Event("input",{bubbles:true}));
      return failures;
    });
    assert.deepEqual(blocked,[],"Wind pointer obscures runway paint");
    await fill(1,90);
    if(!touch){
      const grip=v.locator('circle[fill="transparent"]');
      await grip.evaluate(g=>g.scrollIntoView({block:"center",behavior:"instant"}));
      const pt=await grip.boundingBox();
      const box=await v.locator("svg.full").boundingBox();
      await p.mouse.move(pt.x+pt.width/2,pt.y+pt.height/2);await p.mouse.down();
      await p.mouse.move(box.x+box.width*200/848,box.y+box.height*.8,{steps:8});
      await p.mouse.up();
      assert.equal(await v.locator("input").nth(1).inputValue(),"180");
    }
    await p.goto(home+"/lesson/wx2/wca");
    await v.locator("input").nth(3).waitFor();
    // The lesson opens with the direct crosswind its question describes.
    assert.deepEqual(await values(),["010°","10.5° right","108.2 kt"]);
    await check();
    await fill(1,60);
    assert.deepEqual(await values(),["009°","9.1° right","98.6 kt"]);
    await check();
    if(width<=600)await tap(btn("Wind triangle"));
    await fill(2,30);await fill(3,60);await fill(1,90);
    assert.deepEqual(await values(),["030°","30° right","52 kt"]);
    await check();
    for(const [wd,gs] of [[0,30],[180,90]]) {
      await fill(1,wd);assert.deepEqual(await values(),["360°","0°",gs+" kt"]);await check();
    }
    await p.close();
  }
  assert.deepEqual(errors,[]);
  console.log(dims.length,"widths, wind components, both runway ends, personal limits, calm, wind triangle and drag");
} finally {await browser.close();}
