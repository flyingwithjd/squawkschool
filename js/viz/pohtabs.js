// The POH's nine sections (PHAK 9; GAMA Specification No. 1 layout): a closed book with tabs. Browse a tab to see what it
// holds, or switch to Find it and tap the tab where you'd look. Static scene: redraws only on a tap or a resize.
import { chips, frame } from "./base.js?v=1b8537ec57";
import { handbookArt } from "./handbook-art.js?v=1b8537ec57";
import { h, s } from "../core/util.js?v=1b8537ec57";
// Give every tab a job. The text equivalent includes the lesson from
// the drawing for readers using a screen reader or large text.
const SEC = [
  ["GEN","General","Will your wings clear the hangar door? Look up the dimensions here. A 36 ft opening is too tight for this Skyhawk.","Wingspan 36 ft 1 in. Length 27 ft 2 in."],
  ["LIM","Limitations","What does the red line mean? This section gives airspeed, weight, CG and other operating limits, including required placards.","The red line marks the never-exceed speed of 163 knots indicated."],
  ["EMER","Emergency procedures","Engine out. What can you reach? Find the checklist and maximum glide chart. This is a still-air estimate with flaps up and a windmilling propeller.","At 68 knots indicated, 4,000 ft above the terrain gives about 6 nautical miles in this chart example."],
  ["NORM","Normal procedures","What should you check on a walkaround? The preflight checklist calls for checking tire condition and inflation. For pressure values, look in Section 8.","Examine the rubber for damage and check inflation."],
  ["PERF","Performance","Will you clear the trees? Compare both columns of the short-field takeoff table. Here the 172S weighs 2,550 lb at sea level, with 20°C, calm wind, dry level pavement and the specified technique.","Ground roll is 995 ft. Clearing a 50 ft obstacle takes 1,690 ft from brake release."],
  ["W&B","Weight and balance, equipment list","Where will the bag ride? The loading diagram gives an arm for each station. Multiply weight by arm to get the moment, then check the loaded airplane’s CG.","A 20 lb bag in area A, 95 inches behind the datum, adds 1,900 pound-inches of moment."],
  ["SYS","Airplane and systems description","What happens with the fuel selector on BOTH? Follow the fuel lines from both wings to the reservoir. The two tanks can feed at different rates.","Both wing tanks can supply the reservoir through the selector."],
  ["SERV","Handling, service and maintenance","What pressure goes in each tire? Match the tire and rating to the servicing table. These are the six-ply rated tires in our 172S example.","Main tires 42 psi, nose tire 45 psi for this example."],
  ["SUPP","Supplements","Which autopilot is in the panel? Match the model and options to its approved supplement for additional limitations and procedures.","Example KAP 140 autopilot with altitude preselect."],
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
  const picture = s("svg", { class:"book-picture", viewBox:"0 0 308 160", role:"img" });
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
  F.explain('These samples use a Cessna 172S. Fly with the current handbook and supplements for your airplane. <span class="src">PHAK 9 · 172S POH</span>');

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
      picture.setAttribute("aria-label",SEC[sel][3]);
      picture.innerHTML=handbookArt(sel);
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
