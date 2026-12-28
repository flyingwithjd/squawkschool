// node tests/records.mjs checks the logbook cases. Set BROWSER=1 for the
// actual documents, touchscreen transitions, response text and layouts.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
globalThis.window={addEventListener(){},matchMedia(){return {matches:false}}};
const {recordCase}=await import("../js/viz/airworthy.js");
const issues=["time",null,"ann","cell","xp","reg","elt"];
for (const [i,key] of issues.entries()) {
  const school=recordCase(i,false), owner=recordCase(i,true);
  assert.deepEqual(school.rows.map(x=>x.value), owner.rows.map(x=>x.value));
  for(const file of [school,owner]) {
    const time=file.rows.find(r=>r.key==="time");
    if(time && key!=="time")assert.ok(time.feedback.includes(time.value),time.feedback);
  }
  assert.equal(school.issue,key);
  assert.equal(owner.issue,i===0?null:key);
  for(const file of [owner,school]){
    assert.equal(file.rows.length,4);
    for(const row of file.rows) assert.ok(row.name && row.feedback && row.ref && row.value);
  }
}
console.log("Seven sample logs checked under both bookings");
if (process.env.BROWSER) {
  const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
  const browser=process.env.WEBKIT ? await webkit.launch():await chromium.launch({
    executablePath:process.env.CHROME_PATH || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"/usr/bin/google-chrome")
  });
  const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
  try {
    for(const width of (process.env.WIDTHS||"320,390,540,688,768,1024,1366").split(",").map(Number)){
      const touch=width<1200, height=width<370?640:width<720?844:width<900?1024:820;
      const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
      const errors=[];
      p.setDefaultTimeout(8000);
      p.on("pageerror",e=>errors.push(e.message));
      await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
      await p.goto(base+"/lesson/gl1/papers");
      const act=async node=>touch?node.tap():node.click();
      const doc=p.locator(".viz.certs");
      await doc.waitFor();
      await p.evaluate(()=>document.fonts.ready);
      const overflow=el=>[el,...el.querySelectorAll("*")].filter(x=>x.clientWidth>0&&(x.scrollWidth>x.clientWidth+1||x.scrollHeight>x.clientHeight+2&&x.tagName==="BUTTON")).map(x=>x.className||x.tagName);
      assert.match(await doc.locator(".cp-line").innerText(),/8100-2/);
      await act(doc.locator(".cp-types button").last());
      assert.match(await doc.locator(".cp-line").innerText(),/8130-7/);
      assert.match(await doc.locator(".cp-note p").textContent(),/8130-7.*white paper/);
      assert.equal(await doc.locator(".cp-fields button").count(),5);
      const fields=await doc.evaluate((el,overflow)=>{
        let count=0;
        for(const tab of el.querySelectorAll(".cp-tabs button")){
          tab.click();
          for(const type of el.querySelector(".cp-types").hidden?[null]:el.querySelectorAll(".cp-types button")){
            type?.click();
            for(const row of el.querySelectorAll(".cp-fields button")){
              row.click();
              const note=el.querySelector(".cp-note");
              const picture=el.querySelector(".cp-outline svg");
              const frame=picture.getBoundingClientRect();
              if(frame.height<90||!picture.getAttribute("aria-label")||!picture.querySelector("path"))
                throw Error("missing paper detail "+row.textContent);
              if(row.textContent.includes("N•••")&&!picture.textContent.includes(row.lastElementChild.textContent))
                throw Error("registration mismatch");
              for(const t of picture.querySelectorAll("text")){
                const b=t.getBoundingClientRect();
                if(b.top<frame.top-1||b.left<frame.left-1||b.bottom>frame.bottom+1||b.right>frame.right+1)
                  throw Error("clipped "+t.textContent);
              }
              if(!note.querySelector(".src")?.textContent||row.getAttribute("aria-pressed")!=="true"||
                note.querySelector(".cp-tag").textContent!==row.firstElementChild.textContent)throw Error("missing "+row.textContent);
              if(row.getBoundingClientRect().height<43)throw Error("small row");
              // SVG text uses dial coordinates (including negative x). Check
              // its screen bounds above, and horizontal scrolling on HTML.
              const wide=Array.from(el.querySelectorAll("*")).filter(x=>x instanceof HTMLElement&&x.clientWidth&&x.scrollWidth>x.clientWidth+2);
              if(wide.length)throw Error("overflow "+wide[0].className+" at "+row.textContent);
              count++;
            }
          }
        }
        return count;
      });
      assert.equal(fields,28);
      assert.deepEqual(await doc.evaluate(overflow),[]);
      await act(p.locator(".switch-lesson-view button").nth(1));
      const F=p.locator(".viz.airworthy");
      await F.waitFor();
      const entry=key=>F.locator('[data-key="'+key+'"]');
      await act(entry("time"));
      assert.equal(await F.locator(".is-issue").count(),1);
      await act(F.locator(".aw-booking button").last());
      assert.equal(await F.locator(".is-clear").count(),1);
      assert.match(await F.locator(".aw-note strong").innerText(),/passes/);
      await act(F.locator(".aw-pager button").last());
      assert.equal(await F.locator(".aw-note.answered").count(),0);
      await act(F.locator(".aw-pager button").first());
      await act(F.locator(".aw-booking button").first());
      for(let i=0;i<issues.length;i++){
        for(const owner of [false,true]){
          const expected=recordCase(i,owner);
          const result=await F.evaluate((el,owner)=>{
            el.querySelectorAll(".aw-booking button")[+owner].click();
            return Array.from(el.querySelectorAll(".aw-entry"),b=>{
              b.click();
              if (b.getAttribute("aria-pressed")!=="true"||!el.querySelector(".aw-note .src")?.textContent) throw Error("no response");
              for(const x of el.querySelectorAll("*"))if(x.clientWidth&&x.scrollWidth>x.clientWidth+2)throw Error("overflow "+x.className+" "+b.textContent);
              return [b.dataset.key,el.querySelector(".aw-note p").textContent,b.classList.contains("is-issue")||b.classList.contains("is-clear")];
            });
          },owner);
          assert.equal(result.length,5);
          assert.deepEqual(result.filter(x=>x[2]).map(x=>x[0]),[expected.issue||"clear"]);
          expected.rows.forEach((row,i)=>assert.deepEqual(result[i].slice(0,2),[row.key,row.feedback]));
          assert.deepEqual(await F.evaluate(overflow),[]);
        }
        await F.locator(".aw-pager button").last().evaluate(b=>b.click());
      }
      assert.equal(await F.locator(".aw-pager span").textContent(),"1 / 7");
      await act(p.locator(".switch-lesson-view button").first());
      assert.equal(await doc.locator(".cp-heading h3").innerText(),"Weight and balance");
      assert.deepEqual(errors,[]);
      console.log(width,"28 paper fields, 70 record answers and comparison passed");
      await p.close();
    }
  } finally { await browser.close(); }
}
