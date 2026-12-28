// Training flow for an eligible small piston trainer with no approved MEL.
// A missing fact is a reason to pause and find the source.
import { revealInPlace } from "./reveal-in-place.js?v=ca0d48736e";
import { htmlScene } from "./kit.js?v=ca0d48736e";
import { h, s } from "../core/util.js?v=ca0d48736e";
import { evidencePath } from "./equipment-art.js?v=ca0d48736e";
import { chips } from "./base.js?v=ca0d48736e";
import { fmt, ends, times, lightEvidence, lightPlanArt } from "./position-light.js?v=ca0d48736e";
import { equipmentCase } from "./koel.js?v=ca0d48736e";

const checks = [
  ["Type certification", "Was it required for day VFR under the airplane’s original certification rules?",
    "Find the certification basis and approved aircraft documents. Ask your instructor or a qualified mechanic to help establish what the design requires."],
  ["Equipment list", "Is it required by the airplane’s equipment list or the Kinds of Operations Equipment List for this flight?",
    "Check the exact aircraft, its supplements and any notes for that kind of operation. A minimum count in one column may change with daylight or the purpose of the flight."],
  ["Operating rules", "Does §91.205 or another rule require it for this flight?",
    "Check equipment and use rules for the planned time, airspace and operation. For example, §91.209 can require position lights even before civil twilight ends."],
  ["Airworthiness directives", "Does an applicable airworthiness directive require it to work?",
    "Review the applicable directives and compliance records for the aircraft and equipment with a qualified person."],
];

export function mount(host, {equipment, resume, onProgress, lightPlan} = {}) {
  const { F, body } = htmlScene(host,{cls:"inop-check"});
  const list = h("div", {class:"hv-steps"});
  const result = h("div", {class:"hv-out","aria-live":"polite",tabindex:"-1"});
  const action = (name,fn) => h("button", {type:"button",class:"hv-btn",onclick:fn},name);
  const reset = action("Start over",()=>go(0));
  const back = action("Back",()=>go(Math.max(0,step-1)));
  const position = h("span",{class:"hv-tag"});
  const route=s("svg",{viewBox:"0 0 360 82","aria-hidden":"true"});
  const meter=h("div",{class:"inop-meter"},route);
  const nav = h("div",{class:"hv-row inop-nav"},position,back,reset);
  let step=0;
  const intro = h("p",{class:"inop-intro"});
  const lead=h("div",{class:"inop-lead"},h("div",{class:"hv-tag"},"Small piston trainer · No MEL"));
  const task=h("div",{class:"inop-task"},nav,meter,list,result);
  body.append(lead,task);
  let evidence;
  if(lightPlan){
    body.classList.add("with-flight");
    const diagram=s("svg",{viewBox:"0 0 360 100",role:"img"});
    lead.append(diagram);
    const choose=chips(lead,times,lightPlan.end,v=>{
      lightPlan.set(v);
      lightPlan.updateChecks();
    },{label:"Parked by, local time"});
    let selected;
    lightPlan.updateChecks=()=>{
      const end=ends.includes(lightPlan.end)?lightPlan.end:ends[0];
      if(end===selected)return;
      const changed=selected!=null;
      lightPlan.end=selected=end;
      choose.set(end);
      diagram.innerHTML=lightPlanArt(end);
      diagram.setAttribute("aria-label","Left position light failed at preflight. Parked by "+fmt(end)+" local.");
      evidence=lightEvidence(end);
      if(changed)go(0,null,true);
    };
    lightPlan.updateChecks();
    F.on(()=>delete lightPlan.updateChecks);
  }
  lead.append(intro);
  function go(i, answer, initial = false) {
    const scenario = equipment && (equipment.case || equipmentCase(equipment.selection));
    const name = lightPlan ? "Position light · "+fmt(lightPlan.end) : scenario?.name || "";
    intro.textContent = scenario
      ? scenario.name + (scenario.prohibited ? " · Known icing" : " · KOEL minimum " + scenario.minimum)
      : lightPlan ? "Depart at 18:00 local in the lower 48. Sunset is 19:30. Civil twilight ends at 20:00." : "Use the same failed item and flight for all four checks.";
    // Never carry a later step over from a different equipment selection.
    if (scenario?.prohibited || (initial && resume?.name!==name)) { i=0; answer=null; }
    const extra=scenario?.listCheck;
    const stopAtList=!!(scenario?.minimum || extra);
    if (stopAtList && i>1) { i=1; answer="no"; }
    const stop=evidence?.findIndex(item=>item.required)??-1;
    if(stop>=0&&i>stop){i=stop;answer=null;}
    step=i;
    if (list.contains(result)) list.after(result);
    list.replaceChildren();
    result.replaceChildren();
    back.disabled = !i;
    reset.disabled = !i && !answer;
    position.textContent = i===checks.length ? "Next" : "Check "+(i+1)+" / "+checks.length;
    route.innerHTML=evidencePath(i,!!answer && answer!=="unsure");
    nav.hidden = meter.hidden = list.hidden = !!scenario?.prohibited;
    if (!initial) onProgress?.({name,step,answer,...(lightPlan?{end:lightPlan.end}:{})});
    let active;
    if (scenario?.prohibited) {
      result.append(h("h4",{},"Stop at the limitations"), h("p",{},"This example prohibits flight into known icing. Change the planned flight in Equipment list before checking individual items."));
      return;
    }
    // A student cannot dismiss a known requirement by guessing No.
    const conflict = i===stop || (i===1 && stopAtList);
    if (i<checks.length) {
      // All four prompts share one grid cell. The longest sets its height at
      // the current font size, so choosing an answer never moves the buttons.
      const question=checks[i][1];
      const prompts=checks.map(([title,copy],j)=>h("div",{"aria-hidden":j!==i?"true":null},
        h("b",{},title),...(evidence || (j===1&&extra)?[h("span",{class:"evidence"},evidence?evidence[j].clue:extra.clue)]:[]),h("span",{},copy)));
      active=h("div",{class:"hv-step on",tabindex:"-1"},
        h("div",{class:"inop-prompts"},prompts),
        h("div",{class:"hv-row",role:"group","aria-label":question},
          action("Yes",()=>go(i,"yes")),action("No",()=>conflict ? go(i,"no") : go(i+1)),action("Unsure",()=>go(i,"unsure"))));
      if (answer) active.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.textContent.toLowerCase()===answer)));
      list.append(active);
    } else {
      list.append(...checks.map(([title])=>h("div",{class:"hv-step done"},h("b",{},title+" · No"))));
    }
    if (answer || !active) {
      // Keep the response next to the answer, ahead of the inactive checks.
      if (active) active.append(result);
      const [title,reason] = !active
        ? ["Two more checks", "Have the item properly removed, the control placarded and the maintenance recorded, or have it deactivated and placarded “Inoperative.” Any maintenance involved must be performed and recorded under Part 43."]
        : evidence && answer!=="unsure"
          ? [evidence[i].required?"Required for this flight":"Check this source again",
              evidence[i].why+(evidence[i].required?" You cannot defer this light for the selected trip. Change the plan or arrange a repair.":"")]
        : i===1 && extra
          ? [answer==="no"?"Check Section 6 too":"Resolve the equipment list entry",extra.reason]
        : answer==="no"
          ? ["Look at the selected column", "The equipment list for this airplane requires one working unit. This one has failed, so you cannot defer it for this flight."]
          : answer==="yes"
          ? ["Required for this flight", "Stop here. You cannot use §91.213(d) to defer this item. Resolve it before the flight. A special flight permit is a separate FAA authorization for limited purposes when the aircraft can fly safely."]
          : ["Find out before flying", checks[i][2]];
      result.append(h("h4",{},title),h("p",{},reason));
      if (!active) result.append(h("p",{},"An appropriately certificated and rated pilot or maintenance person must also find that the inoperative item creates no hazard. The pilot in command still determines whether the airplane is safe for flight."));
    }
    if (initial) return;
    const target=answer || !active ? result : active;
    revealInPlace(target, {preview:target===result});
  }
  if (equipment) equipment.reset=()=>{go(0,null,true);onProgress?.(null);};
  go(Number.isInteger(resume?.step)&&resume.step>=0&&resume.step<=checks.length?resume.step:0,
    ["yes","no","unsure"].includes(resume?.answer)?resume.answer:null,true);
  F.explain('For an actual discrepancy, stop and involve your instructor and maintenance personnel. <span class="src">14 CFR 91.213(d), 91.7, 21.197 · Part 43</span>');
  return { destroy() { if(equipment)delete equipment.reset; F.destroy(); } };
}
