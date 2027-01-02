import { validCircuit, decisionCount } from "../core/circuit.js?v=c2f8d58401";
import { drawing, horizon, rose } from "./illustrations.js?v=c2f8d58401";
import { esc, today } from "../core/util.js?v=c2f8d58401";
import { S } from "../core/store.js?v=c2f8d58401";
import { onboarding } from "./onboarding.js?v=c2f8d58401";
import { page, foot } from "./layout.js?v=c2f8d58401";

// A first visit needs the real home actions, not the question bank.
export function welcome(host) {
  const p = page(host);
  p.classList.add("home-page");
  const start = S().settings?.startAt;
  startHero(p, {lid:"gl1"}, {}, null, typeof start === "string" && /^[\w-]+$/.test(start) ? `/lesson/${start}/0` : "/lesson/gl1/0");
  finishHome(p);
  p.querySelector(".session-link").after(onboarding());
}

export function startHero(p, ns0, next, SL, go) {
  p.innerHTML = `<section class="home-flight"><div class="hero hero-start">
      <span class="label">Private pilot ground school</span><h1>Learn it. <span>Squawk it.</span></h1>
      <p>${!ns0.lid ? "You’ve visited all the lessons. Revisit a decision or pick a topic to practice." : SL ? `<strong>${esc(SL.title)}</strong> · ${esc(next.detail || "")}` : "Start beside a Cessna 172S. Find what moves, spot a problem on the walkaround and decide whether to fly."}</p>
      ${SL || !ns0.lid ? "" : '<p class="start-preview">Lesson 1 · Quick Check after 2 pages</p>'}
      <div class="btns start-btns"><a class="btn pri arrow" id="begin" href="${go}">${SL ? (ns0.kind === "cp" ? "Start Quick Check" : "Continue") : ns0.lid ? "Begin" : "My study notes"}</a><a class="btn" href="/course">View course</a></div>
    </div></section>`;
}

export function finishHome(p) {
  const display=p.querySelector(".home-flight");
  display.insertAdjacentHTML("beforeend",`<div class="hero172-slot">${horizon()}${rose()}
    <div class="hero172-opening"></div>
  </div>`);
  const active = S().studySession?.day === today();
  display.insertAdjacentHTML("afterend",'<a class="session-link" href="/session"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg>'+
    (active ? "Today’s study session" : "Plan a 30-minute study session")+' <span aria-hidden="true">→</span></a>');
  const slot=display.querySelector(".hero172-opening");
  import("./hero172.js?v=c2f8d58401").then(m=>{if(slot.isConnected)return m.mountHero172(slot)})
    .catch(() => { if (slot.isConnected) slot.style.background = 'url("/assets/skyhawk-home.webp") center / contain no-repeat'; });
  // A Flight Lab visit can precede the student's first textbook page.
  // Keep the first-visit path free of study data.
  if (S().skillChecks || S().fieldTrips) import("../core/lab-reviews.js?v=c2f8d58401").then(({labReviews})=>{
    if (!display.isConnected) return;
    const {checks,trips,active,gaps}=labReviews();
    const n=checks.length, m=trips.length;
    const first=trips[0]?.review ? trips[0] : checks[0] || trips[0] || active[0];
    const empty=p.querySelector("#blind-none");
    if (gaps.length){
      if(empty){
        empty.querySelector(".num").innerHTML=`${gaps.length}<small>Flight Lab ${gaps.length===1?"skill":"skills"}</small>`;
        empty.querySelector("p").textContent="Review the related lessons before your next skill check.";
      }
      (empty||p.querySelector("#blind-card"))?.insertAdjacentHTML("beforeend",
        `<a class="go btn arrow" href="/map">${empty?"Review skills":"Flight Lab skills · "+gaps.length}</a>`);
    }
    if (!first) return;
    const count=[n===1?"1 new case":n?n+" new cases":"",m===1?"1 trip":m?m+" trips":""].filter(Boolean).join(" · ");
    const label=n||m?"Due now":"Resume your trip";
    const action=first.kind==="skill"?"Start review":first.done?"Fly new chart":"Resume trip";
    const target=p.querySelector(".last-opened")||display;
    target.insertAdjacentHTML("afterend",`<section class="home-plan ${n?"home-checks":""} ${m||!n?"home-trips":""}">
      <div><span class="label">Flight Lab · ${label}</span>
      <a href="${n+m>1?"/review":first.href}">${n+m>1?count:esc(first.name)}${n+m>1?" · See all":""} →</a></div>
      <a class="btn" href="${first.href}">${action}</a></section>`);
  }).catch(()=>{}); // A failed reminder must never prevent navigation.
  const lab=S().lab;
  const count=validCircuit(lab) ? lab.answers.filter(Number.isInteger).length : 0;
  const card=(href,key,title,copy)=>`<a href="${href}" class="home-card">${drawing(key)}<div><h3>${title}</h3><p>${copy}</p></div><span aria-hidden="true">↗</span></a>`;
  p.insertAdjacentHTML("beforeend",`<section class="home-practice"><div class="list-head"><h2>Practice</h2><a href="/tools">All tools →</a></div>
    <div class="home-options">
      ${card("/flight","route","Flight Lab",count ? `${count} of ${decisionCount} decisions · ${count===decisionCount?"Review your flight":"Pick up where you left off"}`:"Fly the pattern, try a cross-country trip or check a skill.")}
      ${card("/radio/","tower","Radio Trainer","Talk to Ground, Tower or local traffic.")}
      ${p.querySelector(".start-preview") ? card("/mental-math","test","Mental math","Quick practice with runway numbers, wind and fuel.") : card("/ktest","test","Practice test","60 FAA-style questions in two hours.")}
    </div></section>${foot()}`);
}
