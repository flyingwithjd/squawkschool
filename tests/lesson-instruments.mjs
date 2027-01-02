// Real taps and clicks on small diagrams and chart targets. Run with a local
// site and playwright-core, optionally WEBKIT=1 or WIDTHS=360,430,1024.
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const {chromium, webkit} = createRequire(import.meta.url)("playwright-core");
const home = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || (process.platform==="darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "/usr/bin/google-chrome"),
  args:["--enable-unsafe-swiftshader"],
});
const errors=[];
const routes = {
  "gl1/engine":"engine4", "gl1/engine:1":"combustion", "gl1/papers":"certs", "gl1/poh":"pohtabs",
  "gl2/starting":"starter", "gl2/induct":"carbice", "gl2/mixture":"mixture",
  "gl2/oilcool":"enginegauges", "gl2/prop":"prop", "gl5/da":"densalt",
  "gl5/perf":"perf", "fl5/what":"slip", "fl9/forces":"steepturn",
  "gl8/charts":"wxchart", "gl8/outlook":"convoutlook", "gl13/asi":"asi",
  "gl13/vsi":"vsilag", "gl14/charts":"sectional", "gl14/lost":"chartread",
  "ap1/num":"compass", "ap3/hold":"holdmarks", "ap3/lahso":"lahso", "ap6/seg":"segcircle",
};

// Text rectangles can touch by a pixel at the font's ascenders or descenders.
function collisions(figure) {
  const hits = [];
  for (const stage of figure.querySelectorAll(".stage, .vstrip")) {
    const r = stage.getBoundingClientRect();
    const boxes = [];
    if (!r.width || !r.height) continue;
    for (const t of stage.querySelectorAll("svg text, .corner, .caption span")) {
      const text = t.textContent.trim(), b = t.getBoundingClientRect();
      if (!text || !b.width || !b.height) continue;
      let hidden = false;
      for(let e=t;e&&e!==figure;e=e.parentElement) {
        const style = getComputedStyle(e);
        if (style.display==="none" || style.visibility==="hidden" || +style.opacity<.1) { hidden=true; break; }
      }
      if (hidden) continue;
      if (b.left<r.left-2 || b.right>r.right+2 || b.top<r.top-2 || b.bottom>r.bottom+2)
        hits.push(text+" outside");
      for (const [name,c] of boxes) {
        const dx = Math.min(b.right,c.right)-Math.max(b.left,c.left);
        const dy = Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top);
        if(dx>1.65 && dy>1.65 && dx*dy>.1*Math.min(b.width*b.height,c.width*c.height))
          hits.push([text,name,Math.round(dx),Math.round(dy)]);
      }
      boxes.push([text,b]);
    }
  }
  return hits;
}

try {
  for (const width of (process.env.WIDTHS || "320,390,768,1366").split(",").map(Number)) {
    const height = width<=360 ? 640 : width<=500 ? 844 : width<=900 ? 1024 : 820;
    const touch = width<1000;
    const page = await browser.newPage({viewport:{width,height}, hasTouch:touch, isMobile:touch, reducedMotion:"reduce"});
    page.setDefaultTimeout(8500);
    page.on("pageerror",e=>errors.push([width,page.url(),e.message]));
    await page.addInitScript(()=>localStorage.setItem("sqs.access","1"));
    await page.goto(home+"/course");
    await page.evaluate(()=>document.fonts.ready);
    const act = async target => {
      await target.scrollIntoViewIfNeeded();
      if (touch) await target.tap(); else await target.click();
    };
    for (const [route,name] of Object.entries(routes)) {
      if (process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) continue;
      const [path,view]=route.split(":");
      await page.goto(home+"/lesson/"+path);
      if (view) await act(page.locator(".switch-lesson-view button").nth(+view));
      const fig = page.locator(`.sec [data-viz="${name}"]`).first();
      await fig.waitFor({state:"attached"});
      if (await fig.evaluate(e=>e!==document.querySelector(".sec [data-viz]"))) {
        const i = await page.locator(".sec [data-viz]").evaluateAll((els,id)=>els.findIndex(e=>e.dataset.viz===id),name);
        await act(page.locator(".switch-lesson-view button").nth(i));
      }
      await fig.locator(":scope > *").first().waitFor();
      await fig.evaluate(v=>v.scrollIntoView({block:"center"}));
      await page.waitForTimeout(200);
      const check = async () => {
        const issues = await fig.evaluate(collisions);
        if (issues.length) errors.push([width,route,issues]);
      };
      await check();
      const click = text => act(fig.getByRole("button",{name:text,exact:true}).first());
      const caption = () => fig.locator(".caption").first().innerText();
      const explain = () => fig.locator(".explain").first().innerText();
      const range = fig.locator('input[type="range"]').first();
      if (name==="wxchart") {
        const inspect = fig.getByRole("combobox",{name:"Inspect a chart feature"});
        const coord = ()=>fig.locator("svg text").evaluateAll(nodes=>
          nodes.filter(t=>["A","B","L"].includes(t.textContent)).map(t=>+t.getAttribute("x")));
        const [low,a,b]=await coord();
        assert.match(await explain(),/west of A/);
        assert.equal(await inspect.locator("option:enabled").count(),9);
        await act(fig.locator('[data-v="prog"]'));
        const [next,x,y]=await coord();
        assert.ok(next>low);
        assert.deepEqual([x,y],[a,b]);
        assert.match(await explain(),/between A and B/);
        assert.match(await fig.locator(".corner.tr").textContent(),/Day 2 · 00Z/);
        for (const k of await inspect.locator("option:enabled").evaluateAll(nodes=>nodes.map(n=>n.value))) {
          await inspect.selectOption(k);
          assert.equal((await inspect.locator("option:checked").textContent()),await fig.locator(".caption .big").textContent());
          assert.ok(await fig.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
          await check();
        }
        await click("Analysis");
        assert.equal(await inspect.inputValue(),"route");
        assert.match(await fig.locator(".corner.tr").textContent(),/Day 1 · 12Z/);
        await act(fig.locator('circle[data-feature="hi"]'));
        assert.match(await caption(),/High pressure/);
      }
      if (name==="asi") {
        assert.equal(await range.inputValue(),"90");
        const turn = () => fig.locator(".dial-arcs [data-pointer=speed]").first().getAttribute("transform");
        const needle = await turn();
        await click("10°");
        assert.match(await caption(),/Below the flap limit/i);
        await click("30°");
        assert.match(await caption(),/Above the flap limit/i);
        assert.equal(await turn(),needle);
        assert.equal(needle,"rotate(-30)");
        assert.equal(await fig.locator('.speed-index').getAttribute('transform'), 'rotate(-40)');
        assert.match(await fig.locator('.flap-state').innerText(),/85 KIAS/);
        assert.ok(await fig.locator('.flap-load.over-limit').count());
        assert.match(await explain(),/5 knots above/);
        await range.fill("85");
        assert.match(await caption(),/At the flap limit/i);
        assert.notEqual(await turn(),needle);
        await range.fill("165");
        assert.match(await caption(),/Beyond the red line/i);
        await act(fig.locator(".speed-guide summary"));
        await click("VA");
        assert.equal(await range.inputValue(),"105");
        assert.equal(await fig.locator('[aria-label="Compare flap settings"] button[aria-pressed="true"]').count(),0);
        await range.fill("90");
        assert.equal(await fig.getByRole("button",{name:"Up",exact:true}).getAttribute("aria-pressed"),"true");
        await fig.locator('.tap[aria-label^="White"]').press("Enter");
        assert.match(await caption(),/Flap range/i);
        assert.ok(await fig.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
      }
      if(name==="lahso") {
        assert.match(await caption(),/Unable/i);
        await click("Private pilot");
        assert.match(await explain(),/familiar with LAHSO/i);
        await range.fill("2500");
        assert.match(await caption(),/Evaluate/i);
        await range.fill("2800");
        assert.match(await caption(),/Unable/i);
        await check();
        await range.fill("4000");
        assert.match(await caption(),/Unable/i);
        await check();
      }
      if (name==="sectional") {
        await click("Nontowered airport");
        assert.match(await explain(),/122.8/);
        await click("Terminal area 1:250,000");
        assert.match(await caption(),/Nontowered airport/i);
        assert.match(await explain(),/122\.8/);
        assert.match(await fig.locator(".nav-detail").textContent(),/Cedar Flat/);
        await check();
        await click("Sectional 1:500,000");
      }
      if (name==="chartread") {
        await click("Find it");
        await act(fig.getByRole("button",{name:/^X21, blue disk/}));
        assert.match(await caption(),/First-try score 1/i);
        await check();
        for(let i=1;i<=12;i++) await click("Next ›");
        await act(fig.getByRole("button",{name:/^X34, magenta disk/}));
        assert.match(await explain(),/Yes · Cedar Flat/);
        assert.match(await explain(),/Pine Bluff also fits/);
        await check();
        await click("Divert");
        await click("Next ›");
        await click("Hilltop");
        assert.match(await explain(),/Best choice · Hilltop/);
        await click("Next ›");
        await act(fig.locator(".div-fields summary"));
        await click("Pine Bluff (X52)");
        assert.match(await explain(),/Best choice · Pine Bluff/);
        await click("Lost");
        await click("Show me");
        assert.match(await explain(),/radial/);
        await check();
      }
    }
    console.log(width,errors.filter(x=>x[0]===width));
    await page.close();
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
