import { mathPractice } from "./math-practice.js?v=026efb1c50";
import { mathByPage } from "../../data/math-index.js?v=026efb1c50";
import { illustrationCheck } from "../../data/illustration-checks.js?v=026efb1c50";
import { pageTools, icon, followInspection } from "./study-tools.js?v=026efb1c50";
import { h } from "../core/util.js?v=026efb1c50";
import { PAGE_LAYOUT } from "../../data/page-layout.js?v=026efb1c50";
import { sourceDetails } from "../core/publications.js?v=026efb1c50";
import { showPart } from "../core/rich.js?v=026efb1c50";

// Optional connections within a page. A control supplies a topic, never
// a selector or a scroll offset. Missing topics use the active pane, then
// the start of the explanation. No listeners on diagram animations.
const topics = {
  "gl15/land": {"night-field":"Positively identify", lights:"A stable descent."},
  "gl15/equip": {mnemo:"The airplane", "vision-systems":"The runway looks clear on the display."},
  "gl1/axes": {roll:"Longitudinal axis", pitch:"Lateral axis", yaw:"Vertical axis"},
  "gl1/aero": {lift:"Lift opposes", weight:"Weight is the combined", thrust:"Thrust is the forward", drag:"Drag is the rearward"},
  "gl1/subs": {air:"Airframe.", elec:"Electrical system.", ctl:"Flight controls.", brk:"Brakes."},
  "gl1/engine": {stroke0:"Intake.", stroke1:"Compression.", stroke2:"Power. The burning", stroke3:"Exhaust.", combustion:"Two ways a burn can go wrong"},
  "gl1/build": {structure:"How the skin carries a load"},
  "gl1/insts": {perf:"Performance instruments show", ctl:"Control instruments show", nav:"Navigation instruments"},
  "gl1/walk": {cabin:"Cabin.", tail:"Follow the structure", surface:"Moving surfaces.", fuel:"Check the fuel and oil", gear:"Inspect the gear and nose", nose:"Engine and propeller."},
  "gl1/ground": {start:"Engine start", after:"After start, set", oil:"Watch oil pressure", taxi:"Before you release the brakes", "taxi-turn":"Which wing needs more room?"},
  "gl1/wind": {headwind:"Quartering headwind", tailwind:"Quartering tailwind"},
  "gl1/runup": {mnemo:"A mental backup."},
  "gl1/papers": {certs:"Which documents travel", registration:"Check the registration", airworthy:"What do the maintenance logs show?"},
  "gl1/cert": {stu:"Student pilot certificate.", solo:"Pre-solo knowledge test", know:"The milestones", ppl:"Private pilot certificate."},
  "gl2/airframe": {"nose-gear":"How the 172S steers"},
  "gl2/icing": {frost:"Why does even a little"},
  "gl2/elec": {altfail:"Tracing a charging failure", reserve:"Which instruments can you still use?", lowrpm:"Read the sign"},
  "gl2/oilcool": {climb:"Cooling air and exhaust", cooler:"Cooling air and exhaust", lowoil:"Oil limits and servicing", static:"Reading the panel"},
  "gl2/other": {turbines:"Following power through a turbine"},
  "gl4/radar": {surveillance:"Primary radar", worked:"Changing frequencies."},
  "ap3/hs": {"hot-spots":"Collision on the ground.",worked:"Before you move."},
  "rc1/tech": {worked:"Listen first.",handoff:"Try a handoff."},
  "fl4/exec": {leftturn:"Watch the nose", startflow:"Start from full flaps."},
  "gl5/shift": {worked:"Moving a load?", "seat-swap":"What if two passengers swap seats?"},
  "gl5/cruise": {powercurve:"In a propeller airplane", "cruise-table":"Choosing a cruise setting"},
  "gl5/da": {chart:"Then use the temperature.",bars:"Start with pressure."},
  "gl5/speeds": {climbcompare:"Watch what stays fixed.", "climb-plan":"Time, fuel and distance to climb"},
  "wx4/da": {densalt:"Start with pressure.", "air-mile":"Same indicated speed."},
  "wx4/eff": {perf:"Try a cool morning", experiment:"Will you outclimb"},
  "wx3/mech": {worked:"How big is the gust?",lee:"Follow the wind."},
  "fl8/xwind": {xwind:"Read the wind", slip:"Line up the wheels."},
  "gl10/other": {experiment:"Your route worked yesterday.", mtr:"Crossing VR1207", "vfr-routes":"Flyways, corridors and transition routes"},
  "gl10/sua": {suachart:"Read the label.", "sua-crossing":"Read the margin."},
  "gl10/rules": {cruisealt:"VFR cruising altitudes", equipment:"Where do you need both?"},
  "gl10/chart": {airchart:"Read the sector.", "sectional-find":"Try Norfolk."},
  "gl10/overview": {airspace:"Start at the runway.", "shelf-flight":"Try a crossing."},
  "gl8/obs": {satellite:"What does the satellite measure?", visible:"Visible light.",infrared:"Infrared.",vapor:"Water vapor.",experiment:"Can a clear radar screen hide rain?"},
  "gl8/taf": {metar:"Start with your arrival time",experiment:"Check what could overlap."},
  "gl7/ts": {tslife:"Watch the air inside one cell.", "ice-shapes":"Can you get wing ice without a storm?"},
  "gl7/front": {front:"Which air mass is taking over?", "front-chart":"Follow the line."},
  "gl7/fog": {fogtypes:"How did the air reach saturation?", "fog-sight":"The strip looks clear from overhead."},
  "gl7/precip": {worked:"Three views.",experiment:"Check the whole column."},
  "gl7/cloud": {worked:"The first broken or overcast layer", "cloud-field":"What does the shape suggest?",experiment:"How much sky is covered?"},
  "gl7/press": {experiment:"Start at the station circle.", station:"Which chart are you reading?"},
  "wx1/comp": {xwind:"Set a wind", "wind-chart":"Read a component chart."},
  "ap7/twr": {worked:"Before moving.",readback:"Listen for the limit."},
  "ap5/rwy": {worked:"Red lights ahead.",lights:"Find the threshold."},
  "ap2/elem": {rwymarks:"two broad","final-view":"Steady aim."},
  "gl4/see": {bearing:"Steady bearing", "clear-turn":"Clear the turn."},
  "fl2/att": {controls:"Set the attitude", "sight-picture":"Bring the view inside", "trim-pressure":"Hold the picture."},
  "gl3/atmo": {lapse:"Pressure drops about 1 inHg",densalt:"Density altitude"},
  "gl11/maint": {experiment:"Record what was done",maintenance:"Who can sign it off?"},
  "gl11/ntsb": {worked:"Who calls, and when?", "hangar-damage":"What did the wing hit?"},
  "gl11/asrs": {asrsgate:"Can a finding stand without a penalty?", "near-pass":"What if two airplanes nearly collide?"},
  "gl11/ad": {experiment:"Ask when it comes due again.", "ad-parts":"What’s installed?"},
  "rg1/solo": {worked:"Endorsement.", "solo-route":"Leaving the local area."},
  "gl11/inop": {inopflow:"Check four sources.", "sunset-light":"What if you come back late?"},
  "gl2/koel": {inopflow:"Try “If it fails.”"},
  "gl9/kinds": {"landing-choice":"Could the pilot continue?",worked:"What would you brief?"},
  "gl9/terrain": {experiment:"Where can you reach?",worked:"What changes up close?"},
  "gl9/eft": {experiment:"How quickly does the height go?", "turn-cost":"Where would the half circle end?"},
  "gl9/ctrl": {emergflow:"What changed at the controls?",worked:"Can trim still move the elevator?"},
  "gl9/systems": {worked:"Blank screen or bad data?"},
  "gl14/charts": {sectional:"Start with scale.", "sectional-find":"Try Coeur d’Alene."},
  "gl14/latlong": {"earth-grid":"Trace a parallel.", latlong:"Check the UTC date."},
  "gl14/wind": {windtri:"How can you point", mnemo:"The chain"},
  "gl8/brief": {worked:"You plan to leave home", "briefing-time":"Outlook briefing"},
  "gl8/adv": {worked:"Plan for the hazard between snapshots","storm-time":"Read the expiration."},
  "gl15/def": {"nightclock":"Passenger currency","night-distance":"Check both distances."},
  "gl10/classes": {"worked":"Your VFR route leads straight","charlie-calls":"What if you start inside Charlie or Delta?","tower-final":"clearance to land is a separate step."},
  "gl4/incursion": {"worked":"On the way out,","taxi-change":"What if Ground changes the plan?"},
  "fl1/taxi": {"worked":"The route changes.","taxi-corner":"Which edge meets the wind?"},
  "fl1/run": {"worked":"Tower switches runways.","runup-limits":"Check two limits."},
  "gl5/runway": {"worked":"Upslope","wind-axis":"Wind along and across the runway"},
  "gl5/perf": {"perf":"Keep track of the starting point","landing-length":"How much runway can you count on?"},
  "gl18/how": {"worked":"The notice says MIRL U/S","diversion-budget":"Before you commit"},
  "em2/chg": {"worked":"At idle on the ground","bus-feed":"Why does the switch order matter?"},
  "vs1/marked": {"vspeeds":"White ends at 85 KIAS","stall-arc":"In a coordinated level turn"},
  "wx2/pat": {"groundref":"On the practice rectangle","final-turn":"Carry that picture into the pattern."},
  "gl14/plan": {navlog:"Plan the next sighting.", experiment:"Recheck the fuel.", "leg-wind":"What if you turn?"},
  "gl14/vor": {vor:"Read the course.", experiment:"Where are you?", "bearing-card":"Reading a pointer."},
  "gl14/gps": {worked:"A perfect signal to the wrong place.", experiment:"Two screens agree.", dme:"DME measures"},
  "gl14/lost": {mnemo:"Use the 5 Cs", chartread:"Revising the route in flight",worked:"Intercepted by military aircraft"},
  "gl17/med": {medexpiry:"Which birthday",basicmed:"Could I use BasicMed"},
  "gl17/alc": {alcohol:"legal minimum",medicine:"Read the active ingredients"},
  "gl17/stress": {stresscurve:"When demands build","sleep-log":"Fatigue can build"},
  "gl17/mot": {"cabin-clues":"Motion sickness",cabinheat:"Carbon monoxide"},
  "gl17/eyes": {scanblock:"Scan in short",blindspot:"Where the optic nerve",bearing:"Nearly fixed"},
  "gl17/sd": {spatialdis:"A gradual bank",turnsense:"Inside the inner ear"},
  "gl17/ears": {earblock:"In a climb",sinus:"Upper teeth"},
  "gl17/types": {"oxygen-types":"The PHAK sorts",mnemo:"Two gases"},
  "gl17/hyp": {worked:"Time and altitude limits"},
  "gl16/work": {mnemo:"When things go wrong"},
};

// Remember the paragraph in the middle of the reading area once scrolling
// settles. Keeping a raw pixel offset through rotation can skip a whole
// section when a drawing changes height.
function followReading(flow, passages, onScroll) {
  let width = innerWidth, place, timer, frame;
  const landmarks = ".study-focus,.study-reading,.page-visual,h3,h4";
  function capture() {
    place = null;
    if (!scrollY || width !== innerWidth) return;
    const middle = innerHeight * .55;
    // A jump from a question or Contents puts the requested passage
    // immediately below the bar. Prefer it until it has scrolled away.
    const focused = document.activeElement;
    if (flow.contains(focused) && focused.matches(landmarks)) {
      const r = focused.getBoundingClientRect();
      if (r.top >= 0 && r.top < middle && r.height) {
        place = {node:focused, start:true};
        return;
      }
    }
    let gap = 32;
    for (const node of passages) {
      const r = node.getBoundingClientRect();
      if (!r.height) continue;
      const distance = Math.max(r.top - middle, middle - r.bottom, 0);
      if (distance < gap) {
        gap = distance;
        place = {node, fraction:Math.max(0,Math.min(1,(middle - r.top)/r.height))};
        if (!gap) break;
      }
    }
  }
  function settled() {
    onScroll();
    clearTimeout(timer);
    timer = setTimeout(capture, 60);
  }
  function resize() {
    onScroll();
    // An address bar or software keyboard changing height is not a turn.
    if (width === innerWidth) return;
    width = innerWidth;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    if (!place) return;
    const {node, fraction, start} = place;
    frame = requestAnimationFrame(() => {
      const r = node.getBoundingClientRect();
      if (!r.height) return;
      if (start) {
        node.scrollIntoView({block:"start",behavior:"instant"});
      } else window.scrollBy({top:r.top + r.height * fraction - innerHeight * .55, behavior:"instant"});
      settled();
    });
  }
  // A jump near the end of a page can change focus without scrolling.
  flow.addEventListener("focusin", settled);
  window.addEventListener("scroll", settled, {passive:true});
  window.addEventListener("resize", resize);
  return () => {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    flow.removeEventListener("focusin",settled);
    window.removeEventListener("scroll",settled);
    window.removeEventListener("resize",resize);
  };
}

// The lesson itself always has one scroll position. Index jumps and
// definition lookups never leave the page or remount the illustration.
export function studyPage(sec, {key,spec,cue,answer,actions,opener,progress,reasons=[],memory,revealed=false}) {
  const heading = sec.querySelector("h2");
  const illustration = sec.querySelector(".page-visual");
  const intro = h("div", {class:"study-intro"}, heading);
  const reading = h("div", {class:"study-reading"});
  const flow = h("div", {class:"study-flow"},intro);
  // The plain topic name sits above the title unless the title already says it.
  const topic = sec.querySelector(":scope > .label");
  if (topic) {
    const words = t => t.toLowerCase().match(/[a-z0-9]{3,}/g) || [];
    const inTitle = new Set(words(spec.title));
    if (words(topic.textContent).some(w => !inTitle.has(w))) intro.prepend(h("span",{class:"study-topic"},topic.textContent));
    topic.remove();
  }
  const types = [].concat(spec.viz || []).map(v=>v.type);
  const type = types[0];
  const isDecision = type === "scenario";
  const onRamp = spec.viz?.opts?.ramp;
  // A short lead makes the exercise intelligible at a glance. Retain the
  // complete original passage in the reading, including worked examples.
  const [reason]=reasons;
  if(reason?.letter)actions=null;
  // A deep link can select an instrument fault in just one view. Retain
  // the other view’s own instructions when the student switches panes.
  else if(reasons.some(item=>item?.task))actions=reasons.map((item,i)=>item?.task || actions?.[i]);
  const questions=[];
  const layout=PAGE_LAYOUT[key] || {};
  let prompt;
  // The first activity already leads with a hands-on question. Let the
  // load-path question introduce the reading that follows it.
  if (reason && !onRamp) {
    opener=reason.question;
    // Both questions share the space of the taller one. Switching views
    // never moves the control being pressed. Only the visible one is read.
    if(layout.lead)intro.append(h("p",{class:"study-lead"},layout.lead));
    prompt=h("div",{class:"prose opening-case","aria-live":"polite"});
    for(const item of reasons) {
      const line=h("p",{},item.question);
      questions.push(line);
      prompt.append(line);
    }
    intro.append(prompt);
  } else if (opener && !onRamp) intro.append(h("div",{class:"prose"},h("p",{},opener)));
  const content = [...sec.children].filter(e=>e.matches(".prose,.lesson-reading"));
  for (const part of content) {
    const before = !illustration || (!opener && part.compareDocumentPosition(illustration) & Node.DOCUMENT_POSITION_FOLLOWING);
    (before ? intro : reading).append(part);
  }
  // Use the student's opening question to frame the activity. With the
  // diagram still in sight, explain what it demonstrates before adding detail.
  // The explanation waits until the student has had a chance to answer.
  let explain, uncover;
  const readFirst = !!((spec.readFirst || layout.readFirst) && illustration);
  const ungated = !!layout.open;
  if (reason) {
    const answerText=h("p",{id:"why-answer"},reason.why);
    const foot=h("div",{class:"why-foot"},
        h("div",{class:"reason-source"}),
        h("a",{href:"/teach/"+key, class:"teach-link"},"Teaching view ↗"));
    const toggle=h("button",{type:"button",class:"why-toggle","aria-controls":answerText.id});
    const gate=h("div",{class:"why-gate"},toggle,h("span",{},"Answer in your head first."));
    explain=h("section",{class:"why-reading","aria-label":"Reasoning"},gate,answerText,foot);
    uncover=open=>{
      answerText.hidden=foot.hidden=!open;
      gate.lastChild.hidden=open;
      toggle.setAttribute("aria-expanded",String(open));
      toggle.textContent=open?"Hide explanation":"Reveal explanation";
      explain.classList.toggle("is-closed",!open);
    };
    toggle.onclick=()=>uncover(answerText.hidden);
    uncover(revealed || ungated);
    if(ungated)gate.hidden=true;
    if(onRamp)explain.prepend(h("h3",{},reason.question));
    const parent=illustration?reading:intro;
    const after=illustration?null:heading.nextElementSibling;
    if(after)after.after(explain);
    else if(!readFirst)parent.prepend(explain);
  }
  if (!illustration) sec.classList.add("text-page");
  const hasReading = !!reading.childElementCount;
  const bar = progress.el;
  const tools = pageTools(key, () => illustration?.dataset.pane);
  const links = h("nav",{class:"study-nav","aria-label":"On this page"});
  const back = h("button",{class:"study-jump is-return",type:"button",hidden:true});
  const leave = h("button",{class:"study-dismiss",type:"button",hidden:true,"aria-label":"Stay here and show page navigation"});
  leave.innerHTML = icon("close");
  bar.querySelector(".prog-trig").after(links,back,leave,tools.el);

  function label(symbol,name) {
    const tag = h("span",{class:"study-tag"});
    tag.innerHTML = icon(symbol);
    tag.append(name);
    return tag;
  }
  const activity = h("div",{class:"study-activity"});
  if (illustration) {
    illustration.tabIndex = -1;
    illustration.setAttribute("role","region");
    illustration.setAttribute("aria-label",spec.title + " activity");
    if (actions && !onRamp && !isDecision) {
      const tip = h("span",{class:"task-tip"});
      const banner = h("div",{class:"study-task"},label("pointer","Try it"),tip);
      // An inspection link already has a question about the exact finding.
      // Never pair that close-up with directions for the default part.
      const focusedInspection = reasons.map(item=>!!(item?.inspection || item?.initialFinding && item.focus));
      const switcher = illustration.querySelector(".switch-lesson-view");
      if (switcher) {
        // Put the changing instruction after its selector so it never
        // moves the button a student just pressed.
        const showTip = () => {
          const index = [...switcher.children].findIndex(b=>b.getAttribute("aria-pressed")==="true");
          banner.hidden = focusedInspection[index] || false;
          tip.textContent = actions[index] || actions[0];
        };
        showTip();
        tip.setAttribute("aria-live","polite");
        illustration.addEventListener("lesson-pane",showTip);
        switcher.after(banner);
      } else if (!focusedInspection[0]) {
        tip.textContent = actions[0];
        activity.append(banner);
      }
    }
    activity.append(illustration);
    flow.append(activity);
  }
  if (hasReading) {
    const minutes = Math.ceil(reading.textContent.trim().split(/\s+/).length / 180);
    const tag = label("book",minutes > 1 ? "Read · " + minutes + " min" : "Read");
    if (explain?.parentNode === reading) explain.after(tag);
    else reading.prepend(tag);
    activity.addEventListener("lesson-read",()=>jump(reading));
    const shortcuts=mathByPage.get(key);
    if(shortcuts)reading.append(mathPractice(shortcuts,false,null,key));
    // Some pages teach first and keep the exercise for afterwards.
    if (readFirst) {
      activity.before(reading);
      if (explain) {
        // Keep the question beside its answer, after the teaching.
        if (prompt) activity.before(h("div",{class:"study-later"},prompt));
        activity.before(explain);
      }
    } else flow.append(reading);
  }
  sec.prepend(flow);

  // Resolve the course's editorial cues against real passages, so changing
  // text size or switching to a narrow display keeps the destination valid.
  const partReadings = new Map();
  const passages = [...flow.querySelectorAll(":is(.study-intro,.study-reading) .prose:not(.opening-case) :is(p,li,td,th,h3,h4,.note,[role=row]),.study-reading .lesson-reading > h3")];
  const clean = s => s.replace(/[’‘]/g,"'").replace(/\s+/g," ").toLowerCase();
  const find = phrase => {
    const text = clean(phrase);
    const matches = passages.filter(e=>clean(e.textContent).includes(text));
    return matches.find(e=>clean(e.textContent).startsWith(text)) || matches[0];
  };
  for (const [name,phrase] of Object.entries(topics[key] || {})) {
    const passage = find(phrase);
    if (passage) partReadings.set(name,passage);
  }
  // Reading from a fresh page always starts with the first passage.
  // A choice in the exercise can take the learner to its own explanation.
  let interacted = false;
  for (const kind of ["click","input","change"]) {
    illustration?.addEventListener(kind,e=>{ if (e.isTrusted) interacted = true; });
  }
  function related() {
    if (!interacted) return;
    const pane = illustration?.querySelector(".lesson-pane:not([hidden])") || illustration;
    const subject = pane?.querySelector("[data-reading]")?.dataset.reading;
    const kind = pane?.querySelector("[data-viz]")?.dataset.viz;
    return partReadings.get(subject) || partReadings.get(kind);
  }

  let bookmark = null, marked = null;
  function reset() {
    marked?.classList.remove("study-focus");
    marked = bookmark = null;
    back.hidden = leave.hidden = true;
    links.hidden = false;
  }
  function jump(target,from,pane,part) {
    progress.close(false);
    reset();
    if (from) {
      const origin = from.closest(".study-ask") ? "question" : links.contains(from) ? "activity" : "reading";
      const anchor = links.contains(from) ? illustration : from;
      bookmark = {from,anchor,top:anchor.getBoundingClientRect().top,y:scrollY,width:innerWidth};
      back.innerHTML = icon("return") + "<span>Back to </span>" + origin;
      back.setAttribute("aria-label","Back to " + origin);
      back.hidden = leave.hidden = false;
      links.hidden = true;
    }
    if (target === explain) uncover(true);
    if (pane !== undefined) illustration?.querySelectorAll(".switch-lesson-view button")[pane]?.click();
    if (part) showPart(sec,part);
    if (from && target !== illustration && target !== reading) {
      marked = target;
      marked.classList.add("study-focus");
    }
    target.tabIndex = -1;
    target.focus({preventScroll:true});
    if (target === heading) window.scrollTo({top:0,behavior:"instant"});
    else target.scrollIntoView({block:"start",behavior:"instant"});
  }
  leave.onclick = () => {
    reset();
    (links.querySelector("[aria-current]") || links.firstElementChild)?.focus({preventScroll:true});
  };
  back.onclick = () => {
    if (!bookmark) return;
    const {from,anchor,top,y,width} = bookmark;
    reset();
    if (width !== innerWidth) anchor.scrollIntoView({block:"center",behavior:"instant"});
    else window.scrollTo({top:y ? scrollY + anchor.getBoundingClientRect().top - top : 0,behavior:"instant"});
    from.focus({preventScroll:true});
  };

  if (onRamp) {
    const parts = [["Wings","wing","wing"],["Tail","empennage","empennage"],["Landing gear","landing gear","gear"],["Powerplant","powerplant","powerplant"]];
    reading.querySelectorAll(".prose h3").forEach((title,i) => {
      if (!parts[i]) return;
      const [text,part,major] = parts[i];
      if (i === 0) partReadings.set("fuselage",title);
      partReadings.set(major,title);
      const button = h("button",{type:"button", class:"study-part", onclick:()=>jump(illustration,button,undefined,part)},
        "Show " + text.toLowerCase());
      title.after(button);
    });
  }

  let ask, updateCheck;
  if (cue) {
    // Keep these DOM nodes in place. The jump bookmark holds a reference
    // to its button, even if the student tries a different tab mid-detour.
    const title=label("check","Check yourself");
    const subject=h("span",{class:"check-subject"});
    const question=h("p",{});
    const choices=illustration?.querySelectorAll(".switch-lesson-view button");
    ask = h("div",{class:"study-ask",role:"group","aria-label":"Check yourself"},
      h("div",{}, title,subject,question));
    if (spec.checkImage) {
      question.before(h("img",{...spec.checkImage, class:"check-image", loading:"lazy"}));
    }
    const links=h("div",{class:"study-links"});
    const findButton=h("button",{type:"button"},"Find in text");
    const viewButton=h("button",{type:"button",onclick:()=>jump(illustration,viewButton)});
    links.append(findButton);
    if (illustration) links.append(viewButton);
    const panel=h("p",{class:"study-answer",id:"study-answer",hidden:true});
    const reveal=h("button",{type:"button",class:"answer-toggle","aria-expanded":"false",
      "aria-controls":panel.id},"Show answer");
    // This is unscored reflection. Show the related application only after
    // the model answer, and let the student reason it out independently.
    const follow=reason && h("section",{class:"why-change",hidden:true},
      h("span",{class:"label"},"Change one thing"),
      h("p",{}),
      h("details",{},h("summary",{},"Check reasoning"),h("p",{})));
    function expand(open) {
      panel.hidden=!open;
      reveal.setAttribute("aria-expanded",String(open));
      reveal.textContent=open?"Hide answer":"Show answer";
      if (follow) {
        follow.hidden=!open;
        if (!open) follow.querySelector("details").open=false;
      }
    }
    reveal.onclick=()=>expand(panel.hidden);
    ask.append(h("div",{class:"recall-actions"},reveal,links),panel);
    if (follow) ask.append(follow);
    let last;
    updateCheck=(pane,item)=>{
      if (last===item && item) return;
      last=item;
      const check=illustrationCheck(key,types,pane,cue,answer,item);
      const target=(check.phrase && find(check.phrase)) ||
        (!item?.focus && partReadings.get(types[pane])) || explain || reading;
      findButton.onclick=()=>jump(target,findButton);
      question.textContent=check.question;
      panel.textContent=check.answer;
      const name=choices?.[pane]?.textContent;
      subject.hidden=!name;
      subject.textContent=name||"";
      viewButton.textContent="Try it";
      if(name){
        viewButton.setAttribute("aria-label","Try it · "+name);
        viewButton.replaceChildren(h("span",{class:"link-full"},name), h("span",{class:"link-short"},"Try it"));
      }
      if(follow){
        follow.querySelector("p").textContent=item.change;
        follow.querySelector("details p").textContent=item.answer;
      }
      expand(false);
    };
    if(!reason)updateCheck(0);
    flow.after(ask);
  }

  if(reason) {
    const source=explain.querySelector(".reason-source");
    let currentSource, shown;
    const sync=()=>{
      const pane=Number(illustration?.dataset.pane||1);
      const item=reasons[pane-1]||reason;
      if (shown && shown!==item && !ungated) uncover(false);
      shown=item;
      questions.forEach((q,i)=>q.style.visibility=i+1===pane?"visible":"hidden");
      explain.querySelector("p").textContent=item.why;
      if(item.source!==currentSource){
        currentSource=item.source;
        source.innerHTML=sourceDetails(currentSource);
      }
      explain.querySelector(".teach-link").href="/teach/"+key+(item.focus?"/"+pane+"/"+item.focus:pane>1?"/"+pane:"");
      updateCheck?.(pane-1,item);
    };
    sync();
    illustration?.addEventListener("lesson-pane",sync);
    if(illustration)followInspection(illustration,reasons,questions,sync);
    if(memory && illustration){
      const tip=activity.querySelector(".task-tip");
      let current=reason.cue[0];
      illustration.addEventListener("memory-aid",event=>{
        const id=event.detail;
        if(id===current || !Object.hasOwn(memory.topics,id))return;
        current=id;
        // Preserve the original letter lookup or page prompt on return.
        const topic=id===reason.cue[0] ? reason : {...memory.topics[id],focus:id};
        reasons[0]=topic;
        questions[0].textContent=topic.question;
        if(tip)tip.textContent=topic.task || actions[0];
        sync();
      });
    }
  }

  // These are landmarks on the current page. Keep the actions in the same
  // order as their content and never lock students out of a section.
  const stops = [];
  function section(name,symbol,text,target,select) {
    const button = h("button",{type:"button","aria-label":text});
    button.innerHTML = icon(symbol);
    button.append(name);
    button.onclick = () => select ? select(button) : jump(target);
    links.append(button);
    stops.push({target,button});
  }
  if (!hasReading && !isDecision) section("Read","book","Read from the top",intro,()=>jump(heading));
  const tryIt=()=>{ if (illustration) section(isDecision ? "Decide" : "Try it","pointer",isDecision ? "Decide: go to the activity" : "Try it: go to the activity",activity); };
  if (!readFirst) tryIt();
  if (hasReading) section("Read","book","Read the explanation",reading,button=>{
    const match = related();
    const view = illustration.getBoundingClientRect();
    const inView = view.bottom > bar.getBoundingClientRect().bottom && view.top < innerHeight;
    if (inView && match) jump(match,button);
    else jump(reading);
  });
  if (readFirst) tryIt();
  if (ask) section("Check","check","Check yourself",ask);
  let active, frame;
  const update = () => {
    frame = 0;
    const cut = Math.min(innerHeight*.52, bar.getBoundingClientRect().bottom + innerHeight*.3);
    const bottom = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    let current = stops[0];
    for (const stop of stops) {
      if (stop.target.getBoundingClientRect().top <= cut || bottom) current = stop;
    }
    if (active === current) return;
    active?.button.removeAttribute("aria-current");
    current?.button.setAttribute("aria-current","location");
    active = current;
  };
  // The active landmark depends on its top edge. An intersection ratio
  // alone can miss a section that is several screens tall.
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  const watcher = new IntersectionObserver(schedule);
  for (const {target} of stops) watcher.observe(target);
  schedule();

  const outline = h("div", {class:"prog-outline"}, h("span",{class:"label"},spec.title));
  const point = (title,target,index) => {
    outline.append(h("button",{type:"button",onclick:()=>jump(target,null,index)},title));
  };
  point("Start of page",heading);
  const landmarks = ".page-visual,.study-reading,:is(.study-intro,.study-reading) :is(h3,h4,[role=table],table)";
  for (const node of flow.querySelectorAll(landmarks)) {
    if (node === illustration) {
      const choices = node.querySelectorAll(".switch-lesson-view button");
      if (choices.length) choices.forEach((b,i)=>point(b.textContent,illustration,i));
      else point(isDecision ? "Decision" : "Activity",activity);
    } else if (node === reading) {
      if (!reading.querySelector(".lesson-reading") && !reading.querySelector(".prose")?.firstElementChild?.matches("h3,h4,[role=table],.tablewrap")) point("Explanation",node);
    } else if (node.matches("h3,h4")) point(node.textContent,node);
    else point(node.getAttribute("aria-label") || "Reference table",node);
  }
  if (ask) point("Check yourself",ask);
  const stopFollowing = followReading(flow,ask ? [...passages,ask] : passages, schedule);
  return {outline, point, destroy() {
    stopFollowing();
    watcher.disconnect();
    cancelAnimationFrame(frame);
    tools.destroy();
    back.remove();
    leave.remove();
    links.remove();
  }};
}
