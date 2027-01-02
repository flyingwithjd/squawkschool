// Offline checks on the same resolved references used by the course and
// instructor build. Run with node tests/source-links.mjs after the catalog.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { regulationUrl, studyManualLinks } from "../data/source-links.js";
import { citationLinks, inlineCitations, pagePublications, parseSrc, sourceDetails } from "../js/core/publications.js";

globalThis.window={addEventListener(){},matchMedia(){return {matches:false}}};
globalThis.localStorage={getItem(){return null},setItem(){}};
const { ORDER, QUESTIONS, LESSONS }=await import("../data/index.js");
const { SCEN }=await import("../data/scenarios.js");
const { CASE_SOURCES }=await import("../data/references.js");
const { CASES }=await import("../data/worked.js");
const { transfers }=await import("../data/transfer.js");
const { loadDictionary }=await import("../js/core/dictionary.js");
const { loadLesson, pageCases }=await import("../js/views/lesson.js");
const weather="https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-91/subpart-B/subject-group-ECFR4d5279ba676bedc/section-91.155";
const authorities=new Set([
  "www.faa.gov","drs.faa.gov","ad.easa.europa.eu","www.ecfr.gov","www.ntsb.gov","data.ntsb.gov","www.tsa.gov",
  "www.noaa.gov","www.weather.gov","www.wpc.ncep.noaa.gov","aviationweather.gov",
  "asrs.arc.nasa.gov","www1.grc.nasa.gov","www.osha.gov","www.cdc.gov","www.fda.gov",
  // Aircraft documentation, Flight Service and specialist first-aid guidance.
  "static.garmincdn.com","static.garmin.com","support.garmin.com","cirrusaircraft.com",
  "www.flykentucky.com","oregonstateflyingclub.org","www.mfu-pilotenclub.at","motor.uppsalaflygklubb.se",
  "www.1800wxbrief.com","www.anzcor.org",
  // Archived FAA handbooks.
  "www.govinfo.gov"
]);
const destinations=new Set();
const labels=new Set();
function destination(key,href) {
  assert.match(href,/^https:\/\//,key);
  assert.doesNotMatch(href,/undefined|NaN|[\s<>]/,key);
  const url=new URL(href);
  assert.ok(authorities.has(url.hostname),key+" · review the authority for "+href);
  assert.ok(!url.username && !url.password && !url.port,key);
  if(url.hostname==="www.ecfr.gov")assert.match(url.pathname,/^\/current\/title-(?:14|47|49)(?:\/|$)/,key);
  destinations.add(href);
}
function check(key,tag){
  const text=tag?.replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").trim();
  if(!text||labels.has(text))return;
  labels.add(text);
  const refs=citationLinks(text);
  assert.ok(refs.some(r=>r.url),key+" · "+text);
  for(const r of refs){
    if(r.book==="POH")continue;
    destination(key,r.url);
    if(r.book==="CFR")assert.equal(new URL(r.url).hostname,"www.ecfr.gov",text);
    if(["PHAK","AIM","AFH","IFH","AWH","ACS"].includes(r.book))
      assert.equal(new URL(r.url).hostname,"www.faa.gov",text);
  }
  if(/\b91\.155\b/.test(text))assert.ok(refs.some(r=>r.url===weather),text);
  if(/\b172S(IM|PH)/i.test(text))assert.ok(refs.some(r=>r.book==="Cessna"),key+" · "+text);
}
for(const [id,q] of Object.entries(QUESTIONS)){
  check(id,q.src);
  if(/\b(?:C?172S\w*|POH)\b/i.test(q.src)){
    assert.ok(!citationLinks(q.src).some(r=>r.chapter?.includes("How to use your flight manual")),
      id+" · supply a source for the answer, beyond the handbook guide");
  }
}
for(const [id,v] of Object.entries(transfers))check(id,v[4]||QUESTIONS[id]?.src);
for(const [id,states] of Object.entries(SCEN)){
  assert.deepEqual(CASE_SOURCES[id],[...new Set(states.map(s=>s.src))],id+" · rebuild the catalog");
  for(const s of states)check(id,s.src);
}
for(const [key,item] of Object.entries(CASES)){
  for(const s of item.states)destination(key,(s.source||item.source)[1]);
}
const glossary=await loadDictionary();
for(const [key,entry] of glossary){
  check("glossary/"+key,entry.src);
  assert.match(sourceDetails(entry.src),/<a href="https:\/\/[^"]+" target="_blank" rel="noopener"/,key);
}
const pages=new Map();
for(const id of ORDER){
  for(const tag of LESSONS[id].refs||[])check(id,tag);
  const lesson=await loadLesson(id);
  const { comparisons, situations }=await import("../data/application/"+id+".js");
  for(const [qid,row] of Object.entries(comparisons))check(qid,row[4]||QUESTIONS[qid]?.src);
  for(const [qid,row] of Object.entries(situations))check(qid,row[2]||QUESTIONS[qid]?.src);
  for(const r of Object.values(lesson.reasoning||{})){
    check(id,r.source);
    for(const t of Object.values(r.topics||{}))check(id,t.source||r.source);
  }
  for(const s of lesson.sections){
    const key=id+"/"+s.id;
    const {refs,tag}=pagePublications(s,pageCases(lesson,s),CASE_SOURCES);
    check(key,tag);
    const prose=[s.first?.text,s.body,s.body2].join(" ");
    for(const m of prose.matchAll(/<span class="src">([\s\S]*?)<\/span>/g))check(key,m[1]);
    const links=new Set(refs.map(r=>r.url));
    assert.ok(links.size && links.size===refs.length,key+" · missing or repeated source");
    for(const url of links)destination(key,url);
    for(const m of prose.matchAll(/href="(https?:\/\/[^"]+)"/g))
      assert.ok(links.has(m[1].replace(/&amp;/g,"&")),key+" · source lost in instructor preview "+m[1]);
    pages.set(key,links);
  }
}
for(const key of ["gl10/wx","gl11/system"])assert.ok(pages.get(key)?.has(weather),key);
assert.equal(regulationUrl("91.155"),weather);
const [wx]=CASES["gl11/system"].states;
assert.equal(CASES["gl11/system"].source[1],weather);
assert.match(wx.cue,/Class E.*8,500.*4 statute miles/);
assert.match(wx.ask,/91\.155/);
assert.deepEqual(wx.table.headings,["Altitude (MSL)","Below 10,000 ft","10,000 ft and above"]);
assert.deepEqual(wx.table.rows,[["Flight visibility","3 SM","5 SM"],["Below clouds","500 ft","1,000 ft"],["Above clouds","1,000 ft","1,000 ft"],["Horizontally from clouds","2,000 ft","1 SM"]]);
assert.equal(wx.table.answer,1);

// Inline citations can be embedded next to the fact they support. The reader
// also calls this on paragraphs containing already-linked material.
const single=inlineCitations('<span class="src">14 CFR 91.155(a)</span>');
assert.ok(single.startsWith('<a class="src book-link" href="'+weather+'"'));
assert.match(single,/target="_blank" rel="noopener"/);
assert.equal(inlineCitations(single),single);
const multi=inlineCitations('<span class="src">14 CFR 91.155, 91.157</span>');
assert.match(multi,/^<button type="button" class="src book-link" aria-expanded="false">/);
assert.match(multi,/<span class="src book-choices" hidden>/);
assert.ok(multi.includes(weather) && multi.includes(regulationUrl("91.157")));
const nested='<span class="src"><a href="'+weather+'">14 CFR 91.155</a></span>';
assert.equal(inlineCitations(nested),nested);

const urls=tag=>parseSrc(tag).map(r=>r.url);
assert.deepEqual(urls("14 CFR 91.155(a)–(d), 91.157 · 49 CFR 830.5"),[weather,regulationUrl("91.157"),regulationUrl("830.5",49)]);
assert.deepEqual(urls("47 CFR 87.18(b), 87.89(d)(4)"),[regulationUrl("87.18",47),regulationUrl("87.89",47)]);
assert.match(urls("14 CFR Part 91 Appendix D §4")[0],/appendix-Appendix%20D%20to%20Part%2091$/);
for(const code of ["93.339","105.13"])assert.ok(pages.get("gl10/other").has(regulationUrl(code)));
assert.equal(urls("AIM and Pilot/Controller Glossary").length,2);
assert.equal(urls("AIM P/CG").length,1);
assert.ok(urls("ACS PA.II.D · FAA Runway Safety").some(u=>u.endsWith("/airports/runway_safety")));
assert.ok(urls("AIM 4-3-6 · FAA Safety Briefing, Mar/Apr 2024").some(u=>u.includes("Safety_Briefing_MarApr2024")));
// The study guide counts a section once. A lesson with two references
// in that section should link to both headings on the FAA page.
const aimTargets=label=>citationLinks(label).filter(r=>r.book==="AIM").map(r=>new URL(r.url).hash);
assert.deepEqual(aimTargets("AIM 4-2-4"),["#4-2-4"]);
assert.deepEqual(aimTargets("AIM 4-3-2, 4-3-3 · AIM 4-3-2"),["#4-3-2","#4-3-3"]);
assert.deepEqual(aimTargets("AIM 4-2-8 to 4-2-12"),["#4-2-8","#4-2-12"]);
assert.deepEqual(aimTargets("AIM 2-3-3, TBL 2-3-1"),["#2-3-3","#c_runway_markings_2_3_3__c_runway_markings_2_3_3-tbl_1"]);
assert.deepEqual(aimTargets("AIM 2-3-3, Table 2-3-2"),["#2-3-3","#c_runway_markings_2_3_3__c_runway_markings_2_3_3-tbl_2"]);
assert.deepEqual(aimTargets("AIM 7-1"),[""]);
assert.deepEqual(aimTargets("AIM 2-1-2 · 172SPHAUS-04 pp. 4-5, 4-10"),["#2-1-2"]);
assert.ok(citationLinks(QUESTIONS["gl16-07"].src).some(r=>r.url?.endsWith("risk_management_handbook_2A.pdf#page=35")));
const targets=tag=>studyManualLinks(tag).map(r=>Number(r.url.split("#page=")[1]));
assert.deepEqual(targets(QUESTIONS["gl1-17"].src),[106]);
assert.deepEqual(targets(QUESTIONS["fl1-18"].src),[105,106,107]);
assert.deepEqual(targets(QUESTIONS["fw1-02"].src),[131,267]);
assert.deepEqual(targets(QUESTIONS["fl1-16"].src),[91,99]);
assert.deepEqual(targets(QUESTIONS["gl9c-07"].src),[67]);
const oil=sourceDetails(QUESTIONS["gl1-17"].src);
assert.match(oil,/NAV III/);
assert.match(oil,/172SPHAUS-04 · p\. 4-10/);
assert.match(oil,/Study copy from Oregon State Flying Club/);
assert.match(oil,/your airplane’s approved handbook/);
assert.deepEqual(targets("172SPHBUS-04 pp. 6-6, 6-7, 6-8, 6-20, 6-22"),[198,200,202,214,218]);
assert.deepEqual(targets("172SPHBUS-04 §3 pp. 3-19 to 3-20, 3-38 · Fig 7-7, sheet 2"),[99,118,269]);
assert.deepEqual(targets("172SIM pp. 2-6, 7-45"),[42,211]);
assert.deepEqual(targets("172SIMAUS-03 §9 · Supplement 4, S4-4"),[360]);
assert.deepEqual(targets("172SPHAUS-04 Fig 2-1, 2-2, p. 4-5"),[40,41,101]);
assert.deepEqual(targets("Your airplane’s POH Sec 4"),[]);
assert.deepEqual(targets("172SIM §3, 7 · 172SPHBUS-04 §§3, 7"),[53,163,81,221]);
assert.deepEqual(targets("172SPHBUS-04 §4, Fig 5-5"),[183,121]);
assert.deepEqual(parseSrc("172SIM p. 1-9, Figs 2-2, 5-3").find(r=>r.book==="POH").secs,[1,2,5]);
const pdfPages=tag=>urls(tag).map(url=>Number(url?.split("#page=")[1]));
assert.deepEqual(pdfPages("FAA Instrument Flying Handbook, Ch 4"),[78]);
assert.deepEqual(pdfPages("FAA AC 120-80B §12 and Appendix E"),[10,30]);
assert.deepEqual(pdfPages("FAA AC 120-80B § 17"),[18]);
assert.deepEqual(pdfPages("Garmin Cessna Nav III CRG §6, pp. 6-3, 6-6"),[65,68]);
assert.deepEqual(pdfPages("Garmin Nav III CRG §6"),[63]);
assert.deepEqual(pdfPages("NWSI 10-512 §§2–3"),[9,12]);
const outlook=pagePublications({label:"Outlook · NWSI 10-512 §2",body:'<span class="src">NWSI 10-512 §3</span>'});
assert.deepEqual(outlook.refs.map(r=>r.url.split("#page=")[1]),["9","12"]);
for(const dir of ["data","js"]){
  const root=new URL("../"+dir+"/",import.meta.url);
  for(const file of readdirSync(root,{recursive:true})){
    if(!file.endsWith(".js"))continue;
    assert.doesNotMatch(readFileSync(new URL(file,root),"utf8"),/law\.cornell\.(?:edu|com)/i,file);
  }
}
console.log(ORDER.length,"lessons,",pages.size,"pages,",glossary.size,"definitions,",labels.size,"distinct source labels,",destinations.size,"linked destinations");
