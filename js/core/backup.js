// Protect progress kept only in this browser: ask for persistent storage
// and remind students to export a copy now and then.
import { S, save, exportJSON } from "./store.js?v=c2f8d58401";
import { download } from "./util.js?v=c2f8d58401";

const DAY = 864e5;
export const REMIND_AFTER = 14 * DAY, REMIND_MIN = 20;

const answered = () => Object.values(S().items).filter(it => it?.n).length;
const record = () => (S().backup && typeof S().backup === "object" ? S().backup : {});

export function exportProgress() {
  S().backup = { ...record(), at: Date.now(), n: answered() };
  save(true);
  download(`squawk-school-progress-${new Date().toISOString().slice(0, 10)}.json`, exportJSON());
}
export const lastExport = () => Number(record().at) || 0;

export function needsBackup(now = Date.now()) {
  const b = record(), n = answered();
  if (n - (b.n || 0) < REMIND_MIN) return false;
  if (b.snooze && now < b.snooze) return false;
  return now - (b.at || 0) >= REMIND_AFTER;
}
export function snoozeBackup(now = Date.now()) {
  S().backup = { ...record(), snooze: now + REMIND_AFTER };
  save(true);
}

let asked = null;
// Resolves true when the browser has agreed to keep this site's data.
export function keepStorage() {
  return asked ||= (async () => {
    try {
      const store = globalThis.navigator?.storage;
      if (!store?.persist) return false;
      return (await store.persisted?.()) || await store.persist();
    } catch { return false; }
  })();
}
// Firefox shows a permission prompt, so there the request waits for a click.
export function keepStorageQuietly() {
  if (!/Firefox\//.test(globalThis.navigator?.userAgent || "")) keepStorage();
}
export async function storageKept() {
  try { return !!(await globalThis.navigator?.storage?.persisted?.()); } catch { return false; }
}
