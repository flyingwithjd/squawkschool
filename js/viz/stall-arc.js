// C172S POH Fig 5-3. Flaps up at the forward CG limit. Only calibrated
// speeds are shown: editions agree on KCAS and differ on KIAS at 60°.
// Compare the same speed in separate snapshots. A power-off
// airplane cannot sustain both speed and altitude.
import {frame, row, chips} from "./base.js?v=c2f8d58401";
import {h, s} from "../core/util.js?v=c2f8d58401";
import {tailView, edge, shadow, bearing, steel} from "./drafting.js?v=c2f8d58401";
import {line, path, group, label, box, rad, arrow, dim, ink, gold, blue, dot, red} from "./plot.js?v=c2f8d58401";

const speed=75;
const rows=[
  {bank:0, kcas:53, why:"With wings level, lift balances weight. This stall is 53 KCAS. On the cockpit dial the same stall reads about 48 KIAS, where the green arc starts."},
  {bank:30,kcas:57, why:"Some lift now turns the airplane. To hold altitude at the same speed the wing needs a higher angle of attack."},
  {bank:45,kcas:63, why:"Only about 71% of the lift points up. It takes more lift to hold altitude, so the wing is closer to its critical angle of attack."},
  {bank:60,kcas:75, why:"Only half the lift points up. Holding altitude takes twice the airplane’s weight in lift, so stall speed rises about 41%. The wing can reach its critical angle of attack well inside the green arc."}
];

// Calibrated scale: 40 KCAS at −120°, 90 KCAS at +120°.
const angleOf=v=>(v-65)*4.8;
const arc=(a,b,r)=>`M${bearing(0,0,angleOf(a),r)}A${r} ${r} 0 ${angleOf(b)-angleOf(a)>180?1:0} 1 ${bearing(0,0,angleOf(b),r)}`;
const marker=path("M-6 -7H6L0 7Z",shadow,1.4,gold);

function scale(){
  let art=dot(0,0,104,"#0f1a28",edge,1.5)+path(arc(40,90,84),edge,6);
  for(let v=40;v<=90;v+=5){
    const major=v%10===0;
    art+=line(...bearing(0,0,angleOf(v),major?72:77),...bearing(0,0,angleOf(v),84),major?ink:steel,major?2:1.2);
    if(major){const [x,y]=bearing(0,0,angleOf(v),57);art+=label(x,y+5,String(v),ink,"middle",15);}
  }
  return art+label(0,52,"KCAS",dim,"middle",15)+
    `<g data-pointer="speed" transform="rotate(${angleOf(speed)})">${path("M-3 10L-3 -60L0 -78L3 -60L3 10Z",blue,1,blue)}</g>`+dot(0,0,7,"#324962",steel);
}
function studyMark(v){
  return path(arc(40,v,84),red,6)+(v<speed?path(arc(v,speed,84),gold,4):"")+
    group(marker,...bearing(0,0,angleOf(v),95),angleOf(v));
}

function bankView(bank,load){
  const x=264,y=79,tip=bearing(x,y,bank,25*load);
  return label(269,26,bank+"° bank",ink,"middle",16)+
    line(228,y,311,y,edge,1.2,"4 4")+
    (bank?line(x,y-25,...tip,dim,1.2,"3 3")+line(x,y,x,y-25,dim,1.2,"3 3"):"")+
    tailView(x,y,bank,.25)+arrow(x,y,...tip,blue,2.4,6)+
    label(271,136,"Load factor",dim,"middle",14)+label(269,161,load.toFixed(2)+" G",blue,"middle",19)+
    line(232,171,306,171,edge)+label(269,190,"Airspeed",dim)+label(269,215,speed+" KCAS",ink,"middle",17);
}

function stallRow(kcas){
  return box(6,225,308,43,shadow,edge,6)+
    group(marker,21,247,180)+label(33,252,"Stall speed",gold,"start",15)+
    label(301,253,kcas+" KCAS",gold,"end",17);
}

export function mount(host,{initial,teaching=false}={}){
  const f=frame(host,{cls:"wx-view stall-arc capin",heading:true,corners:{tl:"172S · 2,550 lb",tr:"Flaps up · Power off"}});
  f.stage.style.aspectRatio="320 / 275";
  const scene=s("svg",{viewBox:"0 0 320 275",class:"full",role:"img"},f.stage);
  const face=s("g",{transform:"translate(110 113) scale(.97)"},scene);
  const dial=s("g",{class:"dial-arcs"},face);
  dial.innerHTML=scale();
  const mark=s("g",{class:"stall-marker"});
  dial.querySelector("[data-pointer]").before(mark);
  const panel=s("g",{class:"stall-readout"},scene);
  const bank=rows.find(r=>r.bank===initial?.bank)?.bank??0;
  chips(row(f.ctrl,"Bank angle"),rows.map(r=>[r.bank,r.bank+"°"]),bank,draw,{label:"Bank angle"});
  const setup="Forward CG limit. Each snapshot catches the airplane at 75 knots calibrated. The blue arrow shows lift. The gold triangle is a study aid. For the cockpit reading, use the indicated column in your own handbook.";
  if(teaching) f.ctrl.append(h("div",{class:"assumptions"},setup));
  const status=h("span",{class:"sr-only",role:"status","aria-atomic":"true"});
  f.ctrl.append(status);

  function draw(bank){
    const {kcas,why}=rows.find(r=>r.bank===bank);
    const load=1/Math.cos(rad(bank)), gap=speed-kcas;
    const result=gap?gap+" kt above the charted stall":"At the charted stall speed";
    mark.innerHTML=studyMark(kcas);
    panel.innerHTML=bankView(bank,load)+stallRow(kcas);
    const reading=`${bank}° bank, ${load.toFixed(2)} G. Charted stall at ${kcas} knots calibrated. Flying at ${speed} KCAS.`+
      (teaching?"":" "+result+".");
    scene.setAttribute("aria-label",`Calibrated airspeed scale. The gold study marker shows the charted stall speed. ${reading}`);
    status.textContent=reading;
    f.caption("Coordinated · Holding altitude",teaching?"Compare the KCAS values":result);
    f.explain(`<p>${why}</p><p class="assumptions">${teaching?"":setup} <span class="src">C172S POH Fig 5-3 · PHAK 5</span></p>`);
  }
  draw(bank);
  return f;
}
