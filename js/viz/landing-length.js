// A fictional airport, following the geometry in AIM 4-3-6(d).
// Scale the longitudinal distances. Exaggerate the markings and width.
// Keep the calculation limits OFF the actual runway (AIM 4-3-6d4).
import {frame, chips} from "./base.js?v=f818a7bc6f";
import {s} from "../core/util.js?v=f818a7bc6f";
import {edge, shadow, steel, halo, overhead} from "./drafting.js?v=f818a7bc6f";
import {line, path, box, label, arrow, grid, many, num, ink, dim, blue, gold, red, green} from "./plot.js?v=f818a7bc6f";
import {paintNumber} from "./number-paint.js?v=f818a7bc6f";

const length=3600;
const rows=[
  {end:9,start:500,tora:3600,toda:3600,asda:3400,lda:2900},
  {end:27,start:0,tora:3600,toda:3600,asda:3600,lda:3600}
];

export function landingLength(end,plan){
  const row=rows.find(r=>r.end===end);
  return {...row,plan,margin:row.lda-plan,pavement:length-row.start};
}

const left=40,right=320,scale=(right-left)/length;
const displaced=left+rows[0].start*scale;
const threshold=(x,d)=>line(x,52,x,100,ink,2.5)+
  many(6,i=>line(x+3*d,58+i*6+(i>=3?6:0),x+d*13,58+i*6+(i>=3?6:0),ink,3.3));
const surface=grid(0,0,360,218,18,11)+
  box(left,52,right-left,48,"#2b3749",steel,0)+
  line(left,54,right,54,ink,1.2)+line(left,98,right,98,ink,1.2)+
  many(15,i=>halo(left+i*20,49,6,ink)+halo(left+i*20,103,6,ink))+
  line(133,76,272,76,ink,1.6,"12 13")+
  threshold(displaced,1)+threshold(right,-1)+
  paintNumber("9",100,76,90,.42,ink)+paintNumber("27",298,76,-90,.42,ink)+
  path(`M44 76H62M57 72L63 76 57 80`,ink,1.8)+
  many(3,i=>path(`M68 ${57+i*15}l6 4 -6 4`,ink,1.7))+
  line(left,26,right,26,steel,1)+
  line(left,21,left,45,steel)+line(right,21,right,45,steel)+
  box(127,11,106,29,shadow,"none",0)+label(180,31,"3,600 ft",ink,"middle",17);

function table(end){
  const x=[31,98,171,244,318],keys=["end","tora","toda","asda","lda"];
  const ty=end===9?269:299;
  return box(5,218,350,107,shadow,edge,6)+
    ["RWY","TORA","TODA","ASDA","LDA"].map((text,i)=>label(x[i],241,text,i===4?blue:dim)).join("")+
    line(11,250,349,250,edge)+
    box(11,ty-15,338,30,"#152a40","none",4)+
    box(285,ty-15,64,30,"#163752",blue,4)+
    rows.map((row,k)=>keys.map((key,i)=>label(x[i],275+30*k,num(row[key]),
      row.end===end?(i===4?blue:i===0?gold:ink):dim,"middle",i===0?17:15)).join("")).join("");
}

function draw(info){
  const {end,start,lda,plan,margin}=info;
  const east=end===9,dir=east?1:-1;
  const from=east?left+start*scale:right,to=from+dir*lda*scale,aim=from+dir*plan*scale;
  const color=margin>=0?green:red;
  return surface+
    overhead(east?19:341,76,36,dir*90)+
    line(from,105,from,204,steel,1.3,"4 3")+
    line(to,147,to,204,blue,1.3,"4 3")+
    label((from+to)/2,130,`LDA  ${num(lda)} ft`,blue,"middle",16)+
    line(from,136,from,150,blue,2)+arrow(from,143,to,143,blue,2.3,7)+
    label((from+aim)/2,176,`Plan  ${num(plan)} ft`,gold,"middle",16)+
    line(from,183,from,198,gold,2)+arrow(from,190,aim,190,gold,2.3,7)+
    box(Math.min(to,aim),180,Math.abs(to-aim),20,color+"38",color,1)+
    table(end);
}

export function mount(host){
  const f=frame(host,{cls:"wx-view landing-length capin",heading:true,corners:{tl:"Declared distances",tr:"Example · ft"}});
  f.stage.style.aspectRatio="360 / 330";
  const chart=s("svg",{class:"full",role:"img",viewBox:"0 0 360 330"},f.stage);
  let end=9,plan=3000;
  chips(f.ctrl,[["9","Runway 9"],["27","Runway 27"]],"9",
    k=>{end=+k;refresh();},{label:"Landing direction"});
  chips(f.ctrl,[["3000","3,000 ft"],["2600","2,600 ft"]],"3000",
    k=>{plan=+k;refresh();},{label:"Required length including your margin"});
  function refresh(){
    const info=landingLength(end,plan);
    const {margin,lda,pavement}=info;
    const left=margin>0?`${num(margin)} ft beyond your plan`:`${num(-margin)} ft short of your plan`;
    chart.innerHTML=draw(info);
    chart.setAttribute("aria-label",`3,600 ft runway. Landing on Runway ${end}, ${num(pavement)} ft of pavement from the threshold. Landing distance available ${num(lda)} ft. Your plan requires ${num(plan)} ft including margin. ${left}.${rows.map(row=>` Runway ${row.end} in feet. TORA ${row.tora}, TODA ${row.toda}, ASDA ${row.asda}, LDA ${row.lda}.`).join("")}`);
    f.caption("Landing · Runway "+end,left);
    const reason=end===9?
      "The landing threshold is displaced 500 ft. That leaves 3,100 ft of pavement beyond the threshold, but the published landing distance available (LDA) is only 2,900 ft. The last 200 ft don’t count in this calculation.":
      "From this end the published landing distance available (LDA) includes all 3,600 ft. You can roll out over the white arrows at the far end. Recheck wind and obstacles before changing direction.";
    const expanded=f.explainEl.querySelector("details")?.open;
    f.explain(`<p>${reason}</p><p class="assumptions">The gold line includes your margin. The blue line gives the planning limit for this example. You won’t see that line painted on the runway. <span class="src">AIM 4-3-6</span></p>
      <details${expanded?" open":""}><summary>What do the other columns mean?</summary>
      <p><strong>TORA</strong> is takeoff run available for the ground roll. <strong>TODA</strong> is takeoff distance available. It can include a clearway if the rules and aircraft data allow you to count it.</p>
      <p><strong>ASDA</strong> is accelerate-stop distance available for a rejected takeoff. It can include a stopway. For a landing calculation, stay in the <strong>LDA</strong> column.</p></details>`);
  }
  refresh();
  return f;
}
