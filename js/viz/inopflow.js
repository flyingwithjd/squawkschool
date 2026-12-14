// Training flow for an eligible small piston trainer with no approved MEL.
// A missing fact is a reason to pause and find the source.
import { htmlScene } from "./kit.js?v=48b0a45472";
import { h } from "../core/util.js?v=48b0a45472";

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

export function mount(host, {equipment} = {}) {
  const { F, body } = htmlScene(host,{cls:"inop-check"});
  const list = h("ol", {class:"hv-steps"});
  const result = h("div", {class:"hv-out","aria-live":"polite",tabindex:"-1"});
  const action = (name,fn) => h("button", {type:"button",class:"hv-btn",onclick:fn},name);
  const reset = action("Start over",()=>go(0));
  const back = action("Back",()=>go(Math.max(0,step-1)));
  let step=0;
  const intro = h("p",{class:"inop-intro"});
  body.append(h("div",{class:"hv-tag"},"Small piston trainer · No MEL"),intro,
    list,result,h("div",{class:"hv-row"},back,reset));
  function go(i, answer, initial = false) {
    const scenario = equipment?.case;
    intro.textContent = scenario
      ? scenario.name + (scenario.prohibited ? " · Known icing" : " · Equipment list minimum " + scenario.minimum)
      : "Think of a failed item and a specific flight. Work through the four requirements before considering a deferral.";
    step=i;
    list.replaceChildren();
    result.replaceChildren();
    back.hidden = !i;
    reset.hidden = !i && !answer;
    let active;
    if (scenario?.prohibited) {
      result.append(h("h4",{},"Stop at the limitations"), h("p",{},"This example prohibits flight into known icing. Change the planned flight in Equipment list before checking individual items."));
      return;
    }
    // A student cannot dismiss a known requirement by guessing No.
    const conflict = i===1 && scenario?.minimum===1;
    checks.forEach(([title,question],j)=>{
      const done=j<i, here=j===i;
      const li=h("li",{class:"hv-step "+(here?"on":done?"done":"hid")},
        h("b",{},title+(done?" · No":"")));
      if (here) {
        active=li;
        li.tabIndex=-1;
        li.append(h("span",{},question),h("div",{class:"hv-row",role:"group","aria-label":question},
          action("Yes",()=>go(i,"yes")),action("No",()=>conflict ? go(i,"no") : go(i+1)),action("Unsure",()=>go(i,"unsure"))));
        if (answer) li.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.textContent.toLowerCase()===answer)));
      }
      list.append(li);
    });
    if (answer || !active) {
      const [title,reason] = !active
        ? ["Two more checks", "Have the item properly removed, the control placarded and the maintenance recorded, or have it deactivated and placarded “Inoperative.” Any maintenance involved must be performed and recorded under Part 43."]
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
    target.focus({preventScroll:true});
    const box=target.getBoundingClientRect();
    if (box.top<84 || box.bottom>innerHeight-76) target.scrollIntoView({block:"center"});
  }
  if (equipment) equipment.reset=()=>go(0,null,true);
  go(0,null,true);
  F.explain('For an actual discrepancy, stop and involve your instructor and maintenance personnel. <span class="src">14 CFR 91.213(d), 91.7, 21.197 · Part 43</span>');
  return { destroy:()=>F.destroy() };
}
