// Run with node tests/knowledge-areas.mjs. The seed makes failures reproducible.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
globalThis.window = { addEventListener(){}, matchMedia(){ return {matches:false}; } };
const records = new Map();
globalThis.localStorage = {
  getItem: key => records.get(key) || null,
  setItem: (key,value) => records.set(key,value)
};
const v = readFileSync(new URL("../index.html",import.meta.url),"utf8").match(/name="build" content="([^"]+)"/)[1];
const load = path => import("../"+path+".js?v="+v);
const { QUESTIONS, LESSONS, secKey, ORDER } = await load("data/index");
const { SKILLS, APPLICATIONS } = await load("data/skills");
const { FIGS, figureName } = await load("data/figures");
const { loadLesson } = await load("js/views/lesson");
const { CASES } = await load("data/worked");
const { picture } = await load("js/viz/worked-art");
const { pagesOf, pageIds, nextStep } = await load("js/core/flow");
const { lessonDone, followingLesson, stageProgress } = await load("js/core/progress");
const { choiceOrder } = await load("js/views/quiz");
const { draw, plan, pools, studyRecs, recsHtml, KT } = await load("js/views/ktest");
const { S, importJSON, exportJSON, reset } = await load("js/core/store");
const { recordAttempt, PAR_TITLE, ktHistory } = await load("js/core/kthist");

const all = new Set(ORDER.flatMap(id => pagesOf(id).map(page => id+"/"+page.id)));
const { parseSrc, lessonReading, pohLocator } = await load("js/core/reading");
const { transfers } = await load("data/transfer");
const { SCEN } = await load("data/scenarios");
const cited = Object.values(QUESTIONS);
for (const [unit,items] of Object.entries(SCEN)) for (const item of items) {
  cited.push({ id:unit+"/"+item.id, src:item.src });
}
for (const id of ORDER) {
  const { reasoning } = await load("data/text/"+id);
  const { situations } = await load("data/application/"+id);
  for(const [key,row] of Object.entries(situations))cited.push({id:"situation/"+key,src:row[2]||QUESTIONS[key]?.src});
  for (const src of LESSONS[id].refs||[]) cited.push({id,src});
  for (const [key,row] of Object.entries(reasoning||{})) {
    cited.push({id:id+"/"+key,src:row.source});
    for(const [name,focus] of Object.entries(row.topics||{}))
      cited.push({id:id+"/"+key+"/"+name,src:focus.source});
  }
  for(const page of (await loadLesson(id)).sections) {
    const section = id + "/" + page.id;
    const tag = page.label.split(" · ").slice(1).join(" · ");
    if(tag)cited.push({id:section,src:tag});
    const prose = [page.first?.text,page.body,page.body2].join(" ");
    for(const m of prose.matchAll(/<span class="src">([^<]+)<\/span>/g))cited.push({id:section,src:m[1]});
  }
}
for (const [id,row] of Object.entries(transfers)) cited.push({id:"transfer/"+id,src:row[4]||QUESTIONS[id]?.src});
for (const it of cited) {
  assert.doesNotMatch(it.src,/\x60/,it.id+" stray formatting in source");
  const refs = parseSrc(it.src);
  assert.ok(refs.length,it.id+" missing source "+it.src);
  for (const r of refs) {
    assert.ok(r.title && r.chapter, it.src);
    if (r.book==="POH") continue;
    if(r.id==="breathing") {
      assert.equal(r.url,"https://www.anzcor.org/home/first-aid/guideline-9-2-8-first-aid-management-of-rapid-breathing-including-panic-attack");
    } else if (r.id==="saib-1021") {
      assert.equal(r.url,"https://ad.easa.europa.eu/blob/SIB_201109_Pilot_Response_to_Propeller_Overspeed.pdf/SIB_2011-09_1#page=2");
    } else if (r.id==="aah3") {
      assert.equal(r.url,"https://www.govinfo.gov/content/pkg/GOVPUB-TD4-PURL-gpo46261/pdf/GOVPUB-TD4-PURL-gpo46261.pdf#page=25");
    } else if (r.book==="Garmin") {
      assert.match(r.id,/^garmin-nav-iii-(1|3|6|19)$/);
      assert.equal(Number(r.url.split("#page=")[1]),62+Number(r.id.split("-").at(-1)));
      assert.match(r.url,/^https:\/\/static\.garmincdn\.com\/pumac\/G1000%3ACessnaNavIII_CockpitReferenceGuide_.*\.pdf#page=(?:63|65|68|81)$/);
    } else assert.match(r.url,/^https:\/\/(?:www\.(?:faa|ecfr|fda|cdc|weather|ntsb|osha)|www\.wpc\.ncep\.noaa|aviationweather|asrs\.arc\.nasa|www1\.grc\.nasa|www\.noaa|drs\.faa)\.gov\//,it.src);
  }
  assert.equal(new Set(refs.map(r=>r.id)).size,refs.length);
}
// Keep the instructor's chapter examples aligned with what a learner sees.
const audit=readFileSync(new URL("../PHAK_AUDIT.md",import.meta.url),"utf8");
const chapters=audit.split(/^### (?:Chapter \d+|Appendix [ABC]) · /m).slice(1);
assert.equal(chapters.length,20,"17 PHAK chapters and three appendices");
for (const chapter of chapters) {
  const entry=chapter.match(/^\*\*Practice\*\* · \x60([^\x60]+)\x60 · (.+)$/m);
  assert.ok(entry,"Missing practice example in "+chapter.split("\n")[0]);
  const [,id,text]=entry;
  assert.equal(QUESTIONS[id]?.q,text,"Refresh "+id+" in PHAK_AUDIT.md");
  assert.ok(chapter.includes("`"+secKey(QUESTIONS[id])+"`"),"Include the page for "+id);
  for (const [,page] of chapter.matchAll(/\x60([a-z]+\d+\/[a-z0-9-]+)\x60/g))
    assert.ok(all.has(page),"Update the reading "+page+" in PHAK_AUDIT.md");
}
const sourceIDs = tag => parseSrc(tag).map(r=>r.id);
// The original VOR scale in the IFH has a published correction. Keep the
// errata beside the chapter whenever a student reviews this particular dot scale.
const vorRefs = parseSrc(QUESTIONS["gl14-30"].src);
assert.deepEqual(vorRefs.map(r=>r.id),["phak16","ifh9","ifh-errata"]);
assert.match(vorRefs[1].url,/#page=244$/);
assert.match(vorRefs[2].url,/ifh_errata\.pdf#page=1$/);
assert.deepEqual(sourceIDs(QUESTIONS["gl14c-28"].src),["ifh5"]);
assert.deepEqual(sourceIDs("§§91.205, 91.213"),["cfr91.205","cfr91.213"]);
assert.deepEqual(sourceIDs("14 CFR 61.23(c)(3) · 61.89(d) · Part 68"),["cfr61.23","cfr61.89","cfr68"]);
assert.deepEqual(sourceIDs("14 CFR 43.3, 43.7 · Part 43 App. A(c)"),["cfr43.3","cfr43.7","cfr43-appA"]);
assert.deepEqual(sourceIDs("47 CFR 87.18(b), 87.89(d)(4) · FCC, Aircraft Stations"),["cfr47-87.18","cfr47-87.89"]);
assert.deepEqual(sourceIDs("AIM 2-3-5 · 4-3-18"),["aim2-3","aim4-3"]);
assert.deepEqual(sourceIDs("PHAK Ch 11 · Appendix A · POH 5"),["phak11","phak-app-A","poh"]);
assert.deepEqual(sourceIDs("PHAK Ch 1, 3; Glossary"),["phak1","phak3","phak-glossary"]);
assert.deepEqual(sourceIDs("PHAK Appendix C · AIM 2-3"),["phak-app-C","aim2-3"]);
assert.deepEqual(parseSrc("C172S POH Fig 2-1, 2-2; Sec 4")[0].secs,[2,4]);
assert.deepEqual(sourceIDs("C172S POH § 7"),["poh"]);
assert.deepEqual(parseSrc("C172S POH 7 · C172S NAV III POH 2, 7")[0].secs,[2,7]);
assert.deepEqual(parseSrc("C172S POH 1, Fig 2-2, Sec 5")[0].secs,[1,2,5]);
assert.deepEqual(parseSrc("C172S POH · Performance specifications, §§4, 5")[0].secs,[4,5]);
assert.deepEqual(parseSrc("POH 1 · PHAK Fig 5-3").find(r=>r.book==="POH").secs,[1]);
assert.equal(pohLocator([7,1,7]),"Check your POH · §§ 1, 7");
assert.deepEqual(sourceIDs("FAA-CT-8080-2H Figures 32 and 33"),["supplement-32","supplement-33"]);
assert.deepEqual(sourceIDs("FAA Guide for Aviation Medical Examiners · Do Not Issue"),["ame-dni"]);
assert.deepEqual(parseSrc("C172S 172SIMAUS-03 §4")[0].secs,[4]);
assert.deepEqual(parseSrc("AWH 10, 19, 22").map(r=>r.url.split("#")[1]),["page=116","page=233","page=256"]);
assert.equal(parseSrc("AWH 20")[0].title,"Icing");
assert.match(parseSrc("NWS SCN 26-85")[0].url,/scn26-85_Convective_SIGMET_Changes\.pdf$/);
assert.match(parseSrc("NWS SCN 26-103")[0].url,/scn26-103_Termination_of_SIGWX_LLFP\.pdf$/);
assert.ok(parseSrc("FAA-CT-8080-2H Fig 34")[0].url.endsWith("#page="+FIGS[34].p));
assert.ok(parseSrc("FAA Figure 15 · AWH 27").some(r=>r.url.endsWith("#page=49")));
assert.ok(parseSrc("NWSI 10-813 B2.9.3")[0].url.endsWith("#page=25"));
assert.ok(parseSrc("NWSI 10-813 App B §2.9.4")[0].url.endsWith("#page=26"));
assert.ok(parseSrc(QUESTIONS["gl8-27"].src).some(r=>r.url?.endsWith("pd01008011curr.pdf#page=9")));
assert.ok(parseSrc(QUESTIONS["gl16m-01"].src).some(r=>r.book==="Garmin"&&r.url.endsWith("#page=81")));
assert.ok(parseSrc(QUESTIONS["gl17t-07"].src).some(r=>r.url?.endsWith("Altitude-Induced_Decompression_Sickness.pdf")));
assert.ok(lessonReading("fl11").main.some(row=>row.id==="ifh7"));
assert.ok(parseSrc("FAA-H-8083-15B ch 7")[0].url.endsWith("#page=162"));
assert.deepEqual(parseSrc("AWH 24, 27").map(r=>r.url.split("#")[1]),["page=285","page=402"]);
assert.deepEqual(parseSrc("14 CFR 91.7(b), 91.403(a) · 49 CFR 830.5").map(r=>r.url.split("/current/")[1]),
  ["title-14/section-91.7","title-14/section-91.403","title-49/section-830.5"]);
const { ACS_TASKS, ACS_EL } = await load("data/acs");
const { FOCUS } = await load("data/acs-focus");
const { EP, TP } = await load("data/acspages");
const { lookup, taskKeys, pageName } = await load("js/core/acs-index");
const topics = Object.values(FOCUS).flat();
const official = JSON.parse(readFileSync(new URL("./fixtures/acs-6c.json",import.meta.url),"utf8")).codes;
assert.deepEqual(official.filter(c=>/\.[KR]\d/.test(c)).sort(),[...topics.map(t=>t.code),...Object.keys(ACS_EL)].sort());
assert.equal(topics.length,168);
assert.equal(new Set(topics.map(t=>t.code)).size,topics.length);
assert.equal(lookup().byTask.size,45);
assert.equal(Object.keys(ACS_EL).length,391);
for (const [k,els] of Object.entries(FOCUS)) {
  assert.ok(ACS_EL[k] && els.every(e=>e.code.slice(0,-1)===k),k);
}
for (const [code,pages] of [
  ...Object.keys(ACS_TASKS).map(code=>[code,TP[code]]),
  ...Object.keys(ACS_EL).map(code=>[code,EP[code]]),
  ...topics.map(row=>[row.code,row.pages])
]) {
  const result = lookup(code.toLowerCase());
  assert.equal(result.hits[0].code,code);
  assert.ok(pages?.length && pages.every(key=>all.has(key) && pageName(key).length),code);
  assert.deepEqual(result.hits[0].pages,pages);
}
assert.deepEqual(lookup("I.C.K2A, PA.I.C.K2a PA.VII.C.K3").hits.map(r=>r.code),["PA.I.C.K2a","PA.VII.C.K3"]);
assert.equal(lookup("PA.I.G.K1f").hits[0].pages[0],"gl2/elec");
assert.deepEqual(lookup("PA.I.G.K1k PA.VIII.E.K1a PA.III.A.R3 PA.I.C.K222").hits,[]);
assert.ok(lookup("airworthiness").byTask.has("PA.I.B"));
assert.ok(lookup("wind shear").byTask.has("PA.I.C"));
assert.deepEqual(taskKeys(["PA.I.B.R2","PA.I.B.K1a","PA.II.D"]),["PA.I.B","PA.II.D"]);
const { rollPlan, headingText } = await load("js/viz/rollout");
for (const [dir,target,kt,lead] of [[1,10,80,6],[-1,350,120,9]]) {
  for (let i=0;i<=16;i++) {
    const plan = rollPlan({dir,target,kt},i);
    const before = plan.at(0);
    assert.ok(Math.abs(before.heading-target+dir*i)<.0001);
    assert.ok(before.bank*dir > 0);
    let prev = before;
    for (let n=1;n<=100;n++) {
      const cur = plan.at(n*plan.duration/100);
      assert.ok((cur.heading-prev.heading)*dir>0 && Math.abs(cur.bank) < Math.abs(prev.bank));
      prev = cur;
    }
    assert.ok(Math.abs(prev.bank)<1e-7);
    assert.equal(Math.round(prev.swept),lead);
    assert.equal(headingText(prev.heading)===headingText(target),i===lead);
  }
}
assert.deepEqual([0,359.75,-.7,361].map(headingText),["360°","360°","359°","001°"]);
assert.equal(SKILLS.length,13);
assert.equal(new Set(Object.values(FIGS).map(figureName)).size,Object.keys(FIGS).length);
assert.deepEqual(Object.keys(APPLICATIONS).sort(),SKILLS.map(s => s.id).sort());
const examples = [];
for (const id of ORDER) {
  for (const page of (await loadLesson(id)).sections) {
    for (const view of [page.viz].flat()) {
      if (view?.type !== "worked") continue;
      assert.equal(view.opts.example,id+"/"+page.id);
      examples.push(view.opts.example);
    }
  }
}
assert.deepEqual(examples.sort(),Object.keys(CASES).sort());
for (const [dest,title] of Object.values(APPLICATIONS)) {
  assert.ok(title);
  const [route,id,page,kind,i] = dest.split("/");
  if (route === "figures") assert.ok(FIGS[id],dest);
  else {
    assert.equal(route,"lesson");
    assert.equal(kind,"example");
    assert.ok(CASES[id+"/"+page]?.states[i-1],dest);
  }
}
assert.equal(new Set(SKILLS.map(s => s.id)).size,13);
for (const skill of SKILLS) {
  assert.ok(skill.task && skill.steps.length >= 2,skill.id);
  for (const [key,goal] of skill.steps) {
    assert.ok(all.has(key) && goal,key);
    assert.ok(pageIds(...key.split("/")).length, key+" questions");
  }
}
let drawings = 0;
for (const [key, item] of Object.entries(CASES)) {
  assert.ok(all.has(key),key);
  assert.match(item.source[1],/^https:\/\//);
  const states = new Set();
  item.states.forEach((s,i) => {
    assert.ok(s.label && s.cue && s.ask && s.why && s.alt, key);
    const art = picture(item.art,i,s);
    assert.match(art,/<svg role="img" aria-label="[^"]+"/);
    assert.doesNotMatch(art,/NaN|undefined|Infinity/);
    const after = picture(item.art,i,s,true);
    assert.ok(s.afterAlt && s.afterAlt !== s.alt, key+" needs a description of the revealed evidence");
    assert.doesNotMatch(after,/NaN|undefined|Infinity/,key);
    assert.notEqual(after.slice(after.indexOf(">")),art.slice(art.indexOf(">")),key+" missing visual change");
    states.add(art);
    drawings++;
  });
  assert.ok(states.size >= 2 && states.size === item.states.length,key);
}

const pages = id => pagesOf(id).map(p => p.id);
const one = pages("gl1");
const history = S().lessons;
history.gl1 = { total: 2, fin:1, at:"wrap", read:[one[0],one[0],"retired",one.at(-1)] };
assert.equal(lessonDone("gl1"),false);
assert.equal(nextStep().nRead,2);
assert.equal(nextStep().href,"/lesson/gl1/1");
history.gl1 = { total:one.length, read:one };
assert.equal(nextStep().lid,ORDER[1]);
for (const [i,id] of ORDER.entries()) {
  history[id] = { total:pages(id).length, read:pages(id) };
  assert.equal(followingLesson(id), ORDER[i+1] || null,id);
}
assert.equal(nextStep().kind,"complete");
assert.equal(stageProgress().lessonsDone,ORDER.length);
assert.equal(stageProgress().lessonsTotal,ORDER.length);
reset();

// Some four-choice items deliberately balance two pairs of numbers. The
// exam drops a distractor, so either pair may become the repeated value.
// Each possible order must occur equally often. Always keeping the same two
// distractors would give away answers even if A, B and C looked balanced.
// Exercise each Fisher–Yates draw once for both bank sizes. Indexes alone
// should determine selection, so check every possible answer position, too.
function draws(sizes) {
  if (!sizes.length) return [[]];
  const [size,...rest] = sizes;
  const tails = draws(rest);
  return Array.from({length:size}, (_,slot) =>
    tails.map(tail => [(slot + 0.5)/size, ...tail])).flat();
}
const original = Math.random;
try {
  for (const c of [["10C","11L","12R"],["10C","11L","10L","11C"]]) {
    for (let a=0; a<c.length; a++) {
      const count = new Map();
      for (const values of draws(c.length===4 ? [3,2,3,2] : [2,3,2])) {
        let i = 0;
        Math.random = () => values[i++];
        const order = choiceOrder({c,a},3);
        assert.equal(i,values.length);
        assert.equal(new Set(order).size,3);
        assert.ok(order.includes(a) && order.every(k=>c[k]));
        const key = order.join(",");
        count.set(key,(count.get(key)||0)+1);
      }
      assert.equal(count.size,6*(c.length===4 ? 3 : 1));
      assert.equal(new Set(count.values()).size,1,"unequal distractor sets or answer positions");
    }
  }
} finally { Math.random = original; }

let seed = 16364;
Math.random = () => (seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296;
const choices = Object.values(QUESTIONS).filter(q => Array.isArray(q.c) && !q.type);
const positions = [0,0,0];
for (const q of choices) {
  const full = choiceOrder(q).sort((a,b)=>a-b);
  assert.deepEqual(full,q.c.map((_,i)=>i),q.id);
  assert.ok(!q.c.some(answer => /\b(?:all|none) of (?:the )?(?:above|these)\b|\bboth [ABC] and [ABC]\b/i.test(answer)),q.id);
  const reduced = choiceOrder(q,3);
  assert.equal(new Set(reduced).size,3);
  assert.ok(reduced.includes(q.a) && reduced.every(i=>q.c[i]),q.id);
  positions[reduced.indexOf(q.a)]++;
}
assert.ok(positions.every(n => n/choices.length > .28 && n/choices.length < .38));
const p = pools(true);
const target = plan(p);
const required = [
  ...SKILLS.map(s=>s.steps.map(([key])=>key)),
  ["gl8/metar","gl8/taf","gl8/fb","gl8/pirep"],
  ["gl10/wx","gl10/classes","gl10/chart","gl10/eg"],
  ["gl17/sd","gl17/hyp","gl17/opt","gl17/dcs","gl17/alc"]
];
const before = exportJSON();
let minPages = Infinity, minFigures = Infinity;
for (let turn = 0; turn < 250; turn++) {
  const {queue,byArea} = draw(p,target);
  assert.equal(queue.length,KT.n);
  assert.equal(new Set(queue).size,KT.n);
  const qs = queue.map(id=>QUESTIONS[id]);
  assert.equal(new Set(qs.map(q=>q.q.toLowerCase().trim())).size,KT.n);
  const keys = new Set(qs.map(q=>secKey(q)));
  for (const route of required) assert.ok(route.some(k=>keys.has(k)),route.join(", "));
  for (const [area,n] of Object.entries(target)) assert.equal(queue.filter(id=>byArea[id]===area).length,n);
  minPages = Math.min(minPages,keys.size);
  minFigures = Math.min(minFigures,qs.filter(q=>q.fig).length);
  const rec = studyRecs(queue,{[queue[0]]:false,[queue[1]]:true});
  assert.equal(rec.miss,1);
  assert.equal(rec.recs[0].href,"/lesson/"+secKey(qs[0]));
}
Math.random = original;
assert.ok(minPages>=52 && minFigures>=8);
assert.deepEqual(JSON.parse(exportJSON()).state,JSON.parse(before).state);
// Stopping early with no misses says nothing about the rest of the test.
const partial = choices.slice(0,KT.n).map(q=>q.id);
assert.equal(recsHtml(studyRecs(partial,{})),"");
const correctOnly = recsHtml(studyRecs(partial,{[partial[0]]:true}));
assert.match(correctOnly,/correctly answered 1 question from pages you haven’t finished/);
assert.doesNotMatch(correctOnly,/Recommended study|Nothing stood out/);
assert.match(recsHtml(studyRecs(partial,{[partial[0]]:false})),/Recommended study/);
const preview = { total:60, correct:0, answered:0, score:0, missed:[] };
recordAttempt(preview,PAR_TITLE);
assert.equal(ktHistory().length,0);
recordAttempt({...preview, answered:1, missed:[choices[0].id]},PAR_TITLE);
assert.equal(ktHistory().length,1);
const backup = exportJSON();
reset();
assert.equal(ktHistory().length,0);
importJSON(backup);
assert.deepEqual(ktHistory()[0].missed,[choices[0].id]);
console.log(SKILLS.length,"subject routes,",cited.length,"source labels,",Object.keys(CASES).length,"worked comparisons,",drawings,"illustrations with reveals,",choices.length,"questions with choices, 250 practice tests. Minimum distinct pages",minPages,"and figures",minFigures);
