import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {diagramTest} from "./viz-driver.mjs";

const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
const source=file=>readFileSync(new URL("../"+file,import.meta.url),"utf8");
const originals=[source("assets/brand/squawk-mark.svg"),source("landing/index.html")];

await diagramTest(async({p})=>{
  // A fresh page skips the driver's per-page access flag.
  const gate=await p.context().newPage();
  await gate.goto(base+"/");
  assert.ok(await gate.locator('html.locked .gate-mark use[href="#squawk"]').isVisible());
  // Hiding the zero-size SVG drops the mask between the beak and body.
  const marks=gate.locator("#school-marks");
  assert.notEqual(await marks.evaluate(el=>getComputedStyle(el).display),"none");
  const [shared,asset,landing]=await marks.locator("symbol#squawk").evaluate((symbol,[svg,html])=>{
    const parse=text=>new DOMParser().parseFromString(text,"text/html");
    return [symbol,parse(svg).querySelector("svg"),parse(html).querySelector("symbol#squawk")].map(el=>[
      el.getAttribute("viewBox"),
      el.innerHTML.trim().replace(/>\s+</g,"><").replaceAll(el.querySelector("mask").id,"gap")
    ]);
  },originals);
  assert.deepEqual(shared,asset,"Yoke artwork differs from the standalone logo");
  assert.deepEqual(shared,landing,"Yoke artwork differs from the landing template");
  await gate.close();
},{widths:"320,1366"});
