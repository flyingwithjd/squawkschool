// Each activity cue should name controls the student can actually find.
// Opens only the panes whose cue names a capitalized control.
// ONLY=gl1,rg1/elig limits the run to those page prefixes. WIDTHS picks viewports.
import assert from "node:assert/strict";
import { diagramTest, navigateSchool } from "./viz-driver.mjs";
import { ACTIVITIES } from "../data/activities.js";

const base = new URL(process.env.BASE || "http://127.0.0.1:8765").origin;
const only = (process.env.ONLY || "").split(",").filter(Boolean);

// Known gaps, reported but not enforced. Remove an entry once it is fixed.
// Entries read "page/pane: name", e.g. "gl1/aero: Add power".
const known = new Set([]);

const clean = text => text.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”"]/g, "")
  .replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();
const verb = /\b(?:[Cc]hoose|[Ss]elect|[Tt]ap|[Pp]ress|[Cc]lick|[Pp]ick|[Tt]ry|[Oo]pen|[Ss]witch(?: back)? (?:to|from|between)|[Tt]urn (?:on|off)|[Gg]o back to|[Cc]ompare|[Mm]ove|[Dd]rag|[Ss]lide|[Aa]djust|[Ss]et|[Cc]hange|[Rr]aise|[Ll]ower|[Uu]se|[Rr]epeat with|[Pp]ause (?:at|in)|[Ss]tep (?:ahead |forward )?(?:to|through)|[Ss]tart (?:in|with|on)|[Cc]hoosing|[Oo]pening)\s+(?=[“"]?[A-Z])|(?:^|[.?] )(?:In|Under|On)\s+(?=[A-Z][^.,?]{0,30},)/g;
// Words that usually end a control name and resume the instruction.
const stop = /^(?:and|or|then|to|with|until|while|before|after|for|in|on|at|from|again|once|twice|so|as|when|if|instead|first|next|now|too|each|seven|three|two|five|under|beside|near|without|using|by|up|down|left|right|toward|towards|across|back|past|over|into|against|versus|vs|between|along|through|around|above|below|off|out)$/;

const looseNames = new Set();
function names(cue) {
  const found = [];
  for (const hit of cue.matchAll(verb)) {
    const tail = cue.slice(hit.index + hit[0].length).replace(/^[“"]/, "")
      .split(/[;:!?”"]|\.(?:\s|$)|\s\(/)[0];
    // "Choose Add power, then Hold altitude" and "try Sensor and Outside".
    const joint = /between/.test(hit[0]) ? /\s+and\s+/ : /,?\s+(?:and then|then|and|or|with|to|through)\s+(?=[A-Z])|,\s*(?=[A-Z])/;
    const parts = /between/.test(hit[0]) ? tail.split(joint).slice(0, 2) : tail.split(joint);
    for (const part of parts) {
      const phrase = part.split(",")[0].trim();
      if (!phrase) break;
      found.push(phrase);
      if (/^[Cc]ompare/.test(hit[0])) looseNames.add(phrase);
      // Later capitals belong to another instruction once this one ran on.
      if (part.includes(",")) break;
      const words = phrase.split(" ");
      if (words.length > 4 && words.some((w, k) => k && stop.test(w))) break;
    }
  }
  return found;
}

const bounded = (hay, needle) => {
  for (let at = hay.indexOf(needle); at >= 0; at = hay.indexOf(needle, at + 1)) {
    const before = hay[at - 1] || " ", after = hay[at + needle.length] || " ";
    if (!/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after)) return true;
  }
  return false;
};
const bare = text => clean(text).replace(/^[^a-z0-9]+|[^a-z0-9°%]+$/g, "");

function present(phrase, { controls, text }) {
  const words = phrase.split(" ");
  const whole = bare(phrase);
  if (controls.includes(whole)) return true;
  // A control whose full label opens the phrase: "Yaw and move it…".
  for (const label of controls) {
    if (!whole.startsWith(label + " ")) continue;
    const rest = whole.slice(label.length).trim();
    const next = rest.split(" ")[0];
    // "Compare Warmer and Colder water" describes the choice in passing.
    const loose = looseNames.has(phrase) && /^[a-z]/.test(words[label.split(" ").length] || "");
    if (!loose && !stop.test(next) && !/^[a-z]+ly$/.test(next)) continue;
    // "Add power and hold altitude" merges two separate controls.
    const merged = rest.replace(/^(?:and|or|then) /, "");
    if (merged !== rest && merged.includes(" ") && controls.includes(merged)) return false;
    return true;
  }
  // Otherwise look for the name itself in the pane's text.
  let end = words.findIndex((w, i) => i > 0 && stop.test(w));
  if (end < 0) end = words.length;
  const core = bare(words.slice(0, end).join(" "));
  if (core.length < 2) return controls.some(label => bounded(label, core));
  return bounded(text, core);
}

// Runs in the page. Collects labels and text, never the cue itself.
function harvest() {
  const view = document.querySelector(".sec .page-visual");
  const pane = [...view.querySelectorAll("[data-viz]")].find(el => !el.closest(".lesson-pane[hidden]"));
  const controls = [];
  const add = el => {
    controls.push(el.textContent, el.getAttribute("aria-label") || "", el.getAttribute("title") || "");
    for (const child of el.querySelectorAll("*")) if (!child.children.length) controls.push(child.textContent);
  };
  for (const el of view.querySelectorAll(".switch-lesson-view button")) add(el);
  for (const el of pane.querySelectorAll("button,summary,option,label,legend,select,input,[role=button],[role=tab],[role=radio],[role=option],[role=slider],[role=switch],[role=checkbox],[tabindex]")) add(el);
  // Draggable handles are often a single letter drawn in the figure.
  for (const el of pane.querySelectorAll("svg text")) if (el.textContent.trim().length === 1) controls.push(el.textContent);
  const walker = document.createTreeWalker(pane, NodeFilter.SHOW_TEXT);
  const bits = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode())
    if (!n.parentElement.closest("style,script,.task-tip")) bits.push(n.data);
  for (const el of pane.querySelectorAll("[aria-label],[title],[placeholder],[alt]"))
    bits.push(el.getAttribute("aria-label") || "", el.getAttribute("title") || "", el.getAttribute("placeholder") || "", el.getAttribute("alt") || "");
  return { controls, text: bits.join(" ") + " " + pane.textContent, type: pane.dataset.viz };
}

// Some controls appear only after an earlier step. Press a few, starting
// with those the cue mentions, and gather what shows up.
async function explore(cue) {
  const view = document.querySelector(".sec .page-visual");
  const pane = [...view.querySelectorAll("[data-viz]")].find(el => !el.closest(".lesson-pane[hidden]"));
  const seen = new Set(), controls = [], text = [];
  const skip = /reset|start over|restart|full ?screen|hear|listen|speak|audio|play|save|print|share|close|undo|clear all/i;
  const lower = cue.toLowerCase();
  for (let step = 0; step < 14; step++) {
    const options = [...pane.querySelectorAll("button:not(:disabled),summary")].filter(el => {
      const label = (el.textContent.trim() || el.getAttribute("aria-label") || "");
      return label && !seen.has(label) && !skip.test(label) && !el.closest("a,.gl,[hidden]") &&
        el.getAttribute("aria-pressed") !== "true" && el.getClientRects().length;
    });
    if (!options.length) break;
    const el = options.find(o => lower.includes(o.textContent.trim().toLowerCase())) || options[0];
    seen.add(el.textContent.trim() || el.getAttribute("aria-label"));
    el.click();
    await new Promise(r => setTimeout(r, 30));
    document.querySelector("dialog[open]")?.close();
    for (const c of pane.querySelectorAll("button,summary,option,label,[role=button],[role=tab]"))
      controls.push(c.textContent, c.getAttribute("aria-label") || "");
    for (const t of pane.querySelectorAll("svg text")) if (t.textContent.trim().length === 1) controls.push(t.textContent);
    const walker = document.createTreeWalker(pane, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) text.push(n.data);
  }
  return { controls, text: [...new Set(text)].join(" ") };
}

const pages = Object.entries(ACTIVITIES)
  .filter(([key]) => !only.length || only.some(prefix => key.startsWith(prefix)))
  .map(([key, cues]) => [key, cues.map(names)])
  .filter(([, panes]) => panes.some(list => list.length));
assert.ok(pages.length, "no cues with control names match ONLY=" + process.env.ONLY);

const tidy = ({ controls, text }) => ({ controls: [...new Set(controls.map(bare))].filter(Boolean), text: clean(text) });

await diagramTest(async ({ p }) => {
  p.setDefaultTimeout(15000);
  await p.goto(base + "/course");
  await p.waitForSelector("main h1");
  const missing = [], fixed = [];
  let checked = 0, panes = 0;
  for (const [key, lists] of pages) {
    const cues = ACTIVITIES[key];
    await p.evaluate(() => { const old = document.querySelector(".sec .page-visual"); if (old) old.dataset.stale = "1"; });
    await navigateSchool(p, "/lesson/" + key);
    await p.waitForSelector(".sec .page-visual:not([data-stale])");
    for (const [i, list] of lists.entries()) {
      if (!list.length) continue;
      panes++;
      await p.evaluate(i => {
        const view = document.querySelector(".sec .page-visual");
        view.querySelectorAll(".switch-lesson-view button")[i]?.click();
        view.scrollIntoView({ block: "center", behavior: "instant" });
      }, i);
      await p.waitForFunction(() => {
        const view = document.querySelector(".sec .page-visual");
        const pane = [...view.querySelectorAll("[data-viz]")].find(el => !el.closest(".lesson-pane[hidden]"));
        if (pane && !pane.childElementCount) pane.scrollIntoView({ block: "center", behavior: "instant" });
        return pane && !pane.hasAttribute("data-mounting") && pane.childElementCount;
      });
      await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      const first = await p.evaluate(harvest);
      let seen = tidy(first);
      checked += list.length;
      let absent = list.filter(name => !present(name, seen));
      if (absent.length) {
        const more = tidy(await p.evaluate(explore, cues[i]));
        seen = { controls: [...seen.controls, ...more.controls], text: seen.text + " " + more.text };
        absent = absent.filter(name => !present(name, seen));
      }
      const where = key + (lists.length > 1 ? "/" + (i + 1) : "");
      for (const name of list) {
        const id = where + ": " + name;
        if (absent.includes(name)) {
          const line = id + "  [" + first.type + ": " + tidy(first).controls.slice(0, 24).join(" | ") + "]";
          if (known.has(id)) console.log("known gap", where + ": " + name);
          else missing.push(line);
        } else if (known.has(id)) fixed.push(id);
      }
    }
  }
  for (const id of fixed) console.log("now found, remove from known:", id);
  assert.deepEqual(missing, [], "cues name controls that are not in the pane:\n" + missing.join("\n"));
  console.log(checked, "control names in", panes, "panes");
}, { widths: "1366" });
