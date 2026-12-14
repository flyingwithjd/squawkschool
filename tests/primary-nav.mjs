// The lesson shell and Radio hub share the same five links. Check the
// smallest tab bar and both sides of the header's responsive breakpoints.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

const base=process.env.BASE||"http://127.0.0.1:8765/";
await diagramTest(async({p,width,touch,press})=>{
  async function fits() {
    const result=await p.locator("#nav").evaluate(async nav=>{
      await document.fonts.ready;
      const labels=[],issues=[];
      const rect=el=>el.getBoundingClientRect();
      const mobile=innerWidth<=760;
      const outer=rect(nav);
      const brand=rect(document.querySelector("#top .brand"));
      const train=rect(document.querySelector("#top .train-nav"));
      if(brand.right>train.left||train.right>innerWidth+.5)issues.push("training links");
      if(!mobile&&(outer.left<brand.right||outer.right>train.left))issues.push("header collision");
      if(mobile&&Math.abs(outer.bottom-innerHeight)>1)issues.push("tab bar position");
      let right=0;
      for(const el of nav.querySelectorAll("a")){
        const style=getComputedStyle(el),box=rect(el);
        const range=document.createRange();
        range.selectNodeContents(el);
        const label=range.getBoundingClientRect();
        labels.push(el.innerText);
        if(style.fontWeight!=="400"||style.textTransform!=="uppercase")issues.push("style "+el.innerText);
        if(box.left<right-.5||box.right>innerWidth+.5||label.left<box.left||label.right>box.right||
          range.getClientRects().length!==1||box.height<(mobile?44:42))issues.push("fit "+el.innerText);
        if(el.classList.contains("on")&&getComputedStyle(el,"::after").height!=="2px")issues.push("active underline");
        right=box.right;
      }
      return {labels,issues,width:innerWidth};
    });
    assert.deepEqual(result.labels,["NOW","COURSE","REVIEW","BLIND SPOTS","TOOLS"]);
    assert.deepEqual(result.issues,[],`${result.width} ${p.url()} ${result.issues.join(", ")}`);
  }
  await p.goto(base+"#/course");
  await p.locator('#nav [data-nav=course][aria-current=page]').waitFor();
  const sizes=width===320?[320,350,365,366,390,420,600,760]:[761,768,880,881,1024,1080,1081,1366,1600];
  for(const w of sizes){
    await p.setViewportSize({width:w,height:844});
    await fits();
  }
  await p.setViewportSize({width,height:844});
  for(const key of ["review","map","tools","home","course"]){
    const tab=p.locator('#nav [data-nav='+key+']');
    await press(tab);
    await p.locator('#nav [data-nav='+key+'][aria-current=page]').waitFor();
    assert.equal(await p.locator("#nav a.on").count(),1);
    await fits();
  }
  await p.goto(new URL("radio/",base).href);
  await p.locator("#nav").waitFor();
  await fits();
  await press(p.locator("#nav [data-nav=course]"));
  await p.locator('#nav [data-nav=course][aria-current=page]').waitFor();
  await fits();
},{widths:"320,1366"});
