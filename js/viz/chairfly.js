// An unscored walk-through before asking a student to recall the order.
// Only the checks for the current panel can enter the practice pool.
import { preferredPanel, rememberPanel } from "../core/skyhawk.js?v=026efb1c50";
import { frame, chips } from "./base.js?v=026efb1c50";
import { h, shuffle } from "../core/util.js?v=026efb1c50";
import { exercises } from "../../data/emergency-steps.js?v=026efb1c50";
import { illustration, powerPaths } from "./emergency-art.js?v=026efb1c50";
import { fuelControls } from "./fuel-controls.js?v=026efb1c50";
import { revealInPlace } from "./reveal-in-place.js?v=026efb1c50";

const button=(text,action,cls="btn")=>h("button",{type:"button",class:cls,onclick:action},text);
const label=text=>h("span",{class:"label"},text);
const part=(text,cls)=>h("p",{class:cls},text);
const speak=item=>item.title+" · "+item.action;

export function mount(host,opts={}) {
  const keys=opts.drills||["after","restart","forced"];
  const draft=opts.draft || {};
  let key=keys.includes(draft.key)?draft.key:keys[0], panel=draft.panel||preferredPanel(), mode=draft.mode||"learn";
  let n=0, sequence, usedHelp, retry, missed, choices, attempts;
  const F=frame(host,{cls:"chairfly"});
  F.stage.before(F.ctrl);
  const heading=h("div",{class:"cf-title"});
  const bar=h("div",{class:"cf-line"},h("i"));
  const content=h("div",{class:"cf-body"});
  const nav=h("div",{class:"cf-nav"});
  F.stage.replaceChildren(heading,bar,content,nav);
  function setup(focus=false,restore=false) {
    sequence=exercises[key].steps(panel==="g");
    missed=new Set();
    F.explain(`Study example · Cessna 172S ${panel==="g"?"Nav III, GFC 700 (172SPHBUS-04)":"round gauges (172SIM, rev. 5)"}, section 3. Use the checklist for your own airplane with your instructor.`);
    if (restore && draft.key===key && draft.n<=sequence.length) {
      ({n,usedHelp,retry,choices,attempts}=draft);
      missed=new Set(draft.missed);
      draw();
    } else go(0,focus);
  }
  function go(to,focus=true){
    n=to;
    usedHelp=false;
    retry=false;
    choices=null;
    attempts=[];
    draw(focus);
  }
  const method=chips(F.ctrl,[["learn","Learn"],["practice","Practice"]],mode,v=>{if(mode!==v){mode=v;setup();}},{label:"Mode"});
  const panelChoice=chips(F.ctrl,[["r","Round gauges"],["g","G1000"]],panel,v=>{
    if(panel===v)return;
    panel=v;if(!opts.teaching) rememberPanel(panel);setup();
  },{label:"Panel"});
  panelChoice.el.classList.add("cf-panel");
  if(keys.length>1) {
    const leg=chips(F.ctrl,keys.map(k=>[k,exercises[k].short]),key,v=>{if(key!==v){key=v;setup();}},{label:"When"});
    F.ctrl.prepend(leg.el);
  }
  function draw(focus=false){
    const example=exercises[key], length=sequence.length;
    const done=n>=length;
    const asking=mode==="practice"&&!done&&!retry;
    const state=done?"Review":`Step ${n+1} of ${length}`;
    const lead=h("span",{class:"cf-count"},state);
    heading.replaceChildren(h("b",{},example.name),lead);
    bar.firstChild.style.width=(done?100:(asking?n:n+1)*100/length)+"%";
    content.replaceChildren();nav.replaceChildren();
    const first=h("div",{class:"cf-copy",tabindex:-1,role:"group","aria-label":example.name+" · "+state});
    content.className="cf-body"+(done?" cf-review":asking?" cf-pick":"");
    const reset=button("Start over",()=>setup(true),"btn ghost");
    if(done) {
      const detail=part(example.final.answer,"cf-why");
      detail.hidden=true;
      const reveal=button("Check my reasoning",()=>{
        reveal.setAttribute("aria-expanded",String(detail.hidden));
        detail.hidden=!detail.hidden;
        reveal.textContent=detail.hidden?"Check my reasoning":"Hide explanation";
      });
      reveal.setAttribute("aria-expanded","false");
      first.append(label("Think it through"),h("h3",{},example.final.question),reveal,detail);
      const summary=h("details",{class:"cf-summary"},h("summary",{},"Review the sequence"),
        h("ol",{},sequence.map((item,i)=>h("li",{class:missed.has(i)?"cf-revisit":""},speak(item),missed.has(i)?h("span",{}," · revisit"):null))));
      if(mode==="practice")first.append(part(missed.size?`Review ${missed.size} ${missed.size===1?"step":"steps"} you needed help with below.`:"You recalled every step in this sequence.","cf-last"));
      first.append(summary);
      content.append(first);
      nav.append(reset,button(mode==="learn"?"Try from memory":"Walk through again",()=>{
        mode=mode==="learn"?"practice":"learn";
        method.set(mode);setup(true);
      },"btn pri"));
    } else if(asking) {
      const hint=part("","cf-feedback");
      hint.setAttribute("role","status");
      first.append(label(n?"Last step":"Situation"),part(n?speak(sequence[n-1]):example.intro,"cf-last"),h("h3",{},n?"What comes next?":"What comes first?"));
      const pool=h("div",{class:"cf-pool"});
      // Mix neighboring actions and other real items. Keep the last step a
      // retrieval exercise even when only one new action remains.
      if (!choices) {
        const ids=sequence.map((_,i)=>i).filter(i=>i!==n&&i!==n-1);
        const near=ids.filter(i=>Math.abs(i-n)<=3);
        const one=shuffle(near.length?near:ids)[0];
        const two=shuffle(ids.filter(i=>i!==one))[0];
        choices=shuffle([n,one,two]);
      }
      const feedback=i=>i<n?"You already did that. Which item follows the last step?":"That comes later in this sequence. Try another step.";
      if (attempts.length) hint.textContent=feedback(attempts.at(-1));
      for(const i of choices) {
        const item=sequence[i];
        const pick=button(speak(item),()=>{
          if(i===n){retry=true;draw(true);return;}
          missed.add(n);
          attempts.push(i);
          pick.disabled=true;
          hint.textContent=feedback(i);
          revealInPlace(hint,{focus:null,preview:true});
        },"cf-item");
        pick.disabled=attempts.includes(i);
        pool.append(pick);
      }
      pool.append(hint);
      content.append(first,pool);
      nav.append(reset,button("Show this step",()=>{
        missed.add(n);usedHelp=true;retry=true;draw(true);
      }));
    } else {
      const item=sequence[n];
      const cue=mode==="learn"?"":usedHelp?"Review · ":"Correct · ";
      first.append(label(cue+item.title),h("h3",{},item.action),part(item.why,"cf-why"));
      const previous=sequence.slice(0,n);
      const route=fuelControls(item.key,{
        mixtureAtCutoff:previous.some(step=>step.key==="cut"),
        shutoffClosed:previous.some(step=>step.key==="fuelOff")
      })||(panel==="g"&&powerPaths(sequence,n));
      if(route)first.append(route);
      content.append(illustration(panel==="g",sequence,n),first);
      const back=n&&mode==="learn"?button("Back",()=>go(n-1)):reset;
      if(!n&&mode==="learn")back.hidden=true;
      nav.append(back,button(n===length-1?"Review":"Next step →",()=>go(n+1),"btn pri"));
    }
    if(focus) {
      first.focus({preventScroll:true});
      const b=heading.getBoundingClientRect();
      // When coming from the bottom of a long step on a small screen,
      // keep the new instruction and its picture in view.
      if(b.top<68)heading.scrollIntoView({block:"start",behavior:"instant"});
    }
  }
  setup(false,true);
  return {destroy(){
    Object.assign(draft,{key,mode,panel,n,usedHelp,retry,choices,attempts,missed:[...missed]});
    F.destroy();
  }};
}
