// School entry points for static hosting. Keep these in sync with js/app.js.
// The two standalone activities already have HTML. Their return links use
// the same lesson and page IDs as the reader.
import { LESSONS, QUESTIONS, TOPICS, secKey } from "../data/catalog.js";
import { MODULES, STAGE_CHECK } from "../data/course.js";
import { PATH, PRIOR_BLOCKS } from "../data/path.js";
import { LESSON_INFO } from "../data/references.js";
import { PAGE_ORDER } from "../data/order.js";
import { mergeSections } from "../js/views/merge-sections.js";
import { SETS } from "../js/viz/mnemo.js";
import { CASES } from "../data/worked.js";
import { ACS_TASKS, ACS_EL } from "../data/acs.js";
import { FOCUS } from "../data/acs-focus.js";
import { EARLY } from "../data/acs-routes-early.js";
import { LATE } from "../data/acs-routes-late.js";
import { SKILLS } from "../data/skills.js";
import { FIGS } from "../data/figures.js";
import { ACCIDENTS } from "../data/accidents.js";
import { phases } from "../js/core/circuit.js";
import { trips } from "../js/core/trips/catalog.js";
import { investigations } from "../data/investigations.js";
import { book, drills, scenarios, emergencies } from "../data/checklists/catalog.js";
import { preflight } from "../data/checklists/preflight.js";
import { normal } from "../data/checklists/normal.js";
import { emergency } from "../data/checklists/emergency.js";

// A search for a letter can select all occurrences or a specific one
// (e.g. the two R's in ARROW). Match letterLookup and letterCase.
function addLetters(keys, set) {
  const count = new Map();
  for (const [code] of SETS[set].items) {
    const letter = code.toLowerCase();
    if (!/^[a-z1]$/.test(letter)) continue;
    count.set(letter, (count.get(letter) || 0) + 1);
    keys.add(set + "-" + letter);
    keys.add(set + "-" + letter + count.get(letter));
  }
}

function addViews(paths, page, section, reasoning) {
  for (const [i, spec] of [].concat(section.viz || []).entries()) {
    const pane = i + 1;
    const view = `/lesson/${page}/view/${pane}`;
    paths.add(view);
    const reason = reasoning[section.id + (i ? "/" + pane : "")];
    if (!reason) continue; // Scenarios do not have a teaching view.
    const teach = `/teach/${page}/${pane}`;
    if (!i) paths.add("/teach/" + page);
    paths.add(teach);
    const topics = Object.keys(reason.topics || {});
    const keys = new Set(topics);
    if (reason.initialFinding) keys.add(reason.initialFinding);
    if (spec.type === "airspace") for (const sector of "ABCDEG") keys.add(sector);
    if (section.viz.type === "mnemo") for (const set of topics) addLetters(keys, set);
    for (const key of keys) {
      paths.add(view + "/" + key);
      paths.add(teach + "/" + key);
    }
  }
}

async function addLesson(paths, id) {
  const { default: text, reasoning } = await import(`../data/text/${id}.js`);
  const extra = LESSON_INFO[id].textx ? (await import(`../data/text/x/${id}.js`)).default.sections : [];
  const sections = mergeSections(text.sections, extra, PAGE_ORDER[id]);
  const root = "/lesson/" + id;
  paths.add(root);
  paths.add("/practice/" + id);
  for (const section of sections) {
    const page = id + "/" + section.id;
    paths.add("/lesson/" + page);
    addViews(paths, page, section, reasoning);
  }
  // Numeric bookmarks count reading pages, then the optional briefing
  // and the wrap-up. Quick checks have their own keys in both plans.
  const prep = !!text.prep;
  for (let i = 0; i <= sections.length + Number(prep); i++) paths.add(root + "/" + i);
  if (prep) paths.add(root + "/brief");
  paths.add(root + "/wrap");
  for (const blocks of [PATH[id]?.blocks, PRIOR_BLOCKS[id]]) {
    for (let n = 1; n < (blocks?.length || 0); n++) paths.add(root + "/check" + n);
  }
}

function addChecklists(paths) {
  for (const id of Object.keys(book)) {
    const path = "/procedures/" + id;
    paths.add(path);
    if (id === "handprop") continue; // This activity has no checklist lines.
    paths.add(path + "/review");
    if (drills[id]) paths.add(path + "/drill");
    // A line ID can be unique to a panel or a branch of a procedure.
    for (const glass of [false, true]) {
      for (const [variant] of scenarios[id] || [[]]) {
        const groups = id === "walk" ? preflight(glass)
          : emergencies.includes(id) ? emergency(id, glass, variant).groups
          : normal(id, glass, variant === "warm").groups;
        for (const { items } of groups) for (const row of items) paths.add(path + "/" + row.id);
      }
    }
  }
}

export async function coursePaths() {
  const paths = new Set([
    "/", "/course", "/notebook", "/session", "/session/review", "/coverage", "/presolo",
    "/review", "/review/questions", "/practice/core-gaps", "/today", "/scenario", "/blindspots", "/blindspots/quiz",
    "/map", "/guide", "/tools", "/mental-math", "/procedures", "/procedures/emergencies", "/acs", "/accidents",
    "/figures", "/sim", "/ktest", "/glossary", "/settings", "/about", "/flight", "/flight/trips",
    "/flight/checks", "/flight/cockpit", "/flight/cockpit/setup", "/flight/cockpit/mags"
  ]);
  for (const { id } of MODULES) {
    paths.add("/module/" + id);
    paths.add("/practice/mod-" + id);
  }
  for (const id of Object.keys(LESSONS)) await addLesson(paths, id);
  for (const [page, { states }] of Object.entries(CASES)) {
    for (const i of states.keys()) paths.add(`/lesson/${page}/example/${i + 1}`);
  }
  for (const id of Object.keys(TOPICS)) paths.add("/drill/" + id);
  const reviewPages = new Set(Object.values(QUESTIONS).map(secKey).filter(Boolean));
  for (const page of reviewPages) paths.add("/blindspots/" + page);
  for (const id of Object.keys(STAGE_CHECK)) {
    paths.add("/check/" + id);
    paths.add("/check/" + id + "/written");
    paths.add("/sim/" + id);
  }
  for (const { id } of SKILLS) {
    paths.add("/guide/" + id);
    paths.add("/guide/" + id + "/practice");
  }
  for (const code of [...Object.keys(ACS_TASKS), ...Object.keys(ACS_EL)]) paths.add("/acs/" + code);
  for (const { code } of Object.values(FOCUS).flat()) paths.add("/acs/" + code);
  for (const [code, pages] of Object.entries({ ...EARLY, ...LATE })) {
    paths.add("/session/" + code);
    paths.add("/session/" + code + "/questions");
    for (const page of pages) paths.add(`/lesson/${page}/task/${code}`);
  }
  for (const n of Object.keys(FIGS)) paths.add("/figures/" + n);
  for (const { id } of ACCIDENTS) paths.add("/accidents/" + id);
  for (const n of phases.keys()) paths.add("/flight/" + n);
  for (const id of Object.keys(investigations)) paths.add("/flight/checks/" + id);
  for (const { id } of trips) {
    paths.add("/flight/trips/" + id);
    paths.add("/flight/trips/" + id + "/review");
  }
  addChecklists(paths);
  return paths;
}
