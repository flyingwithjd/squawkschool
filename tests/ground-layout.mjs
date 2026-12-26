import { navigateSchool } from "./viz-driver.mjs";
import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const home = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"), args:["--enable-unsafe-swiftshader"]});
const routes = ["","course","review","map","tools","guide","coverage","presolo","check/s1/written","scenario","today","sim","ktest","glossary","settings","about","accidents","procedures","notebook","acs","figures","flight","flight/cockpit","lesson/gl1/0","procedures/runup","practice/gl1"];
const find = {procedures:[".cl-link","magnetos"],acs:[".acs-task","airworthiness"],figures:[".figrow","fig 20"]};
const errors=[];
try {
  for (const [width,height] of [[320,568],[390,844],[768,1024],[1440,900]]) {
    const p=await browser.newPage({viewport:{width,height}, hasTouch:width<1000, isMobile:width<1000, reducedMotion:"reduce"});
    p.setDefaultTimeout(13000);
    await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
    p.on("pageerror",e=>errors.push([p.url(),e.message]));
    await p.goto(home);
    await p.waitForSelector("#begin");
    await p.evaluate(()=>document.fonts.ready);
    for(const route of routes) {
      await navigateSchool(p, "/"+route);
      await p.waitForFunction(name=>document.querySelector("#main").dataset.page===name && document.querySelector("#main").textContent.trim().length>30,route.split("/")[0]||"home");
      await p.waitForTimeout(130);
      const fault=await p.evaluate(()=>{
        if(document.querySelector("#main").textContent.includes("Page not found."))return "not found";
        for(const sel of document.querySelectorAll("main select")){
          const {width,height}=sel.getBoundingClientRect();
          if(width>0 && height<44)return "short selector "+(sel.id||sel.getAttribute("aria-label"))+" "+height;
        }
        if(document.documentElement.scrollWidth>innerWidth+1)return "overflow "+document.documentElement.scrollWidth;
        if([...document.querySelectorAll(".top a")].some(e=>e.getBoundingClientRect().right>innerWidth+1))return "navigation clipped";
      });
      if(fault)errors.push([width,route,fault]);
      if(route==="procedures"){
        assert.equal(await p.locator(".cl-banner a").getAttribute("href"),"/procedures/walk");
        assert.equal(await p.locator(".cl-no").count(),13);
        assert.equal(await p.locator(".cl-other .cl-link").count(),4);
      }
      if(route==="course"){
        const jump=p.locator('.course-jump button[data-stage="3"]');
        await jump.click();
        assert.equal(await jump.getAttribute("aria-pressed"),"true");
        assert.equal(await p.locator(".course-stage").getAttribute("id"),"stage-3");
        const subject=p.locator("#cf-subj");
        await subject.selectOption({index:1});
        assert(await p.locator(".course-jump").isHidden());
        assert(await p.locator("#clist a.row").count()>0);
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        await p.locator("#clear-filter").click();
        assert.equal(await subject.inputValue(),"");
        assert.equal(await p.locator(".course-stage").getAttribute("id"),"stage-3");
      }
      if(find[route]){
        const [selector,word]=find[route], input=p.locator(".find-groups input"), rows=p.locator(selector+":visible");
        const all=await rows.count();
        await input.fill(word);
        const visible=await rows.count();
        assert(visible>=1 && visible<all,route+" filter "+word+" "+visible+"/"+all);
        await input.fill("xyzxyz");
        assert.equal(await rows.count(),0);
        await input.fill("");
        assert.equal(await rows.count(),all);
      }
    }
    await p.close();
    console.log(width,routes.length,"pages checked");
  }
  assert.deepEqual(errors,[]);
} finally {await browser.close()}
