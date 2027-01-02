// A teaching link or a diagram in quiz feedback shares the lesson display,
// but needs none of the progress menus, checklists or question controls.
import { visitState } from "../core/navigation.js?v=026efb1c50";
import { h } from "../core/util.js?v=026efb1c50";
import { save, lessonState } from "../core/store.js?v=026efb1c50";
import { LESSONS } from "../../data/catalog.js?v=026efb1c50";
import { loadLesson } from "./lesson-content.js?v=026efb1c50";
import { keepInputs } from "../viz/input-state.js?v=026efb1c50";
import { mountViz } from "../viz/index.js?v=026efb1c50";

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
  "gl2/heat": ["CO alert", "Heat path"],
  "gl2/icing": ["Pitot heat", "Wing protection", "Frost check"],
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

const openedViews = new Map();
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
  // Readers often miss the other views. Mark unopened tabs and offer the
  // next one under the current drawing.
  const onward = !teaching && h("button", {type:"button", class:"btn ghost next-lesson-view"});
  const seen = openedViews.get(key) || new Set();
  if (onward) openedViews.set(key, seen);
  function markSeen(index) {
    seen.add(index);
    [...group.children].forEach((tab,i) => {
      tab.toggleAttribute("data-unseen", !seen.has(i));
      if (seen.has(i)) tab.removeAttribute("aria-description");
      else tab.setAttribute("aria-description","Not opened yet");
    });
    const order = specs.map((_,k)=>(index+1+k)%specs.length);
    const to = order.find(i=>!seen.has(i));
    onward.hidden = to === undefined;
    if (onward.hidden) return;
    onward.textContent = "Also try: " + group.children[to].textContent + " →";
    onward.onclick = () => {
      choose(to);
      group.children[to].focus({preventScroll:true});
      group.scrollIntoView({block:"start",behavior:"instant"});
    };
  }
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
    if (onward) markSeen(index);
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
  if (onward) el.append(onward);
  const start = specs[pane] ? pane : saved.tab;
  choose(selected >= 0 ? selected : Number.isInteger(start) && specs[start] ? start : 0);
}
