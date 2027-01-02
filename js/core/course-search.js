import { lessonTag } from "./names.js?v=026efb1c50";
// Page names and definitions work offline even when the optional lesson
// text has not arrived. Student vocabulary can point to more than one page.
import { dictionary, findDefinition, searchText as normalize, normalizeQuery, loadDictionary } from "./dictionary.js?v=026efb1c50";
import { loadPart } from "./util.js?v=026efb1c50";
import { LESSONS } from "../../data/catalog.js?v=026efb1c50";
import index from "../../data/pageindex.js?v=026efb1c50";

import { mathActivity } from "../../data/math-index.js?v=026efb1c50";
import { lookupTarget } from "./lookup-targets.js?v=026efb1c50";

export { normalizeQuery, lookupTarget };
// Use the learner's words locally. A reference click sends only the FAA
// document URL to the publisher. The page fragment stays in the browser.
const handbook = new Map();
function indexHandbook(groups) {
  groups.forEach((group, i) => {
    for (const key of group.split("|")) if (key) handbook.set(key, i + 1);
  });
}
export function handbookPage(q) {
  const query = normalizeQuery(q);
  return handbook.get(query) || handbook.get(query.replace(/s$/, "")) || handbook.get(normalize(q));
}

const guides = [
  ["gl3/stab", "keel effect|keel|dihedral|dihedral effect|lateral stability|roll stability|directional stability|yaw stability|longitudinal stability|static stability|dynamic stability|release the stick|release the yoke|hands off stability"],
  ["gl3/stab", "moment arm|moment of force|rolling moment|dutch roll|spiral instability"],
  ["gl5/terms", "moment|moments|arm|arm and moment|moment arm|datum|weight distribution|weight and balance|weight balance|weight and balance moment|moment in weight and balance|center of gravity|centre of gravity|cg|w and b|weight moment|weight times arm"],
  ["gl5/calc", "moment|moments|moment index|total moment|calculate cg|cg calculation|weight and balance calculation"],
  ["gl5/wbgraph", "cg limits|center of gravity limits"],
  ["gl5/effects", "aft cg|forward cg|aft center of gravity|forward center of gravity|cg limits"],
  ["gl5/shift", "weight distribution|weight shift|shifting weight|move baggage|moving baggage|cg shift"],
  ["gl8/metar", "cloud cover|sky cover|cloudcover|cloud coverage|sky coverage|sky condition|cloud amount|cloud layers|cloud codes|cloud ceiling|ceiling|ceiling height|cloud cover codes|metar cloud cover|cloud cover metar|few|sct|bkn|ovc|broken clouds|scattered clouds|overcast|oktas|eighths"],
  ["gl7/cloud", "cloud cover|cloud types|types of clouds|cloud formation"],
  ["gl8/taf", "cloud forecast|forecast clouds|taf"],
  ["gl10/wx", "vfr on top|vfr over the top|vfr over top"],
  ["gl10/wx", "cloud clearance|cloud clearances|cloud separation|vfr minimums|vfr weather minimums|weather minimums"],
  ["gl7/cloud", "cloud coverage|sky cover|cloud amount|oktas|eighths|cloud families|towering cumulus|tcu"],
  ["gl7/stab", "adiabatic cooling|adiabatic heating|unstable air|stable air|lapse rate"],
  ["gl7/moist", "dewpoint|dew point spread|temperature dew point spread"],
  ["gl2/induct", "carb ice|carburetor icing|carb heat|induction icing"],
  ["ap5/rwy", "runway status lights|runway entrance lights|takeoff hold lights|rwsl"],
  ["gl2/gyro", "vacuum pump|vacuum system"],
  ["gl3/left", "left turning tendencies|left turning tendency|p factor|pfactor"],
  ["gl3/load", "centripetal force|centrifugal force|g forces|g load|load factor|accelerated stall"],
  ["gl3/drag", "form drag|skin friction drag|interference drag|parasite drag"],
  ["gl2/prop", "prop overspeed|propeller overspeed|governor"],
  ["gl3/ge", "ground effect"],
  ["fl5/what", "side slip|sideslip|forward slip|slip vs skid"],
  ["gl13/turn", "slip and skid|slip vs skid|turn coordinator"],
  ["gl13/compass", "ands|unos|compass errors"],
  ["gl13/block", "blocked pitot tube|static blockage|pitot blockage|blocked static port"],
  ["wx4/da", "density altitude|high da"],
  ["wx4/eff", "climb rate|climb gradient|rate of climb|climb performance"],
  ["gl14/lost", "get lost|lost|lost procedures|unsure of position|lost in flight"],
  ["gl14/gps", "gps jamming|gps interference|gps spoofing|lost gps"],
  ["gl14/wind", "wind triangle|wind correction angle|wind drift|drift angle|heading|track|course|heading vs track"],
  ["gl14/vor", "cone of confusion|station passage|homing|adf|rmi"],
  ["gl14/plan", "dead reckoning"],
  ["gl14/calc", "time speed distance"],
  ["gl4/row", "right of way|who has priority"],
  ["ap2/disp", "displaced threshold|runway arrows"],
  ["ap6/gun", "light gun signals|light gun|light signals"],
  ["gl11/current", "flight review|biennial flight review|bfr|24 calendar months|flight review expiration"],
  ["gl11/course", "checkride|practical test|dpe|part 61 vs part 141"],
  ["gl11/system", "fsdo|faasteam|flight standards district office|where to find regulations"],
  ["gl16/auto", "automation management|automation bias|mode awareness"],
  ["gl17/sd", "spatial disorientation|the leans|coriolis illusion|elevator illusion"],
  ["gl15/illus", "night illusions|black hole approach|autokinesis|flicker vertigo"]
];
function indexTopics(rows) {
  const destinations = new Map();
  for (const [page, names] of rows) {
    for (const label of names.split("|")) {
      const name = normalizeQuery(label).replace(/^the /, "");
      if (!destinations.has(name)) destinations.set(name, []);
      const targets = destinations.get(name);
      if (!targets.includes(page)) targets.push(page);
    }
  }
  return destinations;
}
let destinations = indexTopics(guides);
function subjectTopic(subject) {
  const known = destinations.get(subject) || destinations.get(subject.replace(/s$/, ""));
  if (known) return known;
  const entry = dictionary.get(findDefinition(subject));
  return entry && (destinations.get(normalize(entry.term)) || (entry.page ? [entry.page] : null));
}
function preview(text) {
  if (text.length <= 108) return text;
  // Prefer a complete thought. A period in “U.S. airspace” or 29.92
  // is part of the term. Keep units with their values when space allows.
  const lead = text.slice(0, 109);
  let complete = "";
  for (const {index} of text.matchAll(/[.!?](?=\s|$)/gu)) {
    if (index > 146) break;
    if (index < 18 || /\b[A-Za-z]$/.test(text.slice(0, index))) continue;
    const sentence = text.slice(0, index + 1);
    if (index >= 108) return complete || sentence;
    complete = sentence;
  }
  if (complete) return complete;
  const cut = lead.lastIndexOf(" ");
  if (cut < 1) return text.split(" ", 1)[0] + "…";
  return lead.slice(0, cut).replace(/\s+\d+(?:[.,]\d+)*$/u, "").replace(/[,;:–—\s]+$/u, "") + "…";
}
const getDefinitions = () => Array.from(dictionary).map(([key, entry]) => {
  const def = entry.def.replace(/<[^>]+>/g, "");
  return { key, entry, name: normalize(entry.term), also: (entry.also || []).map(normalize), summary:preview(def), words: " " + normalize(def) + " " };
});
let definitions = getDefinitions();
const pageText = pages => Object.fromEntries(Object.entries(pages).map(([id, raw]) => [id, {
  raw, words: " " + normalize(raw) + " "
}]));
// Precompute the small heading index once. A search runs on every keystroke.
const headings = Object.fromEntries(Object.entries(index.lessons).map(([id,sections])=>{
  const {code, title, short} = LESSONS[id];
  return [id,{
    title: normalize(title), words: normalize([code,title,short].join(" ")),
    sections: sections.map(([sid,label,t],i)=>({
      page:id+"/"+sid, line:lessonTag(id)+" · "+title+" · page "+(i+1), title:t||label,
      heading:normalize(t),words:normalize(t+" "+label),
      description:lessonTag(id)+" · Teaching view · "+(t||label)
    }))
  }];
}));
const lessonCount = Object.keys(headings).length;
export function readingResult(page) {
  return headings[page?.split("/")[0]]?.sections.find(item=>item.page===page);
}
// Each reference can arrive independently. Remember the work that succeeded
// and only fetch missing parts on a retry. A partial index is still useful.
let ready, pending, discussions, complete = false;
let topicsReady = false, glossaryReady = false;
const optional = path => loadPart(import.meta.url,path).catch(() => null);
async function indexGlossary() {
  // findDefinition sees new terms as soon as the dictionary arrives.
  // Make their definition rows available while the readings are indexing.
  if (await loadDictionary()) {
    definitions = getDefinitions();
    glossaryReady = true;
  }
  return glossaryReady;
}
export function searchComplete() { return complete; }
export function loadSearchText() {
  if (!pending) pending = Promise.all([
    ready || optional("../../data/searchpages.js").then(m => m && pageText(m.default)),
    handbook.size || optional("../../data/phak-pages.js"),
    topicsReady || optional("../../data/handbook-topics.js"),
    optional("../../data/teaching-index.js"),
    optional("./study-search.js"),
    glossaryReady || indexGlossary()
  ]).then(async ([text,refs,topics,prompts,search]) => {
    // Searching can continue while the next index is built. Publish the
    // new destinations, rankings and lesson text together after the wait.
    const next = topics && !topicsReady ? indexTopics([...guides,...topics.default]) : destinations;
    const rebuild = !discussions || text !== ready || next !== destinations;
    if (rebuild && prompts && search) {
      discussions = await search.compileDiscussions(prompts.default,text,headings,next,normalizeQuery,prompts.cues);
    }
    if (refs && !handbook.size) indexHandbook(refs.default);
    if (next !== destinations) {
      destinations = next;
      topicsReady = true;
    }
    ready = text;
    complete = !!(text && refs && topics && discussions && glossaryReady);
    if (!complete) pending = null;
    return text;
  });
  return pending;
}

function excerpt(raw, tokens) {
  const lower = raw.toLowerCase();
  const hit = lower.indexOf(tokens.join(" "));
  const start = Math.max(0, (hit >= 0 ? hit : lower.indexOf(tokens[0])) - 35);
  const left = start ? raw.lastIndexOf(" ", start) + 1 : 0;
  // The hit can follow a sentence boundary. Always keep the matching word.
  const right = raw.length <= left + 114 ? raw.length : raw.indexOf(" ",left + 109);
  return (left ? "…" : "") + raw.slice(left, right < 0 ? raw.length : right).trim() +
    (right >= 0 && right < raw.length ? "…" : "");
}

export function searchCourse(q, ids, texts = ready, target = lookupTarget(normalizeQuery(q)), trimmed = false) {
  const query = normalizeQuery(q).replace(/\bdistr[ui]b[ui]tion\b/g, "distribution");
  if (!query) return [];
  const tokens = query.split(" ").filter(t => !["a","an","the","of","in","and","for","on","to","regarding"].includes(t));
  if (!tokens.length) return [];
  const named = findDefinition(q) || findDefinition(query);
  const entry = dictionary.get(named);
  const exactTopic = target.pages || destinations.get(query.replace(/^the /, "")) || (entry && destinations.get(normalize(entry.term))) || (entry?.page ? [entry.page] : []);
  const raw = normalize(q);
  const plain = !exactTopic.length && !named && discussions?.plain(query, raw, subjectTopic);
  const topic = plain || exactTopic;
  // Short codes and interior words must match whole words. Permit a final
  // unfinished word while typing, without conflating "cover" and "recovery".
  const inText = words => tokens.every((t, i) =>
    words.includes(" "+t+" ") || (t.length >= 4 && i === tokens.length-1 && words.includes(" "+t)));
  const has = s => inText(" "+s+" ");
  const out = [], figures = [];
  const nearby = exactTopic.length||named ? null : [];
  // Direct activity shortcuts are for an unrestricted course search only.
  const activity=ids.length===lessonCount&&(target.tool || (!trimmed && mathActivity(q)));
  if (activity) {
    const [t,href]=activity;
    out.push({k:"Tool",href,t,s:"Open activity",w:-.5});
  }
  const canonical=entry?normalizeQuery(entry.term):"";
  const rank=discussions?.(query,canonical,raw);
  if(rank===null&&!named&&!topic.length&&tokens.length>1)return out;
  for (const id of ids) {
    const L = LESSONS[id];
    const {title, words, sections} = headings[id];
    if (has(words)) {
      out.push({ k:"Lesson", href:"/lesson/"+id, t:L.title,
        s:lessonTag(id)+" · Stage "+(L.stage || 1)+(L.short ? " · "+L.short : ""), w:title === query ? 1 : has(title) ? 3 : 6 });
    }
    sections.forEach(({page,title,heading,words,line}) => {
      const intended = topic.indexOf(page);
      const related=rank?.(page,figures,nearby);
      const titleHit = has(heading);
      const meta = titleHit || has(words);
      const body = texts?.[page];
      let w;
      if (intended >= 0) w = intended / 10;
      else if (titleHit) w = 2;
      else if (meta) w = 5;
      else if (body && query.length >= 3 && body.words.includes(" "+query+" ")) w = 7;
      else if (body && query.length >= 4 && inText(body.words)) w = 9;
      else if (related == null) return;
      if(related!=null) w=Math.min(w??Infinity,related);
      const s = intended === 0 && target.preview ? target.preview : intended >= 0 || meta || w===related ? line : lessonTag(id)+" · "+excerpt(body.raw,tokens);
      out.push({ k:"Page", href:"/lesson/"+page, t:title, s, w });
    });
  }
  for (const {key, entry, name, also, summary, words} of definitions) {
    const exact = key === named;
    const match = has(name) || (query.length >= 4 && also.some(s => s.startsWith(query)));
    if (!exact && !match && !(query.length >= 4 && words.includes(" "+query+" "))) continue;
    out.push({ k:"Term", term:key, t:entry.term, s:summary,
      w:exact ? -1 : name.startsWith(query) ? 3 : match ? 6 : 8 });
  }
  // Keep precise teaching hits without crowding out definitions and reading.
  out.push(...figures.sort((a,b)=>a.w-b.w).slice(0,3));
  // A question often includes details that don't occur verbatim. Offer a
  // few close readings, without competing with a precise term or subject.
  if(nearby?.length){
    const known=new Map(out.map(r=>[r.href,r]));
    nearby.sort((a,b)=>b.score-a.score);
    for(const {page,title,line,score} of nearby.slice(0,5)){
      const href="/lesson/"+page;
      const relative=score/nearby[0].score;
      if(relative<.5)break;
      const w=2.25+5*(1-relative);
      const hit=known.get(href);
      if(hit){hit.w=Math.min(hit.w,w);continue}
      out.push({k:"Related",href,t:title,s:line,w});
    }
  }
  if (!out.length && !topic.length && !named && discussions) {
    const short = discussions.trim(query, raw, subjectTopic);
    if (short) return searchCourse(short, ids, texts, undefined, true);
  }
  return out.sort((a,b) => a.w-b.w).slice(0,30);
}
