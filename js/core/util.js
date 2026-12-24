export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const pct = (x) => (x < 1 ? Math.min(99, Math.round(x * 100)) : Math.round(x * 100)) + "%";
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

// Go to a hash route; if we are already on it, re-render the page (a plain assignment to the same hash does nothing).
export function goHash(h) { if (location.hash === h) dispatchEvent(new HashChangeEvent("hashchange")); else location.hash = h; }

export function today() {
  const d = new Date(), pad = n => String(n).padStart(2,"0");
  return d.getFullYear() + "-" + pad(d.getMonth()+1) + "-" + pad(d.getDate());
}
