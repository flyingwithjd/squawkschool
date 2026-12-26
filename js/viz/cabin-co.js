// Shared by the 3D view and the low-graphics diagram.
// The alert threshold is for the detector described in 172SPHBUS-04 §3.
// Readings illustrate a trend. They are not an exposure or ventilation model.
import { chips, row } from "./base.js?v=9607af86fd";
import { h, reduced } from "../core/util.js?v=9607af86fd";

export const ALARM=50;
export function cleanCabin(){
  return {heat:true,air:false,vents:false,crack:false,exposed:false,ppm:0};
}
export function airStep(m,dt,instant=false){
  const leak=m.heat&&m.crack;
  if(leak)m.exposed=true;
  const target=leak?(m.vents?62:m.air?98:140):0;
  // A closed cabin clears slowly. Opening air and vents accelerates dilution.
  const rate=leak ? .85 : m.vents ? 1.6 : m.air ? .75 : .2;
  const next=m.ppm+(target-m.ppm)*(1-Math.exp(-rate*dt));
  m.ppm=instant||Math.abs(next-target)<.45?target:next;
  return m.ppm!==target;
}
export function airAdvice(m){
  if(m.crack&&m.heat)return [
    Math.round(m.ppm)>=ALARM?"CO warning":"Exhaust leak",
    "Shut off heat. Open cabin air, vents and windows within limits. CO has no smell. Act on symptoms even without an alarm."
  ];
  if(m.exposed){
    if(!m.air)return ["Heat off · air closed","Open cabin air, vents and windows within limits. Follow the CO checklist and land as soon as possible."];
    if(!m.vents)return ["Cabin air on","Open vents and windows within limits. Use oxygen if available and safe. Land as soon as possible."];
    return ["Cabin ventilated","Use oxygen if available and safe. Land as soon as possible and get medical help, even if the reading falls."];
  }
  if(m.crack)return ["Leak behind a closed valve","Heat is off. This diagram shows only one possible path. A suspected exhaust leak needs inspection."];
  if(m.vents)return m.heat
    ? ["Heat on · vents open","Opening the vents and windows leaves the heat valve open. Trace the heated air to the cabin."]
    : ["Heat off · vents open","The heat valve is shut. Cabin air, vents and windows are all open."];
  if(m.heat&&m.air)return ["Heat and air on","Fresh air enters through its own inlet. Heated air still arrives from the shroud."];
  if(m.heat)return ["Cabin heat on","Outside air picks up heat around the muffler. Trace its path to the floor outlets and defroster."];
  return m.air?["Fresh air on","Cabin air enters through a separate inlet. The heat valve is closed."]:
    ["Heat and air off","The heat valve and cabin air control are both closed."];
}

export function airControls(F,m,refresh){
  const hc=chips(row(F.ctrl,"Cabin heat"),[["on","On"],["off","Off"]],m.heat?"on":"off",key=>{
    m.heat=key==="on";
    update();
  },{label:"Cabin heat"});
  const ac=chips(row(F.ctrl,"Fresh air"),[["off","Closed"],["on","Air only"],["all","All open"]],m.vents?"all":m.air?"on":"off",key=>{
    m.air=key!=="off";
    m.vents=key==="all";
    update();
  },{label:"Fresh air"});
  ac.el.lastChild.setAttribute("aria-label","All open, cabin air, vents and windows");
  const leak=h("button",{class:"chip",type:"button"},"Simulate leak");
  const vent=h("button",{class:"chip",type:"button"},"Ventilate");
  row(F.ctrl,"Muffler").append(h("div",{class:"chips",role:"group","aria-label":"Muffler"},leak,vent));
  leak.onclick=()=>{
    if(m.crack){
      Object.assign(m,cleanCabin());
      hc.set("on");
      ac.set("off");
    }else m.crack=true;
    update();
  };
  vent.onclick=()=>{
    m.heat=false;m.air=true;m.vents=true;
    hc.set("off");
    ac.set("all");
    update();
  };
  F.caption(...airAdvice(m));
  const cap=F.root.querySelector(".caption");
  cap.setAttribute("role","status");
  let last="";
  function tell(){
    const message=airAdvice(m);
    if(message[0]===last)return;
    last=message[0];
    F.caption(...message);
  }
  function update(){
    airStep(m,0,reduced());
    syncLeak();
    tell();
    refresh();
  }
  function syncLeak(){
    leak.textContent=m.crack?"Reset example":"Simulate leak";
    // Ventilate combines the two manual controls. Once the student has
    // reached the same state by hand, there is no further action to take.
    vent.disabled=!m.heat&&m.air&&m.vents;
    vent.classList.toggle("priority",m.exposed&&!vent.disabled);
  }
  syncLeak();
  return tell;
}
export const coNote="“Ventilate” shuts off heat and opens cabin air, vents and windows. Follow the full checklist in flight. These simulated readings show a trend. The 50 ppm alarm and 163 KIAS maximum with windows open apply to this example. The detector measures the air. It cannot tell whether a person is still affected.";
