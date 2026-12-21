// Original comparison exercise. These are selected conditions from the
// 172S Nav III (GFC 700, vacuum standby) example, POH 2, pp. 2-14 and 2-15.
// A zero in a single column never decides whether an airplane may depart.
import { htmlScene } from "./kit.js?v=c7741bf882";
import { h } from "../core/util.js?v=c7741bf882";

const flights = { day:"Day VFR", night:"Night VFR", ifr:"Day IFR", ifrNight:"Night IFR" };
const equipment = {
  pos: "Position lights", land: "Landing light", ai: "Standby attitude indicator",
  strobe: "Strobe system", taxi: "Taxi light", main: "Primary airspeed display",
};

function required(flight, item, hire) {
  const ifr = flight === "ifr" || flight === "ifrNight";
  const night = flight === "night" || flight === "ifrNight";
  switch (item) {
    case "pos": return night || ifr;
    case "land": return night && hire;
    case "ai": return ifr;
    case "strobe": case "main": return true;
    case "taxi": return false;
    default: throw new Error("Missing training item");
  }
}

export function verdict(flight, item, hire = false, ice = false) {
  if (ice || flight === "ice") return ["Prohibited", "This airplane is not approved for flight into known icing. Changing the equipment selection cannot change that limitation."];
  const needed = required(flight,item,hire);
  if (needed) {
    const reason = {
      pos: flight === "ifr"
        ? "The day IFR column requires the position lights even in bright daylight. The airplane’s equipment list adds a requirement beyond the usual night lighting rule."
        : "This column requires position lights. Night VFR equipment includes them, and §91.209 also requires their use from sunset to sunrise here.",
      land:"For hire at night, the landing light is required by both the equipment list note and §91.205(c)(4).",
      ai:"The example requires both attitude indicators for IFR. A working primary display cannot stand in for a required standby instrument.",
      strobe:"This airplane requires the strobe system in every column. Working position lights cannot substitute for that system.",
      main:"The example requires the primary airspeed indication for every operation. A working standby instrument alone cannot satisfy that entry.",
    }[item];
    return ["Required for this flight", reason];
  }
  const reason = {
    pos:"The day VFR entry requires zero position lights here. Check the actual flight times too. The use rule in §91.209 begins at sunset in the contiguous U.S.",
    land:"The landing light note applies to operations for hire at night. Check the other requirements and consider how a failed light would affect a landing.",
    ai:"This example lists no standby attitude requirement for VFR. Find out what failed and whether it affected other instruments.",
    taxi:"This row has zeros in all four columns. Consider whether you could safely see obstructions or follow the taxi route without the light.",
  }[item];
  return ["More checks needed", reason];
}

// A return to "If it fails" can load the second pane first. Reconstruct
// its case from the same choices and rules the equipment grid uses.
export function equipmentCase(v) {
  const item=Object.hasOwn(equipment,v?.item)?v.item:"pos";
  const flight=Object.hasOwn(flights,v?.flight)?v.flight:"day";
  const hire=item==="land" && !!v?.hire;
  return {
    name:equipment[item]+" · "+flights[flight]+(hire?" · For hire":""),
    prohibited:!!v?.ice,
    minimum:Number(required(flight,item,hire)),
  };
}

export function mount(host, {equipment: link, resume, onProgress} = {}) {
  const {F,body}=htmlScene(host,{cls:"koel"});
  let flight=Object.hasOwn(flights,resume?.flight)?resume.flight:"day";
  const choice=h("select",{"aria-label":"Inoperative item"},Object.entries(equipment).map(([value,t])=>h("option",{value},t)));
  const hire=h("input",{type:"checkbox"}), ice=h("input",{type:"checkbox"});
  if (Object.hasOwn(equipment,resume?.item)) choice.value=resume.item;
  hire.checked=!!resume?.hire;
  ice.checked=!!resume?.ice;
  const hireLabel=h("label",{},hire,"For hire");
  const row=h("div",{class:"ko-options"},hireLabel,h("label",{},ice,"Known icing"));
  const profile=h("div",{class:"ko-flights",role:"group","aria-label":"Select the planned flight"});
  const output=h("div",{class:"ko-result","aria-live":"polite","aria-atomic":"true"});
  const cells=Object.entries(flights).map(([key,name])=>{
    const value=h("b");
    const button=h("button",{type:"button","data-v":key},h("span",{},name),value);
    button.onclick=()=>{ if(flight!==key){ flight=key; draw(); } };
    profile.append(button);
    return {key,name,button,value};
  });
  body.append(
    h("div",{class:"hv-tag"},"172S Nav III · KOEL · pp. 2-14–15"),
    h("label",{class:"ko-fault"},"Inoperative item",choice),
    row,
    h("p",{class:"ko-legend"},"Minimum working units · Select your flight"),
    profile,output,
    h("details",{class:"ko-notes"},
      h("summary",{},"Read the operating limits"),
      h("p",{},"The placard in this example allows day and night VFR and IFR when properly equipped. It prohibits flight into known icing. In the normal category, aerobatics including spins are prohibited."),
      h("p",{},"Compare the airplane’s approved limitations with its equipment list, the actual operation and all other requirements. This example assumes U.S. operations outside Alaska, with day flights entirely between sunrise and sunset.")));
  const next = link && h("button",{type:"button",class:"btn arrow",onclick:link.open},"Check the other rules");
  if (next) output.after(next);
  function draw(initial=false) {
    const item=choice.value;
    hireLabel.hidden=item!=="land";
    const forHire=item==="land" && hire.checked;
    for (const {key,name,button,value} of cells) {
      const count=Number(required(key,item,forHire));
      value.textContent=String(count);
      button.setAttribute("aria-pressed",String(flight===key));
      button.setAttribute("aria-label",name+" · "+count+" required by this entry");
    }
    const [title,why]=verdict(flight,item,forHire,ice.checked);
    const stop=ice.checked || required(flight,item,forHire);
    output.classList.toggle("ko-stop",stop);
    output.replaceChildren(h("strong",{},title),h("p",{},why));
    if (!stop) output.append(h("p",{},"Zero applies to this entry alone. The other requirements still matter."));
    const selection={item,flight,hire:hire.checked,ice:ice.checked};
    if (!initial) onProgress?.(selection);
    if (link) {
      next.hidden=stop;
      link.case=equipmentCase(selection);
      if (!initial) link.reset?.();
    }
  }
  for (const input of [choice,hire,ice]) input.onchange=()=>draw();
  F.explain('Selected requirements for a GFC 700 example with a vacuum standby instrument. Check the approved handbook and supplements for the actual airplane. <span class="src">C172S POH 2 · 14 CFR 91.205, 91.209, 91.213</span>');
  draw(true);
  return { destroy:()=>F.destroy() };
}
