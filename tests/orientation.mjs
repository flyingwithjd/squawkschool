import { createRequire } from "node:module";
import assert from "node:assert/strict";

const {chromium, webkit} = createRequire(import.meta.url)("playwright-core");
const home = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"],
});
const errors=[];
// Keep a student’s choices when a phone rotates and the drawing is rebuilt.
try {
  const portrait = {width:390, height:844}, landscape = {width:844, height:390};
  const page = await browser.newPage({viewport:portrait,hasTouch:true,isMobile:true,reducedMotion:"reduce"});
  page.setDefaultTimeout(5000);
  page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem("sqs.access","1"));
  const open = async (route,type)=>{
    await page.goto(home+"/lesson/"+route);
    const v=page.locator(`.sec [data-viz="${type}"] .viz`).first();
    await v.waitFor({state:"visible"});
    return v;
  };
  const exercise = [
    // route, drawing, options to tap, slider positions
    ["ap1/num","compass",["2"],[310]],
    ["ap2/elem","rwymarks",["thresh"]],
    ["ap6/gun","lightgun",["air","fr"]],
    ["gl3/vortex","wake",["xw"],[7]],
    ["fl6/point","groundref",["rect"],[30,23,.528]],
    ["fl5/what","slip",["fwd"],[-5]],
    ["gl3/load","loadfactor",["60","10"]],
    ["wx2/wca","xwind",["vectors"],[120,80,18,105]],
    ["gl7/moist","cloudbase",[],[42,70,1700]],
    ["gl5/da","densalt",[],[2600,29.72,0]],
    ["ap5/bcn","lights",["beacon","mil"]],
    ["ap5/papi","lights",["papi"],[2.4]],
    ["ap5/vasi","lights",["vasi","above"],[3.45]]
  ];
  const controls = async v=>v.evaluate(el=>({
    ranges:[...el.querySelectorAll("input,select")].map(i=>i.value),
    pressed:[...el.querySelectorAll("[aria-pressed=true]")].map(b=>b.dataset.v),
    letters:[...el.querySelectorAll(".calc-entry :checked")].map(el=>el.value),
    quiz:el.querySelector(".quizrow")?.textContent,
    fits:document.documentElement.scrollWidth <= innerWidth+1
  }));
  for (const [route,type,taps,values=[]] of exercise) {
    const v=await open(route,type);
    const tap = id=>v.locator(`button[data-v="${id}"]`).first().tap();
    for (const id of taps) await tap(id);
    for (const [i,val] of values.entries()) await v.locator("input[type=range]:not(.flight-timeline input)").nth(i).fill(String(val));
    if(type==="compass"){
      await v.getByText("Quiz me",{exact:true}).tap();
      await v.locator(".quizrow input[type=text]").fill("19");
      await v.locator(".quizrow input[value=R]").tap();
    }
    if(type==="rwymarks") {
      for(const [id,n,caption] of [["4",4,"60 ft"],["6",6,"75 ft"],["12",12,"150 ft"],["16",16,"200 ft"],["8",8,"100 ft"],["fixed",8,"width unknown"]]) {
        await v.locator("select").selectOption(id);
        assert.equal(await v.locator("g[aria-label=Threshold] rect").count(),n);
        assert.ok((await v.locator(".caption").innerText()).includes(caption));
      }
    }
    const original=await controls(v);
    assert.ok(original.fits,route);
    for (const viewport of [landscape,portrait]){
      const old=await v.elementHandle();
      await page.setViewportSize(viewport);
      if (["densalt","cloudbase","loadfactor","groundref","slip","wake"].includes(type)) {
        // This layout now reflows in CSS. Its live readouts stay mounted.
        await page.waitForFunction(w=>innerWidth===w,viewport.width);
        assert.ok(await old.isVisible());
      } else await old.waitForElementState("hidden");
      // The compact wind display uses tabs. The wide layout shows the same
      // two drawings at once. On returning, the chosen tab must be restored.
      const both = type==="xwind" && viewport===landscape;
      if(type==="xwind"){
        const shown=await v.locator(".stage>svg>g").evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).display!=="none"));
        assert.deepEqual(shown,[both,true],route+" diagrams");
        assert.deepEqual(original.pressed,["vectors"]);
      }
      assert.deepEqual(await controls(v), both ? {...original,pressed:[]} : original, route+" at "+viewport.width);
    }
    console.log(route, "retained controls");
  }
  const lights=await open("ap5/bcn","lights");
  await lights.locator("[data-v=pcl]").tap();
  await page.clock.install();
  const click=n=>lights.locator(".mic").evaluate((button,n)=>{for(let i=0;i<n;i++)button.click();},n);
  const expect=async txt=>assert.ok((await lights.locator(".caption").innerText()).includes(txt),txt);
  await click(3);
  await page.clock.fastForward(2150);
  await click(4);
  await expect("High intensity");
  for(const [n,out] of [[5,"Medium"],[3,"Low"],[1,"Low"]]){
    await click(n);
    await page.clock.fastForward(5200);
    await expect(out+" intensity");
  }
  await click(5);
  await lights.locator("[data-v=papi]").tap();
  await page.clock.fastForward(5600);
  await expect("PAPI");
  await lights.locator("[data-v=pcl]").tap();
  await expect("Medium intensity");
  await page.clock.fastForward(901000);
  await expect("Start with 7");
  assert.deepEqual(errors,[]);
  console.log("PASS",exercise.length,"rotation round trips, six threshold patterns, pilot-controlled lighting timing, mode swap and expiry");
} finally {
  await browser.close();
}
