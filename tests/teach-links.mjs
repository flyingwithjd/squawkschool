// Share a diagram from an instructor’s view, then from the student's notes.
// Opening a teacher link never advances the class or changes a saved tab.
import assert from "node:assert/strict";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";
const base=new URL(process.env.BASE||"http://127.0.0.1:8765").origin;
await diagramTest(async({p,open,press})=>{
  await p.addInitScript(()=>Object.defineProperty(navigator,"clipboard",{value:{writeText:async link=>{window.copied=link;}}}));
  const tab=i=>p.locator(".switch-lesson-view button").nth(i);
  const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("ppg.v1"))?.lessons?.gl10 ?? {});
  const url=()=>new URL(p.url()).pathname.replace(/\/$/,"");
  await open("gl10/overview/view/2",".shelf-flight");
  await navigateSchool(p, "/teach/gl10/overview/1/D");
  await p.locator('.as3d .chip.on[data-v="D"]').waitFor();
  // Leaving the lesson saves its scroll position and in-progress controls.
  const saved=await read();
  assert.equal(saved.views.overview.tab,1);
  const links=p.locator(".teach-links"), follow=links.locator("a").first();
  assert.equal(await follow.getAttribute("href"),"/lesson/gl10/overview/view/1/D");
  await press(tab(1));
  assert.equal(url(),"/teach/gl10/overview/2");
  await press(links.locator("button"));
  assert.equal(await p.evaluate(()=>window.copied),base+url());
  assert.equal(await follow.getAttribute("href"),"/lesson/gl10/overview/view/2");
  await press(tab(0));
  assert.equal(url(),"/teach/gl10/overview");
  assert.deepEqual(await read(),saved);
  await press(follow);
  await p.locator(".study-flow .as3d").waitFor();
  assert.equal(await tab(0).getAttribute("aria-pressed"),"true");
  await p.goBack();
  await links.waitFor();
  assert.equal(url(),"/teach/gl10/overview");
  await navigateSchool(p, "/lesson/gl3/stab/view/2");
  await p.locator('.page-visual[data-pane="2"]').waitFor();
  await press(p.locator(".page-note"));
  await press(p.getByRole("button",{name:"Copy link"}));
  assert.equal(await p.evaluate(()=>window.copied),base+url());
  assert.deepEqual((await read()).read,[]);
  await navigateSchool(p, "/lesson/gl3/stab/view/1");
  await p.locator('.page-visual[data-pane="1"]').waitFor();
});
