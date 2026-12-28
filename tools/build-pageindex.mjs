// The page index only needs [id, label, title]. Glossary entries already
// name a reading. The first mention can be incidental, or even a homonym.
// Keep the searchable text and Teaching view prompts
// (just the questions and search phrases, no answers) separate so the home page
// and course browser don't pay for it. Only the search box requests it.
// Run: node tools/build-pageindex.mjs [--check]   (--check: exit 1 if the file is out of date, write nothing)
import fs from "fs";
import { mathByPage } from "../data/math-index.js";
globalThis.window ||= { addEventListener() {} }; globalThis.localStorage ||= { getItem() { return null; }, setItem() {} };
const R = new URL("..", import.meta.url).pathname;
const ow = console.warn; console.warn = () => {}; const D = await import(R + "data/index.js"); console.warn = ow;
const { mergeSections } = await import(R + "js/views/merge-sections.js"); const { PAGE_ORDER } = await import(R + "data/order.js");
const G = (await import(R + "data/glossary.js")).GLOSSARY;
// Flatten visible prose, keeping subscripts attached to their symbols.
// Keep link text and weather codes, omitting URLs, source badges, markup, quiz data and ACS tags.
function readable(text) {
  return text.replace(/<span class="src">.*?<\/span>/gs, " ")
    .replace(/<\/?(?:sub|sup|em|strong|b|i)>/g, "").replace(/<[^>]+>/g, " ")
    .replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, "$1")
    .replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/\s+/g, " ").trim();
}
async function lessonText(id) {
  const base = await import(R + `data/text/${id}.js`);
  const xf = R + `data/text/x/${id}.js`;
  const extra = D.LESSONS[id].textx && fs.existsSync(xf) ? (await import(xf)).default.sections : [];
  return {sections:mergeSections(base.default.sections || [], extra, PAGE_ORDER[id]), reasoning:base.reasoning};
}
export async function buildIndex(searchPages = {}, discussions = {}) {
  const ids = [...D.ORDER.filter((id) => D.LESSONS[id]), ...Object.keys(D.LESSONS).filter((id) => !D.ORDER.includes(id))];
  const lessons = {};
  for (const id of ids) {
    const {sections:ss, reasoning} = await lessonText(id);
    lessons[id] = ss.map((s) => [s.id, String(s.label || "").replace(/\s+/g, " ").trim(), String(s.title || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()]);
    for (const s of ss) {
      const parts = [s.first?.text, s.first?.more, s.body, s.body2, s.kdr?.k, s.kdr?.d, s.kdr?.r];
      const math = mathByPage.get(id + "/" + s.id);
      if (math) parts.push("Mental math shortcuts", ...math.map(item=>item.title+" "+item.terms));
      searchPages[id + "/" + s.id] = readable(parts.filter(x => typeof x === "string").join(" "));
      // Preserve the exact pane. Two pictures on the same page can
      // demonstrate quite different principles, e.g. trim and keel effect.
      for (const [i, pane] of [].concat(s.viz || null).entries()) {
        if (pane?.type === "scenario") continue;
        const key = s.id + (i ? "/" + (i + 1) : "");
        const reason = reasoning?.[key];
        if (!reason?.question || !reason.find) throw Error("Missing teaching example " + id + "/" + key);
        discussions[id + "/" + key] = [reason.question, reason.find];
        for (const [focus, topic] of Object.entries(reason.topics || {})) {
          if (!/^[a-z][a-z0-9-]*$/.test(focus) || !topic.question || !topic.find)
            throw Error("Invalid diagram selection " + id + "/" + key + "/" + focus);
          discussions[[id, s.id, i+1, focus].join("/")] = [topic.question, topic.find];
        }
      }
    }
  }
  for (const [term, entry] of Object.entries(G)) {
    if (!Object.hasOwn(searchPages, entry.page)) {
      throw Error("Missing glossary reading for " + term + " (" + entry.page + ")");
    }
  }
  return { lessons };
}
// Send just the route to the recap. A quiz can be owned by a different
// unit from its reading. A diagram borrowed from a third page belongs in
// Work it out only and must never move the reading.
export async function buildReviewPanes() {
  const { coursePaths } = await import("./course-paths.mjs");
  const paths = await coursePaths();
  const units = Object.keys(D.LESSONS);
  const pages = new Map(), seen = new Set(), links = {};
  for (const unit of units) {
    const { sections } = await lessonText(unit);
    for (const section of sections) pages.set(unit + "/" + section.id, [].concat(section.viz || []));
  }
  for (const unit of units) {
    const { diagrams } = await import(R + `data/application/${unit}.js`);
    for (const [page, type, , ids, opts = {}] of diagrams) {
      const specs = pages.get(page) || [];
      const pane = specs.findIndex(spec => spec.type === type) + 1;
      if (!pane) throw Error("Unknown review illustration " + page + "/" + type);
      const view = "/view/" + pane;
      const candidates = [];
      if (type === "worked") {
        // A preview has no saved case. The regular lesson otherwise restores
        // the last case even when the preview started on the first one.
        const initial = opts.initial ?? specs[pane - 1].opts?.initial ?? 0;
        candidates.push("/example/" + (initial + 1));
      }
      if (opts.focus) {
        const focus = view + "/" + opts.focus;
        if (opts.letter) candidates.push(focus + "-" + opts.letter);
        candidates.push(focus);
      }
      // Include the first pane too. A previous visit may have saved another.
      if (specs.length > 1) candidates.push(view);
      const suffix = candidates.find(path => paths.has("/lesson/" + page + path));
      for (const id of ids) {
        const item = D.QUESTIONS[id];
        if (item?.lesson !== unit || seen.has(id)) throw Error("Invalid review assignment for " + id);
        seen.add(id);
        if (suffix && page === D.secKey(item)) links[id] = suffix;
      }
    }
  }
  return links;
}
// Match a fragment of a practice, recall or teaching follow-up question.
// Keep each question separate. Omit word order, choices, explanations and
// item IDs. The full question bank stays out of the course browser.
export async function buildCues(pages) {
  const { normalizeQuery } = await import(R+"js/core/dictionary.js");
  const { studyWords } = await import(R+"js/core/study-search.js");
  const { PROMPTS } = await import(R+"data/lesson-prompts.js");
  const cues = {}, counts = new Map();
  function add(page,question) {
    if(!pages[page])throw Error("Missing reading for " + page);
    const query = normalizeQuery(question), words = studyWords(query);
    if (words.length < 2) return;
    for(const word of words)counts.set(word,(counts.get(word)||0)+1);
    (cues[page] ||= []).push({size:query.length,words});
  }
  for (const item of Object.values(D.QUESTIONS)) add(D.secKey(item), item.q);
  for (const [page,[question]] of Object.entries(PROMPTS)) add(page,question);
  for (const id of new Set(Object.keys(pages).map(page=>page.split("/")[0]))) {
    const { reasoning } = await import(R+`data/text/${id}.js`);
    for (const [key,example] of Object.entries(reasoning||{})) {
      const page = id+"/"+key.split("/")[0];
      add(page,example.change);
      for(const topic of Object.values(example.topics||{}))add(page,topic.change);
    }
  }
  // Keep up to four rare terms. A normalized length breaks ties for a pasted
  // question when another page tests the same scenario in different words.
  for(const [page,items] of Object.entries(cues))
    cues[page]=items.map(({size,words})=>size+"|"+words.sort((a,b)=>counts.get(a)-counts.get(b)).slice(0,4).sort().join(" "));
  return cues;
}
const src = (o) => `// Generated by tools/build-pageindex.mjs. Do not edit by hand.\nexport default ${JSON.stringify(o)};\n`;
if (import.meta.url === "file://" + process.argv[1]) {
  const pages = {}, discussions = {};
  const index = await buildIndex(pages,discussions);
  for (const [name, contents] of [["pageindex", index], ["searchpages", pages], ["teaching-index", discussions], ["review-panes", await buildReviewPanes()]]) {
    const file = R + "data/" + name + ".js";
    const next = src(contents)+(name==="teaching-index" ? `export const cues = ${JSON.stringify(await buildCues(pages))};\n` : "");
    if (process.argv.includes("--check")) {
      if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== next) {
        console.error(name, "out of date");
        process.exitCode = 1;
      } else console.log(name, "up to date");
    } else fs.writeFileSync(file, next);
  }
  const focused = Object.keys(discussions).filter(path=>path.split("/").length===4).length;
  console.log(Object.keys(index.lessons).length, "lessons,", Object.keys(pages).length, "pages,", Object.keys(discussions).length-focused, "teaching examples,", focused, "extra selections,", Object.keys(G).length, "glossary readings");
}
