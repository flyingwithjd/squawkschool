import { lessonTag } from "./names.js?v=c2f8d58401";
// Local lookup for FAA-S-ACS-6C. Only complete codes select a specific topic.
// No fuzzy matches between lookalikes such as I.D, II.D and III.D.
import { ACS_AREAS, ACS_TASKS, ACS_EL } from "../../data/acs.js?v=c2f8d58401";
import { FOCUS } from "../../data/acs-focus.js?v=c2f8d58401";
import { EP, TP } from "../../data/acspages.js?v=c2f8d58401";
import { pagesOf } from "./flow.js?v=c2f8d58401";
import { LESSONS } from "../../data/catalog.js?v=c2f8d58401";

const clean = text => text.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const memo = new Map();
export function pageName(key) {
  if (!memo.has(key)) {
    const [lid, pid] = key.split("/");
    const page = pagesOf(lid).find(p => p.id === pid);
    const title = (page?.label || page?.title || pid).split(" · ")[0];
    memo.set(key,(LESSONS[lid] ? lessonTag(lid) : lid.toUpperCase())+" · "+title);
  }
  return memo.get(key);
}

export const taskOf = code => code.split(".").slice(0,3).join(".");
export const taskKeys = codes => [...new Set([codes].flat().join(" ").split(/[,\s]+/).map(taskOf).filter(c => ACS_TASKS[c]))];
const children = new Map(Object.values(FOCUS).flat().map(row => [row.code, row]));
const all = [...Object.keys(ACS_TASKS),...Object.keys(ACS_EL),...children.keys()];
const canon = new Map(all.map(code => [code.toUpperCase(), code]));
const tag = /^(?:PA\.)?[IVX]+\.[A-Z](?:\.[KRS][0-9]+[A-Z]?)?$/i;
const rows = new Map();
function record(code) {
  const parent = code.replace(/[a-z]$/, "");
  const task = taskOf(code), sub = children.get(code);
  const topic = sub?.topic ?? ACS_EL[code] ?? ACS_TASKS[code];
  const pages = sub?.pages ?? EP[code] ?? TP[code];
  return { code, parent, task, topic, pages };
}

function topics(task) {
  if (!rows.has(task)) {
    const items = Object.keys(ACS_EL).filter(key => taskOf(key) === task).map(code => {
      const item = record(code);
      const parts = FOCUS[code] || [];
      const text = clean([code, item.topic, ...item.pages.map(pageName),
        ...parts.map(row => row.topic+" "+row.pages.map(pageName).join(" "))].join(" "));
      return { ...item, parts, text };
    });
    const title = clean([task,ACS_AREAS[task.split(".")[1]],ACS_TASKS[task]].join(" "));
    rows.set(task, { items, title });
  }
  return rows.get(task);
}

export function lookup(input = "") {
  const query = input.trim();
  const tokens = query.replace(/\s*\.\s*/g,".").split(/[\s,;+|]+/).filter(Boolean);
  if (tokens.some(t => tag.test(t) || /^PA\./i.test(t))) {
    const codes = new Set(), unknown = new Set();
    for (const token of tokens) {
      const key = token.toUpperCase().replace(/^(?:PA\.)?/,"PA.");
      const code = canon.get(key);
      if (code) codes.add(code);
      else unknown.add(token);
    }
    return { hits:[...codes].map(record), unknown:[...unknown] };
  }
  const words = clean(query).split(" ").filter(Boolean);
  const byTask = new Map();
  for (const key of Object.keys(ACS_TASKS)) {
    const {items, title} = topics(key);
    const rest = words.filter(word => !title.includes(word));
    const matches = rest.length ? items.filter(item => rest.every(word => item.text.includes(word))) : items;
    if (matches.length) byTask.set(key,matches);
  }
  return { byTask };
}
