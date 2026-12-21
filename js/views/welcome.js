import { validCircuit, decisionCount } from "../core/circuit.js?v=c7741bf882";
import { drawing, horizon, rose } from "./illustrations.js?v=c7741bf882";
import { esc } from "../core/util.js?v=c7741bf882";
import { S } from "../core/store.js?v=c7741bf882";
import { page, foot } from "./layout.js?v=c7741bf882";

// A first visit needs the real home actions, not the question bank.
export function welcome(host) {
  const p = page(host);
  p.classList.add("home-page");
  startHero(p, {lid:"gl1"}, {}, null, "#/lesson/gl1/0");
  finishHome(p);
}

export function startHero(p, ns0, next, SL, go) {
  p.innerHTML = `<section class="home-flight"><div class="hero hero-start">
      <span class="label">Private pilot ground school</span><h1>Learn it. <span>Squawk it.</span></h1>
      <p>${!ns0.lid ? "You’ve visited all the lessons. Revisit a decision or pick a topic to practice." : SL ? `<strong>${esc(SL.title)}</strong> · ${esc(next.detail || "")}` : "Start beside a Cessna 172S. Find what moves, spot a problem on the walkaround and decide whether to fly."}</p>
      ${SL || !ns0.lid ? "" : '<p class="start-preview">Lesson 1 · First check in 10 min</p>'}
      <div class="btns start-btns"><a class="btn pri arrow" id="begin" href="${go}">${SL ? (ns0.kind === "cp" ? `Quick Check · ${esc(SL.code)}` : `Continue ${esc(SL.code)}`) : ns0.lid ? "Begin" : "My study notes"}</a><a class="btn" href="#/course">View course</a></div>
    </div></section>`;
}

export function finishHome(p) {
  const display=p.querySelector(".home-flight");
  display.insertAdjacentHTML("beforeend",`<div class="hero172-slot">${horizon()}${rose()}
    <div class="hero172-opening"></div>
  </div>`);
  const slot=display.querySelector(".hero172-opening");
  import("./hero172.js?v=c7741bf882").then(m=>{if(slot.isConnected)return m.mountHero172(slot)})
    .catch(() => { if (slot.isConnected) slot.style.background = 'url("assets/skyhawk-home.webp") center / contain no-repeat'; });
  // A Flight Lab visit can precede the student's first textbook page.
  // Keep the first-visit path free of study data.
  if (S().skillChecks) import("../core/transfer.js?v=c7741bf882").then(({ready})=>{
    const n = ready().length;
    if (!n || !display.isConnected) return;
    const target = p.querySelector(".last-opened") || display;
    target.insertAdjacentHTML("afterend",`<section class="home-plan home-checks">
      <div><span class="label">Flight Lab · Due now</span>
      <a href="#/flight/checks">Try ${n===1?"one new case":n+" new cases"} from earlier practice →</a></div>
      <a class="btn" href="#/flight/checks/${ready()[0]}">Start review</a></section>`);
  }).catch(()=>{}); // A failed extra reminder should never prevent navigation.
  if (S().fieldTrips) import("../core/trips/progress.js?v=c7741bf882").then(({tripQueue})=>{
    const {due}=tripQueue();
    if (!due.length || !display.isConnected) return;
    const target=p.querySelector(".last-opened")||display;
    target.insertAdjacentHTML("afterend",`<section class="home-plan home-trips">
      <div><span class="label">Flight Lab · Follow-up</span>
      <a href="#/flight/trips">Try a familiar trip with a new chart →</a></div>
      <a class="btn" href="#/flight/trips/${due[0].id}">Review trip</a></section>`);
  }).catch(()=>{});
  const lab=S().lab;
  const count=validCircuit(lab) ? lab.answers.filter(Number.isInteger).length : 0;
  const card=(href,key,title,copy)=>`<a href="${href}" class="home-card">${drawing(key)}<div><h3>${title}</h3><p>${copy}</p></div><span aria-hidden="true">↗</span></a>`;
  p.insertAdjacentHTML("beforeend",`<section class="home-practice"><div class="list-head"><h2>Practice</h2><a href="#/tools">All tools →</a></div>
    <div class="home-options">
      ${card("#/flight","route","Flight Lab",count ? `${count} of ${decisionCount} decisions · ${count===decisionCount?"Review your flight":"Pick up where you left off"}`:"Fly the pattern, try a cross-country trip or check a skill.")}
      ${card("./radio/","tower","Radio Trainer","Talk to Ground, Tower or local traffic.")}
      ${card("#/ktest","test","Practice test","60 FAA-style questions in two hours.")}
    </div></section>${foot()}`);
}
