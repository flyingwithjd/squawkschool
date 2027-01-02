// PHAK 8. Each snapshot is relative to the same blockage point. Selecting
// another failure never moves the aircraft or traps a new reference pressure.
import { frame, chips, row } from "./base.js?v=c2f8d58401";
import { h, s } from "../core/util.js?v=c2f8d58401";
import { dialOverlay } from "./dial-zoom.js?v=c2f8d58401";
import { asi, alt, vsi } from "./round-gauges.js?v=c2f8d58401";
import { blue, gold, dim, green, bg, box, dot, line, path, label, grid, arrow, side } from "./plot.js?v=c2f8d58401";
import { metal, steel } from "./drafting.js?v=c2f8d58401";

const faults=[
  ["ok","Normal"],["static","Static blocked"],["pitot","Inlet blocked"],
  ["pitotdrain","Inlet + drain"],["alt","Cabin static"]
];
const flight=[
  ["level","Level",4500,0,100,36],
  ["climb","Climb",4700,500,100,133],
  ["return","Back down",4600,-500,100,216],
  ["descend","Below",4300,-500,100,317],
  ["slow","Slow down",4500,0,75,36]
];
const fmt=(n,unit)=>(unit==="fpm"&&n>0?"+":"")+n.toLocaleString("en-US")+" "+unit;
// Standard troposphere, pressure in inHg. Low-speed, incompressible ASI
// calibrated at sea-level density. Cabin offset is illustrative only.
// VSI readings are steady segment rates, after instrument lag has settled.
import { pressure, height } from "./isa.js?v=c2f8d58401";
const impact=kt=>.5*1.225*(kt*1852/3600)**2/3386.39;
const start=pressure(4500);
export function readings(fault,position){
  const [,,feet,fpm,kt]=flight.find(f=>f[0]===position);
  const ambient=pressure(feet);
  const total=fault==="pitot"?ambient:fault==="pitotdrain"?start+impact(100):ambient+impact(kt);
  const reference=fault==="static"?start:fault==="alt"?ambient-.03:ambient;
  const knots=Math.round(Math.sqrt(Math.max(0,total-reference)/impact(1)));
  return {shown:[knots,Math.round(height(reference)/10)*10,fault==="static"?0:fpm],normal:[kt,feet,fpm]};
}

const overview=(step,fault)=>{
  const [,,ft,fpm,kt,x]=step;
  const y=30-(ft-4500)*.08;
  const caption=fault==="ok"?"Start":fault==="alt"?"Switch":"Blocked";
  // The reference and the indicated value share a column for every dial.
  return grid(8,4,344,54,14,3)+
    line(10,30,350,30,steel,1.4,"4 4")+
    path("M10 30H36L133 14Q151 11 169 12L216 22 317 46",blue,2)+
    line(36,33,36,39,steel,1)+dot(36,30,3.2,gold)+
    label(16,52,caption+" · 4,500 ft",dim,"start",13)+
    side(x,y,fpm/60,.62)+
    [kt,ft,fpm].map((value,i)=>{
      const x=60+i*120;
      return label(x,75,titles[i].toUpperCase(),dim,"middle",12.5)+
        label(x,96,fmt(value,units[i]),blue,"middle",16);
    }).join("")+
    line(120,66,120,99,steel,1)+line(240,66,240,99,steel,1);
};
const titles=["Airspeed","Altitude","Vert speed"],units=["kt","ft","fpm"];
function compare(i,shown,normal) {
  if(shown===normal)return "Matches";
  if(i===2)return "Reads zero";
  return fmt(Math.abs(shown-normal),units[i])+(shown<normal?" low":" high");
}
function pipes(mode){
  const inlet=mode==="pitot"||mode==="pitotdrain",drain=mode==="pitotdrain";
  const trapped=mode==="static",cabin=mode==="alt";
  const pit=inlet?gold:blue,stat=trapped?gold:green;
  const plug=(x,y)=>dot(x,y,8,"#402a17",gold)+path(`M${x-3} ${y-3}l6 6m-6 0l6-6`,gold,2);
  return grid(9,6,342,98,15,4)+
    // The static manifold branches to the ASI case, altimeter and VSI.
    path("M77 0V30H300V0M180 0V30",stat,2.3)+
    dot(180,30,3.1,stat)+dot(300,30,3.1,stat)+
    path("M300 30V56H319",cabin?steel:stat,2.4)+
    // Flush port, including four screw heads and skin seam.
    box(319,39,29,34,"#263b52",steel,4)+
    [325,342].map(x=>dot(x,45,1.6,metal)+dot(x,67,1.6,metal)).join("")+
    dot(333,56,6,metal,steel)+dot(333,56,3,bg)+
    (trapped||cabin?plug(333,56):"")+
    (cabin?path("M252 30V55H234",green,2.3)+arrow(220,55,236,55,green,1.5,5)+dot(252,30,3,green):"")+
    label(347,94,cabin?"Cabin static":trapped?"Static blocked":"Static port",stat,"end",14)+
    // A tube in section. The inlet and drain can obstruct independently.
    path("M44 0V42",pit,2.3)+
    path("M36 37H52V48H97V64H30V53H36Z",metal,1.4,"#2c4259")+
    path("M44 38V56H96M66 56V68",pit,3.3)+
    line(36,42,52,42,steel,1)+
    (inlet?plug(96,56):arrow(127,56,103,56,blue,1.8,7))+
    (drain?plug(66,67):dot(66,71,2.5,pit))+
    label(15,94,drain?"Both blocked":inlet?"Drain open":"Pitot inlet",pit,"start",14);
}
function explain(mode,position,normal){
  const [kt,ft]=normal;
  if(mode==="pitot")return ["Inlet blocked · drain open","Airspeed falls to zero","Pressure in the pitot line bleeds away through the open drain. The two sides of the airspeed diaphragm now feel about the same pressure. Altitude and vertical speed still use outside static pressure."];
  if(mode==="pitotdrain")return ["Inlet and drain blocked",
    position==="slow"?"Still showing 100 kt":ft===4500?"A believable first reading":"Airspeed follows altitude",
    "Total pressure is trapped. "+(ft===4500?"At the same altitude, even a real speed change can go unnoticed. Compare <b>Slow down</b> with <b>Climb</b>.":(ft>4500?"Lower static pressure opens the diaphragm farther.":"Higher static pressure squeezes the diaphragm.")+" The needle moves with altitude even while the reference airspeed holds steady.")];
  if(mode==="static")return ["Static port blocked",
    ft===4500?"The fault can hide in level flight":position==="return"?"Descending, still reading low":ft>4500?"Airspeed reads low":"Airspeed reads high",
    ft===4500?"Static pressure is trapped at the value for 4,500 ft. At that altitude a speed change still moves the needle correctly. Try <b>Climb</b>, <b>Back down</b>, then <b>Below</b>.":
      "The altimeter stays at 4,500 ft and the VSI settles at zero. "+(ft>4500?"You are still above the blockage. The case holds more pressure than the outside air, so the indicated speed is too low.":"Below the blockage the case pressure is too low. A larger pressure difference gives a falsely high speed.")];
  if(mode==="alt")return ["Alternate source · example","Cabin pressure is slightly lower","Here the instruments see a lower static pressure. The altimeter and airspeed read a little high. The VSI can briefly show a climb when you switch. These snapshots show settled readings. Check your POH for actual corrections."];
  return ["Normal · steady readings",`${fmt(kt,"kt")} with both sources clear`,"Trace the blue pitot line to the airspeed indicator. The green static line reaches all three instruments. Select a fault, predict the first reading to change and try a different point on the flight path."];
}

export function mount(host,{draft={},focus,initial}={}){
  const f=frame(host,{cls:"px pitot-lesson capin",heading:true,corners:{tl:"Flight path · reference",tr:"PHAK 8"}});
  const route=s("svg",{class:"ps-profile",viewBox:"0 0 360 105","aria-hidden":"true"},f.stage);
  const panel=h("div",{class:"ps-gauges"});
  f.stage.append(panel);
  const tube=s("svg",{class:"ps-lines",viewBox:"0 0 360 106","aria-hidden":"true"},f.stage);
  const read=h("output",{class:"sr-only"});
  f.stage.append(read);
  const zoom=dialOverlay(f,draft);
  let fault=draft.fault||initial?.fault||faults.find(([k])=>k===focus)?.[0]||"ok",position=draft.position||initial?.position||"level";
  chips(row(f.ctrl,"Source"),faults,fault,v=>{fault=v;update();},{label:"Source"});
  chips(row(f.ctrl,"Flight"),flight.map(([key,name])=>[key,name]),position,v=>{position=v;update();},{label:"Flight point"});
  function update(){
    const step=flight.find(f=>f[0]===position),{shown,normal}=readings(fault,position);
    const gauges=[asi(shown[0]),alt(shown[1],"29.92"),vsi(shown[2])];
    route.innerHTML=overview(step,fault);
    panel.replaceChildren(...gauges.map((g,i)=>{
      const feedback=compare(i,shown[i],normal[i]);
      const cell=h("div",{class:"ps-gauge"+(shown[i]!==normal[i]?" ps-error":"")},g,h("strong",{},fmt(shown[i],units[i])),h("span",{},feedback));
      cell.dataset.indicated=shown[i];
      return cell;
    }));
    zoom.set(gauges.map((face,i)=>({key:units[i],name:["Airspeed","Altimeter","Vertical speed"][i],cell:panel.children[i],face,
      reading:fmt(shown[i],units[i]),warn:shown[i]!==normal[i],
      note:shown[i]===normal[i]?"Matches reference":compare(i,shown[i],normal[i])+" · reference "+fmt(normal[i],units[i])})));
    tube.innerHTML=pipes(fault);
    read.textContent=normal.map((v,i)=>titles[i]+" reference "+fmt(v,units[i])+", indicated "+fmt(shown[i],units[i])+", "+compare(i,shown[i],v)).join(". ");
    const [tag,title,detail]=explain(fault,position,normal);
    f.caption(tag,title);
    f.explain(detail);
  }
  update();
  f.on(()=>Object.assign(draft,{fault,position}));
  return {destroy:()=>f.destroy()};
}
