import pageIndex from "../../data/pageindex.js?v=ca0d48736e";
import { visitState } from "../core/navigation.js?v=ca0d48736e";
import { readinessRule, blindRule, labRule } from "./studyhelp.js?v=ca0d48736e";
import { drawing } from "./illustrations.js?v=ca0d48736e";
import { h, esc, toast, download } from "../core/util.js?v=ca0d48736e";
import { navigate } from "../core/route.js?v=ca0d48736e";
import { S, save, exportJSON, importJSON, reset, saveFailed } from "../core/store.js?v=ca0d48736e";
import { dictionary, findDefinition, loadDictionary } from "../core/dictionary.js?v=ca0d48736e";
import { ktHistory, ktDay } from "../core/kthist.js?v=ca0d48736e";
import { page, foot } from "./layout.js?v=ca0d48736e";

export function tools(host) {
  const p = page(host); const sims = (S().sims || []).filter(s => /^s[1-4]$/.test(s.stage)); const kt = ktHistory(), last = kt[kt.length - 1];
  const lastKt = last ? `Last: ${Math.round(last.score * 100)}% on ${ktDay(last.t)}.` : "Practice with figures and review your answers afterward.";
  const lastSim = sims.length ? ` Last score ${Math.round(sims[sims.length - 1].score * 100)}%.` : "";
  const row = (href, title, sub) => `<a class="tool-row" href="${href}"><span><div class="t">${title}</div><div class="s">${sub}</div></span><span class="chev" aria-hidden="true">→</span></a>`;
  p.innerHTML = `<section class="hero tools-hero"><div><span class="label">Tools</span><h1>Practice &amp; reference</h1></div><a class="tools-set" href="/settings">Settings</a></section>
  <a class="tool-feat lab-feature" href="/flight">${drawing("route")}<span class="label">Flight Lab</span><h3>Make the calls from briefing to shutdown</h3><p>Fly a local circuit, plan a cross-country trip or work through an illustrated skill check. Come back later to try new conditions.</p><span class="go btn arrow">Open Flight Lab</span></a>
  <div class="tools-group" id="tools-practice">
    <span class="label tools-head">Optional practice</span>
    <a class="tool-feat" id="ktest-tile" href="/ktest">${drawing("test")}<span class="label">FAA-style knowledge test</span><h3>60 questions, 2 hours</h3><p>${lastKt}</p><span class="go btn pri arrow">Start</span></a>
    <div class="tool-list">
      ${row("/sim", "Stage practice", `Optional mixed sets with a timer.${lastSim}`)}
      ${row("/today", "Quick practice", "Up to five new or due questions")}
      ${row("/scenario", "Scenario of the day", "Two decisions from your reading")}
      ${row("/presolo", "Pre-solo review", "Prepare for your instructor’s local test")}
      ${row("/figures", "Figure practice", "Read FAA figures step by step")}
    </div>
  </div>
  <div class="tools-group" id="tools-radio">
    <span class="label tools-head">Radio</span>
    <a class="tool-feat" id="radio-tile" href="/radio/">${drawing("tower")}<span class="label">3D Radio Trainer</span><h3>Radio practice</h3><p>Practice one call, try a listening drill or fly from a non-towered field into Class C.</p><span class="go btn pri arrow">Open Radio</span></a>
  </div>
  <div class="tools-group" id="tools-proc">
    <span class="label tools-head">Procedures</span>
    <a class="tool-feat" id="proc-tile" href="/procedures">${drawing("radar")}<span class="label">Checklists</span><h3>From walk-around to shutdown</h3><p>Work through a 172S checklist, inspect the airplane and flag anything that needs another look.</p><span class="go btn pri arrow">Open</span></a>
    <div class="tool-list">
      ${row("/procedures/walk", "Preflight walk-around", "Inspect the airplane at eight stations")}
      ${row("/procedures/start", "Engine start", "Try a cold or warm start")}
      ${row("/procedures/preland", "Before landing", "GUMPS and the written checklist")}
      ${row("/procedures/landing", "Normal landing", "Final, touchdown and rollout")}
    </div>
  </div>
  <div class="tools-group" id="tools-lookup">
    <span class="label tools-head">Reference</span>
    <div class="tool-list">
      ${row("/guide", "Study guide", "Find a skill, try a few questions or open an FAA chapter")}
      ${row("/glossary", "Glossary", "Course and handbook terms")}
      ${row("/lesson/vs1", "V-speeds", "What V<sub>FE</sub>, V<sub>NO</sub> and V<sub>Y</sub> mean")}
      ${row("/accidents", "Accidents", "How good flights go wrong")}
      ${row("/notebook", "My study notes", "Saved decisions and questions for your instructor")}
      ${row("/acs", "ACS lookup", "Find a lesson by topic or test report code")}
      ${row("/coverage", "Skills checklist", "Track the tasks you can explain and demonstrate")}
    </div>
  </div>${foot()}`;
}
export async function prepareGlossary(focus) {
  const [,examples]=await Promise.all([loadDictionary(),import('./examples.js?v=ca0d48736e').catch(()=>null)]);
  return host => glossary(host, focus, examples);
}
function glossary(host, focus, examples) {
  const p = page(host);
  const visit = visitState();
  const slug = k => k.replace(/\s+/g, "-");
  const keys = [...dictionary.keys()].sort();
  const target = focus && (keys.find(k => slug(k) === focus.toLowerCase()) || findDefinition(focus));
  const titles = new Map();
  for (const [lesson, pages] of Object.entries(pageIndex.lessons)) {
    for (const [id,,title] of pages) titles.set(lesson+"/"+id, title);
  }
  p.innerHTML = '<section class="hero"><span class="label">Glossary</span><h1>Terms, plainly</h1><p>Look up a term or abbreviation. Open the lesson to see how it works in flight.</p></section>';
  const inp = h("input", { type:"search", autocomplete:"off", placeholder:"Search terms and definitions", "aria-label":"Search terms and definitions" });
  const results = h("span", { role:"status" });
  const all = h("button", { type:"button", class:"glossary-all" }, "Show all");
  const list = h("div", { class:"glossary-entries" });
  const more = h("button", { type:"button", class:"btn" });
  const field = h("div", { class:"field glossary-lookup" }, inp, h("div",{},results,all));
  p.append(h("div", { class:"glossary-results" }, field, list, more));
  // Search the entire dictionary, but keep a broad query (or clearing the
  // field) from laying out over a thousand definitions on every keystroke.
  const batch = 32;
  let matches, exact, shown;
  const saved = history.state;
  inp.value = visit.filter ?? (typeof saved?.glossaryFilter === "string" ? saved.glossaryFilter : dictionary.get(target)?.term || "");
  function remember() {
    visit.filter = inp.value;
    visit.shown = shown;
    try { history.replaceState({...history.state,glossaryFilter:inp.value,glossaryShown:shown},""); } catch {}
  }
  function row(key) {
    const {term, def, src, page} = dictionary.get(key);
    const lesson = titles.get(page);
    const link = lesson ? `<a class="glossary-lesson" id="read-g-${esc(slug(key))}" href="/lesson/${esc(page)}" aria-label="${esc(lesson)}. Read about ${esc(term)}"><span>${esc(lesson)}</span><span aria-hidden="true">→</span></a>` : "";
    return `<article class="row grow${key===exact?" hit":""}" id="g-${esc(slug(key))}">
      <h2 class="t">${esc(term)}</h2><div class="s">${def}</div>
      <div class="glossary-detail">${src?`<span class="src">${esc(src)}</span>`:""}${link}</div>
    </article>`;
  }
  function append(n) {
    const next = matches.slice(shown, shown+n);
    list.insertAdjacentHTML("beforeend",next.map(row).join(""));
    shown += next.length;
    const count = matches.length;
    const left = count - shown;
    results.textContent = left ? `${shown} of ${count.toLocaleString("en-US")} terms` :
      count ? `${count.toLocaleString("en-US")} ${count===1?"term":"terms"}` : "No matching terms";
    all.hidden = !left && !inp.value;
    all.textContent = left ? "Show all" : "Clear search";
    more.hidden = !left;
    more.textContent = "Show "+Math.min(batch,left)+" more";
  }
  function draw(n = batch) {
    const q = inp.value.trim().toLowerCase();
    exact = q && findDefinition(q);
    const start = [], partial = [], related = [];
    for (const k of keys) {
      if (k === exact) continue;
      if (k.startsWith(q)) start.push(k);
      else if (k.includes(q)) partial.push(k);
      else {
        const entry = dictionary.get(k);
        if (q.length > 2 && entry.also?.some(a => a.toLowerCase().includes(q))) partial.push(k);
        else if (entry.def.toLowerCase().includes(q)) related.push(k);
      }
    }
    matches = start.concat(partial,related);
    if (exact) matches.unshift(exact);
    list.replaceChildren();
    shown = 0;
    append(n);
    const match = q && examples?.illustration(q);
    if (match) {
      const area = exact ? list.firstElementChild : list;
      area.insertAdjacentHTML(exact?"beforeend":"afterbegin",examples.exampleButton(match));
      const show = area.querySelector(".concept-show");
      show.onclick = () => examples.showExample(host,show,match);
      if (!matches.length) results.textContent = "1 interactive example";
    } else if (!matches.length) {
      const spelling=examples?.spellingButton(inp);
      if(spelling) list.append(spelling);
    }
  }
  inp.oninput = () => { draw(); remember(); };
  more.onclick = () => {
    const last = list.lastElementChild;
    append(batch);
    remember();
    const first = last.nextElementSibling;
    first.tabIndex = -1;
    first.focus({preventScroll:true});
    first.scrollIntoView({block:"start"});
  };
  all.onclick = () => {
    if (shown < matches.length) append(matches.length);
    else { inp.value = ""; draw(); }
    remember();
    inp.focus({preventScroll:true});
  };
  const previous = visit.shown ?? saved?.glossaryShown;
  draw(Number.isInteger(previous) && previous>batch ? previous : batch);
  // An explicit glossary URL should also leave the filter within reach.
  // On history traversal let navigation restore the reader's previous place.
  if (target && previous == null && !visit.opened) requestAnimationFrame(() => {
    if (field.isConnected && document.activeElement !== inp) field.scrollIntoView({block:"start",behavior:"instant"});
  });
  visit.opened = true;
}
export function settings(host) { const p = page(host); const st = S();
  p.innerHTML = `<section class="hero"><span class="label">Progress and settings</span><h1>Your study progress</h1><p>Course and Flight Lab progress save in this browser. Export a backup before clearing site data or changing devices. Radio keeps a separate history.</p></section>`;
  const c2 = h("div", { class: "card" }); c2.innerHTML = `<span class="label">New questions per session</span><p class="dim mt" style="font-size:16px">How many new questions each practice session adds, after the ones that are ready to review.</p>`;
  const ch2 = h("div", { class: "chips mt" }); [6, 12, 20].forEach((n) => { const b = h("button", { class: "chip" + (st.settings.newPerSession === n ? " on" : ""), type: "button" }, String(n)); b.onclick = () => { st.settings.newPerSession = n; save(); ch2.querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === b)); }; ch2.append(b); }); c2.append(ch2);
  const c3 = h("div", { class: "card" }); c3.innerHTML = `<span class="label">Backup</span><p class="dim mt" style="font-size:16px">${Object.keys(st.items).length} items with history. Started ${new Date(st.created).toLocaleDateString()}.</p>`;
  const ex = h("button", { class: "btn", type: "button" }, "Export progress"); ex.onclick = () => download(`squawk-school-progress-${new Date().toISOString().slice(0, 10)}.json`, exportJSON());
  const file = h("input", { type: "file", accept: "application/json,.json", hidden: true }); const im = h("button", { class: "btn", type: "button" }, "Import progress"); im.onclick = () => file.click();
  file.onchange = async () => { const f = file.files[0]; if (!f) return; try { const t = await f.text(); if (!confirm("Replace course and Flight Lab progress with the saved backup?")) return; importJSON(t); navigate("/"); if (!saveFailed()) setTimeout(()=>toast("Progress imported."),100); } catch (e) { toast(e.message || "Import failed."); } };
  const rs = h("button", { class: "btn ghost", type: "button" }, "Reset course and Flight Lab"); rs.onclick = () => { if (confirm("Clear course and Flight Lab progress in this browser? Export first to keep a backup.")) { reset(); navigate("/"); if (!saveFailed()) setTimeout(()=>toast("Progress erased."),100); } };
  c3.append(h("div", { class: "btns mt" }, ex, im, rs, file));
  p.append(c2, c3); p.insertAdjacentHTML("beforeend", `<div class="card"><span class="label">How reviews work</span><div class="prose mt" style="font-size:16px"><p>${readinessRule}</p>
    <p>If you got it right, <b>Guessed</b> schedules a review in 12 hours and <b>Fairly sure</b> in 24 hours. With <b>Certain</b>, reviews start at 24 hours, then 3 days, then longer as you keep getting it right.</p>
    <p>${blindRule} Timed exams can include waiting questions. An early correct answer can’t earn readiness or clear a blind spot.</p><p>Inside a lesson, a short Quick Check follows every few pages, and a Knowledge Check ends it. They only ask about pages you've opened, and you can skip any of them. A lesson counts as finished once you've been through it, whatever your score.</p><p><strong>Flight Lab.</strong> ${labRule}</p></div></div>`);
  p.insertAdjacentHTML("beforeend", foot()); }
export function about(host) {
  const p = page(host);
  p.classList.add("references");
  const FAA = "https://www.faa.gov/";
  const books = FAA+"regulations_policies/handbooks_manuals/aviation/";
  const test = FAA+"training_testing/testing/";
  const faaFiles = FAA+"sites/faa.gov/files/";
  const eCFR = "https://www.ecfr.gov/current/title-";
  p.innerHTML = `<section class="hero"><span class="label">About Squawk School</span>
    <h1>Sources and licenses</h1>
    <p>Use the short references in each lesson to check the original material. The study guide matches the pages you’re working on to the right chapters.</p>
    <div class="btns mt"><a href="/guide" class="btn pri">Study guide →</a><a href="/acs" class="btn">Look up an ACS code</a></div></section>`;
  function sources(heading,list) {
    const group = h("section", {class:"reference-group"}, h("h2",{},heading));
    for (const [label,title,url] of list) {
      group.append(h("a",{href:url, target:"_blank", rel:"noopener"},
        h("span",{class:"reference-id"},label),
        h("span",{},title),h("span",{"aria-hidden":"true"},"↗")));
    }
    p.append(group);
  }
  sources("Flying and weather",[
    ["PHAK","Pilot’s Handbook of Aeronautical Knowledge",books+"phak"],
    ["AFH","Airplane Flying Handbook",books+"airplane_handbook"],
    ["AWH","Aviation Weather Handbook",FAA+"regulationspolicies/handbooksmanuals/aviation/faa-h-8083-28b-aviation-weather-handbook"],
    ["RMH","Risk Management Handbook",FAA+"regulationspolicies/handbooksmanuals/risk-management-handbook-faa-h-8083-2a"],
    ["IFH","Instrument Flying Handbook (PDF)",faaFiles+"regulations_policies/handbooks_manuals/aviation/FAA-H-8083-15B.pdf"],
    ["AIM","Aeronautical Information Manual",FAA+"air_traffic/publications/atpubs/aim_html/"],
    ["Charts","Aeronautical Chart Users’ Guide",FAA+"air_traffic/flight_info/aeronav/Digital_Products/aero_guide/"],
    ["Weather","Aviation Weather Center product guide","https://aviationweather.gov/help/data/"]
  ]);
  sources("Private pilot study",[
    ["ACS","Airman Certification Standards for Private Pilot Airplane (PDF)",test+"acs/private_airplane_acs_6.pdf"],
    ["Figures","FAA testing supplement for private pilots (PDF)",faaFiles+"training_testing/testing/supplements/sport_rec_private_akts.pdf"],
    ["Test format","FAA knowledge testing matrix (PDF)",test+"acs/acs_knowledge_test_table.pdf"],
    ["C172S","Skyhawk specifications from Textron Aviation","https://cessna.txtav.com/en/piston/cessna-skyhawk"]
  ]);
  sources("Rules and guidance",[
    ["14 CFR 61","Pilot certificates and qualifications",eCFR+"14/part-61"],
    ["14 CFR 91","Operating and flight rules",eCFR+"14/part-91"],
    ["49 CFR 830","Accident and incident reporting",eCFR+"49/part-830"],
    ["AC","FAA advisory circulars by number and subject",FAA+"regulations_policies/advisory_circulars"]
  ]);
  p.insertAdjacentHTML("beforeend", `<div class="prose">
    <h2>Using this course</h2>
    <p>Squawk School is an independent study aid. Practice questions are for learning. They don’t predict a test score or confer training credit or endorsements. The FAA testing figures are historical examples. Use current publications for flight.</p>
    <p>POH means Pilot’s Operating Handbook. Use the approved manual, supplements and checklist for the specific airplane you fly. Confirm procedures and decisions with your instructor.</p>
    <p>Squawk School has no affiliation with the FAA or Textron Aviation. Cessna and Skyhawk are trademarks of their owner.</p></div>`);
  sources("Credits and license notices",[
    ["3D graphics","three.js · MIT","/LICENSES/three.js-LICENSE.txt"],
    ["Inter","SIL Open Font License","/LICENSES/Inter-OFL.txt"],
    ["IBM Plex Mono","SIL Open Font License","/LICENSES/IBMPlexMono-OFL.txt"],
    ["Radio","Speech recognition model and data","/radio/asr/p1/credits.txt"],
    ["Radio","CMU Pronouncing Dictionary","/LICENSES/CMUdict.txt"],
    ["ONNX Runtime","MIT","/radio/asr/p1/ort-license.txt"],
    ["ONNX Runtime","Third-party notices","/radio/asr/p1/ThirdPartyNotices.txt"],
    ["GSAP","Bundled library notice","/LICENSES/GSAP-NOTICE.txt"]
  ]);
}
