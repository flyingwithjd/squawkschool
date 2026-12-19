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
  const lab=S().lab;
  const count=validCircuit(lab) ? lab.answers.filter(Number.isInteger).length : 0;
  const card=(href,key,title,copy)=>`<a href="${href}" class="home-card">${drawing(key)}<div><h3>${title}</h3><p>${copy}</p></div><span aria-hidden="true">↗</span></a>`;
  p.insertAdjacentHTML("beforeend",`<section class="home-practice"><div class="list-head"><h2>Practice</h2><a href="#/tools">All tools →</a></div>
    <div class="home-options">
      ${card("#/flight","route","Flight Lab",count ? `${count} of ${decisionCount} decisions · ${count===decisionCount?"Review your flight":"Pick up where you left off"}`:"Fly a busy pattern, handle a surprise or shuffle the challenges.")}
      ${card("./radio/","tower","Radio Trainer","Talk to Ground, Tower or local traffic.")}
      ${card("#/ktest","test","Practice test","60 FAA-style questions in two hours.")}
    </div></section>${foot()}`);
}
