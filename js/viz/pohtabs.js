// The POH's nine sections (PHAK 9; GAMA Specification No. 1 layout): a closed book with tabs. Browse a tab to see what it
// holds, or switch to Find it and tap the tab where you'd look. Static scene: redraws only on a tap or a resize.
import { chips, frame } from "./base.js?v=47afdaca80";
import { T, R, P, L, C, BODY, ACC, INK, GRAY, DIM } from "./kit.js?v=47afdaca80";
import { h, s } from "../core/util.js?v=47afdaca80";
// a small schematic of what each section looks like inside, drawn in the box x,y,w,h
function glyph(g, i, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2, m = Math.min(w, h);
  const lines = (n, bold) => { for (let k = 0; k < n; k++) { const yy = y + 14 + k * (h - 20) / n; if (bold && k % 3 === 0) T(g, x, yy + 4, "▸ " + bold[k / 3 | 0], { size: 11, fill: INK, weight: 700 }); else { R(g, x + 16, yy - 4, 12, 12, { stroke: GRAY, sw: 1.2, rx: 2 }); L(g, x + 38, yy + 2, x + 38 + (w - 60) * (0.5 + ((k * 37) % 40) / 100), yy + 2, { stroke: DIM, w: 3 }); } } };
  if (i === 0) { const pw = m * 0.9, x0 = cx - pw / 2; P(g, `M${x0},${cy} h${pw} M${cx},${cy - m * 0.12} v${m * 0.32} M${cx - pw * 0.18},${cy + m * 0.2} h${pw * 0.36}`, { stroke: INK, w: 2 });
    L(g, x0, cy - m * 0.3, x0 + pw, cy - m * 0.3, { stroke: GRAY, arrow: "poh-arrow" }); L(g, x0 + pw, cy - m * 0.3, x0, cy - m * 0.3, { stroke: GRAY, arrow: "poh-arrow" }); T(g, cx, cy - m * 0.3 - 8, "WINGSPAN · LENGTH · CAPACITIES", { size: 11, anchor: "middle", fill: GRAY }); }
  else if (i === 1) { const r = m * 0.42, arc = (a0, a1, rr, st, ww) => { const p = (a) => [cx + rr * Math.cos(a), cy + r * 0.5 + rr * Math.sin(a)]; const [x1, y1] = p(a0), [x2, y2] = p(a1); P(g, `M${x1},${y1} A${rr},${rr} 0 0 1 ${x2},${y2}`, { stroke: st, w: ww }); };
    const A = (f) => Math.PI * (1 + f); arc(A(0.05), A(0.45), r - 10, INK, 4); arc(A(0.15), A(0.7), r, ACC, 6); arc(A(0.7), A(0.92), r, GRAY, 6);
    const rl = A(0.92); L(g, cx + (r - 12) * Math.cos(rl), cy + r * 0.5 + (r - 12) * Math.sin(rl), cx + (r + 10) * Math.cos(rl), cy + r * 0.5 + (r + 10) * Math.sin(rl), { stroke: INK, w: 3 });
    T(g, cx, cy + r * 0.5, "AIRSPEED MARKINGS", { size: 11, anchor: "middle", fill: GRAY }); }
  else if (i === 2) lines(6, ["ENGINE FAILURE", "FIRE IN FLIGHT"]);
  else if (i === 3) lines(6, ["PREFLIGHT", "BEFORE TAKEOFF"]);
  else if (i === 4) { R(g, x + 10, y + 6, w - 20, h - 26, { stroke: DIM, sw: 1 }); for (let k = 1; k < 5; k++) L(g, x + 10 + (w - 20) * k / 5, y + 6, x + 10 + (w - 20) * k / 5, y + h - 20, { stroke: "rgba(242,241,236,.08)", w: 1 });
    [0.15, 0.35, 0.55].forEach((o, k) => P(g, `M${x + 10},${y + h - 30 - (h - 40) * o} Q${cx},${y + h - 30 - (h - 40) * (o + 0.15)} ${x + w - 10},${y + 16 + (h - 40) * (0.4 - o * 0.6)}`, { stroke: k === 1 ? ACC : INK, w: 1.8 }));
    T(g, cx, y + h - 4, "TAKEOFF DISTANCE CHART", { size: 11, anchor: "middle", fill: GRAY }); }
  else if (i === 5) { const bw = m * 0.8, bh = m * 0.62, x0 = cx - bw / 2, y0 = cy - bh / 2 - 6; P(g, `M${x0 + bw * 0.2},${y0 + bh} L${x0},${y0 + bh * 0.45} L${x0 + bw * 0.25},${y0} L${x0 + bw},${y0} L${x0 + bw},${y0 + bh} Z`, { stroke: INK, w: 1.8 });
    C(g, x0 + bw * 0.55, y0 + bh * 0.4, 5, { fill: ACC }); T(g, cx, y0 + bh + 18, "CG ENVELOPE", { size: 11, anchor: "middle", fill: GRAY }); }
  else if (i === 6) { const tw = m * 0.28; R(g, cx - m * 0.45, y + 10, tw, 26, { stroke: INK, rx: 4 }); R(g, cx + m * 0.45 - tw, y + 10, tw, 26, { stroke: INK, rx: 4 });
    P(g, `M${cx - m * 0.45 + tw / 2},${y + 36} V${cy} H${cx} M${cx + m * 0.45 - tw / 2},${y + 36} V${cy} H${cx} M${cx},${cy} V${y + h - 40}`, { stroke: ACC, w: 2 }); C(g, cx, cy, 9, { stroke: INK, sw: 2, fill: BODY });
    R(g, cx - 30, y + h - 40, 60, 24, { stroke: INK, rx: 4 }); T(g, cx, y + h - 24, "ENGINE", { size: 11, anchor: "middle", fill: INK }); T(g, cx + 16, cy + 4, "SELECTOR", { size: 11, fill: GRAY }); }
  else if (i === 7) { ["100-HOUR / ANNUAL", "OIL AND FUEL SERVICING", "TOWING AND TIE-DOWN", "PILOT PREVENTIVE MAINT."].forEach((t, k) => { C(g, x + 22, y + 18 + k * 30, 4, { fill: GRAY }); T(g, x + 34, y + 22 + k * 30, t, { size: 11, fill: INK }); }); }
  else { ["S1 · GPS NAVIGATOR", "S2 · AUTOPILOT", "S3 · ..."].forEach((t, k) => { R(g, x + 10 + k * 12, y + 8 + k * 26, w - 60, h - 30 - k * 26, { stroke: k === 0 ? ACC : INK, sw: 1.4, fill: BODY, rx: 3 }); T(g, x + 22 + k * 12, y + 28 + k * 26, t, { size: 11, fill: k === 0 ? ACC : INK }); }); }
}
const SEC = [
  ["GEN", "General", "Dimensions, engine and propeller, approved fuel and oil grades, capacities, and the symbols and terms the book uses."],
  ["LIM", "Limitations", "FAA-approved airspeed limits and instrument markings, engine limits, weight and CG limits, load factors, approved maneuvers and the required placards."],
  ["EMER", "Emergency procedures", "Short checklists first (engine failure, fire, forced landing), then amplified procedures that explain them."],
  ["NORM", "Normal procedures", "Checklists from preflight to securing the airplane, and the speeds for normal operations."],
  ["PERF", "Performance", "Takeoff, climb, cruise, range and landing charts and tables, stall speeds and the crosswind component chart."],
  ["W&B", "Weight and balance, equipment list", "This airplane's empty weight and CG, loading charts, the CG envelope and the installed equipment."],
  ["SYS", "Airplane and systems description", "How the airframe, flight controls, fuel, electrical, avionics and other systems work."],
  ["SERV", "Handling, service and maintenance", "Inspection periods, ground handling, servicing, and the preventive maintenance a pilot may do."],
  ["SUPP", "Supplements", "Extra limits, procedures and performance information for the optional equipment installed in this airplane."],
];

// Short, ungraded retrieval practice. Teach which question the section
// answers, especially when the same equipment appears in several places.
const QUIZ = [
  ["Where would you check the never-exceed speed (VNE)?", 1, "The red line marks a limit. Performance tables tell you what to expect in particular conditions."],
  ["The engine catches fire in flight. Which section has the checklist?", 2, "Find the immediate actions and the longer explanation before you fly."],
  ["Can you clear a 50 ft obstacle on takeoff? Find the chart.", 4, "Performance tables show distances for specific conditions. Ground roll alone stops at liftoff."],
  ["Where would you start looking for this airplane’s basic empty weight?", 5, "Use this airplane’s current weight and balance records. An example loading problem can use a different airplane."],
  ["Where would you read how the fuel selector works?", 6, "For how a component works, look in the systems description. For when to use it, check the procedure."],
  ["The owner added an autopilot. Where would you look for its flight manual supplement?", 8, "Look for the supplement that matches the installed equipment and check its limits."],
  ["Find the airplane’s dimensions and fuel capacity.", 0, "General gives the basic figures and explains the terms the manufacturer uses."],
  ["Where is the before-takeoff checklist?", 3, "A routine check before leaving the ground is a normal procedure."],
  ["Where would you look up the manufacturer’s servicing guidance?", 7, "This section covers handling and care, including servicing the airplane."],
  ["You need the landing distance for a hot afternoon. Where do you look?", 4, "Check the table’s assumptions and notes before using any distance."]
];
const SHORT = ["General", "Limits", "Emergency", "Normal", "Performance", "Weight & balance", "Systems", "Service", "Supplements"];

export function mount(host, {draft = {}} = {}) {
  const F = frame(host, { cls:"px handbook" });
  let {sel = 4, quiz = false, qi = 0, attempt = null, revealed = false, firstOk = 0} = draft;
  const mode = h("div", { class:"book-mode" }, h("span", { class:"label" }, "POH"));
  chips(mode, [["browse", "Browse"], ["quiz", "Find it"]], quiz ? "quiz" : "browse", value => {
    quiz = value === "quiz";
    draw();
  }, { label:"Handbook mode" });

  const line = h("span", { class:"label book-id" });
  const heading = h("h3");
  const copy = h("p", {class:"book-copy", "aria-live":"polite"});
  const prompt = h("div", { class:"book-prompt", "aria-live":"polite", "aria-atomic":"true" }, line, heading);
  const picture = s("svg", { class:"book-picture", viewBox:"0 0 308 160", "aria-hidden":"true" });
  const kind = h("span", { class:"label" });
  const reason = h("p");
  const total = h("strong");
  const note = h("div", { class:"book-note", "aria-live":"polite", "aria-atomic":"true" }, kind,reason,total);
  const show = h("button", { type:"button", class:"btn ghost", onclick:()=>{ revealed = true; draw(); } }, "Show me");
  const next = h("button", { type:"button", class:"btn pri", onclick:()=>{
    if (qi === QUIZ.length-1) { qi = 0; firstOk = 0; }
    else qi++;
    attempt = null;
    revealed = false;
    draw();
    tabs[0].focus({preventScroll:true});
  } }, "Next");
  const bar = h("div", { class:"poh-bar" }, show, next);
  const tabs = SEC.map((section,i) => h("button", {
    type:"button", "aria-label":`Section ${i+1}, ${section[1]}`,
    onclick:()=>{
      if (quiz) {
        if (revealed) return;
        if (i === QUIZ[qi][1]) {
          if (attempt === null) firstOk++;
          revealed = true;
        }
        attempt = i;
      } else sel = i;
      draw();
    }
  }, h("b", {}, String(i+1)), h("span", {}, SHORT[i])));
  const sections = h("div", { class:"book-tabs", role:"group", "aria-label":"Handbook sections" }, tabs);
  F.stage.replaceChildren(mode, prompt, sections, copy, picture, note, bar);
  F.explain('This example follows the common nine-section format. Use the current handbook, revisions and supplements for the airplane you fly. <span class="src">PHAK 9</span>');

  function draw() {
    F.stage.classList.toggle("finding", quiz);
    for (const [i,tab] of tabs.entries()) {
      const active = quiz ? i === (revealed ? QUIZ[qi][1] : attempt) : sel === i;
      tab.setAttribute("aria-pressed", String(active));
      tab.classList.toggle("missed", quiz && active && !revealed);
      tab.setAttribute("aria-disabled", String(quiz && revealed));
    }
    bar.classList.toggle("on", quiz);
    if (!quiz) {
      line.textContent = `Section ${sel+1} of ${SEC.length}`;
      heading.textContent = SEC[sel][1];
      copy.textContent = SEC[sel][2];
      picture.replaceChildren();
      const defs = s("defs", {}, picture);
      const arrow = s("marker",{id:"poh-arrow",viewBox:"0 0 10 10",refX:8,refY:5,markerWidth:7,markerHeight:7,orient:"auto-start-reverse"},defs);
      s("path",{d:"M0,0 L10,5 L0,10 z",fill:GRAY},arrow);
      glyph(picture, sel, 4, 4, 300, 152);
      return;
    }
    const [question,answer,why] = QUIZ[qi], last = qi === QUIZ.length-1;
    line.textContent = `FIND IT · ${qi+1} OF ${QUIZ.length}`;
    heading.textContent = question;
    copy.textContent = "";
    kind.textContent = revealed ? `Section ${answer+1} · ${SHORT[answer]}` : "";
    reason.textContent = revealed ? why : attempt === null ? "Choose a section. This is ungraded practice." : `Not section ${attempt+1}. Try another one or choose Show me.`;
    total.textContent = last && revealed ? `You found ${firstOk} of ${QUIZ.length} on the first try.` : "";
    show.disabled = revealed;
    next.disabled = !revealed;
    next.textContent = last && revealed ? "Start over" : "Next";
  }
  draw();
  return { destroy() { Object.assign(draft,{sel,quiz,qi,attempt,revealed,firstOk}); F.destroy(); } };
}
