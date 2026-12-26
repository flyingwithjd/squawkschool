// The lesson shell, landing picker and Radio hub share these five links. Check the
// smallest tab bar and both sides of the header's responsive breakpoints.
import assert from "node:assert/strict";
import {diagramTest} from "./viz-driver.mjs";

const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
await diagramTest(async({p,width,touch,press})=>{
  const tabCenters=new Map();
  async function fits() {
    const result=await p.locator("#nav").evaluate(async nav=>{
      await document.fonts.ready;
      const labels=[],centers=[],issues=[];
      const rect=el=>el.getBoundingClientRect();
      const mobile=innerWidth<=760;
      const outer=rect(nav);
      const brand=rect(document.querySelector("#top .brand"));
      const mark=rect(document.querySelector("#top .brand-m"));
      const back=document.querySelector("#page-back");
      if(!mark.width||!mark.height||mark.left<0||mark.right>brand.right)issues.push("missing logo");
      if(back){
        const home=location.pathname==="/";
        const box=rect(back);
        if(home===!!box.width)issues.push("incorrect Back visibility");
        if(!home&&(box.left<brand.right||box.right>(mobile?rect(document.querySelector("#activities")).left:outer.left)))issues.push("Back collision");
      }
      const train=rect(document.querySelector("#top .train-nav"));
      if(brand.right>train.left||train.right>innerWidth+.5)issues.push("training links");
      if(!mobile&&(outer.left<brand.right||outer.right>train.left))issues.push("header collision");
      if(mobile&&Math.abs(outer.bottom-innerHeight)>1)issues.push("tab bar position");
      let left,right=0;
      for(const el of nav.querySelectorAll("a")){
        const style=getComputedStyle(el),box=rect(el);
        left??=box.left;
        centers.push((box.left+box.right)/2);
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
      const offset=(left+right-innerWidth)/2;
      if(!mobile&&Math.abs(offset)>.5)issues.push("tabs off center by "+offset+"px");
      return {labels,centers,issues,width:innerWidth};
    });
    assert.deepEqual(result.labels,["NOW","COURSE","REVIEW","BLIND SPOTS","TOOLS"]);
    if(result.width>760){
      const baseline=tabCenters.get(result.width);
      if(!baseline)tabCenters.set(result.width,result.centers);
      else result.centers.forEach((x,i)=>{
        if(Math.abs(x-baseline[i])>.5)result.issues.push(result.labels[i]+" moved "+(x-baseline[i])+"px");
      });
    }
    assert.deepEqual(result.issues,[],`${result.width} ${p.url()} ${result.issues.join(", ")}`);
  }
  await p.goto(base+"/course");
  await p.locator('#nav [data-nav=course][aria-current=page]').waitFor();
  const sizes=width===320?
    [320,339,340,341,350,365,366,379,380,390,409,420,428,429,448,449,468,469,600,760]:
    [761,768,804,805,829,830,880,881,960,961,1023,1024,1080,1081,1199,1200,1259,1260,1319,1320,1366,1600,1728];
  async function fitsWithoutBack(){
    for(const w of sizes){
      if(w<=760||w===width)continue;
      await p.setViewportSize({width:w,height:844});
      await fits();
    }
    await p.setViewportSize({width,height:844});
    await fits();
  }
  for(const w of sizes){
    await p.setViewportSize({width:w,height:844});
    await fits();
    const label=p.locator("#page-back span");
    const original=await label.textContent();
    for(const text of ["Blind spots","Teaching view","Checklists"]){
      await label.evaluate((n,text)=>n.textContent=text,text);
      await fits();
    }
    await label.evaluate((n,s)=>n.textContent=s,original);
  }
  await p.setViewportSize({width,height:844});
  await press(p.locator("#top .brand"));
  await p.locator('#nav [data-nav=home][aria-current=page]').waitFor();
  await fitsWithoutBack();
  await p.reload();
  await p.locator('#nav [data-nav=home][aria-current=page]').waitFor();
  await fits();
  for(const key of ["review","map","tools","home","course"]){
    const tab=p.locator('#nav [data-nav='+key+']');
    await press(tab);
    await p.locator('#nav [data-nav='+key+'][aria-current=page]').waitFor();
    assert.equal(await p.locator("#nav a.on").count(),1);
    await fits();
  }
  for(const hub of ["landing/","radio/"]){
    await p.goto(new URL(hub,base).href);
    await p.locator("#activities").waitFor();
    await fitsWithoutBack();
  }
  await press(p.locator("#nav [data-nav=course]"));
  await p.locator('#nav [data-nav=course][aria-current=page]').waitFor();
  await fits();
},{widths:"320,1366"});
