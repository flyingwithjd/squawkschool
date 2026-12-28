// One hydraulic brake on each 172S main. Schematic pressure paths from
// one set of pedals. The parking brake and other pilot's pedals are omitted.
// Separate generic double-acting gear actuator. PHAK 7, C172S POH 7.
import {h,s} from "../core/util.js?v=0e62e41bda";

const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join("");
function side(x,left){
  const title=left?"Left":"Right";
  return `<g transform="translate(${x} 0)" data-side="${title}">
    <g data-pedal="${title}" tabindex="0" role="button" aria-label="${title} toe brake" aria-pressed="false">
      <rect x="-63" y="5" width="126" height="124" rx="10" fill="transparent" stroke="none"/>
      <rect x="-54" y="9" width="108" height="117" rx="10" fill="#101d2e"/>
      <g class="toe-link">
        <path d="M-6 100v63h12v-63" fill="#314660"/>
        <path d="M-43 84V43Q-43 36-36 35L37 32Q43 32 43 39V84L38 89H-38Z" fill="#21374e"/>
        <path d="M-43 51L43 48M-42 58L42 55M-42 66L42 63M-42 74L42 71M-42 82L42 79" stroke-width="2.6"/>
        <path d="M-7 37L0 45L7 37" stroke-width="2" class="brake-chevron"/>
        <rect x="-47" y="85" width="94" height="13" rx="5" fill="#17283d"/>
        <circle cx="-39" cy="91.5" r="3"/><circle cx="39" cy="91.5" r="3"/>
        <path d="M-21 98L-12 116H12L21 98" fill="#182740"/>
        <rect x="-15" y="150" width="30" height="9" fill="#546984"/>
      </g>
      <text x="0" y="27">${title.toUpperCase()} TOE</text>
    </g>
    <path d="M-18 138H18V201H-18Z" fill="#0b1522" fill-opacity=".18"/>
    <path d="M-15 141V198H15V141M-18 145H-12M18 145H12"/>
    <path class="brake-fluid" d="M-14 159H14V197H-14Z" fill="#355776" fill-opacity=".62" stroke="none"/>
    <path d="M-7 201V209H7V201M-10 207H10" fill="#1a2e42"/>
    <g transform="scale(${left?1:-1} 1)">
      <path d="M0 210V219Q0 228-9 228H-31Q-58 228-58 255V282H-47" stroke="#081320" stroke-width="7"/>
      <path class="pressure-line" d="M0 210V219Q0 228-9 228H-31Q-58 228-58 255V282H-47" stroke-width="3.2"/>
      <g transform="translate(0 299)">
        <circle r="54" fill="#0e1826"/><circle r="50" stroke="#475d78"/><circle r="42" fill="#263950"/>
        <circle r="39"/><circle r="36" stroke="#7488a1"/><circle r="31" stroke="#7488a1"/>
        <circle r="26" fill="#0b1728"/>
        ${repeat(6,i=>`<g transform="rotate(${i*60})"><path d="M-6-22L-2-10H2L6-22Z" fill="#213249"/><circle cy="-21" r="2.3" fill="#30435c"/></g>`)}
        <circle r="10" fill="#223b52"/><circle r="6"/>
        <path class="caliper" d="M-60-18L-49-28H-33L-27-19V13L-34 19H-52L-60 12Z" fill="#172b40"/>
        <rect class="brake-pad" x="-45" y="-18" width="10" height="27" rx="3" fill="#47657e"/>
        <circle cx="-53" cy="-9" r="2.4"/><circle cx="-53" cy="6" r="2.4"/>
      </g>
    </g>
    <text class="wheel-label" x="0" y="377">${title.toUpperCase()} MAIN</text>
  </g>`;
}
function brakes(svg){
  svg.setAttribute("viewBox","0 0 360 391");
  svg.innerHTML=`<g class="pressure-art">
    ${side(84,true)}${side(276,false)}
    <path d="M119 166H104M241 166H256M122 318L141 339H152M238 318L219 339H208" stroke-dasharray="3 3"/>
    <text x="180" y="162">MASTER</text><text x="180" y="181">CYLINDER</text>
    <text x="180" y="235">NOSE</text>
    <g transform="translate(180 270)">
      <rect x="-15" y="-26" width="30" height="52" rx="10" fill="#091522"/>
      <path d="M-10-24V24M-5-26V26M0-26V26M5-26V26M10-24V24" opacity=".63"/>
    </g>
    <text x="180" y="315">NO BRAKE</text>
    <text x="180" y="344">DISC</text>
  </g>`;
}

function actuator(svg){
  svg.setAttribute("viewBox","0 -14 360 391");
  svg.innerHTML=`<g class="pressure-art">
    <text x="84" y="27">PUMP</text><text x="272" y="27">RESERVOIR</text>
    <circle cx="84" cy="66" r="25" fill="#102033"/>
    <path d="M72 57H96L84 87Z" fill="#ffbc54" stroke="none"/>
    <path d="M232 42V88H312V42M232 60H312M232 65H312"/>
    <path d="M232 71H110" stroke-dasharray="5 3"/><path d="M121 65L111 71L121 77"/>
    <path class="supply" d="M84 91V134Q84 146 96 146H136"/>
    <path class="backflow" d="M224 146H262Q272 146 272 135V88"/>
    <path d="M265 105L272 96L279 105" stroke="#91c7ef" stroke-width="2"/>
    <g class="gear-out" stroke-width="2">
      <path d="M54 235L60 244L66 235" stroke="#ffad42"/>
      <path d="M214 243L220 234L226 243" stroke="#91c7ef"/>
    </g>
    <g class="gear-in" stroke-width="2">
      <path d="M54 243L60 234L66 243" stroke="#91c7ef"/>
      <path d="M214 235L220 244L226 235" stroke="#ffad42"/>
    </g>
    <text x="180" y="119">SELECTOR</text>
    <rect x="136" y="128" width="88" height="68" rx="5" fill="#122339"/>
    <path class="gear-out supply" d="M136 146H156V196"/>
    <path class="gear-out backflow" d="M204 196V146H224"/>
    <path class="gear-in backflow" d="M156 196Q156 176 183 161L208 146H224"/>
    <path class="gear-in" d="M136 146H151L183 166Q204 179 204 196" stroke="#122339" stroke-width="9"/>
    <path class="gear-in supply" d="M136 146H151L183 166Q204 179 204 196"/>
    <path class="gear-left" d="M156 196V204Q156 218 142 218H73Q60 218 60 231V251"/>
    <path class="gear-right" d="M204 196V209Q204 218 212 218Q220 218 220 230V251"/>
    <rect x="35" y="251" width="199" height="61" rx="3" fill="#0a131e" stroke-width="2"/>
    <rect class="piston-left" x="40" y="256" width="56" height="51"/>
    <rect class="piston-right" x="110" y="256" width="119" height="51"/>
    <g class="gear-rod">
      <rect x="106" y="275" width="152" height="14" fill="#49607c"/>
      <circle cx="258" cy="282" r="11" fill="#1b314a"/><circle cx="258" cy="282" r="5"/>
      <rect x="94" y="251" width="16" height="61" rx="2" fill="#7289a4"/>
      <path d="M98 252V311M107 252V311" stroke="#273752" stroke-width="2"/>
      <path d="M102 315V326"/>
      <text x="102" y="344">PISTON</text>
    </g>
  </g>`;
}

export function mount(host,{initial}={}){
  const root=h("figure",{class:"viz machine hydraulics","aria-label":"Hydraulic systems"});
  const stage=h("div",{class:"stage"});
  const svg=s("svg",{role:"group","aria-label":"Choose either toe brake"});
  stage.append(svg);
  const title=h("h3"),why=h("p"),tag=h("span",{class:"label"});
  const tabs=h("div",{class:"machine-input",role:"group","aria-label":"Hydraulic system"});
  const controls=h("div",{class:"machine-input"});
  const report=h("div",{class:"machine-copy"},tabs,tag,h("div",{role:"status"},title,why),controls);
  const takeaway=h("p",{class:"machine-note"});
  report.append(takeaway);
  root.append(stage,report);
  host.append(root);
  const button=(text,fn)=>h("button",{type:"button",class:"chip",onclick:fn},text);
  const brakesTab=button("Toe brakes",()=>mode(false)),gearTab=button("Gear demo",()=>mode(true));
  tabs.append(brakesTab,gearTab);
  const press=button("Both brakes",()=>set(3)),release=button("Release",()=>set(0));
  const extend=button("Extend",()=>move(true)),retract=button("Retract",()=>move(false));
  let mask=initial?.brake==="left"?1:initial?.brake==="right"?2:initial?.brake==="both"?3:0,out=false;
  function set(value){
    mask=value;
    const which=mask===1?"Left":"Right";
    title.textContent=mask===3?"Both discs clamped":mask?which+" main only":"Brakes released";
    why.textContent=mask===3?"Two master cylinders build pressure in separate lines. The calipers squeeze both main wheel discs. The nosewheel still has no brake.":
      mask?"The "+which.toLowerCase()+" pedal moves its master piston. Pressure in that line squeezes pads against the disc. The other main wheel is free to turn.":
      "Choose the ridged top of either pedal. Follow the line to its caliper, then try both together.";
    svg.querySelectorAll("[data-side]").forEach((g,i)=>{
      const active=!!(mask&(1<<i));
      g.classList.toggle("pressing",active);
      g.querySelector("[data-pedal]").setAttribute("aria-pressed",String(active));
    });
    press.setAttribute("aria-pressed",String(mask===3));
    release.disabled=!mask;
  }
  function move(extended){
    out=extended;
    svg.classList.toggle("gear-extended",out);
    extend.setAttribute("aria-pressed",String(out));
    retract.setAttribute("aria-pressed",String(!out));
    title.textContent=out?"Piston extends":"Piston retracts";
    why.textContent=out?"The selector sends pump pressure to the left side of the piston. Fluid from the right side returns to the reservoir.":
      "The selector sends pump pressure to the right side of the piston. The rod moves left. Follow the dashed return to the reservoir.";
  }
  function mode(gear){
    brakesTab.setAttribute("aria-pressed",String(!gear));
    gearTab.setAttribute("aria-pressed",String(gear));
    if(gear){
      actuator(svg);
      svg.setAttribute("aria-label","Double-acting hydraulic actuator. Solid amber is pressure. Dashed blue is return.");
      controls.replaceChildren(extend,retract);
      tag.textContent="Retractable gear · Schematic";
      takeaway.textContent="The 172S has fixed gear. This example shows how a selector routes fluid and an actuator moves a linkage. Gear locks and safety devices are omitted.";
      move(out);
    }else{
      brakes(svg);
      svg.setAttribute("aria-label","Choose either toe brake");
      controls.replaceChildren(press,release);
      tag.textContent="Cessna 172S · Brakes";
      takeaway.textContent="Amber shows pressure. Tap the same pedal again to release it. Try the gear demo to see a selector valve change the direction of movement.";
      svg.querySelectorAll("[data-pedal]").forEach((g,i)=>{
        const toggle=()=>set(mask^(1<<i));
        g.addEventListener("click",toggle);
        g.addEventListener("keydown",e=>{
          if(e.key==="Enter"||e.key===" "){e.preventDefault();if(!e.repeat)toggle();}
        });
      });
      set(mask);
    }
  }
  mode(initial?.mode==="gear");
  return {destroy:()=>root.remove()};
}
