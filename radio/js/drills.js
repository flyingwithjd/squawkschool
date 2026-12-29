import {towerStations} from "./controller-voices.js?v=33d76644fd";
import {buildCallsign, spellString, VALID_LETTERS} from "./callsign.js?v=33d76644fd";
import {trafficPilot} from "./traffic-voices.js?v=33d76644fd";
import { lessons } from "../data/decisions.js?v=33d76644fd";
import {termify} from "./terms.js?v=33d76644fd";
import { esc } from "../../js/core/util.js?v=33d76644fd";

// Use the station voices for actual Tower calls within the listening
// drills. General narration, traffic and other frequencies stay separate.
const drillTowers = {
  "0-2":"KSQR", "2-1":"KSQR", "2-2":"KSQR", "2-3":"KSQR", "2-6":"KSQR",
  "3-0":"KSQM", "3-1":"KSQM", "7-0":"KSQM", "7-1":"KSQI", "7-2":"KSQR", "7-3":"KSQM"
};
const groundCalls=new Set(["2-0","2-7","7-5"]);
const radarCalls=new Set(["0-0","3-2","3-3","3-4","4-0","4-1","4-2","4-5"]);
export const questions = lessons.flatMap(([topic,section,items],group)=>items.map(([text,prompt,answer,other,why,station],i)=>({
  topic,section,text,prompt,answer,other,why,group,id:group+"-"+i,towerId:drillTowers[group+"-"+i],...station
})));

// Audio generation and playback must agree on who said each line.
export function drillRole(q) {
  if(q.role)return q.role;
  if(q.group===1 || q.group===6 || /^[^,]+ traffic,/i.test(q.text))return "traffic1";
  if(groundCalls.has(q.id))return "ground";
  if(radarCalls.has(q.id))return "approach";
  return "tower";
}

export function identificationRound(store) {
  const own = buildCallsign(store.tail, store.type);
  const {body}=own;
  const last=body.length-1;
  const match={tail:own.tail,why:own.type==="November" ? "The entire registration matches "+own.tail+"." :
    "November stands for N. "+own.tail+" and "+own.displayFull+" identify the same airplane."};
  function change(pos,shift=1){
    const original=body[pos];
    const pool=pos===0?"123456789":/\d/.test(original)?"0123456789":VALID_LETTERS;
    const heard=pool[(pool.indexOf(original)+shift+pool.length)%pool.length];
    const tail="N"+body.slice(0,pos)+heard+body.slice(pos+1);
    const where=pos===last?"last":["first","second","third"][pos];
    return {tail,why:`Approach called ${tail}. The ${where} character after N was ${spellString(heard)}. Yours is ${spellString(original)}.`};
  }
  // The player shuffles two matches and three near matches. A two-character
  // ID has no middle, so vary the first digit in the other direction too.
  const middle=last===1?change(0,-1):change(Math.floor(last/2));
  return [match,change(0),middle,match,change(last)].map(({tail,why})=>{
    const target=buildCallsign(tail,"November");
    const yes="Acknowledge the handoff", no="Keep listening";
    return {topic:"Was that for you?",section:"4_2",role:"approach",
      text:target.fullSpoken+", contact Tower one one eight point one.",
      prompt:"You’re "+own.displayFull+". Was that for you?",
      answer:tail===own.tail ? yes : no, other:tail===own.tail ? no : yes, why};
  });
}

export function phoneticRound() {
  const pick=letters=>letters[Math.floor(Math.random()*letters.length)];
  return Array.from({length:5},()=>{
    const letters="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const first=pick(letters), last=pick(letters);
    const code=first+pick("0123456789")+last;
    return {topic:"Phonetics and numbers",section:"4_2",text:spellString(code),
      prompt:"Which three characters did you hear?",answer:code,
      other:code.slice(0,2)+pick(letters.replace(last,"")),why:code+" sounds like "+spellString(code)+"."};
  });
}

export function startDrill({queue,main,store,save,audio,home,nextLabel,nextRound,trafficSeed=Math.floor(Math.random()*2**31)}) {
  audio.resetTrafficVoices(trafficSeed);
  let index=0;
  const errors=[];
  function render() {
    audio.stop();
    window.scrollTo(0,0);
    const q=queue[index];
    const options=Math.random()<.5?[q.answer,q.other]:[q.other,q.answer];
    const role=drillRole(q),traffic=role.startsWith("traffic");
    const model=traffic && trafficPilot(q.text,true,trafficSeed)?.model;
    const volume=traffic?store.trafficVolume:store.radioVolume;
    const [book,chapter,section]=(q.source || "aim/"+q.section.replace("_","/")).split("/");
    const url=`https://www.faa.gov/air_traffic/publications/atpubs/${book}_html/chap${chapter}_section_${section}.html`;
    main.innerHTML=`<section class="rd-debrief rd-drill">
      <div class="rd-drill-top">
        <button class="btn ghost" id="home">← Listening drills</button>
        <span class="mono">${index+1} / ${queue.length}</span>
      </div>
      <progress aria-label="Answered" max="${queue.length}" value="${index}"></progress>
      <span class="label acc">${esc(q.topic)}</span>
      <h1 tabindex="-1">${esc(q.prompt)}</h1>
      <div class="btns">
        <button class="btn" id="listen">↻ Replay</button>
        <button class="btn ghost" id="transcript" aria-controls="drill-text">Transcript</button>
      </div>
      <blockquote id="drill-text">${esc(q.text)}</blockquote>
      <details class="rd-notes">
        <summary>Scratchpad</summary>
        <input id="scratch" aria-label="Scratchpad" placeholder="Jot down what you hear" autocomplete="off">
      </details>
      ${options.map((t,i)=>`<button class="rd-answer" data-choice="${i}">${esc(t)}</button>`).join("")}
      <div role="status" id="coach"></div>
    </section>`;
    const el=id=>main.querySelector("#"+id);
    main.querySelector("h1").focus({preventScroll:true});
    el("home").onclick=home;
    const block=el("drill-text"),transcript=el("transcript");
    function reveal(show){
      block.hidden=!show;
      transcript.setAttribute("aria-expanded",String(show));
      transcript.textContent=show?"Hide transcript":"Show transcript";
    }
    reveal(!volume || !audio.speechSupported() || audio.isMuted() || store.mode==="learn");
    const play=()=>audio.speak({text:q.spoken||q.text,breakup:q.breakup,controllerVoice:q.controllerVoice||towerStations[q.towerId]?.name,transmitter:model?{model,call:model}:null,role,
      realism:store.realism,clean:store.clean&&!q.breakup,speed:(store.rate||1)*(q.pace||1),volume,onNoVoice:()=>reveal(true)});
    el("listen").onclick=()=>{audio.unlock();play()};
    transcript.onclick=()=>reveal(block.hidden);
    const answers=main.querySelectorAll("[data-choice]");
    answers.forEach(btn=>btn.onclick=()=>{
      audio.stop();
      const good=options[+btn.dataset.choice]===q.answer;
      if (!good) errors.push(q);
      if (q.id) { store.drills[q.id]=good; save(store); }
      // Offer definitions during review, after the listening decision.
      block.innerHTML=termify(q.text);
      reveal(true);
      main.querySelector("progress").value=index+1;
      answers.forEach(b=>{
        b.disabled=true;
        if (options[+b.dataset.choice]===q.answer) b.classList.add("correct");
        else if (b===btn) b.classList.add("incorrect");
      });
      // Show the score alongside the last explanation, with no separate debrief step.
      const last=index+1===queue.length;
      el("coach").innerHTML=`<p><b>${good?"Correct.":"Review this one."}</b> ${termify(q.why)}
          <a href="${url}" target="_blank" rel="noopener">${book==="aim"?"AIM":"FAA ATC"} ${chapter}–${section} ↗</a></p>
        ${q.reply?`<section class="rd-reply" aria-label="Example reply">
          <div><strong>What you could say</strong>
          <button class="btn ghost" type="button" id="hear-reply">Hear pilot</button></div>
          <p>${esc(q.reply.text)}</p>
          <a target="_blank" rel="noopener" href="${esc(q.reply.href)}" id="study-reply">See the diagram ↗</a>
          <span id="reply-status" role="status"></span>
        </section>`:""}
        ${last?`<h2>${queue.length-errors.length} of ${queue.length} correct</h2>`:""}
        <div class="btns">
          ${last && errors.length?`<button class="btn pri" id="again">Practice ${errors.length} missed</button>`:""}
          <button class="btn ${last && errors.length?"":"pri"}" id="next">${last?esc(nextLabel):"Next call"} →</button>
        </div>
        ${last && errors.length?`<details class="rd-prefs"><summary>Review answers</summary>
          ${errors.map(e=>`<article class="rd-card"><h3>${esc(e.prompt)}</h3><p>${esc(e.text)}</p>
            <b>${esc(e.answer)}</b><p class="dim">${esc(e.why)}</p></article>`).join("")}
        </details>`:""}`;
      if(q.reply){
        const status=el("reply-status");
        el("hear-reply").onclick=()=>{
          audio.unlock();
          status.textContent="";
          audio.speak({text:q.reply.spoken,role:"pilot",pilotVoice:store.pilotVoice,
            clean:true,speed:store.rate,volume:store.radioVolume,
            onNoVoice:()=>{status.textContent="Pilot audio unavailable."}});
        };
        el("study-reply").onclick=()=>audio.stop();
      }
      const next=el("next"),again=el("again");
      next.onclick=last?nextRound:()=>{index++;render()};
      if(again)again.onclick=()=>startDrill({queue:errors,main,store,save,audio,home,nextLabel,nextRound,trafficSeed});
      (again || next).focus({preventScroll:true});
      el("coach").scrollIntoView({block:"nearest"});
    });
    play();
  }
  if(queue.length)render();
  else home();
}
