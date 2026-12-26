// Chair-flying variants, assessment parity and interaction checks.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { exercises } from "../data/emergency-steps.js";
import units from "../data/modules/emerg.js";
const expected={
  roll:["idle brake up cut keyOff master","idle brake up cut keyOff stby master"],
  after:["speed cut fuelOff keyOff flaps master door ahead","speed cut fuelOff keyOff flaps stby master door ahead"],
  restart:["glide fuelOn selector pumpOn rich keyOn pumpOff","glide fuelOn selector pumpOn rich keyOn pumpOff"],
  forced:["upright belt speed cut fuelOff keyOff flaps master door touch brake","upright belt speed cut fuelOff keyOff flaps stby master door touch brake"],
  efire:["cut fuelOff pumpOff master heat fireSpeed forced","cut fuelOff pumpOff master vent heat fireSpeed forced"],
  elfire:["master close ext avionics rest open","stby master close heat ext avionics rest vent open"],
};
assert.deepEqual(Object.keys(exercises).sort(),Object.keys(expected).sort());
const labels=s=>s.map(({title,action})=>title+" · "+action);
let count=0;
for(const [k,panels] of Object.entries(expected)) {
  panels.forEach((steps,i)=>{
    const drill=exercises[k];
    const seq=drill.steps(!!i);
    assert.equal(seq.map(x=>x.key).join(" "),steps,k);
    assert(seq.every(x=>x.why&&x.title&&x.action));
    assert(drill.final.answer&&drill.final.question&&drill.intro);
    assert.equal(new Set(labels(seq)).size,seq.length);
    count+=seq.length;
  });
}
const questions=units.flatMap(u=>u.questions);
for(const [id,k,g,n] of [
  ["em1-13","roll",false,6],["em1-14","restart",false,7],["em1-15","after",false,5],
  ["em2-13","efire",true,6],["em2-14","elfire",true,6],
]){
  assert.deepEqual(questions.find(q=>q.id===id).items,labels(exercises[k].steps(g)).slice(0,n));
}
console.log(count+" steps, 12 variants and 5 scored sequences agree");
if(!process.env.BROWSER)process.exit(0);
const {chromium, webkit}=createRequire(import.meta.url)("playwright-core");
const home=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
  executablePath:process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
const errors=[];
const routes={roll:"efroll",after:"efafter",restart:"efrestart",forced:"efforced",efire:"efire",elfire:"elfire"};
try {
  for(const width of (process.env.WIDTHS||"320,390,768,1366").split(",").map(Number)) {
    const touch=width<=1024;
    const p=await browser.newPage({viewport:{width,height:width===320?640:848},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
    p.setDefaultTimeout(8000);
    p.on("pageerror",e=>errors.push(e.stack));
    await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
    const loc=s=>p.locator(".chairfly "+s).first();
    const click=s=>touch?loc(s).tap():loc(s).click();
    await p.goto(home+"/lesson/em1/to");
    await loc(".cf-art").waitFor();
    await click('.chip[data-v="after"]');
    await click('.chip[data-v="g"]');
    await click(".cf-nav .pri");
    await click('.chip[data-v="g"]');
    assert.match(await loc(".cf-count").textContent(),/2 of 9/);
    await click(".cf-nav button:first-child");
    assert.match(await loc(".cf-count").textContent(),/1 of 9/);
    await click('.chip[data-v="practice"]');
    await click(".cf-nav button:last-child");
    assert.match(await loc(".cf-body .label").textContent(),/Review/);
    for(const [k,route] of Object.entries(routes)) {
      await p.goto(home+"/procedures/"+route+"/drill");
      await p.waitForFunction(name=>document.querySelector(".chairfly .cf-title b")?.textContent===name,exercises[k].name);
      await loc(".cf-art").waitFor();
      for(const g of [false,true]) {
        const states=exercises[k].steps(g);
        await p.evaluate(({width,g,states,k})=>{
          const root=document.querySelector(".chairfly");
          const $=s=>root.querySelector(s);
          const press=s=>$(s).click();
          const check=(ok,info)=>{if(!ok)throw Error([width,k,g,info].join(" / "));};
          const validate=()=>{
            check(document.documentElement.scrollWidth<=width+1,"page overflow");
            const box=root.getBoundingClientRect();
            for(const group of root.querySelectorAll(".ctrl .chips")){
              check(group.scrollWidth<=group.clientWidth+1,"overlapping choices in "+group.getAttribute("aria-label"));
            }
            for(const item of root.querySelectorAll(".cf-copy h3,.cf-count,.cf-title b,button,.cf-summary li,.cf-art,.cf-body p")) {
              const b=item.getBoundingClientRect();
              if(!b.width)continue;
              check(b.left>=box.left-1&&b.right<=box.right+1&&item.scrollWidth<=item.clientWidth+2,"overflow "+item.textContent.slice(0,60));
            }
          };
          const frame=i=>{
            check($(".cf-art").getAttribute("aria-label").includes(states[i].action),"label "+i);
            const cnv=$(".cf-art canvas");
            if(cnv){
              const data=cnv.getContext("2d").getImageData(0,0,cnv.width,cnv.height).data;
              const colors=new Set();
              for(let j=0;j<data.length;j+=764)colors.add(data[j]);
              check(colors.size>4,"empty canvas "+i);
            }else {
              const art=$(".cf-art svg"),key=states[i].key;
              check(art?.childElementCount>0,"empty svg "+i);
              const bounds=art.getBoundingClientRect();
              const words=Array.from(art.querySelectorAll("text"));
              for(const [j,el] of words.entries()){
                const a=el.getBoundingClientRect();
                check(a.left>=bounds.left-1&&a.right<=bounds.right+1&&a.top>=bounds.top-1&&a.bottom<=bounds.bottom+1,"label outside picture "+el.textContent);
                for(const other of words.slice(j+1)){
                  const b=other.getBoundingClientRect();
                  check(Math.min(a.right,b.right)-Math.max(a.left,b.left)<1||Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)<1,"label collision "+el.textContent);
                }
              }
              if(["close","open","heat","vent"].includes(key)){
                const hasVents=art.textContent.includes("Cabin vents");
                const knobs=art.textContent.includes("CABIN AIR")&&art.textContent.includes("CABIN HT");
                check(hasVents===(!g||key==="close"||key==="vent"),"check overhead vent cue "+key);
                check(knobs===(!g||key==="heat"||key==="open"),"check heat and air cue "+key);
                if(key==="vent"&&k==="efire")check(art.textContent.includes("As needed"),"conditional vent");
              }
              if(["door","touch","flaps"].includes(key))check(!!art.querySelector("image"),"airframe "+key);
            }
            check($(".cf-why").textContent===states[i].why,"explanation "+i);
            validate();
          };
          press('.chip[data-v="'+(g?"g":"r")+'"]');
          for(let i=0;i<states.length;i++){frame(i);press(".cf-nav .pri");}
          check($(".cf-review .cf-why").hidden,"review revealed too soon");
          press(".cf-review button");
          check(!$(".cf-review .cf-why").hidden,"review hidden");
          press(".cf-summary summary");
          check(root.querySelectorAll(".cf-summary li").length===states.length,"summary");
          validate();
          press(".cf-nav .pri");
          for(const [i,s] of states.entries()) {
            const options=[...root.querySelectorAll(".cf-item")];
            check(options.length===3&&new Set(options.map(el=>el.textContent)).size===3,"selection");
            validate();
            const correct=options.find(el=>el.textContent===s.title+" · "+s.action);
            check(correct,"missing step");
            if(i===0&&!g){
              const wrong=options.find(o=>o!==correct);
              wrong.click();
              check(wrong.disabled&&$(".cf-feedback").textContent,"wrong response");
              validate();
            }
            if(i===1&&!g)press(".cf-nav button:last-child");
            else correct.click();
            frame(i);
            press(".cf-nav .pri");
          }
          press(".cf-summary summary");
          check(root.querySelectorAll(".cf-summary .cf-revisit").length===(g?0:2),"review markers");
          validate();
          press(".cf-nav .pri");
          check($('.chip[data-v="learn"]').classList.contains("on"),"return to Learn");
          frame(0);
        },{g,k,states,width});
      }
    }
    assert.deepEqual(errors,[]);
    console.log(width+"px Learn, Practice, missed items, review and return");
    await p.close();
  }
} finally {await browser.close();}
