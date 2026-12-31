// Schematic longitudinal sections, nose left. Geometry is shared so the
// student can compare the output of each type while keeping the gas path
// stationary. Single representative gas generator. Internal spool layouts,
// bearings and inlets vary considerably by installation. PHAK Ch 7.
import {h,s} from "../core/util.js?v=9342e66129";
import { traceControl } from "./base.js?v=9342e66129";
const kinds={
  fan:["Turbofan","Air around the core","Follow the outer path. The fan sends some air through the core and some around it. In a high-bypass engine that outer stream supplies much of the thrust and helps reduce exhaust noise."],
  jet:["Turbojet","A fast exhaust jet","Here the air goes through the core. After the turbine takes enough energy to drive the compressor, the nozzle accelerates the hot gas to produce thrust."],
  prop:["Turboprop","A propeller makes most of the thrust","The turbine turns a propeller through a reduction gearbox. That lets the propeller run much slower than the turbine. The exhaust adds a smaller share of thrust."],
  shaft:["Turboshaft","The output is a turning shaft","Follow the drive shaft out of the engine. It can transfer power to a helicopter’s rotor through a transmission. The main job here is turning a load."]
};
const draw=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
function section(svg,kind){
  const fan=kind==="fan",prop=kind==="prop",jet=kind==="jet",shaft=kind==="shaft";
  const output=fan?"BYPASS AIR":jet?"EXHAUST JET":prop?"PROPELLER":"SHAFT POWER";
  const mx=fan?211:jet?251:prop?100:117;
  const blades=(x,n,gap,r,slope)=>draw(n,i=>{
    const w=x+gap*i,h=r+slope*i;
    return `<path d="M${w} -8L${w+4} ${-h}l6 -1L${w+7} -9Z" fill="#344b63"/>
      <path d="M${w+7} -10L${w+10} ${-h+5}" opacity=".5"/>`;
  });
  // The lower casing stays visible in each cutaway. The mirrored upper
  // part exposes the compressor, burner and turbine above the shaft.
  const half=(side)=>`<g transform="translate(0 129) scale(1 ${side})">
    ${fan?`<path d="M41-90Q33-85 44-78L113-75Q172-75 227-60L212-73Q106-102 41-90Z" fill="#1b2e43"/>
      <path d="M41-87Q123-94 211-70M59-79L59-90M91-77L91-91M181-69L181-80"/>
      <path class="drive" d="M60-10L53-74L62-75L75-9Z"/>
      <path d="M77-11L72-74L81-74L88-10Z" fill="#1d3751"/>`:""}
    ${prop?`<path class="drive" d="M43-10Q33-56 44-101L49-103Q58-76 55-17L50-9Z"/>
      <path d="M47-21L47-85M39-50L54-53M41-72L53-74"/>
      <path d="M7-1Q13-16 36-16H50L58-10V0" fill="#213850"/>`:""}
    <path d="M${fan||prop||shaft?85:61} -51Q109-51 144-42L170-38H239L287-44L324-33V-22L287-37L241-31H165L93-43H${fan||prop||shaft?85:61}Z" fill="#1c3249"/>
    <path d="M100-47L142-37M169-35H225M244-35L284-41M293-38L319-29" stroke="#667f98"/>
    ${blades(96,5,12,41,-2.1)}
    <path d="M154-27L168-31H215L223-27L214-16H169Z" fill="#3d3225"/>
    <path d="M161-25L174-25L179-19H166Z" fill="#8ba4bd"/>
    <path d="M181-23Q185-31 199-26L214-23L203-23L214-20Q188-13 181-23Z" stroke="#ffc25b" fill="#bd6029"/>
    <path d="M187-23L201-21L191-25" stroke="#ffdd8e"/>
    ${blades(225,jet?2:4,13,29,2.2)}
    <path d="M63 0Q77-10 101-13L161-17L226-13L279-10L303 0Z" fill="#14283c"/>
    ${draw(5,i=>`<path d="M${106+12*i} -13v6"/>`)}
    <path d="M99-6H238M99-3H238" stroke="#6783a0"/>
    <path d="M280-33Q304-31 324-24" opacity=".6"/>
    ${side===1?`<path d="M89-51L90-43M167-39V-31M233-39V-31M285-44V-37"/>`:""}
  </g>`;
  svg.setAttribute("viewBox","0 0 360 252");
  svg.innerHTML=`<g class="engine-cut">
    ${half(-1)}${half(1)}
    ${jet?"":`<path class="drive" d="M${shaft?12:47} 125H270V133H${shaft?12:47}Z"/>`}
    ${prop||shaft?`<path d="M60 108h19l9 10v22l-9 10H60Z" fill="#213145" stroke="#ffbc5b"/>
      ${draw(6,i=>`<path d="M${64+3.4*i} 115v28" stroke="#dc9e50"/>`)}`:""}
    ${fan?`<path d="M13 129Q29 110 64 113L82 129L64 145Q29 148 13 129Z" fill="#14273a"/><path d="M18 129H74"/>`:""}
    ${shaft?`<path class="output" d="M18 143C39 162 42 122 36 115C33 108 23 108 19 114M27 114H18L18 106"/>`:""}
    ${[-1,1].map(side=>`<g transform="translate(0 129) scale(1 ${side})">
      <path class="flow fresh" d="M13-32H82Q125-32 154-24L169-23"/>
      <path class="fresh" d="M159-28L170-23L159-18"/>
      <path class="flow ${jet?"output":"burnt"}" d="M214-23Q247-24 269-23Q303-16 346-18"/>
      <path class="${jet?"output":"burnt"}" d="M338-24L348-18L338-12"/>
      ${fan||prop?`<path class="output flow" d="M12-64L94-62Q172-57 251-54L332-55"/>
        <path class="output" d="M321-61L332-55L321-49"/>`:""}
    </g>`).join("")}
    <text x="${mx}" y="18" class="output-label">${output}</text>
    <path d="${fan?"M258 24L276 41V65":jet?"M298 24L331 52V98":prop?"M72 24L54 45": "M83 24L28 60V102"}" class="lead"/>
    <path class="lead" d="M124 179L89 224H49M190 172V224M250 175L277 224H304"/>
    <circle cx="124" cy="179" r="2.2"/><circle cx="190" cy="172" r="2.2"/><circle cx="250" cy="175" r="2.2"/>
    <text x="63" y="243">COMPRESS</text>
    <text x="190" y="243">BURN</text>
    <text x="303" y="243">EXPAND</text>
  </g>`;
}

export function mount(host,{initial}={}){
  const root=h("figure",{class:"viz machine turbines","aria-label":"Compare gas turbine engines"});
  const stage=h("div",{class:"stage"});
  const svg=s("svg",{role:"img","aria-label":"Air travels left to right through a compressor, a combustion chamber and a turbine."});
  stage.append(svg);
  const trace=traceControl(stage,stage,"airflow animation");
  const tabs=h("div",{class:"machine-input",role:"group","aria-label":"Engine type"});
  const heading=h("span",{class:"label"},"Power path · PHAK 7");
  const title=h("h3"),description=h("p");
  const hint=h("p",{class:"machine-note"},"All four compress air, burn fuel and expand hot gas through a turbine. It drives the compressor. Change engines to see where the remaining energy goes.");
  const report=h("div",{class:"machine-copy"},tabs,heading,h("div",{role:"status"},title,description),hint);
  root.append(stage,report);
  host.append(root);
  for(const [id,[name]] of Object.entries(kinds)){
    tabs.append(h("button",{type:"button",class:"chip","data-engine":id,onclick:()=>select(id)},name));
  }
  function select(id){
    for(const b of tabs.children)b.setAttribute("aria-pressed",String(b.dataset.engine===id));
    title.textContent=kinds[id][1];
    description.textContent=kinds[id][2];
    section(svg,id);
  }
  select(Object.hasOwn(kinds,initial?.kind) ? initial.kind : "fan");
  return {destroy(){trace.destroy();root.remove();}};
}
