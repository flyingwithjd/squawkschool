// Phone layout diagnostic. Use ALL=1 to include diagrams that fit, or run a subset.
// ROUTES=/lesson/gl2/prop,/lesson/gl1/7 WIDTH=390 HEIGHT=844 WEBKIT=1 node tests/phone-survey.mjs
import {createRequire} from "node:module";
import index from "../data/pageindex.js";
import {navigateSchool} from "./viz-driver.mjs";

const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const {BASE,CHROME_PATH,WEBKIT,ROUTES,WIDTH,HEIGHT,ALL}=process.env;
const base=new URL(BASE||"http://127.0.0.1:8765").origin;
const viewport={width:Number(WIDTH||390),height:Number(HEIGHT||844)};
const pages=Object.entries(index.lessons).flatMap(([unit,sections])=>sections.map(([id])=>unit+"/"+id));
const keys=ROUTES ? ROUTES.split(",").map(route=>{
  const [unit,id]=route.trim().replace(/^\/?lesson\//,"").split("/");
  const key=unit+"/"+(/^\d+$/.test(id)?index.lessons[unit]?.[Number(id)]?.[0]:id);
  if(!pages.includes(key))throw Error("Unknown reading "+route);
  return key;
}) : pages;

async function survey(root){
  const type=root.dataset.viz;
  if(!root.childElementCount || root.firstElementChild.matches("p.dim"))throw Error(type+" failed to mount");
  // Some stages are entire drills or reference sheets. For an embedded
  // instrument, measure just the dial or drawing the student is watching.
  if(root.querySelector(".ctrl-top,.hv,.mnemo,.chairfly"))return;
  const picture=root.querySelector(".vs-dial,.book-picture") ||
    root.querySelector(".stage,.expt-chart,.worked-art,.roll-instruments,.call-field,.ft-plane,.find-surface,.rd-map,.hf-screen");
  if(!picture)return;
  picture.scrollIntoView({block:"center",behavior:"instant"});
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  await document.fonts.ready;
  await frame();await frame();
  const box=el=>el.getBoundingClientRect();
  const visible=el=>el?.isConnected && !el.closest("[hidden],[inert],details:not([open]),.explain,.book-mode") &&
    box(el).height>1 && box(el).width>1 && getComputedStyle(el).visibility==="visible";
  if(!visible(picture))return;
  const label=el=>(el.getAttribute("aria-label")||el.innerText||el.textContent||el.tagName).trim().replace(/\s+/g," ").slice(0,60);
  const controls=[...root.querySelectorAll(`input[type=range],select,[role=slider],[role=radio],button.chip,
    :is(.worked-choice,.expt-choices,.call-switch,.call-choices,.sample-nav,.hf-pad,.book-tabs) button,.tc-pin,.sample-paper`)]
    .filter(el=>visible(el) && !el.matches(":disabled,[aria-disabled=true],.pf-save") && !/^reset\b/i.test(label(el)));
  if(!controls.length)return;
  const names=new Map(controls.map(input=>[input,label(input)]));

  const nav=document.querySelector(".nav");
  const top=Math.max(0,...[...document.querySelectorAll("body > header,.reader > .prog")].map(el=>{
    const style=getComputedStyle(el);
    return /fixed|sticky/.test(style.position)?parseFloat(style.top)+box(el).height:0;
  }));
  const room=Math.floor((getComputedStyle(nav).position==="fixed"?box(nav).top:innerHeight)-top);
  const result={type,room,count:controls.length,picture:0,strip:0,caption:0,together:0};
  const measure=(kind,input,...effects)=>{
    const rects=[box(input),...effects];
    const span=Math.ceil(Math.max(...rects.map(r=>r.bottom))-Math.min(...rects.map(r=>r.top)));
    if(span>result[kind]){
      result[kind]=span;
      result[kind+"Name"]=names.get(input);
    }
  };
  for(const input of controls)measure("picture",input,box(picture));

  // A camera slider can change the view while leaving the caption alone.
  // Count just the text of a changed headline, excluding padding and debriefs.
  // Prefer live feedback in the figure over a repeated title below it.
  const headline=()=>root.querySelector(`.ipx:not(.ippow) .ip-top .tl,.expt-result strong,.worked-cue,.wb-cue,
    .wk-f > b,.sample-inspect strong,.call-script,.vs-margin,.pf-stats,.fr-cmp dl > div:first-child`) ||
    root.querySelector(".caption:not(:empty)");
  const strip=root.querySelector(".vstrip");
  if(!headline()&&!strip)return result;
  for(const input of controls){
    if(!visible(input)||input.matches(":disabled,[aria-disabled=true],.on,[aria-pressed=true]"))continue;
    const before=headline()?.innerText, oldPlot=strip?.innerHTML;
    if(input.type==="range"){
      const min=Number(input.min),max=Number(input.max||100);
      input.value=Number(input.value)>(max+min)/2?min:max;
      input.dispatchEvent(new Event("input",{bubbles:true}));
    }else if(input.matches("button"))input.click();
    else continue;
    await frame();
    if(!visible(input)||!visible(picture))continue;
    measure("picture",input,box(picture));
    if(visible(strip)&&strip.innerHTML!==oldPlot)measure("strip",input,box(strip));
    const caption=headline();
    if(visible(caption)&&caption.innerText&&caption.innerText!==before){
      const text=document.createRange();
      text.selectNodeContents(caption);
      measure("caption",input,box(text));
      measure("together",input,box(picture),box(text));
    }
  }
  return result;
}

const browser=WEBKIT?await webkit.launch():await chromium.launch({
  executablePath:CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
let page,panels=0,errors=0;
const rows=[];
try{
  for(const [i,key] of keys.entries()){
    // WebKit bounds history writes per tab.
    if(!page || WEBKIT && i%36===0){
      await page?.close();
      page=await browser.newPage({viewport,isMobile:true,hasTouch:true,reducedMotion:"reduce"});
      page.setDefaultTimeout(6500);
      page.on("pageerror",e=>{console.error(page.url(),e.message);errors++;});
      await page.addInitScript(()=>localStorage.setItem("sqs.access","1"));
      await page.goto(base+"/course");
      await page.waitForSelector("main h1");
    }
    const route="/lesson/"+key;
    try{
      await navigateSchool(page,route);
      const section=page.locator('.sec[data-reading-page="'+key+'"]');
      await section.waitFor({state:"attached"});
      const tabs=section.locator(".switch-lesson-view button"),n=await tabs.count();
      for(let j=0;j<Math.max(n,1);j++){
        if(n)await tabs.nth(j).evaluate(el=>el.click());
        const host=section.locator(".page-visual > [data-viz]:not([data-mounting]),.lesson-pane:not([hidden]) > [data-viz]:not([data-mounting])");
        const row=await host.evaluate(survey);
        panels++;
        if(!row)continue;
        // Prioritize direct separation over a supplemental chart or a
        // split view in which both effects still fit with their input.
        const kind=["picture","caption","strip","together"].find(k=>row[k]>row.room+1)||"picture";
        rows.push({...row,kind,over:row[kind]-row.room,route,pane:j+1});
      }
    }catch(e){console.error(route,e.message.split("\n")[0]);errors++;}
  }
}finally{await browser.close()}

const controls=rows.reduce((sum,r)=>sum+r.count,0);
console.log(WEBKIT?"WebKit":"Chrome",viewport.width+"×"+viewport.height,keys.length,"pages,",
  panels,"panels,",rows.length,"diagrams,",controls,"controls,",errors,"errors");
console.log("Largest spans in CSS px. Strip = secondary plot. Split = the picture and caption each fit with their input separately.");
console.log("  room  image  strip    cap   both  result    pane  route · diagram · control");
const priority=row=>row.over<=1?0:row.kind==="together"?1:row.kind==="strip"?2:3;
for(const row of rows.sort((a,b)=>priority(b)-priority(a)||b.over-a.over)){
  if(!ALL&&!ROUTES&&row.over<=1)continue;
  const numbers=[row.room,row.picture,row.strip,row.caption,row.together].map(n=>String(n||"–").padStart(6));
  const label=row.over<=1?"fits":row.kind==="together"?"split":row.kind;
  console.log(numbers.join(" "),label.padEnd(9),String(row.pane).padStart(4)," ",row.route,"·",row.type,"·",row[row.kind+"Name"]);
}
if(errors)process.exitCode=1;
