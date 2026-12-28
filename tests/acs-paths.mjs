// Run with node tests/acs-paths.mjs. Check the readings a student reaches,
// including supplemental pages, independently of the generated topic index.
import assert from "node:assert/strict";
import { coursePaths } from "../tools/course-paths.mjs";
import { EARLY } from "../data/acs-routes-early.js";
import { LATE } from "../data/acs-routes-late.js";
import { FOCUS } from "../data/acs-focus.js";

globalThis.window = {addEventListener(){},matchMedia(){return {matches:false}}};
globalThis.localStorage = {getItem:()=>null,setItem(){}};
const { loadLesson } = await import("../js/views/lesson.js");
const paths = await coursePaths();
const routes = {...EARLY,...LATE};
const topics = Object.values(FOCUS).flat();
const lessons = new Map(), readings = new Map();

async function check(code, keys, session) {
  assert.ok(paths.has("/acs/"+code),code);
  assert.equal(new Set(keys).size,keys.length,code);
  const passages = [];
  for(const key of keys) {
    const path = "/lesson/"+key;
    assert.ok(paths.has(path),path);
    if(session) assert.ok(paths.has(path+"/task/"+code),code+" "+key);
    const [id,section] = key.split("/");
    if(!lessons.has(id)) lessons.set(id,await loadLesson(id));
    const page = lessons.get(id).sections.find(s=>s.id===section);
    assert.ok(page?.title,code+" "+key);
    passages.push(page.first?.text,page.body,page.body2);
  }
  readings.set(code,passages.join(" ").replace(/<[^>]*>/g,"").replace(/\s+/g," "));
}
for(const [code,keys] of Object.entries(routes)) await check(code,keys,true);
for(const {code,pages} of topics) await check(code,pages,false);

// A valid link can still point at the wrong lesson. Check for the concepts
// required to work each example, without tying them to a particular page ID.
const concepts = {
  "PA.I.A": [/civil twilight/i,/hour after sunset/i],
  "PA.I.C.K3i": [/supercooled/i,/freezing level/i],
  "PA.I.D.K3a": [/descent/i,/groundspeed/i],
  "PA.I.G.K1g": [/\bGPS\b/,/autopilot/i,/servos?/i],
  "PA.I.H.K1f": [/carbon monoxide/i,/fresh air/i,/medical/i],
  "PA.II.C": [/starter/i,/discharge/i],
  "PA.II.F": [/magneto/i,/150 RPM/i,/175 RPM/i],
  "PA.IV.N": [/bounce/i,/pitch/i],
  "PA.VI.A.K4b": [/magnetic course/i,/heading/i],
  "PA.VI.B": [/mode S\b/i,/address/i],
  "PA.VI.C": [/ridge/i,/fuel/i],
  "PA.VIII.A.K1a": [/altimeter setting/i],
  "PA.VIII.B.K1c": [/pitot/i,/static pressure/i],
  "PA.VIII.C.K1a": [/\blag\b/i],
  "PA.VIII.D.K1c": [/turn coordinator/i,/turn rate/i],
  "PA.VIII.F": [/mayday/i,/VFR pilot/i],
  "PA.IX.B.K2b": [/minimum sink/i,/best glide/i],
  "PA.IX.C.K2e": [/gear/i,/flaps?/i],
  "PA.IX.C.K2f": [/electric trim/i],
  "PA.IX.D": [/extinguisher/i,/shelter/i,/hypothermia/i],
  "PA.IX.D.K3b": [/mountain/i,/shelter/i],
  "PA.IX.D.K3c": [/life vest|flotation/i],
  "PA.XII.A": [/post-?flight/i,/passenger/i]
};
for(const [code,terms] of Object.entries(concepts)) {
  for(const term of terms) assert.ok(term.test(readings.get(code)),code+" needs a reading on "+term);
}
console.log(Object.keys(routes).length+" task paths, "+topics.length+" lettered topics and "+Object.keys(concepts).length+" targeted reading checks passed.");
