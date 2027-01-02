// Practice a decision, see its consequence, then work the changed situation.
// Each case keeps its own state while the student switches tabs. These exercises
// never write an answer or a due date in the scored question bank.
import { revealInPlace } from "./reveal-in-place.js?v=c2f8d58401";
import { htmlScene } from "./kit.js?v=c2f8d58401";
import { chips, traceControl } from "./base.js?v=c2f8d58401";
import { sceneArt } from "./case-art.js?v=c2f8d58401";
import { h, shuffle } from "../core/util.js?v=c2f8d58401";
import { autoTerms } from "../core/rich.js?v=c2f8d58401";
import { citationLinks } from "../core/publications.js?v=c2f8d58401";
import { pagesOf } from "../core/flow.js?v=c2f8d58401";
import { SCEN } from "../../data/scenarios.js?v=c2f8d58401";

const button = (cls, text, onclick) => h("button", { type:"button", class:cls, onclick }, text);
const prose = (cls, str) => autoTerms(h("p", {class: cls}, str));
const letters = "ABC";
export const optionsFor = (decision, random = Math.random) => shuffle(decision.o, random);
function attempt(item) {
  return { step:0, choices:item.steps.map(q => optionsFor(q)), answers:[] };
}

function references(item) {
  const d = h("details", {class:"sc-sources"}, h("summary", {}, "Sources and standards"));
  for (const r of citationLinks(item.src)) {
    const label = r.chapter + (r.book!=="Cessna" && r.title && r.title !== r.chapter ? " · " + r.title : "");
    d.append(r.url ? h("a", {href:r.url, target:"_blank", rel:"noopener"}, label + " ↗") : h("span", {}, label));
  }
  d.append(h("p", {class:"src"}, item.src),h("p", {class:"src"}, "Private Pilot ACS · " + item.acs.join(" · ")));
  return d;
}

export function mount(host, opts={}) {
  const list=(SCEN[opts.set] || []).filter(s => !opts.only || s.id === opts.only);
  const {F,body}=htmlScene(host,{cls:"scen ctrl-top"});
  F.root.insertBefore(F.ctrl,F.stage);
  const draft=opts.draft || {};
  let trace;
  F.on(()=>trace?.destroy());
  const sessions=draft.sessions ||= list.map(attempt);
  let active=draft.active ?? 0, tabs, select;
  const complete = i => sessions[i].answers.length === list[i].steps.length;
  if (list.length>1) {
    tabs=chips(F.ctrl,list.map((s,i)=>[i,s.t]),0,i=>openCase(+i),{label:"Choose a situation"});
    select=h("select",{"aria-label":"Choose a situation",onchange:e=>openCase(+e.target.value)},
      list.map((item,i)=>h("option",{value:i},item.t)));
    F.ctrl.append(select);
  }
  function updateTabs() {
    if (!tabs) return;
    tabs.set(active);
    select.value=String(active);
    const buttons=tabs.el.querySelectorAll("button");
    list.forEach((item,i)=>{
      const label = (complete(i) ? "✓ " : "") + item.t;
      buttons[i].textContent = select.options[i].textContent = label;
      buttons[i].setAttribute("aria-label", item.t + (complete(i) ? ", complete" : ""));
    });
  }
  function openCase(i, focus=false) {
    active=draft.active=i;
    draw(focus);
  }
  function ask(state,decision,choices,answerBox) {
    const box=h("div",{class:"sc-opts",role:"group","aria-label":"Choose your response"});
    choices.forEach(([label],i) => {
      const b=button("sc-opt", [h("span",{"aria-hidden":"true"},letters[i]),h("span",{},label)],()=>{
        // Discard clicks on a stale choice if the view has already changed.
        if (!b.isConnected || state.answers[state.step] != null) return;
        state.answers.push(i);
        if(complete(active)){
          updateTabs();
          opts.onDone?.();
        }
        feedback(state,decision,choices,answerBox);
        revealInPlace(answerBox, {focus:answerBox.querySelector(".sc-mark"), preview:true});
      });
      box.append(b);
    });
    answerBox.append(h("h3",{class:"sc-q",tabindex:"-1"},decision.q),box);
  }
  function feedback(state,decision,choices,box) {
    const item=list[active], last=complete(active);
    const pick=state.answers[state.step];
    const [label,grade,reason]=choices[pick];
    const best=choices.find(c=>c[1]==="best");
    const correct=grade==="best";
    const response=h("div",{class:"sc-out"},
      h("h3",{class:"sc-mark "+(correct?"sc-good":"sc-rethink"),tabindex:"-1"},
        correct?"Good decision":"Reconsider this choice"),
      h("p",{class:"sc-pick"},h("strong",{},letters[pick]+" · "+label)),
      prose("sc-why",reason));
    if(!correct) response.append(h("p",{class:"sc-better"},
      h("strong",{},"Better choice")," ",best[0]),prose("sc-why",best[2]));
    if(last)response.append(prose("sc-deb",item.deb));
    const compare=h("details",{class:"sc-compare"},
      h("summary",{},"Compare all three choices"),h("p",{},decision.q));
    choices.forEach(([answer,quality,why],i)=>{
      const tag=i===pick ? "Your choice" : quality==="best" ? "Best choice" : "";
      compare.append(h("div",{class:"sc-option-note"},
        tag ? h("span",{class:"hv-tag"},tag) : null,
        h("strong",{},letters[i]+" · "+answer),prose("sc-why",why)));
    });
    const actions=h("div",{class:"sc-actions"});
    if(!last) {
      actions.append(button("btn arrow sc-next","Next decision",()=>{state.step++;draw(true);}));
    } else {
      const next=list.findIndex((_,i)=>!complete(i));
      if(next>=0)actions.append(button("btn arrow sc-next","Next situation",()=>openCase(next,true)));
      actions.append(button("btn ghost sc-again","Try again",()=>{
        sessions[active]=attempt(item);
        draw(true);
      }));
      const [unit,page]=item.reading.split("/");
      const reading=pagesOf(unit).find(p=>p.id===page);
      actions.append(h("a",{class:"sc-read",href:"/lesson/"+item.reading},"Review " + (reading?.title || "the lesson") + " →"));
    }
    response.append(actions,compare);
    if(last)response.append(references(item));
    box.replaceChildren(response);
  }
  function draw(focus=false) {
    const item=list[active];
    if(!item) return;
    updateTabs();
    const state=sessions[active], index=state.step;
    const decision=item.steps[index], choices=state.choices[index];
    const prefix=h("div",{class:"sc-index"},
      h("span",{class:"hv-tag"},"Decision "+(index+1)+" of "+item.steps.length),
      h("span",{class:"sc-steps","aria-hidden":"true"},
        item.steps.map((_,i)=>h("i",{class:i<=index?"on":""}))));
    trace?.destroy();
    const art=sceneArt(opts.set,item.id,index);
    trace=art?.querySelector(".base-trace")?traceControl(art,art,"path animation"):null;
    const left=h("div",{class:"sc-context"},art);
    // Decisions often change just one fact. Keep the starting evidence in
    // view so the pilot can compare it with the update without opening history.
    const start=prose("sc-set",item.set);
    if(index>0)left.append(h("div",{class:"label sc-before"},"Starting situation"));
    left.append(start);
    if(index>0){
      const first=state.choices[0][state.answers[0]];
      left.append(h("details",{class:"sc-earlier"},
        h("summary",{},"Previous decision"),h("p",{},item.steps[0].q),
        h("p",{},h("strong",{},"You chose "),first[0]),prose("sc-why",first[2])));
    }
    const box=h("div",{class:"sc-decision"});
    body.replaceChildren(left,h("div",{class:"sc-panel"},prefix,box));
    if(state.answers[index]!=null)feedback(state,decision,choices,box);
    else ask(state,decision,choices,box);
    if(focus)revealInPlace(body, {focus:body.querySelector(".sc-q") || body.querySelector(".sc-mark"), preview:true});
  }
  draw();
  return {destroy(){F.destroy();}};
}
