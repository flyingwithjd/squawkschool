export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Text only. Keep the first credit visible and reserve 100% for a full set.
// Progress meters use the original fraction for their CSS width.
export function pct(x) {
  const rounded = Math.round(x * 100);
  if (x > 0 && rounded === 0) return "<1%";
  return (x < 1 ? Math.min(99, rounded) : rounded) + "%";
}
export function shuffle(a, rnd = Math.random) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export function h(tag, attrs = {}, ...kids) { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) { if (k === "class") e.className = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v); } kids.flat().forEach((c) => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; }
export const NS = "http://www.w3.org/2000/svg";
export function s(tag, attrs = {}, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; }
let toastT; export function toast(msg) { const t = document.getElementById("toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2600); }
export function download(name, text, type = "application/json") { const b = new Blob([text], { type }); const a = h("a", { href: URL.createObjectURL(b), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
// Round up at the displayed precision. A few milliseconds of rendering time
// must not change a 24-hour interval into a different label.
export function fmtDue(ms, now = Date.now()) {
  if (!Number.isFinite(ms)) return "after your first answer";
  if (ms <= now) return "due now";
  const minutes = Math.ceil((ms - now) / 60000);
  const hours = Math.ceil(minutes / 60);
  const [n, unit] = minutes < 60 ? [minutes, "minute"] : hours <= 24 ? [hours, "hour"] : [Math.floor(hours / 24), "day"];
  const rest = unit === "day" ? hours % 24 : 0;
  return `in ${n} ${unit}${n === 1 ? "" : "s"}${rest ? ` ${rest} hour${rest === 1 ? "" : "s"}` : ""}`;
}
export function reviewTime(ms, now = Date.now()) {
  if (ms <= now || !Number.isFinite(ms)) return fmtDue(ms, now);
  const date = new Date(ms).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).replace(/ /g, "\u00a0");
  return `${fmtDue(ms, now)} · ${date}`;
}

export function today() {
  const d = new Date(), pad = n => String(n).padStart(2,"0");
  return d.getFullYear() + "-" + pad(d.getMonth()+1) + "-" + pad(d.getDate());
}

// Optional lesson code and data can arrive after a connection drops.
// Browsers can remember a rejected import for the rest of the document.
// Share one retry at a fresh URL, preserving the build tag, and keep the
// result so revisiting a diagram never starts the same failed request.
const recovery = new Map();
export function loadPart(from, path) {
  const url = new URL(path, from);
  // Literal imports are stamped at build time. A lazy path might instead
  // come from a variable. Inherit the caller's build, never its retry token.
  const version = new URL(from).searchParams.get("v");
  if (version) url.searchParams.set("v", version);
  const key = url.href;
  const next = () => {
    let entry = recovery.get(key);
    if (entry?.promise) return entry.promise;
    if (!entry) recovery.set(key, entry = { attempts:0 });
    url.searchParams.set("retry", String(++entry.attempts));
    return entry.promise = import(url.href).catch(error => {
      entry.promise = null;
      throw error;
    });
  };
  return recovery.has(key) ? next() : import(key).catch(next);
}
