// A direct reading and a completed session should fetch only the unit
// supplying the question, even with a second stop in a different unit.
import assert from "node:assert/strict";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";
import { PROMPTS } from "../data/lesson-prompts.js";
import { ANSWERS } from "../data/lesson-answers.js";

const origin = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
await diagramTest(async ({p, press}) => {
  const files = [];
  p.on("request", request => {
    const url = new URL(request.url());
    if (/^\/data\/(?:guide\/(?!index\.)|lesson-prompts\.|lesson-answers\.|activities\.)/.test(url.pathname))
      files.push(url);
  });
  const paths = () => files.map(url=>url.pathname);
  await p.goto(origin+"/lesson/gl3/load/");
  await press(p.locator(".study-ask .answer-toggle"));
  await p.locator(".study-answer").waitFor();
  assert.equal(await p.locator(".study-answer").textContent(), ANSWERS["gl3/load"]);
  assert.equal(await p.locator(".study-ask > div:first-child > p").textContent(), PROMPTS["gl3/load"][0]);
  const version = await p.locator('meta[name="build"]').getAttribute("content");
  assert.deepEqual(paths(), ["/data/guide/gl3.js"]);
  assert.equal(files[0].searchParams.get("v"), version);
  for (const key of ["gl3/drag","gl5/runway","gl3/load"]) {
    await navigateSchool(p,"/lesson/"+key);
    await p.locator(".study-answer").filter({hasText:ANSWERS[key]}).waitFor({state:"attached"});
  }
  assert.deepEqual(paths(), ["/data/guide/gl3.js","/data/guide/gl5.js"]);

  // Opening an active plan should not request any new model answers.
  files.length = 0;
  await navigateSchool(p,"/session");
  await p.locator(".session-hero .btn").waitFor();
  assert.deepEqual(paths(), []);
  await p.evaluate(async version => {
    const core = name => import("/js/core/"+name+".js?v="+version);
    const {S,save,lessonState} = await core("store");
    const {plan,pagesOf,cpMark} = await core("flow");
    const {today} = await core("util");
    const stops = ["gl1","gl3"].map(lid=>{
      const step = plan(lid,pagesOf(lid)).find(s=>s.kind==="cp");
      lessonState(lid).read = step.pages.slice();
      cpMark(lid,step.key,{done:1,n:step.size,ok:step.size});
      return {lid,key:step.key,end:step.pages.at(-1),minutes:step.minutes};
    });
    S().studySession = {day:today(),review:[],stops};
    save(true);
  }, version);
  await p.route("**/data/guide/gl1.js*", r=>r.abort(), {times:1});
  await navigateSchool(p,"/session");
  const recap = p.locator(".session-explain");
  await press(recap.locator("summary"));
  assert.equal(await recap.locator("h2").textContent(), PROMPTS["gl1/parts"][0]);
  assert.equal(await recap.locator("details p").textContent(), ANSWERS["gl1/parts"]);
  assert.equal(await recap.locator("a").getAttribute("href"), "/lesson/gl1/parts");
  assert.deepEqual(paths(), ["/data/guide/gl1.js","/data/guide/gl1.js"]);
  assert.equal(files[1].searchParams.get("retry"), "1");
  assert.equal(files[1].searchParams.get("v"), version);
}, {widths:"390"});
