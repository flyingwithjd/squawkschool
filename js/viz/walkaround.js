// Walkaround with "Spot the defect" (GL1 "walk"): six grouped practice stations.
// Tap a station: the camera glides there and lights only that area. Each station has a few findings; for each, decide
// whether to stop for help or keep checking, then see why (AFH Ch 2). A ring on the model marks where the finding is. The view also follows the side of each part you need to see.
// Sources: FAA-H-8083-3C AFH Ch 2 (preflight assessment); C172S POH Sec 4 (oil 5 qt minimum, 8 qt capacity).
import { frame, chips } from "./base.js?v=026efb1c50";
import { planeStage } from "./planestage.js?v=026efb1c50";
import { rich as linkedTerms, plainTerms } from "../core/rich.js?v=026efb1c50";
import { h, reduced } from "../core/util.js?v=026efb1c50";
import { closeUp } from "./inspection-art.js?v=026efb1c50";
import { wheelInspection, XM, WZ } from "./main-wheel.js?v=026efb1c50";
import { tirePosition } from "./wheel-detail.js?v=026efb1c50";
const A = "AFH 2";
export const STATIONS = [
  { k: "cabin", t: "Cabin", view: {tg:[.7,4.25,-.65], az:-67, el:7, d:18}, hl: ["fuselage"], check: "Papers aboard, [[control lock]] removed, seat rails and locks, restraints, windows and instruments. Follow the checklist for switches and fuel selection. This 172S preflight calls for BOTH.",
    f: [
      { art: "rail", t: "Seat attachment",
        d: "The pin barely catches in a hole worn into an oval.", bad: true,
        why: "The seat could slide back during takeoff and pull you away from the pedals. Get the rail and locking mechanism checked before flight.", p: [0.53, 3.17, -1.12] },
      { art: "startup", t: "First power-up",
        d: "The red X disappears during initialization. The indications then match the expected values and pass the checks.", bad: false,
        why: "The X means data are unavailable. It can appear during startup. If it remains or an indication looks wrong, resolve it using the handbook before flight.", p: [2.2, 5.4, -0.6] },
      { art: "compass", t: "Compass fluid",
        d: "The [[magnetic compass]] is cloudy. An air bubble sits at the top.", bad: true,
        why: "You need to read a reliable direction. Report the clouding and bubble and have the compass checked before flight.", p: [2.6, 6.2, 0] } ] },
  { k: "tail", t: "Tail", view: "tail", hl: ["fin", "hstab", "rudder", "elevator", "trimtab"], check: "Control surfaces and hinges secure and free, [[trim tab]] secure, skin smooth along the [[spars|Spars]] and attach points, tips and fairings free of cracks.",
    f: [
      { art: "fin", t: "A repaired tail fairing",
        d: "The crack now extends past the hole at the end of the documented repair.", bad: true,
        why: "The crack is growing again. Air loads can make a damaged tip fail. Keep the airplane on the ground for a maintenance evaluation.", p: [-17.3, 8.58, 0] },
      { art: "repaired", t: "The same fairing last week",
        d: "The repair and return to service are documented. The crack still ends at the hole, just as the repair photo shows. No new cracks.", bad: false,
        why: "There is no sign of growth here. A [[stop-drilled|Stop-drilling]] hole by itself cannot tell you whether a repair is acceptable. If in doubt, ask maintenance.", p: [-17.3, 8.58, 0] },
      { art: "oxide", t: "Stabilizer skin",
        d: "Several [[rivet]] heads have dark, sooty trails.", bad: true,
        why: "A loose rivet can move in its hole and leave a dark oxide trail. Have the attachment inspected before flight.", p: [-15.65, 4.72, -3.2] } ] },
  { k: "rwing", t: "Right wing", view: {tg:[-.45,6.48,6.3], az:124, el:44, d:23}, hl: ["wing", "fuel", "struts"], check: "Fuel quantity by eye, cap secure, [[fuel vent]] clear, drain each sump, skin along the spar line, [[strut]] attach points, aileron and flap.",
    f: [
      { art: "stain", view:{tg:[0,6.12,6.4],az:135,el:-22,d:18}, t: "Below the fuel tank",
        d: "A blue streak follows a rivet line under the wing.", bad: true,
        why: "Fuel can seep through a seam and leave a stain as it evaporates. Get it checked even if the area feels dry.", p: [0.17,6.52,6.32] },
      { art: "vent", t: "Opening the tank",
        d: "Air rushes into the tank as the cap lifts.", bad: true,
        why: "Air needs to replace the fuel flowing out of the tank. A restricted vent could interrupt fuel flow. Find out why air rushed in before flying.", p: [-.069,7.14,4.72] },
      { art: "secured", t: "Filler cap and vent",
        d: "The tank holds the planned quantity, the cap locks and seals, and the vent is clear.", bad: false,
        why: "These checks look good. They cannot rule out water or sediment. Sample every drain the checklist specifies.", p: [-.069,7.14,4.72] } ] },
  { k: "gear", t: "Main gear", view: {tg:[XM,.925,WZ], az:-121, el:6, d:4.45}, hl: [], check: "Check the whole tire, the brake disc, pads, lines and gear attachment. Use a light inside the wheel fairing. Ask your instructor how to reposition the airplane safely to inspect the hidden tread.",
    f: [
      { art: "cords", t: "Tire tread",
        d: "A patch of rubber has worn through to the fabric cords.", bad: true,
        why: "Exposed cords mean the tire is damaged. Get maintenance help before moving the airplane.", p: [-1.21, 0.70, -4.1] },
      { art: "gear", view:{tg:[XM,.92,WZ],az:124,el:4,d:3.88}, t: "Behind the wheel",
        d: "A drop of red fluid hangs from the brake line fitting.", bad: true,
        why: "A leak can reduce braking on one side. That can cost you directional control as well as stopping distance. Resolve it before taxi.", p: [-1.26, 0.95, -3.87] },
      { art: "even", t: "The hidden patch",
        d: "After repositioning the airplane safely, you can see the entire tire. Its tread is even, with no cuts or bulges.", bad: false,
        why: "The contact patch can hide a worn spot. Still check pressure, the valve stem and the brake assembly.", p: [-1.21, 0.70, -4.1] } ] },
  { k: "nose", t: "Nose", view: "nose", hl: ["engine", "propeller", "cowling"], check: "Oil on the [[dipstick]], cowl fasteners, inside the cowl for leaks and nests, [[spinner]] and prop, air filter, nose strut and tire.",
    f: [
      { art: "propeller", t: "Propeller blade",
        d: "There is a small nick in the leading edge near the tip.", bad: true,
        why: "The notch concentrates stress, which can start a crack. Keep clear of the propeller and get a maintenance evaluation.", p: [7.48, 6.83, -0.04] },
      { art: "twigs", t: "Cooling inlet",
        d: "Twigs and grass are visible behind the inlet.", bad: true,
        why: "A nest can restrict cooling and catch fire. Have the obstruction and any hidden debris removed and check for damage before starting.", p: [7.08, 4.41, -0.97] },
      { art: "spinner", t: "Spinner fastener",
        d: "A fine line runs back from a screw in the spinner.", bad: true,
        why: "Rotation puts the spinner under stress. A crack can spread and release material. Stay clear and have the spinner inspected before starting.", p: [7.62, 4.24, -0.47] },
      { art: "oil", view:{tg:[5,4.35,.55],az:52,el:32,d:15}, t: "Oil before a short local flight",
        d: "On level ground with the engine cold, this 172S shows 6 US qt. The cap is secure.", bad: false,
        why: "That is above the 5 qt minimum in this example. The handbook calls for 8 qt for extended flight. Check any higher school requirement and look for leaks.", p: [4.58,5.14,1.13] },
      { art: "exhaust", view:{tg:[4.72,3.1,.45],az:72,el:1,d:15}, t: "Lower cowling",
        d: "A chalky white streak runs back from the exhaust stack.", bad: true,
        why: "Residue can be a sign of an exhaust leak. Carbon monoxide can reach the cabin. Get the exhaust system checked before flight.", p: [4.05,2.07,.58] } ] },
  { k: "lwing", t: "Left wing", view: {tg:[.35,6.78,-8.2], az:-60, el:25, d:22}, hl: ["wing", "fuel", "struts"], check: "Same as the right wing, plus the [[stall warning]] opening and the [[leading edge]] for dents.",
    f: [
      { art: "wing", t: "Leading edge",
        d: "A new coin-sized dent breaks the smooth curve of the wing.", bad: true,
        why: "A small dent can hide deeper damage. Have it assessed before flight.", p: [1.47,6.88,-10.5] },
      { art: "spar", t: "Wing skin",
        d: "The skin ripples along the line of rivets over the spar.", bad: true,
        why: "The spar carries wing loads. Waves and creases along it can point to damage underneath. Have it inspected before flight.", p: [.05,7.17,-7.5] },
      { art: "smooth", t: "Stall warning opening",
        d: "The leading edge is smooth and the warning opening is clear.", bad: false,
        why: "Good visual check. Verify stall warning operation as the handbook requires and finish the rest of the checklist.", p: [1.6,6.73,-5.5] } ] },
];
export function mount(host, {resume, onProgress, teaching, embedded, initial, focus=initial?.focus, onFinding} = {}) {
  const rich = embedded ? plainTerms : linkedTerms;
  const F = frame(host, { cls: "walk capin p3cap", corners: { tl: "Walkaround", tr: "0 answered" } });
  const S = planeStage(F.stage, { view: "iso", orbit: false, maxFps: 30 });   // Stations and findings choose the view.
  const band = () => { const c = F.stage.querySelector(".corner.tl"); if (c) S.setTopBand(c.offsetTop + c.offsetHeight + 6); }; band(); requestAnimationFrame(band);   // corner labels never sit over the model
  const mark = h("div", { class: "wk-mark", "aria-hidden": "true" }); F.stage.append(mark);
  let si = 0, fi = 0, answered = false, right = 0, tries = 0;
  let inspected=false, frameId;
  const remember = (choice = null) => onProgress?.({si, fi, choice, right, tries, inspected});
  const st = chips(F.ctrl, STATIONS.map((s, i) => [String(i), `${i + 1} ${s.t}`]), "0", (v) => go(+v), { label: "Stations" });
  const card = h("div", { class: "wk-card" });
  const bGround = h("button", { type:"button", class:"btn wk-no" }, "Stop for help");
  const bOk = h("button", { type:"button", class:"btn" }, "Keep checking");
  const bNext = h("button", { type:"button", class:"btn ghost arrow" });
  const inspect = h("button", {type:"button",class:"btn wk-roll"}, "View hidden tread");
  const ft = h("div", {class:"wk-f","aria-live":"polite"});
  card.append(ft,inspect,h("div",{class:"wk-btns"},bGround,bOk,bNext));
  // Links can open on any inspected part. Keep the matching
  // observation first in keyboard order as well as on a narrow screen.
  if(teaching || focus) {
    F.root.classList.add("inspection-focus");
    F.ctrl.prepend(card);
  }
  else F.ctrl.append(card);
  // Keep the location on the aircraft as the camera moves between stations.
  let wheel;
  const place = () => {
    const s=STATIONS[si];
    const q=S.project(s.k==="gear" ? wheel.point() : s.f[fi].p);
    mark.style.transform=`translate(${q.x-14}px, ${q.y-14}px)`;
    mark.style.opacity=q.z<1 && q.y>Number(F.stage.dataset.band)+14 ? 1 : 0;
  };
  S.animate(place, { idle: true });
  let view;
  function show(restoring = false) {
    cancelAnimationFrame(frameId);
    const s = STATIONS[si], f = s.f[fi];
    onFinding?.(f.art);
    if(s.k==="gear"){
      wheel??=wheelInspection(S);
      wheel.show(f.art);
    }else wheel?.show(null);
    const target=f.view || s.view;
    if(target!==view) S.setView(target,restoring ? 1 : 900);
    view=target;
    answered = false;
    mark.classList.remove("bad", "ok");
    card.classList.remove("reviewed");
    const tire=f.art==="cords"||f.art==="even";
    inspected=tire&&restoring&&!teaching&&(resume?.inspected===true||typeof resume?.choice==="boolean");
    const hidden=tire&&!inspected;
    ft.innerHTML = `<span class="wk-n">${s.t} · ${fi+1} of ${s.f.length}</span>
      <b>${rich(f.t)}</b>${closeUp(f.art,tire)}<p class="wk-detail">${rich(f.d)}</p>
      <p class="wk-v">Does this need attention before flight?</p>`;
    inspect.hidden=!hidden;
    inspect.disabled=false;
    inspect.onclick=null;
    bGround.hidden=bOk.hidden=hidden;
    if(tire){
      const svg=ft.querySelector("svg");
      const rotate=tirePosition(svg);
      const position=t=>{rotate(t);wheel.turn(t);};
      position(hidden?0:1);
      if(hidden){
        const alt=svg.getAttribute("aria-label");
        svg.setAttribute("aria-label","An amber mark on the tire sidewall points to the pavement. The visible grooves look even.");
        const note=ft.querySelector(".wk-detail"),question=ft.querySelector(".wk-v");
        note.textContent="The grooves look even. Track the amber mark as the tire rolls.";
        question.hidden=true;
        inspect.onclick=()=>{
          const keyboard=inspect.matches(":focus-visible");
          inspect.disabled=true;
          const start=performance.now();
          const tick=now=>{
            const t=reduced()?1:Math.min(1,Math.max(0,(now-start)/770));
            position(t*t*(3-2*t));
            if(t<1){frameId=requestAnimationFrame(tick);return}
            svg.setAttribute("aria-label",alt);
            note.innerHTML=rich(f.d);
            question.hidden=false;
            inspected=true;
            inspect.hidden=true;
            bGround.hidden=bOk.hidden=false;
            remember();
            if(keyboard)bGround.focus({preventScroll:true});
          };
          tick(start);
        };
      }
    }
    bGround.disabled = bOk.disabled = false;
    bNext.textContent = fi+1<s.f.length ? "Next finding" : si+1<STATIONS.length ? "Next · "+STATIONS[si+1].t : "Back to cabin";
  }
  function answer(sayBad, restoring = false) {
    if (answered) return;
    answered = true;
    const f = STATIONS[si].f[fi], good = sayBad === f.bad;
    if (!restoring) { tries++; if (good) right++; remember(sayBad); }
    mark.classList.add(f.bad ? "bad" : "ok");
    card.classList.add("reviewed");
    bGround.disabled = bOk.disabled = true;
    const source=f.art==="oil" ? "172S POH 4, 7" : f.art==="repaired" ? "AFH 2 · 14 CFR 91.407" : A;
    const verdict=(good?"Correct. ":"")+(f.bad?"Stop for help.":"Keep checking.");
    ft.querySelector(".wk-v").outerHTML = `<p class="wk-v ${good?"yes":"no"}"><b>${verdict}</b> ${rich(f.why)} <span class="src">${source}</span></p>`;
    F.corner("tr", `${right} / ${tries} right`);
  }
  bGround.onclick = () => answer(true);
  bOk.onclick = () => answer(false);
  bNext.onclick = () => {
    if (fi+1===STATIONS[si].f.length) return go((si+1)%STATIONS.length);
    fi++; show(); remember();
  };
  // Pick the actual side of the airplane. A left wing and a right wing
  // share one wire group, but each has its own mesh tag and findings.
  function stationFor(part,tag) {
    // Any of the wheels opens the gear inspection, which starts at the left main.
    if(part==="gear")return STATIONS.find(s=>s.k==="gear");
    if(["wing","ailerons","flaps","struts","fuel"].includes(part) && /[LR]$/.test(tag)){
      const side=tag.endsWith("L") ? "lwing" : "rwing";
      return STATIONS.find(s=>s.k===side);
    }
    return STATIONS.find(s=>s.hl.includes(part));
  }
  const target=s=>s.k==="gear"?["gear"]:s.hl;
  const describe=s=>s && {name:s.k,targets:target(s),text:s.t};
  S.enablePicking({
    describe:(part,tag)=>describe(stationFor(part,tag)),
    pick:(part,tag)=>{
      const i=STATIONS.indexOf(stationFor(part,tag));
      if(i>=0 && i!==si)go(i);
    }
  });
  S.previewButtons(st.el,b=>target(STATIONS[b.dataset.v]),b=>describe(STATIONS[b.dataset.v]));
  function go(i, finding = 0, restoring = false) {
    si = i; fi = finding; st.set(String(i));
    const s = STATIONS[i];
    F.root.dataset.reading = ["rwing","lwing"].includes(s.k) ? "fuel" : s.k;
    // At the wheel the detailed inspection model replaces the outline.
    S.focus(s.hl,240);
    F.caption(`Station ${i + 1} of 6`, s.k==="gear" ? "Left main · Fairing hidden" : s.t);
    F.explain(`${rich(s.check)} <span class="src">AFH 2 · your POH</span>`);
    show(restoring);
    if (!restoring) remember();
  }
  if (Number.isInteger(resume?.si) && Number.isInteger(resume.fi) && STATIONS[resume.si]?.f[resume.fi]) {
    if (Number.isSafeInteger(resume.tries) && Number.isSafeInteger(resume.right) && resume.right >= 0 && resume.right <= resume.tries) {
      ({right, tries} = resume);
      if (tries) F.corner("tr", right + " / " + tries + " right");
    }
    go(resume.si, resume.fi, true);
    if (typeof resume.choice === "boolean") answer(resume.choice, true);
  } else {
    const start=STATIONS.findIndex(s=>s.f.some(f=>f.art===focus));
    if(start>=0)go(start,STATIONS[start].f.findIndex(f=>f.art===focus),true);
    else go(teaching?STATIONS.findIndex(s=>s.k==="gear"):0,0,true);
  }
  return { destroy() { cancelAnimationFrame(frameId); S.destroy(); F.destroy(); } };
}
