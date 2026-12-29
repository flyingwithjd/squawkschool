// Verify the public routes, preloads and reader use exactly the edited cues.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { Script } from "node:vm";
import { withInitialModules } from "../tools/page-start.mjs";
import { coursePaths } from "../tools/course-paths.mjs";
import { LESSONS } from "../data/catalog.js";
import { loadGuide } from "../data/guide/index.js";
import { PROMPTS } from "../data/lesson-prompts.js";
import { ANSWERS } from "../data/lesson-answers.js";
import { ACTIVITIES, OPENERS } from "../data/activities.js";

const ids = Object.keys(LESSONS);
const paths = await coursePaths();
const units = new Set([...paths].filter(p=>p.startsWith("/lesson/")).map(p=>p.split("/")[2]));
assert.deepEqual(units, new Set(ids));
const dir = new URL("../data/guide/", import.meta.url);
assert.deepEqual(readdirSync(dir).filter(f=>f.endsWith(".js")).sort(), ["index",...ids].map(id=>id+".js").sort());

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
function preloads(pathname) {
  const path = pathname.replace(/\/$/,"") || "/";
  const page = paths.has(path) ? withInitialModules(html, path) : html;
  const code = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes("modulepreload"))[1];
  const links = [];
  new Script(code).runInNewContext({location:{pathname},window:{},document:{
    documentElement:{classList:{contains:()=>false}},readyState:"loading",addEventListener(){},
    querySelector:()=>({content:"abc123"}), createElement:()=>({}), head:{append:link=>links.push(link.href)}
  }});
  return links.filter(url=>/^\/data\/(?:guide\/|lesson-prompts\.|lesson-answers\.|activities\.)/.test(url));
}
const maps = {PROMPTS, ANSWERS, ACTIVITIES, OPENERS};
const merged = {PROMPTS:{}, ANSWERS:{}, ACTIVITIES:{}, OPENERS:{}};
for (const id of ids) {
  assert.deepEqual(preloads("/lesson/"+id+"/"), ["/data/guide/index.js?v=abc123", "/data/guide/"+id+".js?v=abc123"]);
  const guide = await loadGuide(id);
  assert.deepEqual(Object.keys(guide).sort(), Object.keys(maps).sort());
  for (const name of Object.keys(maps)) {
    for (const key of Object.keys(guide[name])) assert.ok(key.startsWith(id+"/"), key);
    Object.assign(merged[name], guide[name]);
  }
}
assert.deepEqual(merged, maps);
for (const id of ["","gl999","constructor","__proto__","index","%2e%2e","../text/gl1"]) {
  assert.deepEqual(preloads("/lesson/"+id+"/"), []);
  assert.throws(()=>loadGuide(id), /Unknown lesson/);
}
assert.deepEqual(preloads("/session/"), ["/data/guide/index.js?v=abc123"]);
console.log(ids.length, "lesson guides match all prompts, answers, activities and openers.");
