// Validates content: ACS codes exist, question shape, counts per lesson, glossary keys,
// unique question ids, known topics, every question's section (page) tag, the syllabus coverage map and the pre-solo topic list. Exits 1 on any problem.
import fs from "fs";
const warns = []; const ow = console.warn, oe = console.error; console.warn = (...a) => warns.push(a.join(" ")); console.error = (...a) => warns.push(a.join(" "));
const fixture = JSON.parse(fs.readFileSync(new URL("./fixtures/acs-6c.json",import.meta.url),"utf8"));
const acs = new Set(fixture.codes);
const extra = process.env.ACS_FILE ? JSON.parse(fs.readFileSync(process.env.ACS_FILE,"utf8")) : null;
const { LESSONS, QUESTIONS, TOPICS, ORDER, secKey } = await import("../data/index.js");
console.warn = ow; console.error = oe;
const {term}=await import("../js/core/rich.js");
let bad = 0; const missingG = new Set(); const report = [];
const { PROMPTS } = await import("../data/lesson-prompts.js");
const { ANSWERS } = await import("../data/lesson-answers.js");
const { ACTIVITIES } = await import("../data/activities.js");
const inspected = new Set();
const plain = s => s.replace(/<[^>]+>/g,"").replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g,"$1")
  .replace(/&amp;/g,"&").replace(/&nbsp;/g," ").replace(/[’‘]/g,"'").replace(/\s+/g," ").toLowerCase();
// Check the small set of tags used in the lesson text before the browser
// repairs them. An unclosed heading can silently turn into two headings.
function checkProse(section,key) {
  const blocks=[section.first&&`<p>${section.first.text}</p>`,section.body,section.body2];
  const headings=new Set();
  for (const html of blocks.filter(Boolean)) {
    const stack=[];
    for(const [tag,end,name] of html.matchAll(/<(\/?)([a-z][a-z0-9]*)\b[^>]*>/gi)) {
      if(["br","hr","img","source","wbr"].includes(name)||tag.endsWith("/>")) continue;
      if(end){
        if(stack.pop()!==name){ console.log("MISMATCHED TAG",key,tag);bad++; }
      } else {
        if((name==="p"||/^h[1-6]$/.test(name))&&stack.some(s=>s==="p"||/^h[1-6]$/.test(s))){
          console.log("NESTED TEXT BLOCK",key,tag);bad++;
        }
        stack.push(name);
      }
    }
    if(stack.length){console.log("UNCLOSED TAG",key,stack);bad++;}
    for(const [,header] of html.matchAll(/<h[2-5]\b[^>]*>(.*?)<\/h[2-5]>/gs)){
      const name=plain(header).trim();
      if(!name||headings.has(name)){console.log("EMPTY OR DUPLICATE HEADING",key,name);bad++;}
      headings.add(name);
    }
  }
}
// Catch stale recall links as soon as a paragraph is edited. Browser checks
// also exercise the actual focus target, active tab and return button.
function checkLessonLinks(section,key) {
  inspected.add(key);
  checkProse(section,key);
  const viz = [].concat(section.viz||[]);
  if(viz.some(v=>v.type==="scenario"))return;
  const [,phrase,tab=0] = PROMPTS[key] || [];
  const source = [section.first?.text,section.body,section.body2].filter(Boolean);
  if(!phrase||!source.some(body=>plain(body).includes(plain(phrase)))) {
    console.log("BROKEN READING LINK",key,phrase);bad++;
  }
  if(!ANSWERS[key] || (viz.length && !viz[tab]) ||
    (viz.length && !viz[0].opts?.ramp && ACTIVITIES[key]?.length!==viz.length)) {
    console.log("BAD RECALL ACTIVITY",key,tab);bad++;
  }
}
const chk = (c, where) => { if (!acs.has(c) || (extra && !extra[c])) { console.log("BAD ACS", c, where); bad++; } };
for (const id of Object.keys(LESSONS)) {
  const L = LESSONS[id]; let t = null; try { t = (await import(`../data/text/${id}.js`)).default; } catch (e) { console.log("NO TEXT", id, e.message); }
  if (L.oral && L.oral.length) { console.log("ORAL ITEMS LEFT", id); bad++; }   // oral items were retired
  for (const q of L.questions || []) { if (q.type === "order") { if (!q.items || q.items.length < 3) { console.log("BAD ORDER", q.id); bad++; } } else if (!q.c || q.c.length < 2 || q.a !== 0 || !q.why || !q.src) { console.log("BAD Q", q.id); bad++; } }
  const sections=[...(t?.sections||[])];
  if(L.textx)sections.push(...(await import(`../data/text/x/${id}.js`)).default.sections);
  for (const s of sections) { checkLessonLinks(s,id+"/"+s.id); [].concat(s.kdr?.codes || []).flatMap((x) => String(x).split(/,\s*/)).filter(Boolean).forEach((c) => chk(c, id + " " + s.id)); const txt = [s.first?.text,s.body,s.body2,...Object.values(s.kdr||{})].join(" "); for (const m of txt.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) { const k=m[2]||m[1]; if(!term(k))missingG.add(id+"/"+s.id+" → "+k); } }
  report.push([id, (L.questions || []).length, sections.length]);
}
for(const key of Object.keys({...PROMPTS,...ANSWERS,...ACTIVITIES}))if(!inspected.has(key)){console.log('ORPHAN READING LINK',key);bad++;}
console.log('lesson pages',inspected.size);
console.table(report.map(([id, q, s]) => ({ id, q, s })));
console.log("questions", Object.keys(QUESTIONS).length, "bad", bad);
if(missingG.size){ console.log("missing glossary", [...missingG].sort().join(" | ")); bad+=missingG.size; }

// Unique ids and known topics (index.js warns while merging).
for (const w of warns) { console.log("INDEX", w); bad++; }
const seen = new Set();
for (const L of Object.values(LESSONS)) for (const q of L.questions || []) { if (seen.has(q.id)) { console.log("DUP Q", q.id); bad++; } seen.add(q.id); if (TOPICS && !TOPICS[q.t]) { console.log("BAD TOPIC", q.t, q.id); bad++; } }
// Section tags: every question names the page it comes from ("sec", or "lesson/sec" for a stage-check review question),
// that page exists, and a cross-lesson page is in a lesson that comes earlier in the course. Practice only asks questions
// whose page the learner has opened, so a missing or wrong tag would hide a question or ask about an unread page.
const secsOf = {}; const pages = async (lid) => { if (secsOf[lid]) return secsOf[lid]; let s = []; try { s = [...((await import(`../data/text/${lid}.js`)).default.sections || [])]; } catch {} try { s.push(...((await import(`../data/text/x/${lid}.js`)).default.sections || [])); } catch {} return (secsOf[lid] = new Set(s.map((x) => x.id))); };
const pos = (lid) => { const k = ORDER.indexOf(lid); return k >= 0 ? k : ORDER.indexOf(LESSONS[lid]?.parent); };
// A permanent question ID may predate the lesson where it is now first
// practiced. A later teaching page must be available by the *assigned* unit.
const { REVISIT } = await import("../data/path.js");
const assigned = new Map(Object.entries(REVISIT).flatMap(([home, ids]) => ids.map(id => [id,home])));
let nSec = 0; for (const q of Object.values(QUESTIONS)) { const k = secKey(q); if (!k) { console.log("NO SECTION", q.id); bad++; continue; }
  const [lid, sid] = k.split("/"); if (!LESSONS[lid] || !(await pages(lid)).has(sid)) { console.log("BAD SECTION", q.id, k); bad++; continue; }
  const home = assigned.get(q.id) || q.lesson;
  if (pos(lid) < 0 || pos(home) < pos(lid)) { console.log("SECTION LATER THAN PRACTICE", q.id, k, home); bad++; continue; }
  nSec++;
}
const { RETIRED } = await import("../data/index.js"); const RMAP = (await import("../data/retired.js")).default;
const QS = (await import("../data/qsec.js")).default; for (const id of Object.keys(QS)) if (!QUESTIONS[id] && !RETIRED.has(id)) { console.log("STALE qsec.js ENTRY", id); bad++; }

// Retired ids stay reserved: each must still exist in a source file and name a live question that carries its point.
{ const src = fs.readdirSync("data/lessons", { recursive: true }).filter((f) => f.endsWith(".js")).map((f) => "data/lessons/" + f).concat(fs.readdirSync("data/modules").map((f) => "data/modules/" + f)).map((f) => fs.readFileSync(f, "utf8")).join("\n");
  for (const [id, keep] of Object.entries(RMAP)) { if (!src.includes(`"${id}"`)) { console.log("RETIRED ID NOT IN SOURCE", id); bad++; } if (!QUESTIONS[keep]) { console.log("RETIRED POINTS AT MISSING", id, keep); bad++; } if (QUESTIONS[id]) { console.log("RETIRED STILL LIVE", id); bad++; } } }
console.log("section tags", nSec, "of", Object.keys(QUESTIONS).length);
// The page index (Course search, Now page) must match the lesson text.
{ const { execFileSync } = await import("child_process"); try { execFileSync("node", [new URL("../tools/build-pageindex.mjs", import.meta.url).pathname, "--check"], { stdio: "pipe" }); console.log("page index up to date"); } catch (e) { console.log("PAGE INDEX OUT OF DATE (run node tools/build-pageindex.mjs)"); bad++; } }
{ const { SUBJECTS } = await import("../data/course.js"); for (const s of SUBJECTS) for (const l of s.lessons) if (!LESSONS[l]) { console.log("BAD SUBJECT LESSON", s.id, l); bad++; } }
// Coverage: data/coverage.json must exist, be built from the current map, and every link must resolve to a real section.
const cvPath = new URL("../data/coverage.json", import.meta.url);
if (!fs.existsSync(cvPath)) { console.log("NO data/coverage.json (run node tools/build-coverage.mjs)"); bad++; }
else { const cv = JSON.parse(fs.readFileSync(cvPath, "utf8")); const { buildCoverage } = await import("../data/coverage-src.js");
  if (JSON.stringify(cv) !== JSON.stringify(await buildCoverage())) { console.log("COVERAGE STALE"); bad++; }
  for (const l of cv.lessons) for (const it of l.items) { if (!it.item || !it.where?.length) { console.log("COVERAGE MISSING", l.lesson, it.item); bad++; }
    for (const w of it.where || []) { let t = null; try { t = (await import(`../data/text/${w.lesson}.js`)).default; } catch {}
      const secs = [...(t?.sections || [])]; try { secs.push(...((await import(`../data/text/x/${w.lesson}.js`)).default.sections || [])); } catch {}
      if (!secs.some((s) => s.id === w.sec)) { console.log("COVERAGE BAD LINK", l.lesson, it.item, w.lesson + "/" + w.sec); bad++; } } }
  console.log("coverage", JSON.stringify(cv.totals)); }
// Pre-solo written pool: every topic must have questions.
const {ranges,groups} = await import("../data/presolo.js");
const PT = ranges.flatMap(([,topics])=>topics);
if (ranges.some(([n,topics])=>topics.length<n) || new Set(PT).size!==PT.length || ranges.reduce((n,[size])=>n+size,0)!==30) {console.log("BAD PRE-SOLO MIX");bad++;}
for (const [,items] of groups) for(const [,,,path] of items) {
  const [id,sec] = path.split("/");
  if (!(await pages(id)).has(sec)) {console.log("BAD PRE-SOLO LESSON",path);bad++;}
}
if (!PT.length) { console.log("NO PRESOLO_TOPICS"); bad++; }
for (const t of PT) if (!Object.values(QUESTIONS).some((q) => q.t === t)) { console.log("PRESOLO TOPIC WITHOUT QUESTIONS", t); bad++; }
console.log(bad ? `FAIL ${bad}` : "OK");
process.exit(bad ? 1 : 0);
