// A short, ungraded decision. Keep the scene in view when a student
// changes their answer. Explanations stay open on returning to the page.
import { chips } from "./base.js?v=1b8537ec57";
import { h } from "../core/util.js?v=1b8537ec57";
import { weatherWindow } from "./weather-window.js?v=1b8537ec57";

export function crewChoice(host,draft,{topic,source,cases,paint}){
  const {F,draw}=weatherWindow(host,"crew-choice",topic,192,source);
  const choices=Object.entries(cases).map(([k,v])=>[k,v.label]);
  let pick;
  const example=chips(F.ctrl,choices,draft.case??choices[0][0],()=>{select(null);},{label:"Situation"});
  const question=h("p",{class:"case-question"});
  const decisions=h("div",{class:"case-actions"});
  F.ctrl.append(question,decisions);
  function select(answer){
    const item=cases[example.value];
    question.textContent=item.ask;
    decisions.replaceChildren();
    pick=chips(decisions,item.choices,answer,render,{label:item.ask});
    render();
  }
  function render(){
    const key=example.value,c=cases[key],answered=pick.value!=null;
    const right=pick.value===c.answer;
    F.explainEl.hidden=!answered;
    F.explainEl.style.display=answered?"block":"none";
    draw(paint(key,answered),c.alt,(right?"Yes. ":"Look again. ")+c.title,c.why,c.action);
  }
  select(draft.answer??null);
  F.on(()=>Object.assign(draft,{case:example.value,answer:pick.value}));
  return F;
}
