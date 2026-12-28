// 172SIM Rev. 5, Figs 2-2 and 5-3. Flaps up at the forward CG limit.
// Compare the same indicated speed in separate snapshots. A power-off
// airplane cannot sustain both speed and altitude. Never interpolate KIAS.
import {frame, row, chips} from "./base.js?v=0e62e41bda";
import {h, s} from "../core/util.js?v=0e62e41bda";
import {airspeedGauge, airspeedBands} from "./round-gauges.js?v=0e62e41bda";
import {airspeedAngle} from "./dial-scales.js?v=0e62e41bda";
import {tailView, edge, shadow, bearing} from "./drafting.js?v=0e62e41bda";
import {line, path, group, label, box, rad, arrow, dim, ink, gold, blue} from "./plot.js?v=0e62e41bda";

const needle=68;
const rows=[
  {bank:0, kias:48, kcas:53, why:"With wings level, lift balances weight. The stall at the start of the green arc reads about 48 KIAS. The same stall is 53 KCAS after calibration."},
  {bank:30,kias:52, kcas:57, why:"Some lift now turns the airplane. To hold altitude at the same speed the wing needs a higher angle of attack."},
  {bank:45,kias:57, kcas:63, why:"Only about 71% of the lift points up. It takes more lift to hold altitude, so the wing is closer to its critical angle of attack."},
  {bank:60,kias:68, kcas:75, why:"Only half the lift points up. Holding altitude takes twice the airplane’s weight in lift. The wing can reach its critical angle of attack inside the green arc."}
];

// The gold index sits outside the painted bands. Its tip and the needle
// meet at the same angle at the last tabulated bank.
const marker=path("M-6 -7H6L0 7Z",shadow,1.4,gold);
function studyMark(kias){
  const angle=airspeedAngle(kias), end=airspeedAngle(needle);
  const gap=`M${bearing(0,0,angle,95)}A95 95 0 0 1 ${bearing(0,0,end,95)}`;
  return (kias<needle?path(gap,gold,2.5)+group(line(0,-91,0,-99,ink,2.5),0,0,end):"")+
    group(marker,...bearing(0,0,angle,92),angle);
}

function bankView(bank,load){
  const x=264,y=79,tip=bearing(x,y,bank,25*load);
  return label(269,26,bank+"° bank",ink,"middle",16)+
    line(228,y,311,y,edge,1.2,"4 4")+
    (bank?line(x,y-25,...tip,dim,1.2,"3 3")+line(x,y,x,y-25,dim,1.2,"3 3"):"")+
    tailView(x,y,bank,.25)+arrow(x,y,...tip,blue,2.4,6)+
    label(271,136,"Load factor",dim,"middle",14)+label(269,161,load.toFixed(2)+" G",blue,"middle",19)+
    line(232,171,306,171,edge)+label(269,190,"Needle",dim)+label(269,215,needle+" KIAS",ink,"middle",18);
}

function stallRow(kias,kcas){
  return box(6,225,308,43,shadow,edge,6)+
    group(marker,21,247,180)+label(33,252,"POH stall",gold,"start",15)+
    label(209,253,"≈"+kias+" KIAS",gold,"end",17)+line(221,236,221,258,edge)+
    label(301,252,kcas+" KCAS",dim,"end",15);
}

export function mount(host,{initial,teaching=false}={}){
  const f=frame(host,{cls:"wx-view stall-arc capin",heading:true,corners:{tl:"172S · 2,550 lb",tr:"Flaps up · Power off"}});
  f.stage.style.aspectRatio="320 / 275";
  const scene=s("svg",{viewBox:"0 0 320 275",class:"full",role:"img"},f.stage);
  const dial=airspeedGauge(needle).el;
  const face=s("g",{transform:"translate(113 113) scale(1.09)"},scene);
  face.append(...dial.children);
  const mark=s("g",{class:"stall-marker"},face);
  const panel=s("g",{class:"stall-readout"},scene);
  const bank=rows.find(r=>r.bank===initial?.bank)?.bank??0;
  chips(row(f.ctrl,"Bank angle"),rows.map(r=>[r.bank,r.bank+"°"]),bank,draw,{label:"Bank angle"});
  const setup="Forward CG limit. Each snapshot catches the airplane slowing to 68 KIAS. The arrow shows lift. The gold triangle is a study aid.";
  if(teaching) f.ctrl.append(h("div",{class:"assumptions"},setup));
  const status=h("span",{class:"sr-only",role:"status","aria-atomic":"true"});
  f.ctrl.append(status);

  function draw(bank){
    const {kias,kcas,why}=rows.find(r=>r.bank===bank);
    const load=1/Math.cos(rad(bank)), gap=needle-kias;
    const result=gap?gap+" kt above the charted stall":"At the charted stall speed";
    mark.innerHTML=studyMark(kias);
    panel.innerHTML=bankView(bank,load)+stallRow(kias,kcas);
    const reading=`${bank}° bank, ${load.toFixed(2)} G. Charted stall at about ${kias} knots indicated or ${kcas} knots calibrated. Needle at ${needle} KIAS.`+
      (teaching?"":" "+result+".");
    scene.setAttribute("aria-label",`The green arc starts at ${airspeedBands.green[0]} KIAS. The gold study marker shows the charted stall speed. ${reading}`);
    status.textContent=reading;
    f.caption("Coordinated · Holding altitude",teaching?"Compare the KIAS values":result);
    f.explain(`<p>${why}</p><p class="assumptions">${teaching?"":setup} <span class="src">172SIM Rev. 5 · Fig 2-2, 5-3 · PHAK 5</span></p>`);
  }
  draw(bank);
  return f;
}
