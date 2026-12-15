// Local-only persistence. One key, versioned. No network.
const KEY = "ppg.v1";
const blank = () => ({ v: 1, created: Date.now(), items: {}, lessons: {}, notes: {}, sims: [], blind: {}, settings: { newPerSession: 12 } });   // an old saved settings.confidence is ignored: confidence is always asked
function read() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}
function load(record) {
  try {
    const s = JSON.parse(record);
    if (s?.v === 1) return {...blank(), ...s, settings:{...blank().settings,...s.settings}};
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
export function lessonState(id) { return (state.lessons[id] ||= { visited: 0, sec: 0, read: [] }); }
export function exportJSON() { return JSON.stringify({ app: "private-pilot-ground", exported: new Date().toISOString(), state }, null, 1); }
export function importJSON(text) {
  const o = JSON.parse(text); const s = o && o.state ? o.state : o;
  const record = v => v && typeof v === "object" && !Array.isArray(v);
  if (s?.v !== 1 || !record(s.items) || ["lessons","notes","blind","savedPages","settings"].some(k=>k in s && !record(s[k]))
      || Object.values(s.lessons || {}).some(v=>!record(v) || ("read" in v && !Array.isArray(v.read)))) {
    throw new Error("Choose a Squawk School progress backup.");
  }
  disk = read();
  state = { ...blank(), ...s, testsMerged: true, settings: { ...blank().settings, ...(s.settings || {}) } }; migs.forEach((fn) => { try { fn(state); } catch (e) { console.warn("migration failed", e); } }); save(true);
}
export function reset() {
  disk = read();
  state = blank();
  state.testsMerged = true;
  // Initialize the same migration flags as a fresh load. Otherwise the
  // first reload after reset treats brand-new answers as legacy progress.
  migs.forEach(fn => fn(state));
  save(true);
}
// Additive migrations registered by other modules; each runs on the loaded state now and after every import.
const migs = []; export function migrate(fn) { migs.push(fn); try { fn(state); } catch (e) { console.warn("migration failed", e); } }
// A tab that has been sitting idle must not overwrite another tab’s newer
// schedule on exit. Answers and their blind-spot state are persisted together.
window.addEventListener("pagehide", () => { if (t != null) save(true); });
// Reapply only the edits since this tab's last write. This path runs on
// conflicting saves, never on a normal keystroke or a single-tab save.
function mergeChanges(base, local, next) {
  const record = v => v && typeof v === "object" && !Array.isArray(v);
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
  migs.forEach(fn => fn(state));
}
window.addEventListener("storage", (event) => { if (event.key === KEY) refresh(); });
window.addEventListener("pageshow", (event) => { if (event.persisted) refresh(); });
