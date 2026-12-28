// Mount each worked example under the real lesson styles. Probe every tab,
// including hidden answers, labels, save/restore behavior and narrow layouts.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium,webkit}=createRequire(import.meta.url)("playwright-core");
const home=new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const b=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
});
const faults=[];
try {
  for(const width of (process.env.WIDTHS || "320,390,768,1366").split(",").map(Number)) {
    const touch=width<1100;
    const p=await b.newPage({viewport:{width,height:width<500?720:980},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
    p.on("pageerror",e=>faults.push([width,e.message]));
    p.on("console",m=>{if(m.type()==="error" && /svg|attribute|expected/i.test(m.text()))faults.push([width,m.text().slice(0,230)]);});
    await p.addInitScript(()=>localStorage.setItem("sqs.access","1"));
    p.setDefaultTimeout(6400);
    await p.goto(home+"/lesson/wx3/mech");
    const el=p.locator('[data-viz="worked"]').first();
    const tap=loc=>touch?loc.tap():loc.click();
    await tap(el.locator(".worked-choice button").last());
    await tap(el.locator(".worked-toggle"));
    assert.match(await el.locator(".worked-reason").innerText(),/crosswind/);
    await tap(el.locator(".worked-save"));
    await tap(el.locator(".worked-choice button").first());
    assert.ok(await el.locator(".worked-reason").isHidden());
    await tap(el.locator(".worked-choice button").last());
    assert.equal(await el.locator(".worked-save").getAttribute("aria-pressed"),"true");
    await tap(el.locator(".worked-save"));
    await p.evaluate(()=>document.fonts.ready);
    const stats=await el.evaluate(async host=>{
      const {CASES}=await import("/data/worked.js");
      const {mount}=await import("/js/viz/worked.js");
      const issues=[];
      let total=0;
      const $=s=>host.querySelector(s), $$=s=>[...host.querySelectorAll(s)];
      function checkLabels(svg,issue){
        if (/NaN|Infinity|undefined/.test(svg.innerHTML)) issue("invalid drawing value");
        const r=svg.getBoundingClientRect(), boxes=[];
        for(const t of $$("svg text")) {
          const label=t.textContent, a=t.getBoundingClientRect();
          if(a.left<r.left-1||a.top<r.top-1||a.right>r.right+1||a.bottom>r.bottom+1) issue("outside",label);
          for (const [other,b] of boxes) {
            const dx=Math.min(a.right,b.right)-Math.max(a.left,b.left), dy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
            if (dx>1.6 && dy>1.6) issue("overlap",label,other);
          }
          boxes.push([label,a]);
        }
      }
      for (const [key,v] of Object.entries(CASES)) {
        host.replaceChildren();
        const view=mount(host,{example:key});
        const tabs=$$(".worked-choice button");
        if(tabs.length!==v.states.length) throw Error("State count for "+key);
        for (const [i,s] of v.states.entries()) {
          const issue=(...info)=>issues.push([key,i,...info]);
          ++total;
          tabs[i].click();
          if (tabs[i].getAttribute("aria-pressed")!=="true" || $(".worked-ask").textContent!==s.ask) issue("wrong prompt");
          const why=$(".worked-reason"), toggle=$(".worked-toggle");
          if(why.getBoundingClientRect().height>0) issue("answer visible before toggle");
          const preview=$(".worked-art svg");
          checkLabels(preview,issue);
          if(preview.getAttribute("aria-label")!==s.alt)issue("wrong prompt image");
          if(key==="gl11/presolo" && s.label==="Review" && /instructor/i.test(preview.textContent+" "+s.alt)) issue("review question gives away who");
          if(key==="gl13/vsi" && i===2 && /block|trapped/i.test([preview.textContent,s.cue,s.alt,s.label].join(" "))) issue("diagnosis given before comparison");
          if(key==="gl18/how" && i===1 && /taxiway/i.test(s.alt)) issue("description gives away light identification");
          if(key==="gl8/adv" && s.label==="Compare" && /no exact boundary/i.test(s.alt)) issue("description gives away forecast timing");
          const table=$(".worked-lookup");
          if(!!s.table!==!!table)issue("missing table or table left from the previous exercise");
          if(s.table && table){
            if(!table.getBoundingClientRect().height || table.querySelector(".is-relevant")) issue("show comparison before the answer, without a hint");
            if(table.querySelector("caption a")?.href!==(s.source||v.source)[1])issue("table source not available before reveal");
            if($$(".worked-lookup th[scope=col]").length!==s.table.headings.length||
               $$(".worked-lookup th[scope=row]").length!==s.table.rows.length)issue("table headings");
            if($$(".worked-lookup tr").some((row,n)=>Array.from(row.cells,c=>c.textContent).join("|")!==[s.table.headings,...s.table.rows][n].join("|")))issue("table values");
          }
          const before=preview.innerHTML;
          if(key==="ap5/rwy"){
            const lamps=[...preview.querySelectorAll(".status-lamp")];
            if(lamps.length!==(i===2?22:7)||lamps.some(l=>l.dataset.lit!==String(i!==1))) issue("wrong status lights");
            const centers=lamps.map(l=>l.querySelector("circle")).map(dot=>[Number(dot.getAttribute("cx")),Number(dot.getAttribute("cy"))]);
            for(const [j,[x,y]] of centers.entries()){
              if(i===2){
                if(j%2&&x+centers[j-1][0]!==300)issue("asymmetric takeoff hold lights");
              }else if(x<=150||j&&centers[j-1][1]<=y)issue("entrance lights must lie along the centerline");
            }
          }
          if(!s.afterAlt || s.afterAlt===s.alt) issue("missing comparison after reveal");
          toggle.click();
          if(!why.getBoundingClientRect().height || $(".worked-reason p").textContent!==s.why || toggle.getAttribute("aria-expanded")!=="true") issue("wrong reasoning");
          if($(".worked-ref").href!==new URL((s.source||v.source)[1]).href) issue("source");
          if(s.table && $$(".worked-lookup tr").some(r=>
            r.querySelectorAll(".is-relevant").length!==1 || !r.cells[s.table.answer]?.classList.contains("is-relevant"))) issue("wrong highlighted column");
          const svg=$("svg");
          if(getComputedStyle(svg).overflow==="visible") issue("illustration can obscure the controls");
          if(svg.getAttribute("aria-label")!==s.afterAlt) issue("missing alt");
          if(svg.innerHTML===before)issue("missing change in illustration");
          checkLabels(svg,issue);
          for(const e of [host,...$$("button,.worked-example,.worked-actions,.worked-ref,.worked-lookup,.worked-lookup th,.worked-lookup td")]) {
            if(e.scrollWidth>e.clientWidth+1) issue("overflow",e.className,e.scrollWidth-e.clientWidth);
          }
          if($$(".worked-choice button").some(btn=>btn.getBoundingClientRect().height<43.5)) issue("small control");
          toggle.click();
          if(why.getBoundingClientRect().height) issue("unable to hide answer");
          if($(".worked-art svg").innerHTML!==before)issue("answer drawing did not reset");
        }
        view.destroy();
      }
      return {total,examples:Object.keys(CASES).length,issues};
    });
    faults.push(...stats.issues.map(row=>[width,...row]));
    console.log(width+"px · "+stats.examples+" examples · "+stats.total+" states · "+stats.issues.length+" issues");
    await p.close();
  }
} finally {await b.close();}
if(faults.length) console.log(JSON.stringify(faults));
assert.equal(faults.length,0);
