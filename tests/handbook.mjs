// A lookup must work locally. The PDF link alone does not count.
import assert from "node:assert/strict";
import { dictionary, findDefinition, loadDictionary, spellingSuggestion } from "../js/core/dictionary.js";
import { G } from "../js/core/rich.js";
import { loadSearchText, searchCourse } from "../js/core/course-search.js";
import { ORDER } from "../data/catalog.js";
import { entries, alternateNames } from "../data/handbook-terms.js";
import index from "../data/pageindex.js";
import topics from "../data/handbook-topics.js";
import labels from "../data/phak-pages.js";

assert.equal(dictionary.size, Object.keys(G).length, "defer reference articles on ordinary pages");
for (const [key,entry] of dictionary) {
  for (const name of entry.also || []) assert.equal(findDefinition(name),key,name);
}
const gustFront=dictionary.get("gust front");
assert.equal(findDefinition("Localized Aviation MOS Program"),"lamp");
assert.ok(await loadDictionary());
assert.equal(findDefinition("outflow boundary"),"gust front");
assert.equal(dictionary.get("gust front").def,gustFront.def,"lookup should not replace a reading definition");
assert.equal(dictionary.size, Object.keys(G).length + entries.length);
for (const [input, correction] of [
  ["keel efect", "Keel effect"], ["momment", "Moment"],
  ["what is monocoqeu?", "Monocoque"], ["wind sheer", "Wind shear"],
  ["Airpseed indicator", "Airspeed indicator"]
]) assert.equal(spellingSuggestion(input), correction, input);
// “atitude” could mean attitude or latitude. Never guess in that case,
// rewrite an acronym or number, or offer a correction for an exact match.
for (const input of ["atitude", "METR weather codes", "AIRMAT Tango", "Domestic NOTM",
  "C172S", "moment", "C.G.", "AIRMET", "KEL", "keal efect", "unrelated search phrase"])
  assert.equal(spellingSuggestion(input), undefined, input);
for (const names of alternateNames) assert.ok(dictionary.has(names.split("|")[0].toLowerCase()), names);
for (const entry of entries) {
  assert.ok(entry.def.length > 30 && entry.src && !/[<>]/.test(entry.def), entry.term);
  if (entry.page) {
    const [unit, id] = entry.page.split("/");
    assert.ok(index.lessons[unit]?.some(p => p[0] === id), entry.page);
  }
}
assert.ok(await loadSearchText());
// A term's first mention in course order may have another meaning (e.g.
// engine hot spots, FAA WINGS). A lookup and the glossary link should
// lead to the same explanation, even when a topic guide also matches.
for (const entry of dictionary.values()) {
  if (!entry.page) {
    assert.ok(!Object.hasOwn(G, entry.term.toLowerCase()), "missing core reading for "+entry.term);
    continue;
  }
  const page=searchCourse(entry.term, ORDER).find(r=>r.k==="Page");
  assert.equal(page?.href, "/lesson/"+entry.page, entry.term);
}
for (const [page, names] of topics) {
  for (const q of names.split("|")) {
    assert.ok(searchCourse(q, ORDER).some(hit => hit.href === "/lesson/" + page), q + " → " + page);
  }
}
// A generic match to "pilot", "action" or "weather" can bury the part
// a student was actually looking up. Check the first reading as well.
for(const [page,names] of Object.entries({
  "ap3/hs":["Hot spot"],
  "gl11/current":["WINGS"],
  "gl5/terms":["Moment","Arm","Weight distribution"],
  "fl8/normal":["takeoff","take off","liftoff","takeoff rotation"],
  "fl8/stab":["landing","round out","flare","touchdown","landing roll"],
  "fl8/xwind":["crosswind takeoff","crosswind landing"],
  "ap1/num":["runway","runway heading","runway number"],
  "ap2/disp":["threshold","runway threshold"],
  "ap3/twy":["taxiway"],
  "ap7/ctaf":["common traffic advisory frequency"],
  "gl4/tower":["tower","ATCT"],
  "gl3/atmo":["air pressure","density of air"],
  "gl2/primary":["aileron","control surface"],
  "gl5/wbgraph":["cg limits"],
  "gl1/build":["spar","stringer"],
  "gl2/airframe":["nose gear","oleo strut","shimmy","nosewheel steering","torque links"],
  "gl1/walk":["wheel fairing","tire cord","flat spot"],
  "gl1/subs":["brake fluid","disk brake","brake caliper"],
  "gl8/metar":["present weather","Cloud cover","cloud ceiling","wind gust","AWOS","ASOS"],
  "gl14/vor":["TACAN","VORTAC"],
  "vs1/approach":["VYSE","VLO"],
  "gl16/pave":["A = Aircraft","V = EnVironment","E = External Pressures"],
  "gl16/decide":["Estimate (the need to react)","Do (the necessary actions)","Evaluate (the effect of the action)"],
  "gl10/other":["unmanned free balloons","terminal radar service area (TRSA)"],
  "gl8/atcwx":["airborne radar"],
  "gl8/obs":["WSR-88D NEXRAD radar"],
  "gl3/newton":["airfoil design","air is a fluid"],
  "gl7/stab":["weather theory"],
  "gl17/hyp":["aeromedical factors","treatment of hypoxia"],
  "gl5/calc":["maximum takeoff weight","MTOW"],
  "gl5/perf":["aircraft performance","takeoff performance"],
  "gl7/local":["convective currents","turbulence","rough air"],
  "gl8/brief":["current conditions","en route forecast"],
  "gl4/see":["Clearing procedures"],
  "gl4/kinds":["private airports","civil airports"],
  "gl14/calc":["fuel consumption"],
  "gl14/wind":["step 1","step 2","step 3","step 4","wind triangle step 4"],
  "gl2/elec":["A.C.","what is A.C.?","generator","alternator vs generator"],
  "gl2/ignition":["ignition system"],
  "gl13/gyro":["sources of power"],
  "gl13/turn":["turn indicators"],
  "gl1/certs":["Lighter-than-air aircraft","aircraft category rating","ASEL","ASES","tailwheel endorsement"],
  "gl2/induct":["Float-type carburetor","Pressure-type carburetor","carb ice","carburetor icing"],
  "gl7/front":["fast-moving cold front"],
  "gl15/apt":["dual lighting","high intensity white obstruction lights"],
  "gl3/vortex":["vortex strength"],
  "gl13/compass":["northerly turning errors"],
  "gl13/alt":["effect of nonstandard pressure and temperature","altimeter operation","above ground level","altitude"]
})){
  for(const q of names)assert.equal(searchCourse(q,ORDER).find(h=>h.k==="Page")?.href,"/lesson/"+page,q);
}
// Avoid cutting a number, word, or “U.S.” in half on the result card.
for (const q of ["runway","landing","moment","cloud ceiling","wind direction","turbulence"]) {
  const hit = searchCourse(q, ORDER)[0];
  assert.ok(hit.term && hit.s.endsWith(".") && !hit.s.endsWith("U.S."),q);
  assert.ok(dictionary.get(hit.term).def.startsWith(hit.s),q);
}
const queries = new Set(labels.flatMap(s => s.split("|")).filter(Boolean));
for (const q of queries) {
  const term = findDefinition(q);
  assert.ok(dictionary.has(term), q);
  const first = searchCourse(q, ORDER)[0];
  assert.equal(first?.term, term, q);
}
for (const [q,expected] of [
  ["CO₂","Carbon dioxide"], ["CO2","Carbon dioxide"], ["CO","CO"],
  ["Δ","Delta"], ["ΔPEAK","Lean Assist"], ["what is A.C.?","Alternating current"],
  ["A.C.", "Alternating current"], ["AC","AC"], ["V MC","VMC (speed)"],
  ["Visual meteorological conditions (VMC)","VMC (weather)"], ["Glideslope (GS)", "Glideslope"], ["GS","GS"],
  ["International standard atmosphere (IAS)","ISA"], ["IAS","IAS"], ["Density altitude (DA)","Density altitude"],
  ["Decision altitude (DA)", "Decision altitude"], ["CG","CG"], ["center of gravity (CG)","Center of gravity"],
  ["AutoMatic dependent surveillance—broadcast (ADS–B)","ADS-B"], ["what is a phugoid?", "Phugoid"],
  ["weight distrubution","Weight distribution"], ["cloud cover","Cloud cover"]
]) assert.equal(searchCourse(q, ORDER)[0]?.t, expected, q);
for (const q of ["toString", "constructor", "__proto__", "<img src=x>"]) assert.equal(findDefinition(q), undefined);
console.log(queries.size, "handbook lookups, alternate spellings and calibration checks passed");
