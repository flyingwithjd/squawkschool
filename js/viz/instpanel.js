// The flight instruments in six-pack order plus tachometer and CDI, grouped the way PHAK Ch 3 groups them. Group chips ligh
// one group; situation chips change attitude or power: the control instruments (attitude, tachometer) move first and the
// performance instruments follow a moment later (PHAK 3 / AFH attitude flying). Readings are examples, not POH numbers.
import { asi, alt, vsi, ai, hi, tc, tach, cdi } from "./round-gauges.js?v=026efb1c50";
import { frame, chips } from "./base.js?v=026efb1c50";
import { h, reduced } from "../core/util.js?v=026efb1c50";
import { rich } from "../core/rich.js?v=026efb1c50";

// Situations: control instruments change first, performance instruments follow (example readings).
const SIT = {
  level: { chip: "Level", cap: "Level cruise", ctl: { pitch: 0, rpm: 2300 }, perf: { kt: 100, ft: 4500, fpm: 0 },
    t: "The altimeter holds at 4,500 ft and the vertical speed indicator (VSI) reads zero. Try Nose up. Which gauges change first?" },
  nose: { chip: "Nose up", cap: "Raise the nose", ctl: { pitch: 5, rpm: 2300 }, perf: { kt: 85, ft: 4560, fpm: 500 },
    t: "The attitude indicator shows 5° up. At cruise power, some airspeed trades for altitude. The altimeter and VSI confirm the climb. Try Slow descent with the same pitch." },
  slow: { chip: "Slow descent", cap: "Same pitch, descending", ctl: { pitch: 5, rpm: 1600 }, perf: { kt: 60, ft: 4460, fpm: -400 },
    t: "The nose still points 5° up. Look at airspeed and RPM. In this slower, lower-power example the path slopes down, so the wing meets the air at a higher angle. Pulling harder could stall it." },
  power: { chip: "Add power", cap: "Add power, hold altitude", ctl: { pitch: -1, rpm: 2500 }, perf: { kt: 110, ft: 4500, fpm: 0 },
    t: "Compare Level. Here the pilot adds power and eases the nose down a little. The airplane flies faster while altitude holds steady." },
  less: { chip: "Less power", cap: "Less power, descend", ctl: { pitch: -3, rpm: 1900 }, perf: { kt: 100, ft: 4440, fpm: -500 },
    t: "The pilot reduces power and lowers the nose to keep 100 knots. The VSI shows a descent and the altimeter unwinds. Compare Level at the same airspeed." },
};
const CELLS = [
  ["asi", "Airspeed", "perf", (v) => asi(v.kt), (v) => `${v.kt} KIAS`], ["ai", "Attitude", "ctl", (v) => ai(v.pitch), (v) => v.pitch ? `${Math.abs(v.pitch)}° ${v.pitch > 0 ? "up" : "down"}` : "Level"],
  ["alt", "Altimeter", "perf", (v) => alt(v.ft, "29.92"), (v) => `${v.ft.toLocaleString("en-US")} ft`], ["tc", "Turn coord.", "perf", () => tc(), () => "No turn"],
  ["hi", "Heading", "perf", () => hi(120), () => "120°"], ["vsi", "Vert. speed", "perf", (v) => vsi(v.fpm), (v) => `${v.fpm > 0 ? "+" : ""}${v.fpm} fpm`],
  ["tach", "Tachometer", "ctl", (v) => tach(v.rpm), (v) => `${v.rpm.toLocaleString("en-US")} RPM`], ["cdi", "VOR / CDI", "nav", () => cdi(120), () => "Course 120"],
];
const GNAME = { perf: ["Performance", "These instruments show how the airplane is responding"], ctl: ["Control", "Use the attitude indicator and tachometer to set attitude and power"], nav: ["Navigation", "Use the navigation display to check your position relative to a [[fix]]"] };
// GL2 power-source mode (opts.power): the six-pack only, tagged by what drives each instrument; fail a source and the
// instruments are flagged here as a teaching aid. A mechanical gyro can
// keep showing a plausible attitude after its source has failed.
const SRCOF = { asi: "ps", alt: "ps", vsi: "ps", ai: "vac", hi: "vac", tc: "elec" }, SRCN = { ps: "Pitot-static", vac: "Vacuum", elec: "Electrical" };
export const FAIL = {
  none: ["Three sources", "All working", "The turn coordinator shows a steady right turn. The attitude indicator shows a right bank. Select a failure and look for disagreement. The flags here are study aids. A failing gyro can still look convincing."],
  vac: ["Loss of suction", "Attitude and heading suspect", "The electric turn coordinator shows a right turn. The attitude indicator looks level. In this example the two vacuum gyros have drifted as they slowed. Check suction and independent references. The turn coordinator cannot show pitch."],
  elec: ["Total loss of electrical power", "Turn gyro winds down", "The turn coordinator has wound down and looks level even in the turn. Its ball still moves independently. The vacuum gyros can keep running with engine suction. With only an alternator failure, the battery may still power the turn gyro."],
  ps: ["Blocked static source", "Old altitude · VSI settles at zero", "With the pitot clear, airspeed reads low above the blockage altitude and high below it. One trapped pressure affects all three instruments. Use the airplane’s alternate static procedure."]
};
// Each instrument is its own zoom control. Keep the original space in
// the panel so studying one dial never moves the situation buttons.
function instrument(grid, k, name, attrs, readout = "", dial) {
  const face = h("span", {class:"ip-face", "aria-hidden":"true"});
  if (dial) face.append(dial);
  const cell = h("button", {class:"ip-cell",type:"button","data-v":k,"aria-pressed":"false", ...attrs},
    face, h("span",{class:"ip-name"},name),
    h("span",{class:"ip-read" + (readout ? " ip-src" : "")},readout));
  if (dial) cell.append(h("span",{class:"ip-flag"}));
  grid.append(h("div",{class:"ip-slot"},cell));
  return cell;
}
function zoomUI(F, grid, cells, draft) {
  const hint = h("span",{class:"ip-hint"},"Select a dial to zoom");
  const back = h("button",{class:"zoom-back",type:"button"},"Full panel");
  const step = (n, label) => {
    const btn = h("button",{type:"button","aria-label":label},n<0?"←":"→");
    btn.onclick = () => {
      const order = Object.keys(cells);
      show(order[(order.indexOf(current) + n + order.length) % order.length]);
    };
    return btn;
  };
  const nav = h("div",{class:"ip-navigation",role:"group"},step(-1,"Previous gauge"),back,step(1,"Next gauge"));
  const tools = h("div",{class:"ip-tools"}, hint, nav);
  const caption = F.root.querySelector(".caption");
  caption.setAttribute("role","status");
  for (const item of F.ctrl.querySelectorAll(".chips"))
    item.before(h("span",{class:"label ip-group-name"},item.getAttribute("aria-label")));
  const header = h("div",{class:"ip-top"});
  header.append(...F.stage.querySelectorAll(".corner"),tools);
  F.stage.prepend(header);
  let current;
  function show(key, restore = false) {
    const previous = cells[current];
    current = key;
    hint.hidden = !!key;
    nav.hidden = !key;
    back.classList.toggle("show",!!key);
    F.stage.classList.toggle("zoomed",!!key);
    for (const [id,cell] of Object.entries(cells)) {
      cell.classList.toggle("zsel",key === id);
      cell.setAttribute("aria-pressed",String(key === id));
      cell.inert = !!key && key !== id;
    }
    if (key) nav.setAttribute("aria-label",cells[key].querySelector(".ip-name").textContent);
    else if (restore) previous?.focus({preventScroll:true});
  }
  for (const [key,cell] of Object.entries(cells)) cell.onclick = () => show(key === current ? null : key);
  back.onclick = () => show(null,true);
  F.stage.addEventListener("keydown",e=>{
    if (e.key === "Escape" && current) {
      e.preventDefault();
      show(null,true);
    }
  });
  show(Object.hasOwn(cells,draft.zoom) ? draft.zoom : null);
  F.on(() => { draft.zoom = current; });
}
function powerMode(host,draft,teaching,initial) {
  const F = frame(host, { cls: "instp ipx ippow capin", corners: { tl: "Instrument power", tr: "PHAK 8" } }); F.root.insertBefore(F.ctrl, F.stage);
  const v = { kt: 100, pitch: 0, ft: 4500, fpm: 0 }; const grid = h("div", { class: "ip-grid" }); F.stage.append(grid); const cells = {};
  for (const [k, name, , fn] of CELLS.slice(0, 6)) {
    cells[k] = instrument(grid,k,name,{"data-s":SRCOF[k]},SRCN[SRCOF[k]],fn(v));
  }
  const first=Object.hasOwn(FAIL,initial?.fail) ? initial.fail : teaching ? "vac" : "none";
  let {src = null, fail = first} = draft;
  // Compare the same instant in a steady standard-rate right turn. These
  // are examples after spin-down. A given faulty gyro can drift either way.
  const paint = () => {
    const instruments={ai:ai(0,fail==="vac"?0:16),hi:hi(fail==="vac"?105:120),tc:tc(fail==="elec"?0:3)};
    for (const k in cells) {
      const c = cells[k], dead = fail !== "none" && SRCOF[k] === fail;
      if(instruments[k]) c.querySelector(".ip-face").replaceChildren(instruments[k]);
      c.classList.toggle("on", !!src && SRCOF[k] === src);
      c.classList.toggle("off", !!src && SRCOF[k] !== src);
      c.classList.toggle("dead", dead); c.classList.toggle("frz", dead && fail === "ps"); const flags = {asi:"CHECK",vsi:"ZERO",alt:"STUCK",ai:"CHECK",hi:"CHECK",tc:"GYRO"};
      c.querySelector(".ip-flag").textContent = dead ? flags[k] : "";
      // The face is decorative in group mode. In this comparison its
      // reading is also evidence a screen reader user needs.
      const name=c.querySelector(".ip-name").textContent;
      const reading=c.querySelector("svg").getAttribute("aria-label")||"";
      c.setAttribute("aria-label",[name,SRCN[SRCOF[k]],reading,!teaching && dead?"Check indication":""].filter(Boolean).join(". "));
    }
  };
  const source = k => {
    src=k;
    if(!k)return setFail(fail);
    fail="none";
    failures.set(fail);
    paint();
    F.caption(SRCN[k]+" instruments",CELLS.filter(([id])=>SRCOF[id]===k).map(c=>c[1]).join(", "));
    F.explain(rich({
      ps:"Airspeed uses total and static pressure. The altimeter and VSI use only static pressure.",
      vac:"Air drawn through these instruments spins their rotors. Low suction can let both slow down.",
      elec:"The turn coordinator’s gyro uses electrical power. Its ball has no motor."
    }[k])+' <span class="src">PHAK 8</span>');
  };
  const sc = chips(F.ctrl, [["ps", "Pitot-static"], ["vac", "Vacuum"], ["elec", "Electrical"]], src, source, { label: "Power source", toggle: true });
  function setFail(k) { fail = k; const m = FAIL[k]; paint(); F.caption(m[0], m[1]); F.explain(`${rich(m[2])} <span class="src">PHAK 8</span>`); }
  const failures = chips(F.ctrl, [["none", "All working"], ["vac", "Vacuum failure"], ["elec", "Power lost"], ["ps", "Static blocked"]], fail, (k) => { src = null; sc.set(null); setFail(k || "none"); }, { label: "Failure" });
  F.root.insertBefore(F.root.querySelector(".caption"), F.stage);
  zoomUI(F, grid, cells, draft);
  source(src);
  F.on(() => Object.assign(draft,{src,fail}));
  return { destroy: () => F.destroy() };
}
// Practice at the learner’s pace. Each column freezes one instant, including
// the start of a correction when a conventional VSI may still show a climb.
// The pitch and tach readings illustrate one flight, never performance targets.
const cruise={pitch:0,rpm:2300,kt:100,ft:4500,fpm:0};
const climb={pitch:6,rpm:2450,kt:80,ft:4400,fpm:600};
const drills=[
  ["Climb",[
    [cruise,"Start in level flight","Find 100 knots and 4,500 ft. In this example the plan is to climb at 80 knots on the same heading. Which two instruments will show your inputs first?"],
    [{...cruise,pitch:6,rpm:2450},"Set attitude and climb power","The nose comes up and RPM rises. The performance needles are still near their starting points. Predict what will happen to airspeed and altitude."],
    [{...climb,ft:4600},"Check the climb","Airspeed settles at 80 knots and altitude passes 4,600 ft. The VSI confirms a climb. Return to attitude, check heading and trim off steady pressure."]
  ]],
  ["Descent",[
    [cruise,"Plan to hold 100 knots","At 4,500 ft the airplane is level. How could you start a descent without letting airspeed run away?"],
    [{...cruise,pitch:-3,rpm:1900},"Set up the descent","Reduce power and lower the nose a little. Compare airspeed and altitude as the airplane responds. Avoid a second correction based on the VSI alone."],
    [{...cruise,pitch:-3,rpm:1900,ft:4400,fpm:-500},"The speed held","The altimeter is moving down through 4,400 ft. Airspeed is still 100 knots. The VSI now shows a descent. Include heading, bank and coordination in your scan."]
  ]],
  ["Level off",[
    [climb,"Stop the climb at 4,500 ft","You’re climbing through 4,400 ft at 600 ft/min. Start anticipating the level-off. What might happen if you wait for 4,500 ft?"],
    [{...climb,pitch:0,ft:4460},"Lead the altitude","Pitch is coming down. The airplane still has upward motion and the VSI takes time to respond. Let airspeed build, then set cruise power and retrim."],
    [cruise,"Check the level-off","Altitude holds at 4,500 ft as airspeed settles at 100 knots. Compare with the attitude and power settings and take another look at the heading."]
  ]],
  ["Drift",[
    [{...cruise,pitch:2,ft:4700,fpm:200,kt:92},"Assigned 4,500 ft · heading 120°","Which part of the clearance are you holding? Compare the attitude, altimeter, vertical speed and airspeed."],
    [{...cruise,pitch:-2,rpm:2100,ft:4700,fpm:200,kt:92},"Set a gentle return","You’re 200 ft high and still climbing. In this example the pilot adjusts pitch and power for a gradual descent. The VSI can lag. Which readings will confirm the change?"],
    [{...cruise,pitch:-2,rpm:2100,ft:4600,fpm:-300,kt:100},"Closing on 4,500 ft","Airspeed has recovered to 100 knots. The altimeter and VSI now agree on a descent. Anticipate the level-off, cross-check the heading and recheck the trend."]
  ]]
];
// Put the two related readings in the strip above the affected dials.
function readPair(v,setting=false) {
  if(setting) {
    const pitch = v.pitch ? Math.abs(v.pitch)+"° "+(v.pitch>0?"up":"down") : "Level";
    return pitch+" · "+v.rpm.toLocaleString("en-US")+" RPM";
  }
  return v.kt+" KIAS · "+(v.fpm>0?"+":"")+v.fpm+" fpm";
}
function scanPanel(host,draft,initial){
  const F=frame(host,{cls:"instp ipx capin scan-panel",corners:{tl:"Sample panel",tr:"Practice"}});
  F.root.insertBefore(F.ctrl,F.stage);
  const grid=h("div",{class:"ip-grid"}),cells={};
  F.stage.append(grid);
  for(const [key,name,g] of CELLS)cells[key]=instrument(grid,key,name,{"data-g":g});
  let drill=draft.drill??Math.max(0,drills.findIndex(([name])=>name===initial?.maneuver)),phase=draft.phase??0;
  chips(F.ctrl,drills.map(([name],i)=>[i,name]),drill,v=>{
    drill=v;phase=0;steps.set(0);render();
  },{label:"Maneuver"});
  const steps=chips(F.ctrl,[[0,"1 · Start"],[1,"2 · Set"],[2,"3 · Check"]],phase,v=>{phase=v;render();},{label:"Stage"});
  function render(){
    const [v,title,why]=drills[drill][1][phase];
    Object.assign(draft,{drill,phase});
    for(const [k,,g,face,reading] of CELLS){
      const el=cells[k];
      el.querySelector(".ip-face").replaceChildren(face(v));
      el.querySelector(".ip-read").textContent=reading(v);
      el.classList.toggle("on",phase===1?g==="ctl":phase===2&&g==="perf");
    }
    F.corner("tl",phase===0 ? ["Target · 80 KIAS","Target · 100 KIAS","Target · 4,500 ft","4,500 ft · 120°"][drill] : readPair(v,phase===1));
    F.caption(["Example · 120° heading","Control instruments","Performance instruments"][phase],title);
    F.explain(`<p>${why}</p>`);
  }
  render();zoomUI(F,grid,cells,draft);
  return F;
}
export function mount(host, opts = {}) {
  const draft=opts.draft || {};
  if (opts.power) return powerMode(host,draft,opts.teaching,opts.initial);
  if (opts.scan) return scanPanel(host,draft,opts.initial);
  const F = frame(host, { cls: "instp ipx capin", corners: { tl: "Round gauges", tr: "Example readings" } }); F.root.insertBefore(F.ctrl, F.stage);
  let {grp=null,sit=opts.initial?.sit||"level"}=draft;
  let v = { ...SIT[sit].ctl, ...SIT[sit].perf }, tmr = 0;
  const grid = h("div", { class: "ip-grid" }); F.stage.append(grid); const cells = {};
  for (const [k, name, g] of CELLS) cells[k] = instrument(grid,k,name,{"data-g":g});
  const paint = (keys) => { for (const [k, , , fn, rd] of CELLS) if (!keys || keys.includes(k)) { const c = cells[k]; c.querySelector(".ip-face").replaceChildren(fn(v)); c.querySelector(".ip-read").textContent = rd(v); if (keys) { c.classList.remove("chg"); void c.offsetWidth; c.classList.add("chg"); } } };
  const light = () => {
    for (const [k, , g] of CELLS) {
      cells[k].classList.toggle("on", grp === g);
      cells[k].classList.toggle("off", !!grp && grp !== g);
    }
    F.root.dataset.reading = grp || "";
    if (grp) {
      F.corner("tl",{perf:"Check the response",ctl:"Set attitude and power",nav:"Track the course"}[grp]);
      F.caption("Instrument group", GNAME[grp][0]);
      F.explain(`<p>${rich(GNAME[grp][1])}.</p>`);
    } else {
      F.corner("tl", readPair(v,!!tmr));
      F.caption(tmr ? "First · control instruments" : sit === "level" ? "Example readings" : "Then · performance instruments", SIT[sit].cap);
      F.explain(`<p>${SIT[sit].t}</p>`);
    }
  };
  const groups = chips(F.ctrl, [["perf", "Performance"], ["ctl", "Control"], ["nav", "Navigation"]], grp, (g) => { grp = g; light(); }, { label: "Instrument group", toggle: true });
  const situations = chips(F.ctrl, Object.entries(SIT).map(([k, o]) => [k, o.chip]), sit, (k) => { if (!k) return; sit = k; clearTimeout(tmr); const S = SIT[k];
    Object.assign(v, S.ctl);
    paint(["ai", "tach"]);
    grp = null;
    groups.set(null);
    tmr = setTimeout(() => {
      tmr = 0;
      Object.assign(v, S.perf);
      paint(["asi", "alt", "vsi"]);
      if (!grp) light();
    }, reduced() ? 0 : 1100);
    light();
  }, { label: "Situation" });
  situations.el.classList.add("ip-situations");
  F.root.insertBefore(F.root.querySelector(".caption"), F.stage);
  if (opts.note) {
    const info = h("details",{class:"ip-notes"},h("summary",{},"Panel notes and references"));
    for (const text of [].concat(opts.note)) {
      const note = h("p",{class:"ip-note"}); note.innerHTML = text; info.append(note);
    }
    F.root.append(info);
    info.open = !!draft.notes;
    F.on(() => { draft.notes = info.open; });
  }
  paint(); light();
  F.on(() => Object.assign(draft,{grp,sit}));
  F.on(() => clearTimeout(tmr));
  zoomUI(F, grid, cells, draft);
  return { destroy: () => F.destroy() };
}
