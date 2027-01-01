import { replacePath } from "../core/route.js?v=026efb1c50";
import { labNav } from "./lab-nav.js?v=026efb1c50";
import { S, save } from "../core/store.js?v=026efb1c50";
import { flightModes, newLabFlight, resumeCircuit, validCircuit, circuitStops } from "../core/circuit.js?v=026efb1c50";
import { planFlight } from "../core/flight-plan.js?v=026efb1c50";
import { circuitMap, movePlane } from "./circuit-map.js?v=026efb1c50";
import { mountViz, destroyAll } from "../viz/index.js?v=026efb1c50";

const letters = "ABC";
const sections = [["Brief",0],["Preflight",3],["Taxi",5],["Run-up",6],["Departure",7],["Pattern",8],["Final",9],["Park",10]];
function setPhase(button, n, {phase, answers}, correct) {
  const [name,start] = sections[n];
  const end = sections[n+1]?.[1] ?? answers.length;
  const first = answers.indexOf(null,start);
  const open = first >= 0 && first < end;
  const passed = answers.slice(start,end).every((_,k)=>correct(k+start));
  const label = open ? "unfinished" : passed ? "correct" : "review";
  button.dataset.phase = open ? first : start;
  button.setAttribute("aria-label", `${name}, ${label}`);
  if (phase >= start && phase < end) button.setAttribute("aria-current","step");
  button.firstElementChild.textContent = open ? "0"+(n+1) : passed ? "✓" : "×";
}

function weatherNote(group) {
  return group ? `<strong>${group[1]}</strong> ${group[2]}` : "Select any group in the report to decode it.";
}

// Small, static references for each ground decision. Full trainers only mount
// if the student opens the practice disclosure.
function reference(plan, step, token) {
  const card = (name, tag, content) => `<div class="lab-chart lab-sheet">
    <div class="lab-tele"><b>${name}</b><span>${tag}</span></div>${content}</div>`;
  if (step.evidence) {
    const {title, tag, rows} = step.evidence;
    return card(title, tag, `<dl class="lab-readings">${rows.map(([name,value])=>
      `<div><dt>${name}</dt><dd>${value}</dd></div>`).join("")}</dl>`);
  }
  switch (step.panel) {
    case "weather": {
      const {groups} = plan.weather;
      const selected = Number.isInteger(token) ? groups[token] : null;
      return card("KSQF · Practice report", "Briefing 1900Z", `
        <div class="lab-codes" role="group" aria-label="Decode the METAR">
          ${groups.map(([text],n)=>`<button data-token="${n}" aria-pressed="${token===n}">${text}</button>`).join("")}
        </div>
        <div class="lab-meaning" role="status"><span>${weatherNote(selected)}</span></div>`);
    }
    case "fuel":
      return card("Fuel plan", "Practice values", `<dl>
        <div><dt>Usable fuel on board</dt><dd>${plan.onboard} gal</dd></div>
        <div><dt>Start, taxi and run-up</dt><dd>1 gal</dd></div>
        <div><dt>Planned flight</dt><dd>${plan.minutes} min</dd></div>
        <div><dt>Personal reserve</dt><dd>60 min</dd></div>
        <div><dt>Burn in flight and reserve</dt><dd>${plan.burn} gal/h</dd></div>
      </dl>`);
    case "walk":
    case "secure":
      return card("Cessna 172S", step.panel === "walk" ? "Preflight" : "On the ramp", `
        <img src="/assets/skyhawk-side.webp" width="1260" height="420" alt=""><p>${step.context || "Engine off. The airplane will stay on the ramp overnight."}</p>`);
    case "exit":
      return card("Alfa", "Exiting the runway", `
        <svg viewBox="0 0 480 304" role="img" aria-label="Moving away from the runway. The tail is ${plan.clear?"past":"still short of"} the last solid line.">
          <path d="M107 0H373V254H107Z" fill="#203045"/>
          <path d="M127 0V244M353 0V244M240 0V254" stroke="#f1ba59" stroke-width="3"/>
          <path d="M125 183H355M125 193H355" stroke="#f1ba59" stroke-width="5"/>
          <path d="M125 203H355M125 213H355" stroke="#f1ba59" stroke-width="5" stroke-dasharray="17 10"/>
          <path d="M0 244H480V304H0Z" fill="#314156"/>
          <path d="M0 250H480" stroke="#acbdd2" stroke-width="3"/>
          <text x="240" y="284" fill="#e2eefa" font-size="20" text-anchor="middle">RUNWAY</text>
          <image href="/assets/skyhawk-overhead.webp" x="120" y="${plan.clear?7:80}" width="240" height="168"/>
        </svg><p>${step.context}</p>`);
    default:
      return circuitMap(plan,step.stop,step.traffic);
  }
}

export function flightLab(main, jump) {
  const saved = S().lab;
  let lab = jump !== undefined && !validCircuit(saved) ? newLabFlight(null,"classic") : resumeCircuit(saved);
  // A lesson can link back into a different phase of this very flight. Keep
  // those history entries distinct without copying answers or flight data.
  const visit = history.state?.labVisit;
  if (jump !== undefined) {
    lab.phase = circuitStops[Number(jump)];
  } else if (visit?.seed === lab.seed && visit.runway === lab.runway && validCircuit({...lab, phase:visit.phase})) {
    lab.phase = visit.phase;
  }
  let plan = planFlight(lab);
  const root = document.createElement("div");
  root.className = "page flight-lab";
  main.append(root);
  const find = sel => root.querySelector(sel);
  function reset(mode, runway) {
    if (lab.answers.some(Number.isInteger) && lab.answers.includes(null) &&
        !confirm("Start a new flight? This clears your current Flight Lab decisions. Your course and Radio progress stay saved.")) {
      find("#lab-runway").value = lab.runway;
      find("#lab-mode").value = lab.v===3 ? lab.mode : "classic";
      return;
    }
    lab = newLabFlight(lab, mode, runway);
    plan = planFlight(lab);
    render();
    root.scrollIntoView({block:"start"});
  }
  function render(animate=false) {
    destroyAll();
    S().lab = lab;
    save(true);
    const {phase:i, answers, runway, seed} = lab, {steps} = plan;
    replacePath("/flight", {...history.state, labVisit:{seed,runway,phase:i}});
    const correct = n => answers[n] === steps[n].correct;
    const step = steps[i];
    const mode = lab.v===3 ? lab.mode : "classic";
    const selected = flightModes.find(([id])=>id===mode)[1];
    const title = labNav("local") + `<header class="lab-header">
      <div><span class="label">Squawk Field · Non-towered</span></div>
      <div><a class="btn ck-entry" href="/flight/cockpit">Cockpit ↗</a>
        <label class="lab-mode">Situation <select id="lab-mode">${flightModes.map(([id,label])=>
          `<option value="${id}" ${mode===id?"selected":""}>${label}</option>`).join("")}</select></label>
        <label class="lab-runway"><span>Runway</span> <select id="lab-runway" aria-label="Runway">${Array.from({length:36},(_,n)=>`<option ${runway===n+1?"selected":""}>${n+1}</option>`).join("")}</select></label>
        <button class="btn" id="lab-new">Shuffle <span aria-hidden="true">↻</span></button>
      </div></header>
      <nav aria-label="Flight phases" class="lab-phases">${sections.map(([name])=>`<button><span aria-hidden="true"></span>${name}</button>`).join("")}</nav>`;
    function go(n, move=false) {
      if (n === lab.phase) return;
      lab.phase = n;
      render(move);
      find(".lab-phases").scrollIntoView({block:"nearest"});
      find("h2").focus({preventScroll:true});
    }
    if (!step) {
      const missed = steps.filter((_,n)=>!correct(n));
      root.innerHTML = title + `<section class="lab-summary">
        <div><span class="label">${selected} · Debrief · Runway ${runway}</span>
          <h2 tabindex="-1">${steps.length-missed.length} of ${steps.length} correct</h2>
          <p>${missed.length?"Revisit the decisions marked for review. Each one links to a lesson and a hands-on exercise.":"You got every decision on your first try. Choose another situation or shuffle for a new mix."}</p>
          <button class="btn pri arrow" id="lab-again">Fly a mixed challenge</button>
        </div>
        <div>${steps.map((s,n)=>`<button class="lab-row" data-phase="${n}"><span>${s.title}</span><b>${correct(n)?"Correct":"Review"} →</b></button>`).join("")}</div>
        </section>`;
      find("#lab-again").onclick = () => reset();
    } else {
      const practice = step.radio ? `<a class="flight-link" href="/radio/?flight=radio-${step.radio}&amp;lab=${runway}&amp;dir=${plan.wind||360}&amp;kt=${plan.kt}">Practice the radio call →</a>` :
        step.stop===2 ? `<a class="flight-link" href="/procedures/runup">Practice the full run-up →</a>` :
        step.checklist ? `<a class="flight-link" href="/procedures/${step.checklist[0]}">${step.checklist[1]} checklist →</a>` : "";
      const instruments = mode==="classic" && step.stop===2 ? `<div class="lab-rpm">${plan.rpm.map((rpm,n)=>`<div><span>${["Both","Right","Left"][n]} · RPM</span><strong>${rpm}</strong></div>`).join("")}</div>` : "";
      const sign = step.sign ? `<div class="lab-signs">${step.sign.map(([kind,text])=>
        `<span role="img" class="${kind}" aria-label="${({location:"Yellow on black",hold:"White on red",distance:"White on black","no-entry":"Red sign with a white circled horizontal bar"})[kind]} ${text}">${text}</span>`).join("")}</div>` : "";
      root.innerHTML = title+`<section class="lab-stage">
        ${reference(plan,step,lab.token)}
        <div class="lab-task">
          <div class="lab-position"><span class="label">Decision ${i+1} / ${steps.length} · C172S</span>
            ${i ? `<button class="flight-link" data-phase="${i-1}" aria-label="Previous decision, ${steps[i-1].title}">← Previous</button>` : ""}</div>
          <h2 tabindex="-1">${step.title}</h2>
          ${step.note ? `<div class="lab-update">${step.note}</div>` : ""}
          ${sign}
          ${instruments}<p>${step.stop===0 ? step.context + " " : ""}${step.question}</p>
          <div class="lab-options">${step.options.map((option,n)=>
            `<button data-option="${n}"><span aria-hidden="true">${letters[n]}</span>${option}</button>`).join("")}</div>
          <div class="lab-answer" tabindex="-1" role="group" aria-labelledby="lab-result" aria-describedby="lab-note" hidden>
            <strong id="lab-result"></strong>
            <p id="lab-note">${step.explanation}</p>
            <button class="btn pri arrow" id="lab-next"></button>
          </div>
        </div>
      </section>
      <div class="lab-links"><a class="flight-link" href="/lesson/${step.lessonId}">Lesson · ${step.lesson} →</a>${practice}</div>
      <details class="lab-practice"><summary>${step.practice}</summary><div id="lab-model" class="page-visual"></div></details>
      <footer class="lab-foot">Fictional field · Decisions save on this device. Use your aircraft’s checklist and instructor for flight training.
        ${step.source?`<a target="_blank" rel="noopener" href="${step.source[1]}">${step.source[0]} ↗</a>`:""}
      </footer>`;
      if (step.stop !== undefined) movePlane(root,step.stop,animate);
      root.querySelectorAll("[data-token]").forEach(btn => {
        btn.onclick = () => {
          const n = Number(btn.dataset.token);
          if (lab.token === n) delete lab.token;
          else lab.token = n;
          save(true);
          root.querySelectorAll("[data-token]").forEach((b,j)=>b.setAttribute("aria-pressed",String(j===lab.token)));
          find(".lab-meaning span").innerHTML = weatherNote(plan.weather.groups[lab.token]);
        };
      });
      // Keep the diagram, open trainer and tap targets in place. Advancing
      // the flight is a separate action and is the only time we change steps.
      const options = root.querySelectorAll(".lab-options button");
      function showAnswer() {
        options.forEach((btn,n) => {
          const right = n===step.correct, chosen = n===answers[i];
          btn.disabled = true;
          btn.className = right ? "yes" : chosen ? "no" : "other";
          if (right || chosen) {
            btn.firstElementChild.textContent = right ? "✓" : "×";
            const result = right ? (chosen ? "Your answer, correct" : "Correct answer") : "Your answer, incorrect";
            btn.setAttribute("aria-label", `${result}, ${step.options[n]}`);
          }
        });
        const complete = !answers.includes(null);
        const target = complete ? steps.length : i+1 < steps.length ? i+1 : answers.indexOf(null);
        const next = find("#lab-next");
        next.textContent = complete ? "View debrief" : step.nextLabel ||
          (mode==="classic" && i===6 && plan.fault ? "Switch to a checked aircraft" :
          i===1 && plan.weather.hold ? "Wait for better weather" : `Next · ${steps[target].title}`);
        next.onclick = () => go(target, target===i+1);
        find("#lab-result").textContent = correct(i) ? "Correct" : "Review this decision";
        find(".lab-answer").hidden = false;
      }
      if (answers[i] !== null) showAnswer();
      else options.forEach((btn,n) => {
        btn.onclick = () => {
          if (answers[i] !== null) return;
          answers[i] = n;
          save(true);
          showAnswer();
          const active = find(".lab-phases [aria-current]");
          setPhase(active, [...active.parentElement.children].indexOf(active), lab, correct);
          find(".lab-answer").focus({preventScroll:true});
        };
      });
      const panel = find(".lab-practice");
      panel.ontoggle = () => {
        if (!panel.isConnected) return;
        const host = find("#lab-model");
        if (panel.open) {
          const spec = {...step.viz,opts:{...step.viz.opts,draft:step.draft ||= {}}};
          mountViz(host,spec).then(() => {
            if (panel.isConnected && panel.open) panel.scrollIntoView({block:"start"});
          });
        } else { destroyAll(); host.replaceChildren(); }
      };
    }
    find("#lab-mode").onchange = e => reset(e.target.value,lab.runway);
    find("#lab-runway").onchange = e => reset(mode, Number(e.target.value));
    find("#lab-new").onclick = () => reset();
    root.querySelectorAll(".lab-phases button").forEach((btn,n)=>setPhase(btn,n,lab,correct));
    root.querySelectorAll("[data-phase]").forEach(btn => btn.onclick = () => go(Number(btn.dataset.phase)));
  }
  render();
}
