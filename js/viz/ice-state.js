// These are comparisons, not forecasts of ice accumulation. The same state
// drives the wing section and the optional 3-D installation view. PHAK 7,
// AC 91-74B, 172SPHAUS §§2,3. No timer tests a pilot's reaction speed.
import {chips,row} from "./base.js?v=9607af86fd";
import {h} from "../core/util.js?v=9607af86fd";
export const systems=[
  ["none","None","Exposed probe and wing","Ice can cover the pressure inlet and change the shape of the wing. Compare this with the same conditions and pitot heat."],
  ["pitot","Pitot heat","Only the probe is heated","Pitot heat helps keep the inlet clear. The wing can still ice up. Leave icing immediately if encountered."],
  ["boots","Boots","Pneumatic boots","The boot flexes to crack ice loose. Unless the flight manual directs otherwise, activate boots at the first sign of ice."],
  ["heated","Heated edge","Thermal anti-ice","The strip is heated before exposure here. Water can still flow aft and freeze on colder skin."],
  ["weep","Weeping wing","Fluid protection","Here fluid flows over the protected area and prevents buildup. It can also loosen ice on some installations. Supply and coverage are limited."]
];
export function iceCase(prot,stage,cycled=false){
  const seen=stage!=="dry",icing=stage==="in",boots=prot==="boots";
  const ice=seen&&["pitot","none","boots"].includes(prot)?(boots&&cycled ? .21 : 1):0;
  const run=seen&&prot==="heated" ? .62 : 0, pice=seen&&prot==="none"?1:0;
  const [,,title,detail]=systems.find(s=>s[0]===prot);
  let result=[title,detail];
  if(seen&&run)result=["Runback ice","Liquid moves beyond the heated area and freezes on colder skin. The strip cannot protect that ridge. Leave icing conditions."];
  if(seen&&boots&&cycled)result=["Ice shed · some remains","The boot flexed and shed ice. A rough film can remain and new ice can form. Use the flight manual for further cycles."];
  if(seen&&prot==="none")result=["Two different hazards","A blocked probe can give misleading airspeed. A rough leading edge can increase stall speed. Leave icing immediately."];
  if(seen&&prot==="pitot")result=["Probe clear · wing iced",detail];
  if(stage==="out")result=ice||run?["Ice remains after exit","Leaving the moisture stops new accumulation in this example. Remaining ice can still increase drag and change the stall. Follow the airplane’s icing procedure."]:["Left icing conditions","The protected section stayed clear here. Check other areas and keep following the flight manual."];
  return {prot,stage,icing,ice,run,pice,boots,cycled,seen,result};
}

export function compareIce(f,draft,show){
  let prot=draft.prot||"none",stage=draft.stage||"dry",cycled=!!draft.cycled;
  const choose=chips(row(f.ctrl,"Equipment"),systems.map(([key,text])=>[key,text]),prot,k=>{
    if(k===prot)return;
    prot=k;
    // A different type gets a fresh comparison at the same phase. Never
    // convert an iced airplane to a protected one during the encounter.
    cycled=false;
    render();
  },{label:"Compare aircraft equipment"});
  const buttons=h("div",{class:"chips ice-steps",role:"group","aria-label":"Encounter"});
  const btn=t=>h("button",{type:"button",class:"chip"},t);
  const enter=btn("Enter icing"),boot=btn("Cycle boots"),reset=btn("Start over");
  buttons.append(enter,boot,reset);
  row(f.ctrl,"Compare").append(buttons);
  enter.onclick=()=>{
    if(stage==="in")stage="out";
    else{stage="in";cycled=false;}
    render();
  };
  boot.onclick=()=>{cycled=true;render(true);};
  reset.onclick=()=>{stage="dry";cycled=false;render();};
  function render(inflate=false){
    const m=iceCase(prot,stage,cycled);
    enter.textContent=m.icing?"Exit icing":"Enter icing";
    enter.classList.toggle("on",m.icing);
    boot.hidden=!m.boots;
    boot.disabled=!m.seen||m.cycled;
    choose.set(prot);
    f.root.dataset.ice=stage;
    f.root.dataset.equipment=prot;
    f.root.dataset.wing=m.run?"runback":!m.ice?"clear":m.cycled?"residual":"ice";
    f.root.dataset.probe=m.pice?"ice":prot==="none"?"clear":"heated";
    f.caption(...m.result);
    f.explain(`<strong>${["none","pitot"].includes(prot)?"172S example":"Other aircraft · heated pitot"}</strong><p>${["none","pitot"].includes(prot)?"This trainer prohibits flight into known icing. Avoid icing and leave immediately if encountered.":"This is a separate installation. Check the aircraft’s approval, coverage and procedures."} Changing equipment compares a different example at the same point.</p><span class="src">PHAK 7 · AC 91-74B · POH 2, 3</span>`);
    show(m,inflate);
  }
  render();
  f.on(()=>Object.assign(draft,{prot,stage,cycled}));
}
