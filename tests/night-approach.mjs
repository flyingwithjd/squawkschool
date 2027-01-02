// Keep the eye position fixed between the two pictures and check the
// pixel result as well as the two possible answers in each scene.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { approachView, illusions, approachPaint } from "../js/viz/approachillusion.js";
const expected={black:"low",narrow:"low",up:"low",wide:"high",down:"high",bright:"high",rain:"low",haze:"low",fog:"low"};
assert.deepEqual(Object.fromEntries(Object.entries(illusions).map(([k,v])=>[k,v.error])),expected);
for(const [width,count] of [[60,4],[100,8],[150,12]]){
  const {marks,numbers}=approachPaint(width);
  assert.equal(marks.filter(([,z])=>z===20).length,count);
  assert.equal(numbers.length,3);
  const dashes=marks.filter(([x])=>x===0),v=approachView(390,280,"reference");
  const height=([x,z,,d])=>v.surface(x,z)[1]-v.surface(x,z+d)[1];
  // Perspective foreshortens the same stripe as it recedes.
  assert(height(dashes[0])>height(dashes[1])&&height(dashes[1])>height(dashes.at(-1)));
  assert(marks.every(([x,z,w,d])=>Math.abs(x)+w/2<=width/2&&z>=0&&z+d<=5000));
}
for(const w of [282,354,710,974]){
  const ref=approachView(w,280,"reference");
  const [x,y]=ref.surface(0,0);
  for(const key of Object.keys(illusions)){
    const v=approachView(w,280,key);
    assert.equal(v.horizon,ref.horizon);
    assert.deepEqual(v.surface(0,0),[x,y]);
    const edge=v.surface(v.half,0)[0]-x;
    assert.equal(Math.sign(edge-(ref.surface(ref.half,0)[0]-x)),key==="wide"?1:key==="narrow"?-1:0);
    assert.equal(Math.sign(v.surface(0,4000)[1]-ref.surface(0,4000)[1]),key==="up"?-1:key==="down"?1:0);
    assert(y<280&&y>v.surface(0,4000)[1]&&v.surface(0,4000)[1]>ref.horizon);
  }
}
console.log("PASS · nine landing illusions, fixed threshold, height, distance and vanishing point");
if(process.env.BROWSER){
 const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
 const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({
   executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")
 });
 try{
  const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
  for(const [width,height] of [[320,640],[390,844],[768,1024],[1024,768],[1366,880]]){
    const touch=width<1100,err=[];
    const page=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
    page.on("pageerror",e=>err.push(e.message));page.setDefaultTimeout(7000);
    await page.addInitScript(()=>localStorage.setItem("sqs.access","1"));
    const root=page.locator(".sec .night-final"), select=root.locator("select");
    const click=async s=>{const c=root.locator(s);if(touch)await c.tap();else await c.click()};
    const pixels=()=>root.locator("canvas").evaluate(c=>{
      let sum=0,hash=0;
      const light=new Array(8*8).fill(0);
      const b=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
      for(let i=0;i<b.length;i+=4){
        const intensity=b[i]+b[i+1]+b[i+2];
        sum+=intensity;hash=(Math.imul(hash,31)+b[i])>>>0;
        light[Math.floor((i/4%c.width)*8/c.width)+8*Math.floor(Math.floor(i/4/c.width)*8/c.height)]+=intensity;
      }
      return {sum,hash,light};
    });
    // Repeated reads can switch the canvas from GPU to CPU rasterization.
    // Compare light by tile to allow antialiasing differences, while the
    // explicit geometric checks above keep camera and threshold exact.
    const sameImage=(a,b)=>assert(a.light.reduce((total,v,i)=>total+Math.abs(v-b.light[i]),0)/a.sum<.012);
    await page.goto(base+"/lesson/gl15/illus");
    await root.locator("canvas").waitFor();await page.evaluate(()=>document.fonts.ready);
    assert.equal(await select.inputValue(),"black");
    let prev=null;
    const checks=new Set();
    for(const [key,result] of Object.entries(expected)){
      await select.selectOption(key);
      assert(await root.locator(".response").isHidden());
      assert.equal(await root.locator(".illusion-profile").count(),0);
      assert.equal(await root.locator(".rain-inset").isVisible(),key==="rain");
      const scene=await pixels();checks.add(scene.hash);
      await click(".ctrl .chip");
      assert.match(await root.locator(".scene-cue").innerText(),/Reference runway/);
      const ref=await pixels();
      assert.notDeepEqual(scene,ref);
      if(prev)sameImage(ref,prev);
      prev=ref;
      if(key==="black")assert(scene.sum<ref.sum);
      await click(".ctrl .chip");sameImage(await pixels(),scene);
      await click(".guess [data-v="+(result==="low"?"high":"low")+"]");
      const text=root.locator(".response");
      assert.match(await text.innerText(),new RegExp("Watch for a "+result));
      await click(".guess [data-v="+result+"]");
      assert.match(await text.innerText(),new RegExp("^Yes.*"+result));
      assert(await root.locator(".guard").isVisible());
      assert.equal(await root.locator(".illusion-profile").isVisible(),true);
      assert.match(await root.locator(".illusion-profile").textContent(),new RegExp("Too "+result));
      assert(await root.evaluate(n=>document.documentElement.scrollWidth<=innerWidth &&
        [...n.querySelectorAll("button, select")].every(el=>el.getBoundingClientRect().height>=43 && el.scrollWidth<=el.clientWidth+1)));
    }
    assert.equal(checks.size,9);
    await page.goto(base+"/lesson/gl17/opt");
    await page.waitForFunction(()=>document.querySelector(".night-final select")?.value==="narrow");
    assert(await root.locator(".response").isHidden());
    // Daylight here, except for the two conditions that need darkness.
    const daylight=(await pixels()).sum;
    assert(await root.locator(".rain-inset").isHidden());
    await select.selectOption("black");
    assert((await pixels()).sum<daylight/3);
    await select.selectOption("rain");
    assert(await root.locator(".rain-inset").isVisible());
    assert.match(await root.locator(".rain-inset").textContent(),/True horizon.*Apparent horizon/);
    await click(".ctrl .chip");
    assert(await root.locator(".rain-inset").isHidden());
    assert.deepEqual(err,[]); await page.close();
    console.log("PASS · nine scenes, compare, both responses and second lesson at",width);
  }
 }finally{await b.close()}
}
