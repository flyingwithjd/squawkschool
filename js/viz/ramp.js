// First lesson. The same short exercise works with the live Skyhawk
// or with a vector drawing when WebGL is unavailable.
import { h } from "../core/util.js?v=f818a7bc6f";

import { partButtons, ivoryParts } from "./part-preview.js?v=f818a7bc6f";
import { illustrateTerms } from "../core/rich.js?v=f818a7bc6f";
import { PARTS, MAP, SUBS, PARENT, majors } from "./skyhawk-parts.js?v=f818a7bc6f";

// Orbit near the wing spar so the nearer wingtip doesn't force a distant
// camera. A longer lens keeps both wingtips legible on a wide, short stage.
const wing = { tg: [-1.6, 3.65, 0], az: 180, el: 33, fov: 24, d: 27, fitAll: true };
const side = { tg: [-4.25, 3.9, 0], az: -74, el: 10, fov: 18, d: 27, fitAll: true };
const nose = { tg: [-3.2, 4, 0], az: -19, el: 5, fov: 18, d: 27, fitAll: true };
const stations = [
  {
    ask: "The pilot turns the yoke (control wheel) to the right. Which panels move in opposite directions?",
    description: "Looking from behind, a panel beyond each wing strut tilts. The right one rises and the left one drops.",
    pose: {ail: 20},
    view: wing, answer: "ailerons",
    options: [["flaps", "Inner wing panels"], ["ailerons", "Outer wing panels"], ["tail", "Tail surfaces"]],
    feedback: {
      flaps: "These are flaps. Both go down together when you extend them. Look farther out along the back of each wing.",
      tail: "The elevator and rudder live here. Look for a pair of panels near the wingtips.",
      ailerons: "These are the ailerons. From the pilot’s seat, the right one goes up and the left one goes down. In flight, the airplane starts to roll. The right wing drops and the left wing rises."
    }
  },
  {
    ask: "Find the upright fin and the small horizontal surfaces beside it. Which part of the airplane do they belong to?",
    description: "The fin and horizontal surfaces are together at the back of the airplane.",
    view: side, answer: "tail", hits: ["fin", "rudder", "hstab", "elevator", "trimtab"],
    options: [["tail", "Tail group"], ["fuselage", "Main body"], ["engine", "Powerplant"]],
    feedback: {
      tail: "Pilots call the whole tail group the empennage. The rudder moves left and right behind the fin. The elevator moves up and down behind the horizontal stabilizer.",
      fuselage: "This is the fuselage. Follow it back past the cabin.",
      engine: "The engine is under the cowling at the nose. Look at the other end of the airplane."
    }
  },
  {
    ask: "Two main wheels sit side by side under the cabin. Where is the third wheel?",
    description: "The third wheel sits directly below the propeller.",
    view: nose, answer: "gear",
    options: [["tailwheel", "Under the tail"], ["wingtip", "Under a wingtip"], ["gear", "Under the nose"]],
    feedback: {
      tailwheel: "A tailwheel sits behind the main wheels. Here, look under the nose.",
      wingtip: "Look in the middle, directly below the propeller. That wheel sits farther forward than the two under the cabin.",
      gear: "One nosewheel ahead of two main wheels makes tricycle landing gear. Picture a tricycle with its single wheel out front."
    }
  }
];
const tied = { empennage:"tail", fin:"tail", hstab:"tail", elevator:"tail", rudder:"tail", trimtab:"tail",
  cowling:"engine", propeller:"engine", fairing:"fuselage" };
const highlight = { tail: stations[1].hits, tailwheel:stations[1].hits, wingtip:["wing"], engine:["cowling","propeller"] };

export function ramp(F, model, {resume, onProgress} = {}) {
  let at = Number.isInteger(resume?.at) && stations[resume.at] ? resume.at : 0;
  let active = true, correct = false, part = null;
  const attempts = stations.map((q, i) => {
    const a = resume?.attempts?.[i];
    return a && q.options.some(([key]) => key === a.key) ? a : null;
  });
  function remember() {
    onProgress?.({at, attempts, part, turn:model.turn?.() || 0});
  }
  F.root.querySelector(".viewctl input")?.addEventListener("input", remember);
  const bar = h("div", { class: "ramp-bar" });
  const status = h("span", { class: "label" });
  const swap = h("button", { type: "button", class: "ramp-switch" });
  // The answer can be just below the fold. Signal the result at the top
  // of the same card without scrolling (or moving the model) on a guess.
  const result = h("button", {type:"button", class:"ramp-result", hidden:true, onclick:()=>{
    (correct ? next : answers.querySelector(".chosen"))?.focus({preventScroll:true});
    reply.scrollIntoView({block:"nearest",behavior:"instant"});
  }});
  bar.append(status, result, swap);
  const question = h("h3", { class:"ramp-question", tabindex:"-1" });
  const answers = h("div", { class: "ramp-answers" });
  const reply = h("div", { class: "ramp-feedback", role:"status" });
  const next = h("button", { class: "btn pri arrow", type:"button", hidden:true });
  const reveal = h("button", { type:"button", class:"ramp-reveal", onclick: () => choose(stations[at].answer, true) }, "Show me");
  const previous = h("button", { type:"button", class:"tour-back", "aria-label":"Previous view", onclick: () => { at--; draw(true); } },
    "← ",h("span",{},"Previous view"));
  const repeat = h("button", { type:"button", class:"tour-back", onclick: () => {
    attempts[at] = null;
    // Keep the view the learner chose and reuse the three answer buttons.
    correct = false;
    resetAnswers();
    demonstrate();
    refreshDiagram();
    remember();
    answers.firstElementChild.focus({preventScroll:true});
  } }, "Try again");
  // Compare the real control deflections with neutral without committing a guess.
  let turned=true;
  const yoke=h("button",{type:"button",class:"tour-back ramp-yoke",onclick:()=>{
    turned=!turned;
    yoke.textContent=turned?"Center yoke":"Turn yoke right";
    model.deflect(turned ? stations[0].pose : {});
  }});
  const actions = h("div", {class:"ramp-actions"}, previous, yoke, repeat, reveal, next);
  const panel = h("div", { class:"ramp-panel" }, answers, actions, reply);
  F.root.classList.add("ramp-figure");
  F.stage.before(bar, question);
  // Feedback grows below the controls. Keep the same order for the
  // camera, answers and actions in the tab sequence and on screen.
  (F.root.querySelector(".viewctl") || F.stage).after(panel);
  const nav = h("div",{class:"tour-nav",role:"group","aria-label":"Five major components"});
  const heading = h("h3",{tabindex:"-1"});
  const copy = h("p");
  const info = h("div",{class:"tour-text",role:"status","aria-atomic":"true"},heading,copy);
  const drill = h("div",{class:"tour-detail",role:"group","aria-label":"Look closer"});
  const step = h("button",{type:"button",class:"btn pri arrow"});
  const back = h("button",{type:"button",class:"tour-back"});
  const guide = h("div",{class:"part-guide"},info,h("div",{class:"part-actions"},back,step),drill);
  F.root.append(nav,guide);
  for (const key of majors) nav.append(h("button",{type:"button",class:"chip","data-v":key,
    onclick:()=>tour(key)},PARTS[key].name));

  let returnToReading = null;
  const terms = new Map([
    ["fuselage","fuselage"], ["wing","wing"], ["empennage","empennage"],
    ["landing gear","gear"], ["powerplant","powerplant"]
  ]);
  for (const [key, part] of Object.entries(PARTS)) terms.set(part.name.toLowerCase(),key);
  terms.set("lift strut","struts");
  illustrateTerms(F.root,terms,(key, backToText)=>{
    returnToReading = backToText;
    tour(key);
    if (backToText) focusView(swap);
  });

  function focusView(target) {
    target.focus({preventScroll:true});
    // Only explicit changes of view can realign the lesson. Once the
    // heading is in place, leave the viewport alone on subsequent steps.
    const top = F.root.getBoundingClientRect().top;
    const start = parseFloat(getComputedStyle(F.root).scrollMarginTop) || 84;
    if (top < start - 12 || top > start + 30) window.scrollTo({top:scrollY+top-start,behavior:"instant"});
  }
  function preview(part) {
    const name = tied[part] || part;
    if (correct || !stations[at].feedback[name]) return null;
    return {name, targets: highlight[name] || [name]};
  }
  const clearButtons=model.previewButtons(F.root,b=>{
    if(active)return b.dataset.part?preview(b.dataset.part)?.targets:null;
    const key=b===step?b.dataset.next:b.dataset.v||MAP[b.dataset.part];
    return PARTS[key]?.hl;
  },b=>{
    if(active)return preview(b.dataset.part);
    const name=b===step?b.dataset.next:b.dataset.v;
    return {name,text:PARTS[name].name};
  });
  function refreshDiagram() {
    if (!model.flat) return;
    for (const node of F.stage.querySelectorAll("[data-part]")) {
      const part = node.dataset.part;
      node.toggleAttribute("data-clickable", !!(active ? preview(part) : MAP[part]));
    }
  }
  function tour(key,focus=false,restoring=false) {
    part = key;
    clearButtons();
    active = false;
    const p = PARTS[key];
    const major = PARENT[key] || key;
    F.root.dataset.reading = major;
    const index = majors.indexOf(major);
    const last = index === majors.length - 1;
    F.root.classList.remove("on-ramp");
    status.hidden = false;
    result.hidden = true;
    status.textContent = `Part ${index+1} of ${majors.length}`;
    swap.textContent = returnToReading ? "Back to reading" : "Back to ramp";
    heading.textContent = p.name;
    copy.innerHTML = p.text;
    for(const btn of nav.children) btn.setAttribute("aria-pressed",String(btn.dataset.v===major));
    // Take the learner directly into this page's explanation from the
    // end of the tour. Standalone versions have no accompanying reading.
    step.hidden = last && !F.root.closest(".study-flow")?.querySelector(".study-reading");
    step.dataset.next = majors[index+1] || "";
    if (last) {
      step.textContent = "Read on";
      step.setAttribute("aria-label","Continue reading about the five parts");
      step.onclick = () => step.dispatchEvent(new CustomEvent("lesson-read",{bubbles:true}));
    } else {
      step.textContent = PARTS[majors[index+1]].name;
      step.setAttribute("aria-label","Next part, "+step.textContent);
      step.onclick = ()=>tour(majors[index+1],true);
    }
    back.hidden = !index && key === major;
    back.textContent = back.hidden ? "" : "← " + PARTS[key === major ? majors[index-1] : major].name;
    back.onclick = ()=>tour(key === major ? majors[index-1] : major,true);
    const subs = SUBS[major] || [];
    drill.hidden = !subs.length;
    if (drill.dataset.major !== major) {
      drill.dataset.major = major;
      drill.replaceChildren(h("span",{class:"label"},"Look closer"));
      for(const sub of subs) {
        drill.append(h("button",{type:"button",class:"chip","data-v":sub,onclick:e=>
          tour(e.currentTarget.getAttribute("aria-pressed")==="true"? major : sub)},PARTS[sub].name));
      }
    }
    for(const btn of drill.querySelectorAll("button")) btn.setAttribute("aria-pressed",String(btn.dataset.v===key));
    model.explore(key, restoring);
    refreshDiagram();
    if (restoring) return;
    remember();
    if (focus) focusView(heading);
    else {
      // Only recover an obscured aircraft when using the lower phone menu.
      const rect = F.stage.getBoundingClientRect();
      if (rect.top + rect.height / 2 < 60) F.root.scrollIntoView({block:"start",behavior:"instant"});
    }
  }
  function choose(key, revealAnswer = false, restoring = false) {
    if (!active || correct) return;
    const q = stations[at];
    if (!q.feedback[key]) {
      reply.textContent = "Try one of the choices below the airplane.";
      return;
    }
    correct = key === q.answer;
    F.root.dataset.reading = ["wing", "empennage", "gear"][at];
    refreshDiagram();
    for (const button of answers.children) {
      button.classList.toggle("chosen", button.dataset.part === key);
      button.setAttribute("aria-pressed", String(button.dataset.part === key));
      button.setAttribute("aria-disabled", String(correct));
    }
    // Keep the selected yoke position on a guess. Confirm the movement
    // on a correct answer or a reveal, even if the learner centered it.
    const pose = (correct || turned) && q.pose ? q.pose : {};
    model.show(highlight[key] || [key], pose, {tentative: !correct});
    reply.textContent = (revealAnswer ? "" : correct ? "Right. " : "Look again. ") + q.feedback[key];
    status.hidden = true;
    result.hidden = false;
    result.textContent = revealAnswer ? "See why ↓" : correct ? "Correct · See why ↓" : "Try again · Hint ↓";
    result.classList.toggle("right",correct);
    panel.classList.toggle("solved", correct);
    next.hidden = !correct;
    reveal.hidden = correct;
    yoke.hidden = correct || at > 0;
    repeat.hidden = !correct;
    if (restoring) return;
    attempts[at] = {key, revealAnswer};
    remember();
    if (revealAnswer) next.focus({preventScroll:true});
  }
  function resetAnswers() {
    delete F.root.dataset.reading;
    result.hidden = true;
    status.hidden = false;
    next.hidden = repeat.hidden = true;
    reveal.hidden = false;
    yoke.hidden = at > 0;
    turned = true;
    yoke.textContent = "Center yoke";
    panel.classList.remove("solved");
    reply.textContent = "";
    for (const button of answers.children) {
      button.classList.remove("chosen");
      button.setAttribute("aria-pressed","false");
      button.removeAttribute("aria-disabled");
    }
  }
  // The pose is evidence. Only an answer or an explicit reveal earns gold.
  // On a retry leave the student's camera alone.
  function demonstrate(options) {
    const q = stations[at];
    clearButtons();
    model.show([], q.pose || {}, options);
  }
  function draw(focus = false) {
    active = true;
    part = null;
    correct = false;
    previous.hidden = !at;
    F.root.classList.add("on-ramp");
    const q = stations[at];
    swap.textContent = "Explore parts";
    status.textContent = `Try it · ${at + 1} / 3`;
    question.replaceChildren(q.ask, h("span",{class:"sr-only"}," "+q.description));
    if (at === stations.length-1) {
      next.replaceChildren(h("span",{},h("span",{},"Meet the "),"five parts"));
      next.setAttribute("aria-label","Meet the five parts");
    } else {
      next.textContent = "Next view";
      next.removeAttribute("aria-label");
    }
    answers.replaceChildren(...q.options.map(([key, label]) => h("button", {
      type:"button", "data-part":key, onclick: () => choose(key)
    }, label)));
    resetAnswers();
    demonstrate({view: q.view, restoring: !focus && !!resume});
    refreshDiagram();
    const attempt = attempts[at];
    if (attempt) choose(attempt.key, attempt.revealAnswer, true);
    if (focus) {
      remember();
      focusView(question);
    }
  }
  next.onclick = () => {
    if (at === stations.length-1) return tour(majors[0],true);
    at++;
    draw(true);
  };
  swap.onclick = () => {
    if (returnToReading) {
      const goBack = returnToReading;
      returnToReading = null;
      swap.textContent = "Back to ramp";
      goBack();
      return;
    }
    if (active) return tour(majors[0],true);
    draw(true);
  };
  if (Object.hasOwn(PARTS, resume?.part)) tour(resume.part, false, true);
  else draw();
  if (Number.isFinite(resume?.turn) && Math.abs(resume.turn) <= 180) model.restoreTurn?.(resume.turn);
  const pick = part => {
    if (!active) {
      if (part && MAP[part]) tour(MAP[part]);
      return true;
    }
    // Tapping a wheel lets students inspect it before choosing its location.
    if (part && at < 2) choose(tied[part] || part);
    if (part === "gear" && at === 2 && !correct) model.show(["gear"], {}, {tentative:true});
    return true;
  };
  // Show what can be tapped without naming the answer in the warm-up.
  pick.preview = preview;
  return pick;
}

export function staticRamp(host, opts) {
  const stage = h("div", { class: "ramp-static" });
  const root = h("figure", { class: "viz" }, stage);
  host.replaceChildren(root);
  // The diagram uses the same part IDs as the 3D model. Thin braces have
  // a wider invisible stroke to make pointing easier on small screens.
  stage.innerHTML = `<svg viewBox="0 0 360 210" role="img" aria-label="High-wing trainer from behind and above, with a brace under each wing. The body hides the nosewheel from this angle. Use the buttons to explore the parts.">
    <g stroke="#a6b8cd" stroke-width="1.2" fill="#182536" stroke-linejoin="round" stroke-linecap="round">
      <g data-part="gear">
        <path d="M168 101L146 125M192 101L214 125" stroke-width="2.4"/>
        <rect x="140" y="121" width="11" height="21" rx="4"/>
        <rect x="209" y="121" width="11" height="21" rx="4"/>
      </g>
      <g data-part="struts">
        <path d="M102 78L169 104 168 108 101 81Z M258 78L191 104 192 108 259 81Z"/>
        <path d="M104 80L168 106M256 80L192 106" stroke-opacity="0" stroke-width="12" pointer-events="stroke"/>
      </g>
      <g data-part="fuselage">
        <path d="M168 36Q180 28 192 36L196 82 193 108 184 169H176L167 108 164 82Z"/>
        <path d="M169 48Q180 42 191 48L193 55H167Z M167 86L193 86 191 101Q180 107 169 101Z" fill="#0b1421"/>
        <path d="M169 113H191M172 132H188" stroke-width=".7"/>
      </g>
      <path data-part="cowling" d="M174 18H186Q192 21 193 40H167Q168 21 174 18Z"/>
      <g data-part="engine" class="cutaway" stroke-width="1">
        <path d="M170 25H190V29H170Z M170 32H190V36H170Z M177 22H183V38H177Z"/>
      </g>
      <g data-part="propeller">
        <path d="M151 15L179 14 209 16 181 17Z"/><circle cx="180" cy="15" r="3"/>
      </g>
      <g data-part="wing">
        <path d="M13 79V63Q13 60 18 60L85 52H275L342 60Q347 60 347 63V79Q347 83 343 83H17Q13 83 13 79Z"/>
        <path d="M24 60V83M45 57V71M68 54V71M92 52V71M164 52V83M196 52V83M268 52V71M292 54V71M315 57V71M336 60V83" stroke-width=".75"/>
      </g>
      <g data-part="fuel">
        <path d="M108 55H157V68H108Z M203 55H252V68H203Z" stroke-dasharray="3 2"/>
        <circle cx="117" cy="60" r="2"/><circle cx="243" cy="60" r="2"/>
      </g>
      <g data-part="flaps"><path d="M92 71H164V83H92Z M196 71H268V83H196Z"/></g>
      <g data-part="ailerons"><path d="M24 71H92V83H24Z"/><path d="M268 71H336V83H268Z"/></g>
      <path class="ramp-deflection" d="M58 89V110 M52 104L58 110 64 104 M302 47V26 M296 32L302 26 308 32"
        stroke="#ffda65" stroke-width="2" fill="none" pointer-events="none"/>
      <g data-part="hstab"><path d="M126 156L178 150 234 156V167H126Z"/></g>
      <path data-part="elevator" d="M126 167H176V177H128Z M184 167H234L232 177H184Z"/>
      <path data-part="trimtab" d="M188 172H213V177H188Z"/>
      <path data-part="fin" d="M177 168L182 122 188 120 184 168Z"/>
      <path data-part="rudder" d="M184 168L188 120 191 121 189 178 181 183Z"/>
    </g></svg>`;
  // Looking down would hide the nosewheel. Use the front view for the
  // landing gear question and inspection, including after a missed guess.
  const above=stage.firstElementChild;
  const template=document.createElement("template");
  template.innerHTML=`<svg viewBox="0 0 360 210" role="img" aria-label="Trainer from the front. Two wheels spread out to either side. A third wheel sits below the propeller.">
    <g stroke="#a6b8cd" stroke-width="1.3" fill="#182536" stroke-linejoin="round">
      <path d="M16 162H344" stroke="#435469" stroke-dasharray="5 5"/>
      <path data-part="fin" d="M174 64L178 35H182L186 64Z"/>
      <path data-part="hstab" d="M127 92L180 90 233 92 231 96H129Z"/>
      <g data-part="wing">
        <path d="M10 51L145 57H215L350 51V58L218 68H142L10 58Z"/>
        <path d="M15 56L146 65H214L345 56" stroke-width=".6"/>
      </g>
      <path data-part="struts" d="M91 65L159 105 157 109 87 65Z M269 65L201 105 203 109 273 65Z"/>
      <path data-part="fuselage" d="M150 68H210L207 111Q180 133 153 111Z"/>
      <g data-part="gear">
        <path d="M161 113L128 146 133 149 169 116Z M199 113L232 146 227 149 191 116Z M177 120H183V147H177Z"/>
        <rect x="121" y="139" width="14" height="23" rx="5"/>
        <rect x="225" y="139" width="14" height="23" rx="5"/>
        <rect x="174" y="142" width="12" height="20" rx="5"/>
      </g>
      <path data-part="cowling" d="M155 94Q180 86 205 94L201 115Q180 130 159 115Z"/>
      <g data-part="propeller">
        <path d="M140 76L182 100 220 130 178 106Z"/><circle cx="180" cy="103" r="5"/>
      </g>
    </g></svg>`;
  const front=template.content.firstElementChild;
  const controller=new AbortController();
  const pick = ramp({ root, stage }, {
    flat:true,
    previewButtons(group,resolve) {
      const show=keys=>{
        const selected = new Set([...stage.querySelectorAll(".lit")].map(el=>el.dataset.part));
        const ivory = ivoryParts(selected, new Set(keys));
        for (const el of stage.querySelectorAll("[data-part]"))
          el.classList.toggle("preview",ivory.has(el.dataset.part));
      };
      return partButtons(group,resolve,show,controller.signal,"button,[data-clickable]");
    },
    explore(key) { this.show(PARTS[key].hl,{}, {view:key==="gear"?nose:wing}); },
    deflect(pose) { above.classList.toggle("right-yoke", !!pose.ail); },
    show(keys, pose, {tentative=false,view} = {}) {
      if(view){
        const svg=view===nose?front:above;
        if(stage.firstElementChild!==svg)stage.replaceChildren(svg);
      }
      this.deflect(pose);
      for (const part of stage.querySelectorAll("[data-part]")) {
        const selected = keys.includes(part.dataset.part);
        part.classList.toggle("lit", selected);
        part.classList.toggle("tentative", selected && tentative);
      }
    }
  }, opts);
  stage.addEventListener("click",e=>{
    const part=e.target.closest("[data-clickable]")?.dataset.part;
    if (part) pick(part);
  });
  root.append(h("figcaption", { class: "dim" }, "Diagram view · The controls are shown in their neutral position."));
  return {destroy(){controller.abort();root.remove()}};
}
