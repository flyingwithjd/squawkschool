// node tests/route-geometry.mjs [with BROWSER=1 for live controls and layout]
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { climbs } from "../js/viz/climbcompare.js";
import { leg } from "../js/viz/cruisealt.js";
import { footprint } from "../js/viz/gliderange.js";

for(let c=0;c<360;c++){
  for(const alt of [4500,5500,6500]){
    const v=leg(c,alt);
    assert.equal(v.agl,alt-1500);
    assert.equal(v.applies,alt>4500);
    assert.equal(v.matches,alt===4500?null:c<=179?alt===5500:alt===6500);
    assert(v.heading>=0&&v.heading<=359);
    assert.equal((v.heading+8)%360,c);
  }
}
assert.equal(footprint(3000,0).nm,4.5);
assert.equal(footprint(3000,0).delta,0);
for(let ht=1000;ht<=4000;ht+=1000){
  const calm=footprint(ht,0);
  assert.equal(calm.nm,ht*.0015);
  assert.ok(Math.abs(ht/calm.minutes-780)<5);
  for(const wind of [-14,0,14]){
    const v=footprint(ht,wind);
    assert.equal(v.minutes,calm.minutes);
    assert.equal(v.speed,70+wind);
    assert.ok(Math.abs(v.nm-calm.nm-wind*calm.minutes/60)<1e-10);
    assert.ok(Math.abs(v.delta-(v.nm-4.5))<1e-9);
  }
}
console.log("PASS · 1,080 level cruise combinations, 12 glide cases");

const [xD,yD]=climbs(false),[xT,yT]=climbs(true);
assert.equal(xD.distance,yD.distance);
assert(xD.ft>yD.ft && xD.seconds>yD.seconds);
assert.equal(xT.seconds,yT.seconds);
assert(yT.distance>xT.distance && yT.ft>xT.ft);
assert.equal(xT.ft/xT.distance,xD.ft/xD.distance);
assert.equal(yT.ft/yT.distance,yD.ft/yD.distance);

if(process.env.BROWSER){
  const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
  const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
  const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({
    executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  });
  try{
    for(const [width,height] of [[320,640],[390,844],[493,936],[768,1024],[1024,768],[1366,880]]){
      const touch=width<1100,err=[];
      const page=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
      page.on("pageerror",e=>err.push(e.message));
      page.setDefaultTimeout(7000);
      await page.addInitScript(()=>localStorage.setItem("sqs.access","1"));
      let root=page.locator(".sec .route-lesson");
      const input=root.locator(".slider input");
      async function go(route){
        await page.goto(base+"/lesson/"+route);
        await root.locator("svg image").first().waitFor({state:"attached"});
        await page.evaluate(()=>document.fonts.ready);
      }
      const click=async label=>{
        const ctrl=root.getByRole("button",{name:label,exact:true});
        if(touch) await ctrl.tap(); else await ctrl.click();
      };
      const layout=async ()=>{
        const overflow=await root.evaluate(node=>{
          const area=node.querySelector(".stage").getBoundingClientRect(), frame=node.getBoundingClientRect();
          const items=[...node.querySelectorAll(".ctrl input,.ctrl button,.ctrl label,.ctrl output,.ctrl .label, .stage text")].filter(el=>el.getClientRects().length);
          const issues=[];
          items.forEach((e,i)=>{
            const a=e.getBoundingClientRect(),n=e.textContent||e.tagName;
            if(a.left<frame.left-1||a.right>frame.right+1)issues.push([n,"overflow"]);
            if(e.tagName==="text"&&(a.top<area.top-1||a.bottom>area.bottom+1))issues.push([n,"height"]);
            if(e.tagName==="BUTTON"&&a.height<43)issues.push([n,"tap height"]);
            for(const f of items.slice(i+1)){
              const z=f.getBoundingClientRect();
              if(Math.min(a.right,z.right)-Math.max(a.left,z.left)>1&&Math.min(a.bottom,z.bottom)-Math.max(a.top,z.top)>1)issues.push([n,"overlap",f.textContent]);
            }
          });
          if(document.documentElement.scrollWidth>innerWidth)issues.push(["page width"]);
          return issues;
        });
        assert.deepEqual(overflow,[],width+" "+JSON.stringify(overflow));
      };
      const verdict=()=>root.locator("h3").innerText();
      await go("gl10/rules");
      assert.match(await verdict(),/Check the course/);
      await layout();
      const series=async () => root.locator("svg text").evaluateAll(ts=>ts
        .filter(t=>/^(EVEN|ODD)$/.test(t.textContent)&&t.getAttribute("visibility")==="visible"&&t.getAttribute("fill")==="#ffc161")
        .map(t=>t.textContent).join(""));
      assert.equal(await series(),"EVEN");
      for(let i=0;i<3;i++)await click("Subtract one degree");
      assert.equal(await series(),"ODD");
      assert.match(await verdict(),/Matches/);
      await click("Add one degree");
      assert.match(await verdict(),/Check the course/);
      assert.equal(await series(),"EVEN");
      await click("6,500");assert.match(await verdict(),/Matches/);
      await click("4,500");assert.match(await verdict(),/At the boundary/);
      assert.equal(await series(),"");
      await input.press("Home");await click("Subtract one degree");
      assert.equal(await input.inputValue(),"359");
      await click("Add one degree");assert.equal(await input.inputValue(),"0");
      assert.match(await root.locator("svg").getAttribute("aria-label"),/000°.*352°/);
      await layout();
      await go("fl6/emer");
      await page.locator(".glide-range").waitFor();
      assert.match(await verdict(),/3\.6 NM · 3\.9 min/);
      await layout();
      await click("Calm");assert.match(await verdict(),/4\.5 NM · 3\.9 min/);
      await click("Tailwind");assert.match(await verdict(),/5\.4 NM · 3\.9 min/);
      await input.press("End");assert.match(await verdict(),/7\.2 NM · 5\.1 min/);
      await layout();
      await input.press("Home");await click("Headwind");assert.match(await verdict(),/1\.2 NM · 1\.3 min/);
      await layout();
      await page.goto(base+"/lesson/gl5/speeds");
      root=page.locator(".climb-compare");
      await root.locator(".profile svg").first().waitFor();
      assert.match(await verdict(),/VX.*75 ft/);
      await click("After 1 minute");
      assert.match(await verdict(),/VY.*100 ft/);
      await layout();
      await page.goto(base+"/lesson/gl7/local");
      root=page.locator(".local-wind");
      assert.match(await verdict(),/Sea breeze/);
      await click("Night");assert.match(await verdict(),/offshore/);
      await layout();
      await click("Ridge");
      assert.match(await verdict(),/east/);
      await layout();
      await click("From east");
      assert.match(await verdict(),/west/);
      assert.deepEqual(await root.locator("svg text").allTextContents(),["WEST","EAST","Rising","Sinking","Windward","Leeward"]);
      assert.equal(await root.locator("svg .stream").first().evaluate(el=>getComputedStyle(el).animationName),"none");
      await layout();
      await click("Coast");
      assert.match(await verdict(),/offshore/);
      await click("Day");
      assert.match(await verdict(),/onshore/);
      await layout();
      await page.close();
      assert.deepEqual(err,[]);
      console.log("PASS · course, glide, climb and local wind controls at",width);
    }
  }finally{await b.close()}
}
