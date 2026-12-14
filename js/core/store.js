// Local-only persistence. One key, versioned. No network.
const KEY = "ppg.v1";
const blank = () => ({ v: 1, created: Date.now(), items: {}, lessons: {}, notes: {}, sims: [], blind: {}, settings: { newPerSession: 12 } });   // an old saved settings.confidence is ignored: confidence is always asked
let state = load();
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return { ...blank(), ...s, settings: { ...blank().settings, ...(s.settings || {}) } }; } catch (e) {}
  return blank();
}
let t = null;
export function save(now = false) {
  clearTimeout(t);
  const write = () => {
    t = null;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn("save failed", e); }
  };
  if (now) write(); else t = setTimeout(write, 120);
}
export const S = () => state;
export function item(id) { return state.items[id]; }
export function setItem(id, v) { state.items[id] = v; save(true); }
export function lessonState(id) { return (state.lessons[id] ||= { visited: 0, sec: 0, read: [] }); }
export function exportJSON() { return JSON.stringify({ app: "private-pilot-ground", exported: new Date().toISOString(), state }, null, 1); }
export function importJSON(text) {
  const o = JSON.parse(text); const s = o && o.state ? o.state : o;
  if (!s || s.v !== 1 || typeof s.items !== "object") throw new Error("This file is not a progress export from this app.");
  state = { ...blank(), ...s, testsMerged: true, settings: { ...blank().settings, ...(s.settings || {}) } }; migs.forEach((fn) => { try { fn(state); } catch (e) { console.warn("migration failed", e); } }); save(true);
}
export function reset() {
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
function refresh() {
  const latest = load();
  if (t == null) {
    // Open lesson views hold a reference to their navigation state.
    for (const [id, lesson] of Object.entries(latest.lessons)) {
      if (state.lessons[id]) latest.lessons[id] = Object.assign(state.lessons[id], lesson);
    }
    state = latest;
    migs.forEach((fn) => fn(state));
  } else {
    // Pending edits (e.g. notes) are local. Answers are written immediately.
    state.items = latest.items;
    state.blind = latest.blind;
  }
}
window.addEventListener("storage", (event) => { if (event.key === KEY) refresh(); });
window.addEventListener("pageshow", (event) => { if (event.persisted) refresh(); });
