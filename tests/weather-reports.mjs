import {createRequire} from "node:module";
import assert from "node:assert/strict";
globalThis.window={addEventListener(){},matchMedia(){return {matches:false}}};
const {searches,groupsFor,groupInfo}=await import("../js/viz/metar.js");
const {timing}=await import("../js/viz/models-weather.js");
const bounds=new Set();
for(let n=0;n<216;n++){
  const {art,desc,answer}=timing.check(n);
  const [header,,initial,temporary,change]=desc.split(". ");
  const [,day,eta]=header.match(/^Day (\d\d), arrival (\d{4})Z$/);
  const [,period,early,layers]=initial.match(/^(\d{4}\/\d{4}) (\d{5})KT P6SM BKN(\d{3})$/);
  const [,first,start,last,end,ceiling]=temporary.match(/^TEMPO (\d\d)(\d\d)\/(\d\d)(\d\d) 2SM RA BKN(\d{3})$/);
  const [,date,fm,late,scattered]=change.match(/^FM(\d\d)(\d{4}) (\d{5})KT P6SM SCT(\d{3})\.$/);
  assert.equal(period,day+"00/"+day+"24");
  assert.ok(art.includes("TAF "+period));
  assert.deepEqual([first,last,date],[day,day,day]);
  assert.equal(end+"00",fm);
  assert.ok(start<end && early!==late);
  const wind=eta<fm?early:late;
  const cloud=eta<start+"00"?layers:eta<fm?ceiling:scattered;
  const visibility=cloud===ceiling?"2 SM":"over 6 SM";
  const amount=eta<fm?"broken":"scattered";
  assert.equal(answer,wind.slice(0,3)+"° at "+Number(wind.slice(-2))+" kt · "+visibility+" · "+amount+
    " at "+(100*Number(cloud)).toLocaleString("en-US")+" ft");
  bounds.add(Number(eta)-Number(fm));
}
assert.ok(bounds.has(-200)&&bounds.has(0),"exercise both change times");
for(let t=900;t<=1200;t+=15){
  const {art,why}=timing.scene({t});
  assert.equal((art.match(/stroke-width="4".*?(?=\/>)/g)||[]).length,t>=960&&t<1080?3:2);
  if(t>=960&&t<1080)assert.match(why,/240° at 8 kt/);
}
const {windGroup}=await import("../js/viz/wind-math.js");
let groups=0,prompts=0;
for(const [kind,set] of Object.entries(searches)){
  const tokens=groupsFor(kind);
  tokens.forEach((tok,i)=>{
    const [label,def]=groupInfo(kind,i);
    assert.ok(label!=="Group"&&def&&!/(undefined|NaN|Not decoded)/.test(def),[kind,i,tok,label,def]);
  });
  for(const [target,question,hint] of set){
    const matches=tokens.filter(t=>t===target||t.startsWith(target+" "));
    assert.equal(matches.length,1,kind+" "+target);
    assert.ok(question.endsWith("?")&&hint.length>12);
  }
  assert.equal(set.length,6);
  assert.equal(new Set(set.map(item=>item[0])).size,6);
  prompts+=set.length;groups+=tokens.length;
}
const info=(kind,t)=>groupInfo(kind,groupsFor(kind).indexOf(t))[1];
assert.match(info("metar","OVC030"),/lower at 1,200 ft AGL/);
assert.match(info("metar2","SCT035"),/does not set a ceiling/);
assert.match(info("taf","BKN008"),/800 ft AGL/);
assert.match(info("taf","BKN090"),/sets the ceiling/);
assert.match(info("taf","1202/1205"),/02:00 UTC.*05:00 UTC/);
assert.match(info("pirep","/WV 27025KT"),/magnetic/);
assert.match(info("pirep","/FL065"),/6,500 ft MSL/);
// Both STL codes use the 100-knot and negative-temperature conventions.
const fb=groupsFor("fb");
for(const [level,code,knots,temp] of [["34000","730649",106,-49],["39000","731960",119,-60]]){
  const i=fb.indexOf(code);
  assert.deepEqual(fb.slice(i-2,i),["STL",level]);
  assert.deepEqual(windGroup(code),{direction:230,knots,temp,variable:false});
  const read=groupInfo("fb",i)[1];
  assert.ok(read.includes(knots+" kt")&&read.includes(temp+" °C")&&read.includes("add 100 to "+code.slice(2,4)),read);
}
for(const [group,level,meaning] of [["2742-03",12000,"270° true at 42 kt, temperature -3 °C"],["783245",30000,"280° true at 132 kt, temperature -45 °C"]]){
  const tokens=groupsFor("fb",{level,group});
  assert.deepEqual(tokens.slice(1,4),["Quiz",String(level),group]);
  assert.ok(groupInfo("fb",3,tokens)[1].includes(meaning));
  assert.deepEqual(groupsFor("fb"),fb);
}
assert.deepEqual(windGroup("9900"),{direction:null,knots:null,temp:null,variable:true});
assert.deepEqual(windGroup("2714"),{direction:270,knots:14,temp:null,variable:false});
assert.deepEqual(windGroup("2321-04"),{direction:230,knots:21,temp:-4,variable:false});
console.log("PASS",groups,"weather groups and",prompts,"single-answer searches");
if(process.env.BROWSER){
  const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
  const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath:process.env.CHROME_PATH||(process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")});
  try{
    for(const width of (process.env.WIDTHS||"320,360,390,480,590,690,700,768,820,1024,1366").split(",").map(Number)){
      const touch=width<1120, height=width<380?658:width<720?844:width<900?1024:860;
      const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
      const errors=[];
      p.setDefaultTimeout(7000);
      p.on("pageerror",e=>errors.push(e.message));
      await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
      const act=async node=>touch?node.tap():node.click();
      const root=p.locator(".viz.metar");
      for(const [kind,set] of Object.entries(searches)){
        if(kind.startsWith("metar-")){
          await p.goto(new URL(process.env.BASE||"http://127.0.0.1:8765").origin+"/teach/gl8/metar");
          await act(root.locator('[data-v="'+kind+'"]'));
          await act(root.locator('[data-v="read"]'));
          const ceiling=kind==="metar-13"?"1,200":"4,000";
          assert.match(await root.locator(".mt-art svg").getAttribute("aria-label"),new RegExp("1,200 and 4,000 .*Ceiling "+ceiling+" feet"));
        }else if(kind!=="metar2"){
          await p.goto(new URL(process.env.BASE||"http://127.0.0.1:8765").origin+"/lesson/gl8/"+kind);
          if(kind==="metar")await act(root.locator('[data-v="metar"]'));
          await root.getByRole("button",{name:groupsFor(kind)[0],exact:true}).first().waitFor();
          await p.evaluate(()=>document.fonts.ready);
        }else await act(root.locator('[data-v="metar2"]'));
        const groups=root.locator(".mt-tok");
        assert.equal(await groups.count(),groupsFor(kind).length);
        await act(groups.last());
        assert.equal(await root.locator(".mt-det h4").textContent(),groupsFor(kind).at(-1));
        const result=await root.evaluate((el,{set,kind})=>{
          const $=sel=>el.querySelector(sel);
          const items=Array.from(el.querySelectorAll(".mt-tok"));
          const bounds=label=>{
            for(const x of [el,...el.querySelectorAll("*")]){
              if(x.clientWidth&&(x.scrollWidth>x.clientWidth+2||(x.tagName==="BUTTON"&&(x.offsetHeight<44||x.scrollHeight>x.clientHeight+1))))throw Error([kind,label,"overflow or small target",x.className,x.textContent.slice(0,15),x.offsetHeight,x.scrollWidth,x.clientWidth]);
            }
            const frame=$(".mt-art svg").getBoundingClientRect(),rects=[];
            for(const t of el.querySelectorAll(".mt-art svg text")){
              const r=t.getBoundingClientRect();
              if(r.left<frame.left-.5||r.right>frame.right+.5||r.top<frame.top-.5||r.bottom>frame.bottom+.5)throw Error([kind,"clip",t.textContent,frame.width,r.right-frame.right]);
              const clash=rects.find(b=>b.r.left<r.right-1&&b.r.right>r.left+1&&b.r.top<r.bottom-1&&b.r.bottom>r.top+1);
              if(clash)throw Error([kind,"overlap",clash.name,t.textContent,frame.width]);
              rects.push({r,name:t.textContent});
            }
          };
          for(const node of items){
            node.click();bounds(node.textContent);
            const art=$(".mt-art svg"),code=node.textContent;
            if(kind==="pirep"){
              const expected={"/OV":"090° radial20 NM","/WV":"MAGNETIC","/TM":"30 min old",
                "/FL":"/FL065","/TB":"Your plan · 5,000 ft","/SK":"Your plan · 5,000 ft"}[code.slice(0,3)];
              if(expected&&!art.textContent.includes(expected))throw Error("wrong pilot report view "+code);
              if(code.startsWith("/WV")&&!art.getAttribute("aria-label").includes("270 degrees magnetic at 25 knots"))throw Error("wrong PIREP wind");
            }
            if(kind.startsWith("metar")&&code.endsWith("KT")&&!art.textContent.includes("TRUE"))throw Error("wrong surface wind");
            if(node.getAttribute("aria-pressed")!=="true"||$(".mt-det h4").textContent!==node.textContent)throw Error("bad selection");
          }
          $('[data-v="find"]').click();
          for(const [i,[correct,q,hint]] of set.entries()){
            if($(".mt-prompt p").textContent!==q)throw Error([kind,q,"prompt"]);
            const art=$(".mt-art svg");
            if(kind==="pirep"&&/radial|MAGNETIC|Your plan|\/FL|30 min old/.test(art.textContent))throw Error("pilot report still highlighted");
            if(kind==="fb"&&(!art.textContent.includes("Choose")||/\d+°|wind from \d/i.test(art.getAttribute("aria-label"))))throw Error([kind,q,"answer visible"]);
            items[0].click();
            if(!$(".mt-tok.incorrect")||!$(".mt-det").textContent.includes(hint))throw Error([kind,correct,"feedback"]);
            bounds("retry");
            const target=items.find(x=>x.textContent===correct||x.textContent.startsWith(correct+" "));
            target.click();bounds("success");
            if(!$(".mt-tok.complete")||!$('[data-action="next"]'))throw Error([kind,correct,"success"]);
            if(i===1){
              $('[data-v="read"]').click();
              if($(".mt-det h4").textContent!==items.at(-1).textContent)throw Error("lost reading state");
              $('[data-v="find"]').click();
            }
            if(i<set.length-1)$('[data-action="next"]').click();
          }
          return $(".mt-prog").textContent;
        },{set,kind});
        assert.match(result,/3 \/ 3/);
        await act(root.locator(".mt-det button").last());
        assert.equal(await root.locator('[data-v="read"]').getAttribute("aria-pressed"),"true");
        if(kind==="metar"&&!touch){
          await root.locator('[data-v="find"]').click();
          const correct=groupsFor(kind).indexOf(set[0][0]);
          await groups.nth(correct).focus();
          await p.keyboard.press("Enter");
          assert.equal(await p.evaluate(()=>document.activeElement.dataset.action),"next");
          await p.keyboard.press("Enter");
          assert.equal(await p.evaluate(()=>document.activeElement.textContent),"METAR");
          await root.locator('[data-v="read"]').click();
        }
      }
      await p.close();
      assert.deepEqual(errors,[]);
      console.log(width,"eight reports, retries, next, preserving progress and returning to reading");
    }
  }finally{await browser.close()}
}
