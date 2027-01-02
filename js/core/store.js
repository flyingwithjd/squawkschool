// Local-only persistence. One key, versioned. No network.
const KEY = "ppg.v1";
// Saved-progress format. To change it, raise VERSION and add the step that
// upgrades the previous version: MIGRATIONS[1] turns a v1 save into v2.
export const VERSION = 1;
const MIGRATIONS = {};
export function upgrade(saved, steps = MIGRATIONS, to = VERSION) {
  if (!Number.isInteger(saved?.v) || saved.v < 1 || saved.v > to) return null;
  let s = saved;
  while (s.v < to) { const v = s.v + 1; s = { ...steps[s.v](s), v }; }
  return s;
}
const blank = () => ({ v: VERSION, created: Date.now(), items: {}, lessons: {}, notes: {}, sims: [], blind: {}, settings: { newPerSession: 12 } });
function read() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}
const record = v => v && typeof v === "object" && !Array.isArray(v);
// Keep intact lessons and answers even if a list in a save is
// missing or damaged. Use the same shapes for disk, cross-tab and import.
function normalize(saved) {
  const defaults = blank();
  const state = {...defaults, ...saved, settings:{...defaults.settings,...saved.settings}};
  for (const key of ["items","lessons","notes","blind"])
    if (!record(state[key])) state[key] = {};
  state.sims = Array.isArray(state.sims) ? state.sims.filter(record) : [];
  for (const key of ["items","lessons","blind"]) {
    for (const [id, value] of Object.entries(state[key])) {
      if (!record(value)) delete state[key][id];
      else if (key === "lessons" && !Array.isArray(value.read)) value.read = [];
      else if (key === "items" && "h" in value) {
        if (!Array.isArray(value.h)) value.h = [];
        else if (!value.h.every(record)) value.h = value.h.filter(record);
      }
    }
  }
  return state;
}
function load(text) {
  try {
    const s = upgrade(JSON.parse(text));
    if (s) return normalize(s);
  } catch {}
  return blank();
}
let disk = read();
let state = load(disk);
let t = null, unavailable = false;
export const saveFailed = () => unavailable;
function write() {
  t = null;
  try {
    // A second tab can save before the storage event is delivered.
    refresh(true);
    const text = JSON.stringify(state);
    if (text !== disk) localStorage.setItem(KEY, text);
    disk = text;
    if (unavailable) {
      unavailable = false;
      window.dispatchEvent?.(new Event("sqs:saved"));
    }
  } catch (e) {
    if (unavailable) return;
    unavailable = true;
    console.warn("save failed", e);
    window.dispatchEvent?.(new Event("sqs:save-error"));
  }
}
export function save(now = false) {
  clearTimeout(t);
  if (now) write(); else t = setTimeout(write,120);
}
export const S = () => state;
export function item(id) { return state.items[id]; }
export function setItem(id, v) { state.items[id] = v; save(true); }
export function lessonState(id) { return (state.lessons[id] ||= { visited: 0, read: [] }); }
export function exportJSON() { return JSON.stringify({ app: "private-pilot-ground", exported: new Date().toISOString(), state }, null, 1); }
export function importJSON(text) {
  const o = JSON.parse(text); const s = upgrade(o && o.state ? o.state : o);
  if (!s || !record(s.items) || ["lessons","notes","blind","savedPages","settings"].some(k=>k in s && !record(s[k]))
      || Object.values(s.lessons || {}).some(v=>!record(v) || ("read" in v && !Array.isArray(v.read)))) {
    throw new Error("Choose a Squawk School progress backup.");
  }
  disk = read();
  state = normalize(s);
  save(true);
}
export function reset() {
  disk = read();
  state = blank();
  save(true);
}
// A tab that has been sitting idle must not overwrite another tab’s newer
// schedule on exit. Answers and their blind-spot state are persisted together.
window.addEventListener("pagehide", () => { if (t != null) save(true); });
// Reapply only the edits since this tab's last write. This path runs on
// conflicting saves, never on a normal keystroke or a single-tab save.
function mergeChanges(base, local, next) {
  for (const k of new Set([...Object.keys(base), ...Object.keys(local)])) {
    if (k === "__proto__" || k === "constructor" || k === "prototype") continue;
    const was = base[k], edit = local[k], other = next[k];
    if (edit === was || JSON.stringify(edit) === JSON.stringify(was)) continue;
    if (edit === undefined) delete next[k];
    else if (record(edit) && record(other)) mergeChanges(was || {},edit,other);
    else if (k === "read" && Array.isArray(edit) && Array.isArray(other)) {
      next[k] = [...new Set([...other,...edit])];
    } else next[k] = edit;
  }
}
function refresh(pending = t != null || unavailable) {
  const text = read();
  if (text === disk || !text) return;
  const next = load(text);
  if (pending && (!disk || next.created === state.created)) {
    mergeChanges(disk ? load(disk) : {}, state, next);
  }
  // An open lesson retains its state object. Include remote deletions
  // (a cleared bookmark or a finished check) as well as additions.
  for (const [id, lesson] of Object.entries(next.lessons)) {
    const existing = state.lessons[id];
    if (!existing) continue;
    for (const k of Object.keys(existing)) if (!Object.hasOwn(lesson,k)) delete existing[k];
    next.lessons[id] = Object.assign(existing, lesson);
  }
  disk = text;
  state = next;
}
window.addEventListener("storage", (event) => { if (event.key === KEY) refresh(); });
window.addEventListener("pageshow", (event) => { if (event.persisted) refresh(); });
