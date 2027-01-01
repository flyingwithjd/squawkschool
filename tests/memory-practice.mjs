// Exercise the whole set collection in a real lesson with production styles.
// Use BASE for another server, WEBKIT=1 for mobile Safari's rendering engine.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit} = createRequire(import.meta.url)("playwright-core");
const home=new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const b=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
});
try {
  for (const [width,height] of [[320,640],[390,844],[768,1024],[1366,800]]) {
    const phone = width < 1100;
    const page=await b.newPage({viewport:{width,height}, isMobile:phone,hasTouch:phone,reducedMotion:"reduce"});
    const errors=[];
    page.setDefaultTimeout(6000);
    page.on("pageerror",e=>errors.push(e.message));
    await page.addInitScript(()=>localStorage.setItem("sqs.access","1"));
    await page.goto(home+"/lesson/mn1/reg");
    const card=page.locator(".viz.mnemo");
    const click=loc=>phone ? loc.tap() : loc.click();
    await card.locator("summary").first().waitFor();
    await click(card.locator("summary").first());
    assert.ok(await card.locator("details[open] .mn-w").isVisible());
    await card.locator("details[open] .mn-scene svg").waitFor();
    await click(card.getByRole("button",{name:"Try 3 situations"}));
    await card.locator("select").selectOption("arrow");
    assert.equal(await card.locator('[data-v="practice"]').getAttribute("aria-pressed"),"true");
    const wrong = await card.evaluate(async root=>{
      const {SETS}=await import("/js/viz/mnemo.js");
      const q=root.querySelector(".mn-ask").textContent;
      const right=SETS.arrow.items.find(t=>t[3]===q)[1];
      return [...root.querySelectorAll(".mn-pick")].findIndex(a=>a.textContent!==right);
    });
    assert.ok(wrong>=0);
    await click(card.locator(".mn-pick").nth(wrong));
    assert.ok(await card.locator(".mn-feedback p").isVisible());
    assert.equal(await card.locator(".mn-pick:disabled").count(),3);
    const originalCue = await card.locator(".mn-ask").textContent();
    const answered = await card.locator(".mn-wrap").innerText();
    await click(card.locator("[data-v=learn]"));
    await click(card.locator("summary").nth(2));
    await card.locator("details[open] .mn-scene").waitFor();
    await click(card.getByRole("button",{name:"Resume practice"}));
    assert.equal(await card.locator(".mn-wrap").innerText(),answered);
    await card.locator("select").selectOption("flaps");
    assert.equal(await card.locator(".mn-pick:disabled").count(),0);
    await card.locator("select").selectOption("arrow");
    assert.equal(await card.locator(".mn-wrap").innerText(),answered);
    await click(card.locator("[data-v=learn]"));
    assert.equal(await card.locator("details").nth(2).getAttribute("open"),"");
    await click(card.locator("[data-v=practice]"));
    await click(card.getByRole("button",{name:/^Next/}));
    assert.ok((await card.locator(".mn-ask").boundingBox()).y > 38);

    // Finish the other situations before revisiting the first mistake.
    const count = await card.evaluate(async root=>{
      const {SETS}=await import("/js/viz/mnemo.js");
      const next=()=>{
        const q=root.querySelector(".mn-ask").textContent;
        const title=SETS.arrow.items.find(t=>t[3]===q)[1];
        [...root.querySelectorAll(".mn-pick")].find(b=>b.textContent===title).click();
        root.querySelector(".mn-wrap .btn.pri").click();
      };
      next(); next();
      root.querySelector(".mn-wrap .btn:not(.pri)").click();
      next(); next();
      return root.querySelectorAll(".mn-review li").length;
    });
    assert.equal(count,1);
    await click(card.getByRole("button",{name:"Retry missed"}));
    assert.equal(await card.locator(".mn-ask").textContent(),originalCue);

    const stats=await card.evaluate(async root=>{
      const {SETS,mount,isList}=await import("/js/viz/mnemo.js");
      const {addMemoryScene}=await import("/js/viz/memory-scenes.js");
      const host=root.parentElement;
      const error = message=>{ throw new Error(message); };
      const checkFit=(el,label)=>{
        if (el.scrollWidth > el.clientWidth+1 || document.documentElement.scrollWidth > innerWidth+1) error("overflow "+label);
      };
      const seen=new Set();
      for (const [k,s] of Object.entries(SETS)) {
        host.replaceChildren();
        const viz=mount(host,{set:k});
        const $=q=>host.querySelector(q), $$=q=>[...host.querySelectorAll(q)];
        const press=name=>{
          const found=$$(".mn-wrap button").find(btn=>btn.textContent===name);
          if (!found) error(k+" missing "+name);
          found.click();
        };
        if (!s.items.every(x=>x.length===4 && x.every(Boolean))) error(k+" no cue");
        const art=[];
        for (const [index,row] of $$("details").entries()) {
          row.open=true;
          // Toggle events are posted after this synchronous traversal.
          // Render each card now and compare with the live practice answer.
          addMemoryScene(row,k,index);
          const view=row.querySelector(".mn-scene svg");
          if(!view||!view.querySelector("path,rect,circle,image")) error(k+" missing art "+index);
          art.push(view.innerHTML);
          if(row.querySelectorAll(".mn-scene > svg").length!==1) error(k+" duplicate cue "+index);
          checkFit(row,k+" reference");
          row.open=false;
        }
        press("Try 3 situations");
        let first=true;
        const choose=(right)=>{
          const cue=$(".mn-ask").textContent;
          const item=s.items.find(t=>t[3]===cue);
          if (!item || (right&&!first&&seen.has(cue))) error(k+" bad cue "+cue);
          if (!first) seen.add(cue);
          const opts=$$(".mn-pick");
          if (new Set(opts.map(v=>v.textContent)).size!==3) error(k+" duplicate");
          if ($(".mn-sequence")) error(k+" revealed the letter before the choice");
          opts.forEach(v=>checkFit(v,k+" choice"));
          opts.find(v=>(v.textContent===item[1])===right).click();
          if ($(".mn-pick.right").textContent!==item[1] || $(".mn-feedback p").textContent!==item[2]) error(k+" feedback");
          if (!isList(s) || k==="fivec") {
            const letters=$$(".mn-feedback .mn-sequence > *");
            if (letters.length!==s.items.length || !letters[s.items.indexOf(item)].matches("mark")
                || letters.filter(el=>el.matches("mark")).length!==1) error(k+" wrong letter position");
          }
          checkFit($(".mn-feedback"),k+" feedback");
          const svg=$(".mn-feedback svg");
          if(!svg || svg.innerHTML!==art[s.items.indexOf(item)]) error(k+" inconsistent art "+item[1]);
          {
            const r=svg.getBoundingClientRect(),boxes=[];
            for(const t of svg.querySelectorAll("text")){
              const a=t.getBoundingClientRect(), label=k+" "+item[1]+" "+t.textContent;
              if(a.left<r.left-1||a.top<r.top-1||a.right>r.right+1||a.bottom>r.bottom+1)error("outside "+label);
              for(const [other,b] of boxes){
                const dx=Math.min(a.right,b.right)-Math.max(a.left,b.left);
                const dy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
                if(dx>1.6&&dy>1.6)error("overlap "+label+" / "+other);
              }
              boxes.push([label,a]);
            }
          }
          checkFit($(".mn-wrap"),k);
          $(".mn-wrap .btn").click();
          return cue;
        };
        const initial=choose(false);
        first=false;
        choose(true); choose(true);
        press("Retry missed");
        if (choose(true)!==initial || $(".mn-review")) error(k+" failed retry");
        for (let i=3;i<s.items.length;i++) {
          if (i%3===0) press("Try "+Math.min(3,s.items.length-i)+" more");
          choose(true);
        }
        press("Review the list");
        if ($$("details").length!==s.items.length || $('[data-v="learn"]').getAttribute("aria-pressed")!=="true") error(k+" list");
        viz.destroy();
      }
      return [seen.size,Object.values(SETS).reduce((n,s)=>n+s.items.length,0),Object.keys(SETS).length];
    });
    assert.equal(stats[0],stats[1]);
    await page.waitForTimeout(170);
    assert.deepEqual(await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem("ppg.v1"))?.items || {})),[]);
    assert.deepEqual(errors,[]);
    console.log(width+"px · "+stats[0]+" cues in "+stats[2]+" sets · retries, overflow, readiness OK");
    await page.close();
  }
} finally { await b.close(); }
