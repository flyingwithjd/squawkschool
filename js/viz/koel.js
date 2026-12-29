// Original comparison exercise. These are selected conditions from the
// 172SPHBUS-04 GFC 700 example, POH 2, pp. 2-13, 2-15 and 2-16.
// A zero in a single column never decides whether an airplane may depart.
import { htmlScene } from "./kit.js?v=dacae2cad9";
import { h, s } from "../core/util.js?v=dacae2cad9";
import { discrepancy } from "./equipment-art.js?v=dacae2cad9";

const manual="https://www.mfu-pilotenclub.at/wp-content/uploads/2026/01/dcl-poh.pdf";

const flights = { day:"Day VFR", night:"Night VFR", ifr:"Day IFR", ifrNight:"Night IFR" };
const equipment = {
  pos: "Position lights", land: "Landing light", ai: "Standby attitude indicator",
  strobe: "Strobe system", taxi: "Taxi light", main: "Primary airspeed display", comm: "Last VHF radio",
};

// A zero in §2 does not resolve an independent §6 entry. The example
// includes an installed standby instrument. A radio discrepancy needs
// diagnosis before assuming which functions of the integrated unit failed.
const listChecks={
  ai:{
    id:"34-02-R",page:218,printed:"6-22",
    clue:"Section 6 marks the installed standby attitude indicator 34-02-R. The R means required.",
    reason:"The VFR zero applies only to the KOEL. Section 6 separately marks the installed instrument as required. Stop and check the airplane’s records with maintenance before considering deferral."
  },
  comm:{
    id:"23-03-R",page:213,printed:"6-19",
    clue:"Section 6 marks the first NAV/COM/GPS computer 23-03-R. The R means required.",
    reason:"What failed? The first radio shares a required computer with navigation equipment. Resolve the fault and check the installed equipment list with maintenance before considering deferral."
  }
};

function required(flight, item, hire) {
  const ifr = flight === "ifr" || flight === "ifrNight";
  const night = flight === "night" || flight === "ifrNight";
  switch (item) {
    case "pos": return night;
    case "land": return night && hire;
    case "ai": case "comm": return ifr;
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
      pos:"Both night columns require position lights. Here the operating rule in §91.209 already requires their use at sunset.",
      comm:"This IFR flight needs one working VHF radio. The last one has failed. Compare the zero in the day VFR column.",
      land:"For hire at night, the landing light is required by both the equipment list note and §91.205(c)(4).",
      ai:"The example requires both attitude indicators for IFR. A working primary display cannot stand in for a required standby instrument.",
      strobe:"This airplane requires the strobe system in every column. Working position lights cannot substitute for that system.",
      main:"The example requires the primary airspeed indication for every operation. A working standby instrument alone cannot satisfy that entry.",
    }[item];
    return ["Required for this flight", reason];
  }
  const reason = {
    pos:"Both day columns read zero. Check the planned return time. In the lower 48, §91.209 requires position lights from sunset, even during twilight.",
    comm:"Both VFR columns read zero. "+listChecks.comm.clue+" Check what else failed and whether your route needs two-way communication.",
    land:"The landing light note applies to operations for hire at night. Check the other requirements and consider how a failed light would affect a landing.",
    ai:"Both VFR columns read zero. "+listChecks.ai.clue+" Resolve that requirement before flight.",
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
    listCheck:!v?.ice && !required(flight,item,hire) ? listChecks[item] : undefined,
  };
}

export function mount(host, {equipment: link, resume=link?.selection, onProgress} = {}) {
  const {F,body}=htmlScene(host,{cls:"koel"});
  let flight=Object.hasOwn(flights,resume?.flight)?resume.flight:"day";
  const source=h("a",{class:"hv-tag ko-handbook",target:"_blank",rel:"noreferrer"});
  const art=s("svg",{class:"ko-sketch",role:"img",viewBox:"0 0 360 152"});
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
    h("div",{class:"ko-observe"},
      h("div",{class:"ko-pick"},source,h("label",{class:"ko-fault"},"Inoperative item",choice),row),
      art),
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
    const page=item==="comm"?13:["ai","main"].includes(item)?16:15;
    source.href=manual+"#page="+(52+page);
    source.replaceChildren(h("span",{},"KOEL 2-"+page+(item==="land"?" · Note 4":"")+" ↗"),h("small",{},"PDF · 20 MB"));
    source.setAttribute("aria-label","172SPHBUS equipment list, page 2-"+page+" (PDF, 20 MB, opens in new tab)");
    const {markup,alt}=discrepancy(item,flight==="night"||flight==="ifrNight");
    art.innerHTML=markup;
    art.setAttribute("aria-label",alt);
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
    if (item==="land" && !ice.checked) output.append(h("p",{},"This example has one landing/taxi assembly on the left wing. Note 4 has a separate test for airplanes with dual LED assemblies."));
    const selection={item,flight,hire:hire.checked,ice:ice.checked};
    const scenario=equipmentCase(selection);
    const check=scenario.listCheck;
    if(check)output.append(h("a",{class:"ko-entry",target:"_blank",rel:"noreferrer",
      href:manual+"#page="+check.page,
      "aria-label":"172SPHBUS Section 6 equipment list, page "+check.printed+" (PDF, 20 MB, opens in new tab)"},
      "Equipment list "+check.printed+" ↗"));
    if (!initial) onProgress?.(selection);
    if (link) {
      next.hidden=stop;
      link.case=scenario;
      if (!initial) link.reset?.();
    }
  }
  for (const input of [choice,hire,ice]) input.onchange=()=>draw();
  F.explain('These entries are from a 172S Nav III with a GFC 700 and a vacuum standby attitude indicator. Use the actual aircraft’s approved limitations and supplements. <span class="src">C172S POH 2, 6 · 14 CFR 91.129, 91.205, 91.209, 91.213</span>');
  draw(true);
  return { destroy:()=>F.destroy() };
}
