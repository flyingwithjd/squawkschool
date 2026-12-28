// Tab in both directions. An element can intersect the viewport while being
// completely covered by a fixed tab bar or the sticky course/lesson heading.
import assert from "node:assert/strict";
import { diagramTest } from "./viz-driver.mjs";

function focused(scope) {
  const el=document.activeElement;
  if(!el?.closest(scope))return null;
  const label=el.getAttribute("aria-label")||el.textContent.trim().slice(0,44)||el.tagName;
  // Wrapped links have a separate box on each line. The center of their
  // combined bounding box can be plain text outside the link. SVG buttons
  // can also have a hollow center.
  for(const b of el.getClientRects()){
    for(const u of [.5,.15,.85])for(const v of [.5,.15,.85]){
      const hit=document.elementFromPoint(b.x+b.width*u,b.y+b.height*v);
      if(hit&&(el.contains(hit)||hit.closest("label")?.contains(el)))return {label,visible:true};
    }
  }
  return {label,visible:false};
}
const routes=[
  "/course","/tools","/coverage","/acs","/flight","/procedures","/mental-math","/glossary",
  "/lesson/gl1/ground","/lesson/gl2/prop","/lesson/gl3/load","/lesson/gl5/calc","/lesson/ad1/fit"
];
await diagramTest(async({p,width})=>{
  const origin=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
  // WebKit on macOS uses Option+Tab for links and other non-form controls.
  const key=process.env.WEBKIT?"Alt+Tab":"Tab";
  let total=0;
  for(const path of routes){
    const lesson=path.startsWith("/lesson/");
    const scope=lesson?".sec[data-reading-page]":"main";
    await p.goto(origin+path);
    await p.locator(lesson?".page-visual [data-viz]:not([data-mounting])":"main h1").first().waitFor();
    await p.evaluate(()=>document.fonts.ready);
    await p.locator(scope).first().evaluate(root=>{
      scrollTo(0,0);
      root.tabIndex=-1;
      root.focus({preventScroll:true});
      root.addEventListener("focusin",e=>{root.lastStop=e.target;});
    });
    let steps=0;
    for(const reverse of [false,true]){
      // After the last item, Chrome can move focus to the browser chrome.
      // Return to the last real stop without changing the scroll position.
      if(reverse)await p.locator(scope).first().evaluate(root=>root.lastStop.focus({preventScroll:true}));
      const limit=reverse?steps-1:48;
      let count=0;
      for(let step=0;step<limit;step++){
        await p.keyboard.press(reverse?"Shift+"+key:key);
        let current=await p.evaluate(focused,scope);
        if(!current)break;
        if(!current.visible){
          await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
          current=await p.evaluate(focused,scope);
        }
        assert.ok(current?.visible,`${path} ${width} ${reverse?"Shift+Tab":"Tab"} ${step+1} obscured ${current?.label}`);
        count++;
      }
      assert.ok(count>=2,`${path} had only ${count} stops (${reverse?"reverse":"forward"})`);
      if(!reverse)steps=count;
      total+=count;
    }
  }
  console.log(width,total,"keyboard destinations visible");
},{widths:"320,390,1366"});
