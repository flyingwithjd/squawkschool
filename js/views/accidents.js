import { lessonTag } from "../core/names.js?v=026efb1c50";
// Real cases. Give the student the facts available at the decision point
// before showing the outcome, NTSB findings and course discussion.
import { h, esc } from "../core/util.js?v=026efb1c50";
import { rich, autoTerms } from "../core/rich.js?v=026efb1c50";
import { ACCIDENTS, ACC_AT } from "../../data/accidents.js?v=026efb1c50";
import { pagesOf } from "../core/flow.js?v=026efb1c50";
import { LESSONS } from "../../data/catalog.js?v=026efb1c50";
const pgName = (x) => { const [l, s] = x.split("/"), pg = pagesOf(l).find((q) => q.id === s), L = LESSONS[l]; return `${L ? lessonTag(l) : l} · ${pg ? String(pg.title || pg.label).split(" · ")[0] : s}`; };
const meta = (a) => `${a.year} · ${esc(a.state)} · ${esc(a.type)}`;
const list = (items) => items.map((t) => `<li>${rich(t)}</li>`).join("");
const NOTE = "These accounts come from NTSB final reports. We omit names, registration numbers and airports out of respect for those involved and their families.";
export function accidents(host, id) {
  const p = h("div", { class: "page" }); host.append(p); window.scrollTo(0, 0);
  const i = ACCIDENTS.findIndex((a) => a.id === id);
  if (id && i < 0) { p.innerHTML = `<h2>Case not found.</h2><p><a href="/accidents">All cases →</a></p>`; return; }
  if (!id) {
    p.innerHTML = `<section class="hero"><span class="label">Learn from real accidents · NTSB</span><h1>How good flights go wrong</h1><p>Each case pauses at a decision. Say what you would do and why, then compare your reasoning with the report and the lesson.</p></section>
    <div class="acc-list mt">${ACCIDENTS.map((a) => `<a class="acc-row" href="/accidents/${a.id}"><span class="label">${esc(a.pattern)}</span><span class="acc-t">${esc(a.title)}</span><span class="dim acc-m">${meta(a)}</span></a>`).join("")}</div>
    <p class="dim mt2">${NOTE} Each case quotes the NTSB’s probable cause and links to the original report.</p>`;
    autoTerms(p); return; }
  const a = ACCIDENTS[i], prev = ACCIDENTS[i - 1], next = ACCIDENTS[i + 1];
  p.innerHTML = `<section class="hero"><span class="label">${esc(a.pattern)} · NTSB ${esc(a.ntsb)}</span><h1>${esc(a.title)}</h1><p class="dim">${meta(a)}</p></section>
  <ol class="acc-chain prose">${list(a.story.slice(0, 2))}</ol>
  <div class="note prose" style="font-size:inherit"><span class="label">Pause and decide</span><div>${rich(a.ask)}</div></div>
  <details class="lab-practice prose">
    <summary>What happened next</summary>
    <div style="padding:1em">
      <ol start="3" class="acc-chain">${list(a.story.slice(2))}</ol>
      <p class="dim">${esc(a.hurt)}</p>
      <div class="acc-cause"><span class="label">NTSB probable cause</span><p>“${esc(a.cause)}”</p></div>
      <h3 class="mt2">Where the chain could break</h3><ul class="acc-breaks">${list(a.breaks)}</ul>
      <div class="note"><span class="label">Try a related illustration</span><p style="margin:0.4em 0">${esc(a.practice[1])}</p><a data-case-practice href="/lesson/${esc(a.practice[0])}">Open the exercise →</a></div>
      <div class="figlinks mt2"><span class="label">Study it in the course</span>${a.at.map((x) => `<a class="figlink" href="/lesson/${x}"><span>${esc(pgName(x))}</span><span class="dim">Open →</span></a>`).join("")}</div>
      <div class="src mt2">${esc(a.src)}</div>
      <p><a href="${esc(a.url)}" target="_blank" rel="noopener">Read the NTSB final report (PDF) →</a></p>
      <div class="dim acc-m">If the PDF won’t open, search <a href="https://my.ntsb.gov/aviation" target="_blank" rel="noopener">NTSB CAROL</a> for ${esc(a.ntsb)}.</div>
    </div>
  </details>
  <div class="btns mt2">${prev ? `<a class="btn ghost" href="/accidents/${prev.id}">← Previous case</a>` : ""}<a class="btn ghost" href="/accidents">All cases</a>${next ? `<a class="btn ghost" href="/accidents/${next.id}">Next case →</a>` : ""}</div>
  <p class="dim acc-m mt2">${NOTE}</p>`;
  autoTerms(p);
  // A tap near the bottom of a phone can otherwise reveal the whole
  // explanation below the visible area. Leave Back restoration alone.
  const reveal = p.querySelector("details");
  reveal.querySelector("summary").addEventListener("click", () => {
    if (reveal.open || reveal.getBoundingClientRect().top < innerHeight * .45) return;
    requestAnimationFrame(() => { if (reveal.open && reveal.isConnected) reveal.scrollIntoView({block:"start"}); });
  });
}
// Lesson pages: a link to each real accident that teaches this page (null when there's none).
export function accLinks(lesson, sec) { const cs = ACC_AT[`${lesson}/${sec}`]; if (!cs) return null;
  const d = h("div", { class: "figlinks mt" }); d.innerHTML = `<span class="label">Learn from a real accident</span>` + cs.map((a) => `<a class="figlink" href="/accidents/${a.id}"><span>${esc(a.pattern)} · ${esc(a.title)}</span><span class="dim">NTSB ${esc(a.ntsb)} →</span></a>`).join(""); return d; }
