import { lessonPlan, practiceGoals } from "./study-plan.js?v=826de2cfe4";
import { practiceLink } from "../core/practice-links.js?v=826de2cfe4";
import { savedPages } from "../core/study.js?v=826de2cfe4";
import { relatedQuestions } from "./related-questions.js?v=826de2cfe4";
import { studyPage } from "./study-page.js?v=826de2cfe4";
import { lessonOutline, icon } from "./study-tools.js?v=826de2cfe4";
import { lessonStep, pinLesson, moveLesson, previousPage, visitState } from "../core/navigation.js?v=826de2cfe4";
import { taskKeys } from "../core/acs-index.js?v=826de2cfe4";
import { book as checklists } from "../../data/checklists/catalog.js?v=826de2cfe4";
import { ACS_TASKS } from "../../data/acs.js?v=826de2cfe4";
import { debrief, noteField } from "./notebook.js?v=826de2cfe4";
import { studyInfo } from "./studyhelp.js?v=826de2cfe4";
import { lessons as labLessons, phases } from "../core/circuit.js?v=826de2cfe4";
import { h, esc, pct, reviewTime, today } from "../core/util.js?v=826de2cfe4";
import { navigate } from "../core/route.js?v=826de2cfe4";
import { S, save, lessonState } from "../core/store.js?v=826de2cfe4";
import { LESSONS, QUESTIONS } from "../../data/catalog.js?v=826de2cfe4";
import { loadGuide } from "../../data/guide/index.js?v=826de2cfe4";
import { loadLesson } from "./lesson-content.js?v=826de2cfe4";
import { practiceHome, stats, onlyReached, followingLesson, lessonDone } from "../core/progress.js?v=826de2cfe4";
import { pagesOf, readingLink, plan, guidedSet, pendingCheck, trackCheck, pickDrill, KC_SET, wrapPool, pageIds, pageBlind, cpState, cpMark, finish } from "../core/flow.js?v=826de2cfe4";
import { get, canAsk, nextReviewAt } from "../core/srs.js?v=826de2cfe4";
import { rich, autoTerms } from "../core/rich.js?v=826de2cfe4";
import { keepInputs } from "../viz/input-state.js?v=826de2cfe4";
import { mountViz, destroyAll } from "../viz/index.js?v=826de2cfe4";
import { allLabel, withQuestions, practiceButton } from "./practice.js?v=826de2cfe4";
import { mergeSections } from "./merge-sections.js?v=826de2cfe4";
import { progressMenu, readingHtml } from "./progmenu.js?v=826de2cfe4";
import { lessonReading, pohLocator } from "../core/reading.js?v=826de2cfe4";
import { inlineCitations, pagePublications } from "../core/publications.js?v=826de2cfe4";
import { CASE_SOURCES } from "../../data/references.js?v=826de2cfe4";
import { figLinks } from "./figview.js?v=826de2cfe4";
import { accLinks } from "./accidents.js?v=826de2cfe4";
export { mergeSections, loadLesson };
const KIND = { ground: "Ground lesson", flight: "Flight lesson briefing", module: "Short lesson" };
// Discussion follows the selected illustration, including a direct teaching link.
export function pageCases(lesson, page, target) {
  return [].concat(page.viz||null).map((_,i)=>{
    const base=lesson.reasoning?.[page.id+(i?"/"+(i+1):"")];
    if (!target?.focus || target.pane!==i) return base;
    const letter=page.viz?.type==="mnemo" && /^([a-z0-9]+)-([a-z1][1-5]?)$/.exec(target.focus);
    const focus=letter?letter[1]:target.focus;
    if (base?.initialFinding && base.initialFinding===focus) return {...base,focus};
    if (!Object.hasOwn(base?.topics||{},focus)) return base;
    const reason={...base.topics[focus],focus};
    if (base.initialFinding) reason.inspection=base;
    return letter&&lesson.memory ? lesson.memory.letterCase(reason,letter[2]) : reason;
  });
}
// A teaching link and the corresponding activity share the authored
// starting conditions. Ordinary lessons can also opt in, or start with
// a baseline for the learner to change. Never mutate a shared spec.
export function caseIllustration(spec, reason) {
  if (reason?.initial === undefined) return spec;
  return {...spec, opts:{...spec.opts, initial:reason.initial}};
}
// Keep one instrument or aircraft on screen at a time. A second view
// only loads if requested, and keeps its state when switching back.
const views = {
  "gl8/brief": ["Return trip", "Call Flight Service"],
  "gl8/adv": ["G-AIRMET","Convective SIGMET"],
  "gl8/atcwx": ["Radar reports","Hidden storm"],
  "gl15/apt": ["Airport lights","Towers & wires"],
  "gl15/land": ["Find the runway","Glidepath"],
  "gl15/equip": ["Night equipment","Three views"],
  "gl4/radar": ["Radar & ADS-B", "Handoff"],
  "gl4/see": ["Traffic scan", "Clear a turn"],
  "fl2/att": ["Controls", "Sight picture", "Trim"],
  "gl2/airframe": ["Gear types", "Nosewheel"],
  "gl2/induct": ["Induction ice","Fuel entry"],
  "gl2/heat": ["Muffler cutaway", "Cabin ducts"],
  "gl2/icing": ["Wing section", "Aircraft view", "Frost check"],
  "gl2/gyro": ["Round gauges", "Standby instruments"],
  "gl2/fuellim": ["Gauge and filler tab", "Fuel selector"],
  "gl2/primary": ["Control movement", "Rigging check"],
  "gl3/lift": ["Airfoil", "Flight path"],
  "gl3/newton": ["Venturi", "Wing section"],
  "gl3/plan": ["Span and chord", "Stall pattern"],
  "gl3/stab": ["Pitch stability", "Keel effect"],
  "gl3/drag": ["Drag", "Power and drag"],
  "fl4/dec": ["On final", "Bounce"],
  "fl4/exec": ["Power effects", "Fly the flow"],
  "wx4/da": ["Three heights", "Same airspeed"],
  "wx4/eff": ["Takeoff", "Ridge clearance"],
  "gl11/pic": ["Before flight", "After an emergency"],
  "gl7/circ": ["Wind flow", "Pressure"],
  "gl7/press": ["Station plot", "Wind barb"],
  "gl7/ts": ["Life cycle", "Wing icing"],
  "gl7/front": ["Cross section", "Surface chart"],
  "gl7/fog": ["How fog forms", "View on final"],
  "gl7/precip": ["Visibility", "Warm layer"],
  "gl7/cloud": ["Ceiling", "Shapes", "Cover"],
  "gl8/taf": ["Read a TAF", "Arrival window"],
  "gl10/overview": ["3D model", "Fly a route"],
  "gl14/charts": ["Compare scales", "FAA chart hunt"],
  "gl10/chart": ["Read a boundary", "FAA chart hunt"],
  "gl10/sua": ["Symbols", "Check a crossing"],
  "gl10/other": ["Fast traffic", "VFR routes", "TFR", "Sky scan"],
  "gl8/obs": ["Satellite", "Radar beam"],
  "gl10/wx": ["VFR minimums", "Below the clouds"],
  "gl10/rules": ["Cruise altitude","Equipment"],
  "gl14/gps": ["Navigation sources", "Position check", "DME distance"],
  "gl5/shift": ["Baggage", "Passengers"],
  "gl5/speeds": ["Climb speeds", "Climb plan"],
  "gl5/cruise": ["Power and drag", "Cruise range"],
  "gl13/asi": ["Dial limits", "Compare speeds"],
  "gl13/aihi": ["Attitude", "Heading check"],
  "gl13/block": ["Blockages", "Shared source"],
  "gl14/vor": ["VOR indicator", "Which radial?", "Bearing card"],
  "gl15/def": ["Night windows","Night cross-country"],
  "gl10/classes": ["Entry calls","Satellite airport","On final"],
  "gl4/incursion": ["Clear of the runway?","Change of plan"],
  "fl1/taxi": ["Hold short","Wind in a turn"],
  "fl1/run": ["Departure briefing","Magneto drops"],
  "gl5/runway": ["Landing distance","Wind angle"],
  "gl5/perf": ["Performance chart","Runway length"],
  "gl18/how": ["Cedar lights","Time to turn"],
  "em2/chg": ["Battery current","What stays on?"],
  "vs1/marked": ["Flap limits","Stall margin"],
  "wx2/pat": ["Drift on each leg","Turn to final"],
  "gl14/plan": ["Navigation log", "Fuel remaining", "After the turn"],
  "gl2/other": ["Hydraulics", "Turbines"],
  "gl9/kinds": ["When to land", "Rescue systems"],
  "gl9/terrain": ["Glide range", "Spot the hazard"],
  "gl9/eft": ["Height remaining", "The turn back"],
  "gl9/ctrl": ["Control failures", "Pitch control"],
  "gl9/systems": ["System faults", "Blank display"],
  "wx3/mech": ["Gust factor", "Find the lee"],
  "wx1/comp": ["Runway", "Read the chart"],
  "ap7/twr": ["Who to call", "Taxi to 27"],
  "rc1/tech": ["First call", "Handoff"],
  "ap5/rwy": ["Red warning", "Runway lights"],
  "gl17/med": ["Exam date","BasicMed"],
  "gl17/alc": ["Alcohol","Medication"],
  "gl17/stress": ["Attention","Sleep diary"],
  "gl17/mot": ["Cabin clues","Heater leak"],
  "gl17/eyes": ["Scan outside","Blind spot","Closing traffic"],
  "gl17/sd": ["Flight illusions","Turn sensor"],
  "gl17/ears": ["Ear pressure","Sinuses"],
  "gl17/types": ["Oxygen route","Name the cause"],
  "gl17/hyp": ["Oxygen", "Flight profile"],
  "gl13/vsi": ["Instrument", "Cross-check"],
  "rg2/insp": ["Inspections", "Dates and hours"],
  "ap3/hs": ["Diagram", "Merge"],
  "ap2/elem": ["Runway plan", "On final"],
  "ap2/disp": ["Runway view", "Reverse direction"],
  "fw1/start": ["Checklist", "Interruption"],
  "gl1/ground": ["Engine start", "Steering"],
  "gl1/certs": ["Passengers", "Aircraft ratings"],
  "gl1/engine": ["Four strokes", "Combustion"],
  "gl3/atmo": ["Standard day", "Hot day"],
  "gl1/build": ["Cutaway", "Structure", "Rivet check"],
  "gl1/walk": ["Checklist", "Inspect parts"],
  "gl1/runup": ["Cockpit", "Memory aids"],
  "gl1/papers": ["Aircraft papers", "Check records"],
  "gl11/maint": ["Records", "Who signs?"],
  "gl11/ad": ["Next due", "Applicability"],
  "gl11/asrs": ["NASA report", "Near miss"],
  "gl11/ntsb": ["Cabin fire", "Hangar strike"],
  "rg1/solo": ["Check the entry", "Check the route"],
  "gl11/inop": ["Four checks", "Sunset"],
  "gl2/koel": ["Equipment list", "If it fails"],
  "fl8/xwind": ["Wind", "Touchdown"],
  "fl8/stab": ["Approach", "Memory aid"],
  "gl14/latlong": ["Measure distance", "UTC clock"],
  "gl14/wind": ["Wind triangle", "Memory aid", "Plot by hand"],
  "gl14/lost": ["Chart", "Memory aid", "Intercept signals"],
  "ad1/pave": ["Rework the trip","PAVE cards"],
  "gl16/pave": ["A deadline", "PAVE cards"],
  "gl16/p5": ["Distance to backup", "Five Ps"],
  "gl16/hf": ["Fatigue", "Runway closure"],
  "gl16/sa": ["Next turn", "Passenger briefing"],
  "gl16/work": ["Workload", "Memory aid"]
};
// Small, read-only previews in a quiz or a related question. A saved
// lesson draft must remain the student's own, including nested controls.
export async function previewVisual(visual,key,choice,options={}) {
  const [unit,page]=key.split("/");
  const lesson=await loadLesson(unit);
  if (!visual.isConnected) return;
  const section=lesson.sections.find(s=>s.id===page);
  const specs=[].concat(section.viz);
  const item=typeof choice==="number" ? specs[choice-1] : specs.find(s=>s.type===choice);
  if (!item) throw new Error("Missing illustration for "+key);
  const state=typeof structuredClone==="function" ? structuredClone(options) : JSON.parse(JSON.stringify(options));
  const spec={...item,opts:{...item.opts,...state,embedded:true}};
  if (spec.opts.ramp) visual.classList.add("ramp-host");
  return lessonVisual(visual,[spec],key,{},true);
}

export function lessonVisual(el, specs, key, {exampleIndex, pane, focus, letter, fromTeaching}={}, teaching=false) {
  // Only persist deliberate interactions. Never count previewing a diagram as reading.
  const [id, page] = key.split("/");
  const progress = !teaching && LESSONS[id] ? lessonState(id) : null;
  // A lesson opened from Teaching has its own visit. The student's
  // regular example and any previously revealed answers stay put.
  const saved = fromTeaching ? (visitState().example ||= {}) : progress?.views?.[page] || {};
  function update(change) {
    if (!progress || !el.isConnected) return;
    Object.assign(saved, change);
    if (fromTeaching) return;
    (progress.views ||= {})[page] = saved;
    save();
  }
  specs = specs.map((spec,i) => {
    if (spec.type==="mnemo" && id!=="mn1")
      spec={...spec,opts:{...spec.opts,brief:key}};
    if (focus && i===pane && ["airspace","vspeeds","pitotstatic","mnemo","plane3d"].includes(spec.type))
      spec={...spec,opts:{...spec.opts,focus,letter}};
    const name = spec.opts?.ramp ? "ramp" :
      spec.type === "plane3d" && spec.opts?.mode === "walk" ? "walk" : spec.type;
    if (name==="walk" || spec.opts?.inspection) {
      // Send only actual selections. Hover previews leave the question alone.
      const onFinding=key=>el.dispatchEvent(new CustomEvent("inspection-change",{detail:{pane:i,key}}));
      spec={...spec,opts:{...spec.opts,onFinding}};
    }
    // The classroom checklist is a demonstration, separate from the
    // shared checklist used in the course and the standalone tool.
    if (teaching || (fromTeaching && spec.opts?.teachingFinding))
      return {...spec, opts:{...spec.opts, teaching:true, exploreOnly:true,
        ...(name==="ramp"?{resume:{part:"struts"}}:{})}};
    if (name === "checklist") {
      // Checks are shared with the standalone tool. This visit remembers its
      // place without duplicating progress or making a new read credit.
      const visit = visitState();
      return {...spec, opts:{...spec.opts, resume:visit.checklist || saved.startflow,
        onProgress:value=>{visit.checklist=value}}};
    }
    if (name==="walk" && spec.opts.focus) {
      // A link from search or a teacher gets its own place. Leave the
      // student's regular station, inspection count and choice intact.
      const drafts=visitState().drafts ||= {};
      const item=key+"/walk/"+spec.opts.focus;
      return {...spec,opts:{...spec.opts,resume:drafts[item],onProgress:value=>{drafts[item]=value}}};
    }
    if (!["ramp","walk","worked","axes","startflow","koel","inopflow"].includes(name)) {
      if (!progress) return spec;
      // A detour to a source should preserve even an unscored attempt,
      // including shuffled answers. These drafts exist only in this visit.
      const drafts = visitState().drafts ||= {};
      const draft = drafts[key + "/" + spec.type + (spec.opts?.focus ? "/" + spec.opts.focus+(letter||"") : "")] ||= {};
      return {...spec, opts:{...spec.opts,draft}, onMount:root=>keepInputs(root,draft)};
    }
    const resume=saved[name] ?? (fromTeaching && name==="ramp" ? {part:"struts"} : undefined);
    // An explicit /example link below still takes priority on entry.
    if (name==="worked" && resume?.current != null)
      spec={...spec,opts:{...spec.opts,initial:resume.current}};
    return {...spec, opts:{...spec.opts, resume, onProgress:value => update({[name]:value})}};
  });
  const selected = teaching || exampleIndex == null ? -1 : specs.findIndex(v => v.type === "worked");
  if (selected >= 0) {
    const spec = specs[selected];
    specs[selected] = { ...spec, opts: { ...spec.opts, initial: exampleIndex } };
  }
  if (specs.length === 1) return mountViz(el, specs[0]);
  const group = h("div", { class:"switch-lesson-view", role:"group", "aria-label":"Choose illustration" });
  const panes = specs.map(() => h("div", { class:"lesson-pane" }));
  const choose = index => {
    // On the first visit to a tab its module may still be in flight.
    // Hold the outgoing space until the new illustration paints.
    const next = panes[index];
    if (!next.childElementCount && next.hidden) {
      const height = panes.find(pane => !pane.hidden)?.offsetHeight;
      if (height) next.style.setProperty("--pending-height", height + "px");
    }
    if (index !== (saved.tab ?? 0)) update({tab:index});
    panes.forEach((pane, i) => {
      pane.hidden = index !== i;
      group.children[i].setAttribute("aria-pressed", String(!pane.hidden));
    });
    if (!next.childElementCount) mountViz(next, specs[index]);
    el.dataset.pane=String(index+1);
    el.dispatchEvent(new Event("lesson-pane"));
  };
  // Keep both sides of the equipment exercise on the same example, including
  // when the second pane is opened before the first has finished loading.
  if (key === "fl8/xwind") {
    // The Wind page may never mount when a teacher opens the second view
    // directly. Start with the same inputs in both cases, then read changes.
    const {draft, rwy, wind, kt, personal} = specs[0].opts;
    const conditions = {course:rwy, from:wind, kt, personal, ...draft?.state};
    specs = specs.map(spec => ({...spec, opts:{...spec.opts, conditions}}));
    el.addEventListener("lesson-pane",()=>{
      if (!panes[1].hidden) conditions.render?.();
    });
  }
  if (key === "gl14/plan" && !teaching) {
    // Carry the log's current leg and winds into Fuel. Only plain inputs
    // survive a detour to a source. The listener belongs to this page.
    const {draft,initial}=specs[0].opts;
    const logLink={leg:initial?.leg??0,...draft?.route};
    specs=specs.map(spec=>({...spec,opts:{...spec.opts,logLink}}));
    el.addEventListener("lesson-pane",()=>{
      if (!panes[1].hidden) logLink.refresh?.();
    });
  }
  if (key === "gl11/inop") {
    // Changing the planned arrival can change the first applicable rule.
    // Keep the value across tabs, including a direct link to the clock.
    const lightPlan={
      end:saved.inopflow?.end??specs[1].opts?.draft?.end,
      set(end){
        if(end===this.end)return;
        this.end=end;
        update({inopflow:{end}});
      }
    };
    specs=specs.map(spec=>({...spec,opts:{...spec.opts,lightPlan}}));
    el.addEventListener("lesson-pane",()=>{
      if(panes[0].hidden)lightPlan.updateClock?.();
      else lightPlan.updateChecks?.();
    });
  }
  if (key === "gl2/koel") {
    const opening = specs.find(v=>v.type==="koel").opts?.initial;
    const equipment = { get selection() { return saved.koel || opening; }, open() {
      const i = specs.findIndex(v => v.type === "inopflow");
      choose(i);
      group.children[i].focus({preventScroll:true});
      group.scrollIntoView({block:"start"});
    } };
    specs = specs.map(spec => ({...spec, opts:{...spec.opts, equipment}}));
  }
  specs.forEach((v,i) => group.append(h("button", {type:"button", class:"btn", onclick: () => choose(i)}, views[key]?.[i] || `View ${i + 1}`)));
  el.append(group, ...panes);
  const start = specs[pane] ? pane : saved.tab;
  choose(selected >= 0 ? selected : Number.isInteger(start) && specs[start] ? start : 0);
}
function prose(body) {
  const el = h("div", { class: "prose" });
  el.innerHTML = inlineCitations(rich(body));
  for(const toggle of el.querySelectorAll("button.book-link")){
    toggle.addEventListener("click",()=>{
      const panel=toggle.nextElementSibling;
      panel.hidden=!panel.hidden;
      toggle.setAttribute("aria-expanded",String(!panel.hidden));
    });
  }
  return el;
}
// A single optional side trip below the page. The walk-around already
// embeds its written list, and two emergency pages each cover multiple procedures.
const written = new Map(["bstart","start","taxi","runup","preland","secure","efrestart","efforced","elfire"]
  .map(id=>[checklists[id].lesson,["/"+id,checklists[id].title+" checklist"]]));
for(const key of ["em1/to","em2/eng"])written.set(key,["/emergencies","Emergency checklists"]);
written.set("mn1/chk",["","172S checklists"]);
export function renderPage(sec, S0, terms = autoTerms, lesson = null, target, reasons = [], activity) {
  const key = lesson + "/" + S0.id;
  const intro = S0.first;
  const full = prose(S0.body);
  const pr = intro ? prose(`<p>${intro.text}</p>`) : full;
  pr.classList.add("mt");
  const label = S0.label.split(" · ")[0];
  const title = h("h2", {}, S0.title);
  const onRamp = S0.viz?.opts?.ramp;
  if (!onRamp && label.toLowerCase() !== S0.title.toLowerCase()) sec.append(h("span", { class:"label" }, label));
  sec.append(title, pr);
  if (S0.viz) {
    const opts = [].concat(S0.viz).map((spec,i)=>
      target?.fromTeaching || reasons[i]?.lessonStart ? caseIllustration(spec,reasons[i]) : spec);
    if (target?.memory) opts[0]={...opts[0],opts:{...opts[0].opts,memory:target.memory}};
    const v = opts[0];
    const vh = h("div", { class:onRamp ? "page-visual ramp-host" : "page-visual", "data-lesson-page":key });
    // Keep the first heading with its body. Ramp shortcuts use each heading
    // to connect the selected component to the right part of the reading.
    if (v.before) pr.before(vh);
    else {
      const at = intro || v.after === "end" ? null : v.after ? pr.querySelector(v.after) : pr.firstElementChild;
      if (at && at.parentNode === pr && at.nextElementSibling) {
        const rest = h("div", { class:"prose" });
        while (at.nextSibling) rest.append(at.nextSibling);
        pr.after(vh,rest);
      } else pr.after(vh);
    }
    lessonVisual(vh, opts, key, target);
  }
  // The lead is a prompt for the illustration. The actual reading belongs in
  // the page, including examples and follow-up text on a first visit.
  if (intro) sec.append(h("section",{class:"lesson-reading"},h("h3",{},intro.more),full));
  if (S0.body2) sec.append(prose(S0.body2));
  if (S0.kdr) {
    const k = h("details", { class:"lesson-key" }, h("summary", {}, "Recap and sources"));
    const content = h("div", { class:"kdr" });
    for (const [label, item] of [["Remember", S0.kdr.k], ["Try it", S0.kdr.d], ["Watch for", S0.kdr.r]]) {
      if (!item) continue;
      const block = h("div", {}, h("span", { class:"label" }, label));
      block.insertAdjacentHTML("beforeend", `<p>${rich(item)}</p>`);
      content.append(block);
    }
    k.append(content);
    const {tag,refs,manual,pohSections}=pagePublications(S0,reasons,CASE_SOURCES);
    if (tag) k.append(h("p", {class:"src"},tag));
    if (manual) k.append(h("p",{class:"src"},pohLocator(pohSections)+" · Use the approved handbook and supplements for your airplane."));
    if (refs.length) {
      const links = h("div",{class:"lesson-refs"});
      const anchors = refs.map(ref=>h("a",{href:ref.url,target:"_blank",rel:"noopener",
        title:ref.title,"aria-label":ref.chapter+" · "+ref.title+" (opens in a new tab)"},ref.chapter+" ↗"));
      links.append(...anchors.slice(0,4));
      k.append(links);
      if (anchors.length > 4) k.append(h("details",{class:"answer-refs"},
        h("summary",{},"More sources ("+(anchors.length-4)+")"),
        h("div",{class:"lesson-refs"},anchors.slice(4))));
    }
    const tasks = taskKeys(S0.kdr.codes);
    if (tasks.length) k.append(h("div", {class:"lesson-topics"},
      h("span",{class:"dim"},"Related ACS tasks"),
      tasks.map(code=>h("a", {href:"/acs/"+code, title:ACS_TASKS[code],
        "aria-label":code+" · "+ACS_TASKS[code]}, code.slice(3)))));
    if (lesson) k.append(h("a", {href:"/guide"}, "Study guide →"));
    sec.append(k);
  }
  terms(sec);
  // Keep side trips together and out of the path to the next page.
  const extras = h("details", {class:"lesson-extras"}, h("summary", {}, "Explore beyond this lesson"));
  if (activity) extras.append(h("a", {class:"course-practice",href:activity.href},
    h("span", {class:"label"},activity.type), h("strong", {}, activity.title+"\u00a0→")));
  if (onRamp) extras.append(h("div", {class:"cockpit-trip"},
    h("a", {class:"flight-link", href:"/flight/cockpit"}, "Explore the cockpit →"),
    h("small", {}, "Optional · Your place is saved")));
  if(written.has(key)){
    const [path,title]=written.get(key);
    extras.append(h("div",{class:"cockpit-trip"},
      h("a",{class:"flight-link",href:"/procedures"+path},title+"\u00a0→"),
      h("small",{},"Optional · Your place is saved")));
  }
  const phase = labLessons.indexOf(key);
  if (phase >= 0) extras.append(h("a", { class:"flight-link", href:"/flight/" + phase }, "Flight Lab · " + phases[phase] + " decision →"));
  const fl = lesson && figLinks(lesson, S0.id);
  if (fl) extras.append(fl);
  const al = lesson && accLinks(lesson, S0.id);
  if (al) extras.append(al);
  if (extras.childElementCount > 1) sec.append(extras);
}
// Fetch the reading before unmounting the previous view. A failed import
// goes through the same recovery path as a failed route module.
export async function prepareLesson(id, step, example, view, focus, task) {
  if (!Object.hasOwn(LESSONS,id)) return host => host.append(h("h2", {}, "Lesson not found."));
  const [text, guide, tasks] = await Promise.all([
    loadLesson(id,focus),
    loadGuide(id),
    task ? import("../core/task-study.js?v=826de2cfe4") : null
  ]);
  return host => {
    const p = h("div", {class:"page reader"});
    host.append(p);
    const index = step != null && /^\d+$/.test(step) ? +step : step;
    const fromTeaching=(previousPage().split("?")[0]+"/").startsWith("/teach/"+id+"/"+step+"/");
    const target={exampleIndex:example ? Number(example)-1 : null, pane:view ? Number(view)-1 : null, focus, fromTeaching};
    return build(p, text, id, index, target, guide, tasks?.taskPage(task,id+"/"+step));
  };
}
// Old links and saved places: a number is a page index (one past the pages = briefing card if any, else the end of the
// lesson); a string is a page id or a step key (check1, check2, brief, wrap).
function resolve(steps, sections, hasPrep, v) { const at = (key) => steps.findIndex((s) => s.key === key);
  if (typeof v === "number") return v < sections.length ? at(String(v)) : hasPrep && v === sections.length ? at("brief") : at("wrap");
  if (typeof v === "string") { const k = sections.findIndex((s) => s.id === v); if (k >= 0) return at(String(k)); if (v === "check" || v === "checkyourself") return at("wrap"); const i = at(v); return i >= 0 ? i : /^check\d+$/.test(v) ? at("wrap") : null; }
  return null; }
function build(p, L, id, secIdx, target, {PROMPTS:prompts, ANSWERS:answers, ACTIVITIES, OPENERS}, focused) {
  function sessionLink(step, finished=false) {
    const saved = S().studySession;
    if (saved?.day!==today() || !Array.isArray(saved.stops)) return null;
    const end = step.pages?.at(-1);
    const stop = saved.stops.find(s=>s?.lid===id && s.end===end);
    if (!stop) return null;
    const last = stop===saved.stops.at(-1);
    return h("a", {class:finished ? "btn"+(last?" pri arrow":" ghost") : "session-return", href:"/session"},
      finished && last ? "Finish with a recap" : "Today’s study session");
  }
  const ls = lessonState(id); ls.visited = Date.now(); ls.total = L.sections.length;
  const sections = L.sections.slice(); const hasPrep = !!L.prep; const steps = plan(id, sections, hasPrep);
  let cur = resolve(steps, sections, hasPrep, secIdx ?? lessonStep());
  if (cur == null || cur < 0) { const a = ls.at != null ? resolve(steps, sections, hasPrep, ls.at) : null; cur = a != null && a >= 0 ? a : resolve(steps, sections, hasPrep, ls.sec || 0);
    if (cur == null || cur < 0) cur = 0; }
  const bank = wrapPool(id, sections, !L.includes);
  // Page links can bring questions from other units into the lesson check.
  const shared = bank.filter(q => practiceHome(q) !== id).length;
  const lessonInfo = ({ known, total }) => studyInfo("lesson", { known, total, shared });
  const top = h("section", { class: "hero", style: "margin-bottom:0" });
  const tagLine = L.code;
  top.innerHTML = `<span class="label">${esc(tagLine)}</span><h1>${esc(L.title)}</h1>`;
  top.title = `${L.stage === 4 ? "Review" : "Stage " + (L.stage || 1)} · ${KIND[L.kind] || ""}`;
  const terms = id === "vs1" ? () => {} : autoTerms;
  p.append(top);
  // Included units: a collapsed list on the first page and the wrap-up only, so it never pushes every page's content down.
  let inc = null; if (L.includes) { inc = h("details", { class: "mt units-inc" }); inc.innerHTML = `<summary class="list-head mt2"><span class="label"><span class="intro">This lesson includes </span>${L.includes.length} units ▾</span><span class="label">Readiness</span></summary>${L.includes.map((u) => { const U = LESSONS[u]; const s = stats(wrapPool(u, pagesOf(u), !U.includes)); return `<a class="row" href="/lesson/${u}"><span class="code">${U.code}</span><span><div class="t">${esc(U.title)}</div><div class="s">${esc(U.short || "")}</div></span><span><div class="meter"><i style="width:${s.readiness * 100}%"></i></div></span></a>`; }).join("")}`; }
  // One progress header: thin bar, "12 / 28 | page title", and a list of every page, quick check and the wrap-up (with the readiness and references).
  const prog = progressMenu({ label: "Lesson", listLabel: "All pages", onGo: (i) => go(i) });
  const outline = lessonOutline(top, L, i => go(i));
  const trigger = prog.el.querySelector(".prog-trig");
  trigger.insertAdjacentHTML("afterbegin",icon("list"));
  trigger.title = "Lesson contents";
  p.append(prog.el);
  const body = h("div",{class:"lesson-body"}); p.append(body);
  if (inc) p.append(inc);
  const checkPool = step => step.pages.flatMap(sid => pageIds(id, sid));
  // Students can open Contents before pressing Next or Finish. Update it
  // after the answer and the current check have both been saved.
  function checkProgress(step, ids, resume) {
    const tracking = trackCheck(id, step, ids, resume);
    return {
      previous: tracking.previous,
      onRecord(results) {
        tracking.onRecord(results);
        mark();
      }
    };
  }
  function mark() { const nPages = sections.length; const s0 = steps[cur]; const nRead = sections.filter((x) => ls.read.includes(x.id)).length;
    const pos = s0.kind === "sec" ? s0.si + 1 : s0.kind === "cp" ? s0.to + 1 : s0.kind === "wrap" ? nRead : nPages;
    const title = s0.kind === "sec" ? sections[s0.si].title : s0.label;
    const topic = s0.kind === "sec" && (s0.title || KIND[L.kind]);
    const rows = steps.map((s, i) => { const on = i === cur;
      if (s.kind === "sec") { const S0 = sections[s.si]; const read = ls.read.includes(S0.id); const bl = pageBlind(id, S0.id);
        const group = steps[i-1]?.block !== s.block && s.title && `${s.title} · ~${s.minutes} min`;
        return { i, on, group, unread: !read, cls: read && !on ? "done" : "", ic: read && !on ? "✓" : String(s.si + 1).padStart(2, "0"), t: S0.title || S0.label, tag: bl ? "Blind spot" : "", st: on ? "Now" : read ? "Read" : "" }; }
      const draft = ls.checksInProgress?.[s.key] && (s.kind === "cp" || s.kind === "wrap")
        ? pendingCheck(id, s, s.kind === "cp" ? checkPool(s) : bank) : null;
      const c = s.kind === "cp" ? cpState(id, s.key) : null;
      const done = !draft && (!!c || (s.kind === "wrap" && !!ls.fin && nRead === nPages));
      let st = "";
      if (draft) st = `${draft.left.length} left`;
      else if (c) st = c.skip ? "Skipped" : `${c.ok} of ${c.n} right`;
      else if (s.kind === "cp") st = `${s.size} question${s.size === 1 ? "" : "s"}`;
      else if (s.kind === "wrap") st = kcLine();
      return { i, on, check: s.kind === "cp" || s.kind === "wrap", cls: "chk" + (done && !on ? " done" : ""), ic: done && !on ? "✓" : "•", t: s.label, st: on ? "Now" : st }; });
    const lessonStats = stats(bank);
    prog.el.dataset.kind = s0.kind;
    outline.update(rows,nRead,nPages);
    prog.update({ outline:study?.outline, lab: `${pos} / ${nPages}`, width: String(nPages).length * 2 + 3, pct: nRead / nPages, title, topic, spoken: s0.kind === "wrap" ? `${nRead} of ${nPages} pages read` : `Page ${pos} of ${nPages}`, rows, sum: `${nRead} of ${nPages} read`,
      foot: `<span class="pct" id="lready">readiness ${pct(lessonStats.readiness)}${lessonInfo(lessonStats)}</span>`, reading: readingHtml(lessonReading(id)) }); }
  const legacy = (s) => s.kind === "sec" ? s.si : s.kind === "cp" ? s.to : sections.length;
  const stepTitle = step => step.kind === "sec" ? sections[step.si].title : step.label;
  const stepPage = step => step.kind === "sec" ? sections[step.si].id : null;
  function savePosition(visited = Date.now()) {
    const step = steps[cur];
    const page = stepPage(step);
    ls.visited = visited;
    pinLesson(step.key, stepTitle(step), page, ls.visited);
    ls.sec = legacy(step);
    ls.at = step.key;
    ls.page = page;
    save(true);
  }
  function go(i, mode = "jump") {
    if (!steps[i]) return;
    const step = steps[i], visited = Date.now();
    if (cur !== i && !moveLesson("/lesson/" + id + "/" + step.key, mode, stepTitle(step), stepPage(step), visited)) return;
    target = undefined;
    cur = i;
    savePosition(visited);
    render();
    body.querySelector(".sec")?.focus({ preventScroll:true });
    toTop();
  }
  // Jump once after replacing the previous section. A delayed second jump
  // can move Next out from under a tap or interrupt a new scroll gesture.
  function toTop() { window.scrollTo({top:0, left:0, behavior:"instant"}); }
  let sess = null, study;
  const backTo = () => navigate(L.module ? "/module/" + L.module : "/course");
  function render() { study?.destroy(); study = null; body.innerHTML = ""; sess && sess.destroy && sess.destroy(); sess = null; destroyAll();
    const s = steps[cur]; const sec = h("section", { class: "sec", tabindex:"-1" }); body.append(sec);
    p.dataset.title = stepTitle(s) + " · " + L.code;
    document.title = p.dataset.title + " · Squawk School";
    sec.setAttribute("aria-label",stepTitle(s));
    p.classList.toggle("is-reading",s.kind==="sec");
    if (s.kind === "sec") {
      const spec = sections[s.si];
      const reasons=pageCases(L,spec,target);
      const selected=reasons[target?.pane];
      const focus=selected?.letter ? selected.cue[0] : selected?.focus || (/^[A-G]$/.test(target?.focus)?target.focus:null);
      const key = id + "/" + spec.id;
      const memory=id==="mn1" ? L.reasoning[spec.id] : null;
      renderPage(sec, spec, terms, id, {...target,focus,letter:selected?.letter,memory}, reasons, practiceLink(key));
      sec.classList.toggle("lead", !!(spec.viz && [].concat(spec.viz)[0].before));
      sec.dataset.readingPage = key;
      study = studyPage(sec, {key, spec, reasons, memory, cue:prompts[key], answer:answers[key], actions:ACTIVITIES[key], opener:OPENERS[key], progress:prog});
    }
    else if (s.kind === "prep") { briefing(sec); terms(sec); }
    else if (s.kind === "cp") checkpoint(sec, s);
    else if (id === "gl19") sec.append(debrief(true));
    else wrapUp(sec);
    top.classList.add("compact"); mark(); if (inc) inc.hidden = !(cur === 0 || s.kind === "wrap");
    // A check has its own continue and skip actions. A second pager used
    // to let learners bypass the skip marker and reopen the same check.
    if (s.kind === "cp" || s.kind === "wrap" && id !== "gl19") return;
    // Allow long titles to wrap between words.
    const nav = h("nav", { class: "secnav", "aria-label": "Lesson sections" });
    const cell = (cls, label, title) => { const b = h("button", { class: "pg " + cls, type: "button" }); b.append(h("span", { class: "pg-l" }, label), h("span", { class: "pg-t" }, title)); if (title) b.title = title; return b; };
    const prev = cur > 0 ? cell("prev", "← Previous", stepTitle(steps[cur - 1])) : h("span", { class: "pg-gap", "aria-hidden": "true" }); if (cur > 0) prev.onclick = () => go(cur - 1,"previous");
    const last = cur >= steps.length - 1;
    // Only a deliberate finish at the end of the reading unlocks its questions.
    // Following a reference, peeking at Contents or backing up is not completion.
    const pageId = s.kind === "sec" ? sections[s.si].id : null;
    const finishPage = pageId && !ls.read.includes(pageId);
    const task = focused && pageId===secIdx && location.pathname.includes("/task/") ? focused : null;
    const nx = task ? cell("next",finishPage ? "Finish page →" : "Continue →", task.next) : cell("next", finishPage ? "Finish page →" : last ? "Done →" : "Next →",
      last ? "Back to course" : stepTitle(steps[cur+1]));
    nx.onclick = () => {
      if (!nx.isConnected || steps[cur] !== s) return;
      if (finishPage && !ls.read.includes(pageId)) {
        ls.read.push(pageId);
        if (last) save(true);
      }
      if (task) return task.advance();
      if (last) backTo();
      else go(cur + 1,"next");
    };
    if (!body.querySelector(".quiz")) {
      if (task) {
        const session = cell("prev","← Session · "+task.position,task.title);
        session.onclick=()=>navigate(task.home);
        nav.append(session,nx);
      } else nav.append(prev,nx);
      // Keep the onward step next to the reading. References and optional
      // side trips are still available after it.
      const end = sec.querySelector(":scope > .study-ask") || sec.querySelector(":scope > .study-flow");
      if (end) end.after(nav); else body.append(nav);
      if (pageId) relatedQuestions(id+"/"+pageId, nav, study.point);
      const sessionBack = !task && pageId && sessionLink(s);
      if (sessionBack) nav.after(sessionBack);
      if (!task && s.kind === "sec" && s.title) {
        const count = s.to - s.si;
        const label = count === 0 ? "Next" : count === 1 ? "1 more page" : count+" more pages";
        nav.before(h("p", {class:"section-pace"}, label+" · "+s.questions+(s.questions===1?" question":" questions")+" at this stop"));
      }
    }
  }
  // Hide the pager while questions are on screen; the session's own buttons lead on.
  // Once a quiz session starts, the step's own eyebrow and big heading ("Knowledge Check · GL2" / "Knowledge Check", "Quick check N · pages" /
  // "Quick check") go too: the progress header above already says it, so the question moves up and nothing is repeated.
  const startSession = (sec) => { sec.querySelectorAll(".cp-intro").forEach((n) => n.remove()); [...sec.children].forEach((n) => { if (n.matches("h2, span.label")) n.remove(); }); body.querySelectorAll(".secnav").forEach((n) => n.remove()); const box = h("div", { class: "quiz-in-lesson" }); sec.append(box); return box; };
  const skipBtn = (onclick) => h("button", { class: "btn ghost skip-now", type: "button", onclick }, "Keep reading");
  // Give a direct visit to a check a concrete way to start. The page
  // number in the progress menu is the end of a block, not its first gap.
  function nextUnread(i) {
    const step = steps[i];
    return h("p", {class:"read-next"},
      h("span", {class:"label"}, "Next unread · Page " + (step.si+1)),
      h("strong",{},stepTitle(step)));
  }
  function readingTip(holder, due) {
    const text = holder.querySelector(".cp-msg");
    text.replaceChildren("Use ", h("strong",{},"Finish page"), " at the end of the reading to open its questions.");
    if (Number.isFinite(due)) text.append(" Your next review is " + reviewTime(due) + ".");
  }
  // Another tab can answer questions while this introduction is open or
  // the bank is loading. Resume the latest draft with all its earlier grades.
  function withCheck(step, pool, offered, resume, begin) {
    const ids = step.kind === "cp" ? offered : pool;
    return withQuestions(ids, ({session}) => {
      const current = pendingCheck(id, step, pool);
      if (current) {
        const loaded = new Set([...ids, ...(resume?.previous || []).map(r => r.id)]);
        if (current.left.every(q => loaded.has(q)) && current.previous.every(r => loaded.has(r.id))) {
          if (current.previous !== resume?.previous) mark();
          return begin(session, current.left, current);
        }
      } else if (!resume && offered.every(q => canAsk(q)) && onlyReached(offered).length === offered.length) {
        return begin(session, offered, null);
      }
      // The previous set ended or changed owners. Show its new choices
      // before starting a different set or fetching any more questions.
      render();
      body.querySelector(".sec")?.focus({preventScroll:true});
    }, resume);
  }
  // Leaving before the first answer keeps this stop open, including any
  // draft written in another tab. A recap or Next would imply credit.
  function emptyCheck(step) {
    const again = h("button", { class:"btn pri", type:"button", "data-primary":"", onclick:()=>go(cur) },
      step.kind === "cp" ? "Back to Quick Check" : "Back to Knowledge Check");
    return h("div", { class:"btns mt2 next-btns" }, again, sessionLink(step));
  }
  // A quick check uses only the pages in this stop.
  function checkpoint(sec, s) { const pool = checkPool(s); const resume = pendingCheck(id, s, pool);
    const ids = resume?.left || guidedSet(id, s, pool); const unread = s.pages.filter((sid) => !ls.read.includes(sid));
    const titles = s.pages.map((sid) => sections.find((x) => x.id === sid)).map((x) => x.title || x.label);
    const due = nextReviewAt(onlyReached(pool));
    const st = cpState(id, s.key); const range = s.from === s.to ? `page ${s.from + 1}` : `pages ${s.from + 1}–${s.to + 1}`;
    sec.innerHTML = `<span class="label">Quick Check ${s.n} · ${range}</span><h2>${esc(s.title || "Try it")}</h2>`;
    const intro = h("div", { class: "cp-intro" }); sec.append(intro);
    const missing = steps.findIndex(step=>step.kind === "sec" && sections[step.si].id === unread[0]);
    let msg;
    if (resume) msg = `${ids.length} question${ids.length === 1 ? "" : "s"} left. Your earlier answers are saved.`;
    else if (ids.length) {
      msg = `${ids.length} question${ids.length > 1 ? "s" : ""} from the pages you’ve finished. You can keep reading at any time.`;
      if (st?.done) msg += ` Last time you got ${st.ok} of ${st.n} right.`;
    } else if (missing >= 0) msg = "";
    else msg = Number.isFinite(due) ? "You’re caught up. Your next review of these pages is " + reviewTime(due) + "." : "You’re caught up on these pages.";
    intro.append(h("p", {class:"dim mt cp-msg"}, msg));
    if (!ids.length && missing >= 0) {
      readingTip(intro,due);
      intro.append(nextUnread(missing));
    }
    const pageList = h("details",{class:"check-pages"},h("summary",{}, "Review these pages"));
    s.pages.forEach((sid,i)=>pageList.append(h("a",{href:`/lesson/${id}/${sid}`},
      h("span",{class:"page-index"},String(s.from+i+1).padStart(2,"0")), titles[i],
      ls.read.includes(sid) ? h("span",{class:"read-tick","aria-label":"Read"},"✓") : null)));
    const startB = h("button", { class: "btn pri arrow", type: "button", "data-primary": "" }, resume ? "Resume" : "Start");
    startB.onclick = withCheck(s, pool, ids, resume, (session, queue, draft) => { const box = startSession(sec);
      sess = session(box, { ...checkProgress(s, queue, draft), queue, mode: "learn", title: `${L.code} · Quick Check ${s.n}`, label: `${L.code} · Quick Check ${s.n}`, inLesson: true, doneLabel: "Quick Check done", onExit: () => go(cur + 1,"next"),
        endButtons: ({ correct, total, results }) => {
          if (!total) return emptyCheck(s);
          // The last grade already closed this check. Only an early End
          // needs to close a draft, and another tab may have moved on.
          const saved = ls.checksInProgress?.[s.key]?.previous;
          if (total && saved?.length === total && saved.every((r,i) => r.id === results[i].id && r.ok === results[i].ok)) {
            cpMark(id, s.key, { done: 1, ok: correct, n: total });
          }
          mark();
          const nx = steps[cur + 1]; const b = h("div", { class: "btns mt2 next-btns" });
          const link = sessionLink(s,true);
          // Put one fresh example within reach. It doesn't repeat the
          // scored attempt, and the student can always go on reading.
          const missed=results.find(r=>!r.ok && r.conf==="sure") || (!correct && results.find(r=>!r.ok));
          const practice=missed && practiceButton(QUESTIONS[missed.id]);
          if (practice) {
            practice.classList.add("pri");
            practice.dataset.primary="";
            b.append(practice);
            link?.classList.remove("pri");
          }
          const last = link?.classList.contains("pri");
          const c = h("button", { class: "btn arrow" + (last || practice ? " ghost" : " pri"), type: "button", "data-primary": !last && !practice }, "Continue · "+stepTitle(nx));
          c.onclick = () => go(cur + 1,"next");
          if (last) { link.dataset.primary=""; b.append(link,c); }
          else { b.append(c); if(link) b.append(link); }
          return b;
        } });
    });
    const bt = h("div", {class:"btns mt cp-btns"});
    if (ids.length) {
      bt.append(startB,skipBtn(() => { cpMark(id, s.key, {skip:1}); go(cur + 1,"next"); }));
    } else if (missing >= 0) {
      bt.append(h("button",{class:"btn pri arrow",type:"button","data-primary":"",onclick:()=>go(missing)}, "Read page " + (steps[missing].si+1)));
      bt.append(h("button",{class:"btn ghost",type:"button",onclick:()=>go(cur+1,"next")}, "Skip to page " + (s.to+2)));
    } else {
      bt.append(h("button",{class:"btn pri arrow",type:"button","data-primary":"",onclick:()=>go(cur+1,"next")}, "Continue"));
    }
    if (ids.length || missing < 0)
      bt.append(h("button",{type:"button",class:"btn ghost",onclick:()=>go(cur-1,"previous")}, "Previous page"));
    intro.append(bt,pageList);
    const link = sessionLink(s);
    if (link) intro.append(link);
  }
  function kcLine() {
    return id === "gl19" ? "" : ls.fin && lessonDone(id) ? "Visited" : "Optional";
  }
  // A lesson can end with a short, voluntary check. Only actual misses
  // suggest pages to revisit. The long bank is always a separate choice.
  function wrapUp(sec) {
    const stop = steps[steps.length - 1];
    const reached = onlyReached(bank);
    const guided = !ls.fin || !lessonDone(id);
    const resume = guided && pendingCheck(id, stop, bank);
    const ids = guided ? (resume?.left || guidedSet(id, stop, bank)) : pickDrill(bank, KC_SET);
    const unread = steps.findIndex(step => step.kind === "sec" && !ls.read.includes(sections[step.si].id));
    const complete = unread === -1;
    const nextId = followingLesson(id);
    const nextUnit = nextId && nextId !== id ? LESSONS[nextId] : null;
    const seen = new Set(resume?.previous?.map(r => r.id));
    const done = () => { if (complete) finish(id); mark(); };
    const forward = (primary) => {
      const attrs = { class: "btn arrow" + (primary ? " pri" : " ghost"), "data-primary": primary };
      if (!complete) return h("button", { ...attrs, type: "button", onclick: () => go(unread) }, "Continue reading");
      if (nextUnit) return h("a", { ...attrs, href: readingLink(nextUnit.id), onclick: done }, "Next · " + nextUnit.title);
      return h("a", { ...attrs, href: "/notebook", onclick: done }, "My study notes");
    };
    const followUp = (afterCheck = false) => {
      const el = h("div", { class: "lesson-recap" });
      const revisit = sections.filter(s => ls.read.includes(s.id) && pageBlind(id, s.id));
      if (revisit.length) {
        const topics = h("details", { class: "check-pages" }, h("summary", {}, `Blind spots across this lesson · ${revisit.length} page${revisit.length === 1 ? "" : "s"}`));
        for (const s of revisit) topics.append(h("a", { href: `/lesson/${id}/${s.id}` }, s.title || s.label));
        el.append(topics);
      }
      if (L.goals) {
        const picks = practiceGoals(L.goals, afterCheck);
        if (picks) el.append(picks);
      }
      const extra = h("details", { class: "check-pages kc-detail" }, h("summary", {}, "More practice and progress"));
      const st = stats(bank);
      extra.insertAdjacentHTML("beforeend", `<p class="kc-stat"><span>Full practice bank · <b>${st.seen} of ${st.total}</b> tried</span> <span>Readiness · <b>${st.known} of ${st.total}</b> (${pct(st.readiness)})${lessonInfo(st)}</span></p>`);
      const ordered = allLabel(reached, seen.size ? 0 : ids.length);
      if (ordered) extra.append(h("button", { class: "btn", type: "button", onclick: withQuestions(bank, ({practiceSet}) => {
        sess?.destroy?.();
        sec.querySelector(".quiz-in-lesson")?.remove();
        const box = startSession(sec);
        sess = practiceSet(box, { ids: bank, key: id, all: true, title: L.code, label: L.code, onExit: backTo, onRecord: mark, inLesson: true });
      })}, ordered));
      if (["gl6", "fl7", "gl12", "gl18"].includes(id)) extra.append(h("a", { href: "/sim" }, "Timed practice →"));
      const activity = practiceLink(({rc1:"rc1/call",gl10:"gl10/classes",gl4:"gl4/entry",ap3:"ap3/hold",ap7:"ap7/ctaf"})[id]);
      if (activity) extra.append(h("a", { href:activity.href }, "Practice on the radio →"));
      el.append(extra);
      const saved = savedPages().filter(p=>p.key.startsWith(id+"/"));
      const notes = h("details",{class:"check-pages", open:!!S().questionsForCFI?.[id]},
        h("summary",{}, "Notes and next practice"));
      for (const page of saved) notes.append(h("a",{href:page.href},page.number + " · " + page.title));
      notes.append(noteField(id,id === "gl1" ? "What would you like to inspect with your instructor?" : "What would you like to ask your instructor?",false),lessonPlan(id));
      el.append(notes);
      return el;
    };
    sec.innerHTML = `<span class="label">${esc(L.code)} · ${complete ? "Lesson complete" : "Optional practice"}</span><h2>${complete ? "What stuck with you?" : "Knowledge Check"}</h2>`;
    const intro = h("div", { class: "cp-intro" });
    const due = nextReviewAt(reached);
    const message = resume ? "Your earlier answers are saved. Pick up where you left off."
      : !complete ? ids.length ? "Practice the topics you’ve finished or pick up at the first unread page."
        : ""
      : ids.length ? "Try a short set or move on. You can come back here anytime."
      : Number.isFinite(due) ? "Your next review of these pages is " + reviewTime(due) + "." : "You’re all set for now.";
    const buttons = h("div", { class: "btns mt cp-btns" });
    const start = withCheck(stop, bank, ids, resume, (session, queue, draft) => {
      draft?.previous.forEach(r => seen.add(r.id));
      runKC(session, startSession(sec), queue, guided ? checkProgress(stop, queue, draft) : undefined);
    });
    if (ids.length) buttons.append(h("button", { class: "btn arrow" + (complete && !ls.fin ? " pri" : ""), type: "button", "data-primary": complete && !ls.fin, onclick: start },
      `${resume ? "Resume ·" : ids.every(q => get(q)?.n) ? "Review" : "Practice"} ${ids.length} question${ids.length > 1 ? "s" : ""}`));
    const main = forward(!ids.length || !complete || !!ls.fin);
    if (main.classList.contains("pri")) buttons.prepend(main); else buttons.append(main);
    intro.append(h("p", {class:"dim mt cp-msg"}, message));
    if (!message) readingTip(intro,due);
    if (!complete) intro.append(nextUnread(unread));
    intro.append(buttons, followUp(),
      h("button", { type: "button", class: "btn ghost", onclick: () => go(cur - 1,"previous") }, "← Previous page"));
    sec.append(intro);
    function runKC(session, box, q, tracking = {onRecord:mark}) {
      q.forEach(x => seen.add(x));
      box.innerHTML = "";
      sess = session(box, { ...tracking, queue: q, mode: "learn", title: `${L.code} · Knowledge Check`, label: `${L.code} · Knowledge Check`, inLesson: true, doneLabel: "Practice complete", onExit: () => go(cur),
        endButtons: ({ total }) => {
          if (!total) return emptyCheck(stop);
          done();
          const nx = pickDrill(bank, KC_SET, seen);
          const buttons = h("div", { class: "btns mt2 next-btns" }, forward(true));
          const link = sessionLink(stop,true);
          if(link) buttons.append(link);
          if (nx.length) buttons.append(h("button", { class: "btn", type: "button", id: "kc-more", onclick: () => {
            sess?.destroy?.(); runKC(session, box, nx); box.scrollIntoView({block:"start"});
          }}, `Practice ${nx.length} more`));
          buttons.append(h("button", { class: "btn ghost", type: "button", onclick: backTo }, "Course"));
          return h("div", { class: "kc-end" }, buttons, followUp(true));
        }
      });
    }
  }
  function briefing(sec) { const P = L.prep;
    sec.innerHTML = `<span class="label">Briefing card</span><h2>Before and after the flight</h2>
    <div class="cards2 mt">${[["What to expect", P.expect], ["Chair-fly this", P.chairfly], ["Common mistakes", P.mistakes], ["Debrief questions", P.debrief]].filter((x) => x[1]).map(([t, list]) => `<div class="card"><span class="label">${t}</span><ul class="prose mt" style="font-size:16.5px">${list.map((x) => `<li>${rich(x)}</li>`).join("")}</ul></div>`).join("")}</div>
    ${P.note ? `<div class="note cfi">${rich(P.note)}</div>` : ""}<h3 class="mt2">Your debrief notes</h3><p class="dim" style="font-size:16px">Saved only on this device. Write what went well, what to fix, and what your instructor said.</p>`;
    const ta = h("textarea", { "aria-label": "Debrief notes" }); ta.value = S().notes[id] || ""; ta.oninput = () => { S().notes[id] = ta.value; save(); }; sec.append(ta, lessonPlan(id)); }
  savePosition(); // Preserve a visit separately from completing a page.
  render();
  return { destroy() { study?.destroy(); outline.destroy(); prog.destroy(); sess && sess.destroy && sess.destroy(); } };
}
