// Serve the repository on BASE. Run with NODE_PATH set for playwright-core.
// Set WEBKIT=1 for WebKit. Use SHOTS to keep the intermediate views.
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { SKILLS, APPLICATIONS } from "../data/skills.js";
import reviewPanes from "../data/review-panes.js";
const { chromium, webkit } = createRequire(import.meta.url)("playwright-core");
const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const shots = process.env.SHOTS;
if (shots) mkdirSync(shots,{recursive:true});
const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"]
});
try {
  for (const [width,height] of [[360,785],[810,1080],[1366,890]]) {
    const page = await browser.newPage({ viewport: {width,height}, isMobile: width < 1024, hasTouch: width < 1024, reducedMotion:"reduce" });
    const errors = [];
    page.setDefaultTimeout(11000);
    page.on("pageerror", err=>errors.push(err.message));
    page.on("console",m=>{if (m.type()==="error" && /viz failed/i.test(m.text())) errors.push(m.text());});
    await page.addInitScript(()=>localStorage.setItem("sqs.access","1"));
    const visit = async (path, selector) => {
      await page.goto(base+"/"+path);
      await page.locator(selector).first().waitFor({ state:"visible" });
    };
    const click = (label, container="main") => page.locator(container).getByRole("button",{name:new RegExp("^"+label+"(?:\\s*→)?$","i")}).click();
    const state = () => page.evaluate(async()=>{
      const build = document.querySelector('meta[name="build"]').content;
      const store = await import("/js/core/store.js?v="+build);
      return store.S();
    });
    const check = async (name, target) => {
      await page.evaluate(()=>document.fonts.ready);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),name+" overflow");
      if (!shots) return;
      await page.locator(target).first().evaluate(el=>el.scrollIntoView({block:"center"}));
      await page.waitForTimeout(220);
      await page.screenshot({path:shots+"/"+width+"-"+name+".png"});
    };

    await visit("lesson/gl1/parts",".ramp-inputs");
    await click("Yoke right");
    assert.match(await page.locator(".on-ramp").innerText(), /right aileron/i);
    await click("Lower flaps");
    assert.match(await page.locator(".on-ramp").innerText(), /move down together/);
    await click("Right pedal");
    assert.match(await page.locator(".on-ramp").innerText(), /nosewheel right/);
    await check("ramp",".on-ramp");
    await click("Reset");
    await click("Explore parts");
    const guide = page.locator(".part-guide");
    const current = guide.locator("h3");
    for (const part of ["Fuselage","Wings","Empennage","Landing gear","Powerplant"]) {
      if (part !== "Fuselage") await guide.getByRole("button",{name:"Next part, "+part,exact:true}).click();
      assert.equal(await current.innerText(),part);
      assert.ok(await current.evaluate(el=>el===document.activeElement));
      assert.equal(await page.locator(".tour-nav .chip[aria-pressed=true]").innerText(),part);
      await page.waitForFunction(()=>{
        const top=document.querySelector(".top").getBoundingClientRect().bottom;
        const plane=document.querySelector(".ramp-figure .stage").getBoundingClientRect();
        const note=document.querySelector(".tour-text").getBoundingClientRect();
        return plane.top>=top-1 && plane.height>=145 && plane.bottom<=innerHeight &&
          note.top>=top-1 && note.bottom<innerHeight-48;
      });
      if (part==="Wings") {
        await guide.getByRole("button",{name:"Ailerons",exact:true}).click();
        assert.equal(await current.innerText(),"Ailerons");
      }
    }
    await check("powerplant",".ramp-figure");
    assert.equal(await page.locator(".sec details .prose").count(),0);
    await click("Back to controls");
    assert.ok(await page.locator(".ramp-inputs").isVisible());
    await visit("lesson/gl1/axes",".axis-input");
    assert.match(await page.locator(".axis-key").textContent(),/Longitudinal axis · Ailerons/);
    await click("Pitch",".manual-axis");
    const axis = page.locator(".axis-input");
    await axis.press("End");
    assert.ok(+await axis.inputValue() > 0);
    await check("pitch",".axis-input");
    await click("Center",".manual-axis");
    assert.equal(await axis.inputValue(),"0");
    assert.equal((await state()).lessons.gl1.read.length,0,"visiting a page is not completion");
    await page.locator(".secnav .pg.next").click();
    assert.deepEqual((await state()).lessons.gl1.read,["axes"]);

    await visit("lesson/gl2/elec",".elec3d .electric-summary");
    const meters = () => page.locator(".electric-summary strong").allTextContents();
    assert.deepEqual(await meters(), ["12 A","10 A","charging"]);
    await click("Alternator failed",".elec3d");
    await click("Landing light",".elec3d");
    assert.deepEqual(await meters(), ["0 A","15 A","discharging"]);
    await click("G1000",".elec3d");
    assert.equal(await page.locator(".elec3d svg[aria-label^='G1000, -15 amps']").count(),1);
    await click("Low battery",".elec3d");
    assert.equal(await page.locator(".elec3d svg[aria-label*='Standby supply active']").count(),1);
    await check("electrical",".electric-summary");
    await click("Reset",".elec3d");
    assert.deepEqual(await meters(),["12 A","10 A","charging"]);

    await visit("lesson/gl1/build",".cutaway");
    await click("Rivet check",".switch-lesson-view");
    await page.locator(".worked-example").waitFor();
    const desc = () => page.locator(".worked-art svg").getAttribute("aria-label");
    const first = await desc();
    await click("A week later");
    assert.notEqual(await desc(),first);
    await click("Show reasoning");
    await page.locator(".worked-save").click();
    assert.equal(await page.locator(".worked-save").getAttribute("aria-pressed"),"true");
    await check("rivet",".worked-example");
    await click("Structure",".switch-lesson-view");
    await click("Rivet check",".switch-lesson-view");
    assert.equal(await page.locator(".worked-save").getAttribute("aria-pressed"),"true");
    assert.equal(Object.keys((await state()).items).length,0,"experiments are ungraded");

    await visit("notebook",".debrief");
    const question = "What should I photograph before I ask a mechanic?";
    const field = page.locator(".study-note textarea").first();
    await field.fill(question);
    await page.reload();
    await field.waitFor();
    assert.equal(await field.inputValue(),question);
    const observation = page.locator('main a[href="/lesson/gl1/build/example/2"]');
    assert.ok(await observation.isVisible());
    await check("notes",".debrief");
    await click("Remove",".saved-example");
    assert.equal(Object.keys((await state()).fieldwork).length,0);
    await click("Undo",".saved-example");
    assert.equal(Object.keys((await state()).fieldwork).length,1);
    const saved = await page.evaluate(async()=>{
      const v = document.querySelector('meta[name="build"]').content;
      const store = await import("/js/core/store.js?v="+v);
      const data = store.exportJSON();
      store.reset();
      const empty = !store.S().fieldwork && !store.S().questionsForCFI;
      store.importJSON(data);
      return empty && store.S().questionsForCFI.gl19;
    });
    assert.equal(saved,question);
    await observation.click();
    await page.locator(".worked-example").waitFor();
    assert.notEqual(await desc(),first,"Open the exact saved situation");
    assert.equal(await page.locator(".worked-choice button[aria-pressed=true]").innerText(),"A week later");
    assert.equal(await page.locator(".worked-toggle").getAttribute("aria-expanded"),"true","Saved reasoning stays open on return");
    await page.locator(".worked-save").click();
    assert.equal(Object.keys((await state()).fieldwork).length,0);
    await visit("notebook",".debrief");
    await field.fill("");
    await page.reload();
    await field.waitFor();
    assert.equal(await field.inputValue(),"");

    await visit("guide","#study-skill");
    for (const s of SKILLS) {
      await page.selectOption("#study-skill",s.id);
      const links = await page.locator("#skill-steps li a[href^='/lesson/']").evaluateAll(a=>a.map(el=>el.pathname));
      assert.equal(await page.locator(".skill-application").getAttribute("href"),"/"+APPLICATIONS[s.id][0]);
      assert.deepEqual(links,s.steps.map(([key])=>"/lesson/"+key));
    }
    await page.selectOption("#study-skill","systems");
    await check("guide","#skill-steps");
    await page.locator('#skill-steps a[href="/guide/systems/practice"]').click();
    await page.locator(".choice").first().waitFor();
    await page.locator(".choice").first().click();
    await page.locator(".conf .chip").first().click();
    const lesson = await page.evaluate(async()=>{
      const v = document.querySelector('meta[name="build"]').content;
      const store = await import("/js/core/store.js?v="+v);
      const data = await import("/data/index.js?v="+v);
      return Object.keys(store.S().items).map(id=>data.secKey(data.QUESTIONS[id]));
    });
    assert.deepEqual(lesson,["gl1/axes"]);
    await visit("acs",'main h1');
    await page.waitForURL(url=>url.pathname==="/acs/");
    const find = page.locator(".acs-lookup input");
    await find.fill("pa.i.g.k1F");
    await page.waitForURL(base+"/acs/PA.I.G.K1f/");
    await find.fill("pa.i.g.k1F, PA.I.B.K1b PA.I.G.K1f");
    assert.equal(await page.locator(".acs-hit").count(),2);
    const resultURL = new URL(page.url());
    assert.equal(resultURL.pathname,"/acs/");
    assert.equal(resultURL.searchParams.get("q"),"PA.I.G.K1f,PA.I.B.K1b");
    await check("acs",".acs-hit");
    await page.locator(".acs-hit").first().locator("a").first().click();
    await page.locator(".electric-summary").waitFor();
    await page.goBack();
    await find.waitFor();
    assert.equal(await find.inputValue(),"PA.I.G.K1f, PA.I.B.K1b");
    await find.fill("PA.I.G.K1k plus words");
    assert.equal(await page.locator(".acs-hit").count(),0);
    assert.ok(!page.url().includes("words"));
    await page.locator(".acs-error").waitFor();
    await click("Clear search");
    assert.equal(await page.locator(".acs-task").count(),45);
    await find.fill("Airworthiness");
    const firstTask=page.locator(".acs-task").first();
    const expand=firstTask.locator(":scope > summary");
    if (!await firstTask.evaluate(d=>d.open)) await expand.press("Enter");
    await firstTask.locator(".acs-els").waitFor();
    await visit("lesson/fl11/man",".roll-demo");
    const roll = page.locator(".roll-demo");
    const lead=roll.locator("input[type=range]");
    await click("See the result",".roll-demo");
    assert.match(await roll.innerText(), /016°.*6° past/);
    await click("Reset turn",".roll-demo");
    assert.equal(await roll.locator(".roll-feedback").textContent(),"");
    for (const [i,degree,label] of [[0,6,"004°"],[1,9,"359°"]]) {
      await roll.locator(".worked-choice button").nth(i).click();
      await lead.fill(""+degree);
      assert.ok((await lead.getAttribute("aria-valuetext")).includes(label));
      await click("See the result",".roll-demo");
      assert.match(await roll.innerText(),/On target/);
      if(i===1) await check("rollout",".roll-demo");
    }
    await page.emulateMedia({reducedMotion:"no-preference"});
    await lead.fill("11");
    await click("Fly the rollout",".roll-demo");
    await click("Skip to result",".roll-demo");
    assert.match(await roll.innerText(),/2° short/);
    await click("Fly it again",".roll-demo");
    await roll.locator(".worked-choice button").first().click();
    assert.match(await roll.innerText(),/Right to 010°/);
    await page.emulateMedia({reducedMotion:"reduce"});
    await visit("ktest",".kt-sum");
    await click("Begin the test");
    await page.locator(".choice").first().waitFor();
    assert.equal(await page.locator(".choice").count(),3);
    // Choose a real distractor without changing the draw or the grading.
    const {wrong,key,id:questionId} = await page.evaluate(async()=>{
      const v = document.querySelector('meta[name="build"]').content;
      const { QUESTIONS, secKey } = await import("/data/index.js?v="+v);
      const { rich } = await import("/js/core/rich.js?v="+v);
      const raw = html => {
        const el = document.createElement("span");
        el.innerHTML = rich(html);
        return el.textContent;
      };
      const content = document.querySelector(".qtext").textContent;
      const answers = Array.from(document.querySelectorAll(".choice span:nth-child(2)"),e=>e.textContent);
      const item = Object.values(QUESTIONS).find(q=>q.c && raw(q.q)===content && answers.every(text => q.c.some(c=>raw(c)===text)));
      return {wrong:answers.findIndex(text=>text!==raw(item.c[item.a])),key:secKey(item),id:item.id};
    });
    await page.locator(".choice").nth(wrong).click();
    await page.locator(".exam-next").click();
    await page.locator(".qend").click();
    await page.locator(".exam-submit").click();
    await page.locator(".kt-result").waitFor();
    assert.match(await page.locator(".verdict").innerText(),/59 unanswered/);
    await page.locator("details.missed").first().locator("summary").first().click();
    await page.locator("details.exam-question > summary").first().click();
    assert.equal(await page.locator("details.exam-question .revisit-page").first().getAttribute("href"),"/lesson/"+key+(reviewPanes[questionId]||""));
    assert.equal((await state()).sims[0].missed.length,1);
    await check("miss",".exam-question");
    await visit("notebook",".debrief");
    assert.equal(await page.locator('main a[href="/lesson/'+key+'"]').count(),1);
    await visit("ktest","#kt-last");
    assert.equal(await page.locator("#kt-last .kt-hist").count(),0);
    await click("Begin the test");
    await page.locator(".qend").click();
    await page.locator(".exam-submit").click();
    assert.equal((await state()).sims.length,1,"an empty attempt must not replace the last score");
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(width,"OK");
  }
} finally { await browser.close(); }
