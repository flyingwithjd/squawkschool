import { regulationUrl, studyManuals } from "../../data/source-links.js?v=026efb1c50";
import { readinessRule, reviewRule, blindRule, labRule } from "./studyhelp.js?v=026efb1c50";
import { drawing } from "./illustrations.js?v=026efb1c50";
import { h, toast } from "../core/util.js?v=026efb1c50";
import { navigate } from "../core/route.js?v=026efb1c50";
import { S, save, importJSON, reset, saveFailed } from "../core/store.js?v=026efb1c50";
import { ktHistory, ktDay } from "../core/kthist.js?v=026efb1c50";
import { exportProgress, lastExport, keepStorage, storageKept } from "../core/backup.js?v=026efb1c50";
import { STARTS, chooseStart } from "./onboarding.js?v=026efb1c50";
import { mode3d, setMode3d } from "../viz/index.js?v=026efb1c50";
import { page, foot } from "./layout.js?v=026efb1c50";

export function tools(host) {
  const p = page(host); const sims = (S().sims || []).filter(s => /^s[1-4]$/.test(s.stage)); const kt = ktHistory(), last = kt[kt.length - 1];
  const lastKt = last ? `Last: ${Math.round(last.score * 100)}% on ${ktDay(last.t)}.` : "Practice with figures and review your answers afterward.";
  const lastSim = sims.length ? ` Last score ${Math.round(sims[sims.length - 1].score * 100)}%.` : "";
  const row = (href, title, sub) => `<a class="tool-row" href="${href}"><span><div class="t">${title}</div><div class="s">${sub}</div></span><span class="chev" aria-hidden="true">→</span></a>`;
  p.innerHTML = `<section class="hero tools-hero"><div><span class="label">Tools</span><h1>Practice &amp; reference</h1></div><a class="tools-set" href="/settings">Settings</a></section>
  <a class="tool-feat lab-feature" href="/flight">${drawing("route")}<span class="label">Flight Lab</span><h2>Make the calls from briefing to shutdown</h2><p>Fly a local circuit, plan a cross-country trip or work through an illustrated skill check. Come back later to try new conditions.</p><span class="go btn arrow">Open Flight Lab</span></a>
  <div class="tools-group" id="tools-practice">
    <span class="label tools-head">Optional practice</span>
    <a class="tool-feat" id="ktest-tile" href="/ktest">${drawing("test")}<span class="label">FAA-style knowledge test</span><h2>60 questions, 2 hours</h2><p>${lastKt}</p><span class="go btn pri arrow">Start</span></a>
    <div class="tool-list">
      ${row("/sim", "Stage practice", `Optional mixed sets with a timer.${lastSim}`)}
      ${row("/today", "Quick practice", "Up to five new or due questions")}
      ${row("/mental-math", "Mental math", "Runway numbers, wind, fuel and more. Check your work one step at a time.")}
      ${row("/scenario", "Scenario of the day", "Two decisions from your reading")}
      ${row("/presolo", "Pre-solo review", "Prepare for your instructor’s local test")}
      ${row("/figures", "Figure practice", "Read FAA figures step by step")}
    </div>
  </div>
  <div class="tools-group" id="tools-radio">
    <span class="label tools-head">Radio</span>
    <a class="tool-feat" id="radio-tile" href="/radio/">${drawing("tower")}<span class="label">Radio Trainer</span><h2>Radio practice</h2><p>Listen to traffic or fly a route at a towered or non-towered airport.</p><span class="go btn pri arrow">Open Radio</span></a>
  </div>
  <div class="tools-group" id="tools-proc">
    <span class="label tools-head">Procedures</span>
    <a class="tool-feat" id="proc-tile" href="/procedures">${drawing("radar")}<span class="label">Checklists</span><h2>From walk-around to shutdown</h2><p>Work through a 172S checklist, inspect the airplane and flag anything that needs another look.</p><span class="go btn pri arrow">Open</span></a>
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
      ${row("/guide", "Study guide", "Find a skill or open an FAA chapter. Also on the Course page.")}
      ${row("/glossary", "Glossary", "Course and handbook terms")}
      ${row("/lesson/vs1", "V-speeds", "What V<sub>FE</sub>, V<sub>NO</sub> and V<sub>Y</sub> mean")}
      ${row("/accidents", "Accidents", "How good flights go wrong")}
      ${row("/notebook", "My study notes", "Saved decisions and questions for your instructor")}
      ${row("/acs", "ACS lookup", "Find a lesson by topic or test report code")}
      ${row("/coverage", "Skills checklist", "Track the tasks you can explain and demonstrate")}
    </div>
  </div>${foot()}`;
}

export function settings(host) { const p = page(host); const st = S();
  p.innerHTML = `<section class="hero"><span class="label">Progress and settings</span><h1>Your study progress</h1><p>Course and Flight Lab progress save in this browser. Export a backup before clearing site data or changing devices. Radio keeps a separate history.</p></section>`;
  const c2 = h("div", { class: "card" }); c2.innerHTML = `<span class="label">New questions per session</span><p class="dim mt" style="font-size:16px">How many new questions each practice session adds, after the ones that are ready to review.</p>`;
  const ch2 = h("div", { class: "chips mt" }); [6, 12, 20].forEach((n) => { const b = h("button", { class: "chip" + (st.settings.newPerSession === n ? " on" : ""), type: "button" }, String(n)); b.onclick = () => { st.settings.newPerSession = n; save(); ch2.querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === b)); }; ch2.append(b); }); c2.append(ch2);
  const c3 = h("div", { class: "card" }); c3.innerHTML = `<span class="label">Backup</span><p class="dim mt" style="font-size:16px">${Object.keys(st.items).length} items with history. Started ${new Date(st.created).toLocaleDateString()}.</p>`;
  const ex = h("button", { class: "btn", type: "button" }, "Export progress"); ex.onclick = () => { exportProgress(); kept.textContent = "Backup exported just now."; };
  const file = h("input", { type: "file", accept: "application/json,.json", hidden: true }); const im = h("button", { class: "btn", type: "button" }, "Import progress"); im.onclick = () => file.click();
  file.onchange = async () => { const f = file.files[0]; if (!f) return; try { const t = await f.text(); if (!confirm("Replace course and Flight Lab progress with the saved backup?")) return; importJSON(t); navigate("/"); if (!saveFailed()) setTimeout(()=>toast("Progress imported."),100); } catch (e) { toast(e.message || "Import failed."); } };
  const rs = h("button", { class: "btn ghost", type: "button" }, "Reset course and Flight Lab"); rs.onclick = () => { if (confirm("Clear course and Flight Lab progress in this browser? Export first to keep a backup.")) { reset(); navigate("/"); if (!saveFailed()) setTimeout(()=>toast("Progress erased."),100); } };
  c3.append(h("div", { class: "btns mt" }, ex, im, rs, file));
  const kept = h("p", { class: "dim mt eng-kept", role: "status" }, lastExport() ? `Last backup ${new Date(lastExport()).toLocaleDateString()}.` : "No backup exported yet.");
  c3.append(kept);
  if (navigator.storage?.persist) storageKept().then(on => {
    const note = h("p", { class: "dim eng-kept" });
    const yes = "This browser has agreed to keep your progress until you clear it.";
    if (on) note.textContent = yes;
    else note.append(h("button", { type: "button", class: "btn ghost", onclick: async () => {
      note.textContent = await keepStorage() ? yes : "This browser didn’t grant persistent storage. Export a backup regularly.";
    } }, "Ask this browser to keep my progress"));
    c3.append(note);
  });
  const group = (title, copy, options, current, pick) => {
    const card = h("div", { class: "card" }, h("span", { class: "label" }, title), h("p", { class: "dim mt", style: "font-size:16px" }, copy));
    const chips = h("div", { class: "chips mt", role: "group", "aria-label": title });
    for (const [value, text] of options) chips.append(h("button", { class: "chip" + (value === current ? " on" : ""), type: "button", "aria-pressed": String(value === current),
      onclick: ev => { pick(value); for (const x of chips.children) { x.classList.toggle("on", x === ev.currentTarget); x.setAttribute("aria-pressed", String(x === ev.currentTarget)); } } }, text));
    card.append(chips);
    return card;
  };
  const c4 = group("Confidence rating in extra practice", "Lesson checks and scheduled reviews always ask how sure you are.",
    [[false, "Optional"], [true, "Always ask"]], !!st.settings.alwaysRate, v => { S().settings.alwaysRate = v; save(); });
  const c5 = group("Where to start the course", "The home page suggests lessons from this point on.",
    STARTS.map(s => [s.unit, s.title]), st.settings.startAt || STARTS[0]?.unit, chooseStart);
  const c6 = group("3D diagrams", "Lighter shows a still picture first and loads the interactive 3D view when you ask. Automatic does that on slow connections or to save data. This choice applies to this device.",
    [["", "Automatic"], ["ask", "Lighter"], ["auto", "Always 3D"]], mode3d(), setMode3d);
  p.append(c3, c4, c5, c6, c2); p.insertAdjacentHTML("beforeend", `<div class="card"><span class="label">How reviews work</span><div class="prose mt" style="font-size:16px"><p>${readinessRule}</p>
    <p>${reviewRule}</p>
    <p>${blindRule} Timed exams can include topics scheduled for later. An early correct answer can’t raise readiness or clear a blind spot.</p><p>Choose <b>Finish page</b> at the end of each reading to unlock its questions. A lesson counts as <b>Read</b> when you finish its pages and as <b>Checked</b> once you’ve answered a question on each of its core topics. You can skip a check and return later.</p><p><strong>Flight Lab.</strong> ${labRule}</p></div></div>`);
  p.insertAdjacentHTML("beforeend", foot()); }
export function about(host) {
  const p = page(host);
  p.classList.add("references");
  const FAA = "https://www.faa.gov/";
  const books = FAA+"regulations_policies/handbooks_manuals/aviation/";
  const test = FAA+"training_testing/testing/";
  const faaFiles = FAA+"sites/faa.gov/files/";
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
    ["14 CFR 61","Pilot certificates and qualifications",regulationUrl("61")],
    ["14 CFR 91","Operating and flight rules",regulationUrl("91")],
    ["14 CFR 91.155","Basic VFR visibility and cloud clearance",regulationUrl("91.155")],
    ["49 CFR 830","Accident and incident reporting",regulationUrl("830",49)],
    ["AC","FAA advisory circulars by number and subject",FAA+"regulations_policies/advisory_circulars"]
  ]);
  sources("Cessna 172S study copies",[
    ["Round gauges","172SIM, revision 5 · Fly Kentucky",studyManuals.round.url],
    ["Nav III","172SIMAUS-03 with 172SPHAUS-04 · Oregon State Flying Club",studyManuals.nav.url],
    ["GFC 700","172SPHBUS-04 · MFU Pilotenclub",studyManuals.gfc.url]
  ]);
  p.insertAdjacentHTML("beforeend", `<div class="prose">
    <h2>Using this course</h2>
    <p>Squawk School is an independent study aid. Practice questions are for learning. They don’t predict a test score or confer training credit or endorsements. The FAA testing figures are historical examples. Use current publications for flight.</p>
    <p>POH means Pilot’s Operating Handbook. The linked copies are for studying the examples. Two Skyhawks can have different equipment, procedures or limits. For flight, use the approved manual, supplements and checklist for your specific airplane. Confirm procedures and decisions with your instructor.</p>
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
