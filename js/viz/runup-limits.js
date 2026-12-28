// Section 4 of the Cessna 172SPHAUS and 172SPHBUS-04 study handbooks.
// Compare positive drops from a smooth run-up. A zero drop or roughness
// needs investigation separately, as shown in GL2's ignition exercise.
import {frame, chips} from "./base.js?v=0e62e41bda";
import {s} from "../core/util.js?v=0e62e41bda";
import {edge, shadow, steel} from "./drafting.js?v=0e62e41bda";
import {line, path, dot, label, box, group, many, num, dim, ink, gold, blue, green, red} from "./plot.js?v=0e62e41bda";

const both=1800;
const runs=[[1640,1680],[1660,1730],[1650,1700]];
const books={150:"172SPHAUS",175:"172SPHBUS-04"};

export function comparison(index,limit){
  const [right,left]=runs[index];
  const r=both-right,l=both-left,diff=Math.abs(r-l);
  return {right,left,r,l,diff,over:Math.max(0,r-limit,l-limit),gap:Math.max(0,diff-50)};
}

// Each dial is a snapshot of the same tachometer. Expand just the part
// between 1,500 and 1,900 RPM so 40 RPM is visible on a phone.
function tach(x,name,rpm){
  const angle=n=>(n-1700)*.54;
  const ring=dot(0,0,68,"#142132",steel)+dot(0,0,64,shadow,edge,1.3)+
    many(17,i=>{
      const mark=i%4===0,at=angle(1500+i*25);
      return group(line(0,-60,0,mark?-49:-54,mark?ink:steel,mark?2:1),0,0,at);
    })+label(-30,-17,"16",dim,"middle",14)+label(30,-17,"18",dim,"middle",14)+
    label(-33,17,"15",dim,"middle",14)+label(33,17,"19",dim,"middle",14)+
    group(path("M-5 -62L5 -62L0 -54Z",blue,1,blue),0,0,angle(both))+
    group(path("M-2 12L-2 -40L0 -53L2 -40L2 12Z",gold,1,gold),0,0,angle(rpm))+
    dot(0,0,7,"#324962",steel)+dot(0,0,3,gold)+label(0,20,"×100",dim,"middle",12)+
    box(-36,24,72,27,"#172638",edge,4)+label(0,44,num(rpm),ink,"middle",19);
  return label(x,22,name+" only",ink,"middle",16)+group(ring,x,99);
}

function bar(y,name,value,max){
  const at=n=>98+n*.67;
  const over=value>max;
  const color=over?red:green;
  const flag=over?"M330 -5L340 5M330 5L340 -5":"M328 0L333 5L342 -5";
  return label(13,y+5,name,dim,"start",15)+
    line(98,y,at(200),y,edge,7)+line(98,y,at(Math.min(value,max)),y,blue,7)+
    (over?line(at(max),y,at(value),y,red,7):"")+
    line(at(max),y-9,at(max),y+9,ink,2)+
    label(272,y+5,String(value),color,"end",16)+label(320,y+5,"/ "+max,dim,"end",14)+
    group(path(flag,color,2.2),0,y);
}

export function mount(host,{initial}={}){
  const f=frame(host,{cls:"wx-view runup-limits capin",heading:true,corners:{tl:"Magneto check",tr:"BOTH 1,800 RPM"}});
  f.stage.style.aspectRatio="360 / 316";
  const chart=s("svg",{class:"full",role:"img",viewBox:"0 0 360 316"},f.stage);
  let index=Number.isInteger(initial?.run) && runs[initial.run] ? initial.run : 0;
  let limit=initial?.limit===175 ? 175 : 150;
  chips(f.ctrl,Object.entries(books).map(([k])=>[k,k+" RPM limit"]),String(limit),
    v=>{limit=Number(v);draw();},{label:"Handbook limit per side"});
  chips(f.ctrl,[["0","Run A"],["1","Run B"],["2","Run C"]],String(index),
    v=>{index=Number(v);draw();},{label:"Recorded run"});
  function draw(){
    const {right,left,r,l,diff,over,gap}=comparison(index,limit);
    const book=books[limit];
    const title=over?"R exceeds the limit by "+over+" RPM":gap?"Difference exceeds 50 RPM":"Both checks meet these limits";
    chart.innerHTML=tach(91,"R",right)+tach(269,"L",left)+
      box(5,178,350,133,shadow,edge,6)+
      label(13,200,book,blue,"start",15)+label(319,200,"RPM / max",dim,"end",14)+
      line(13,210,347,210,edge)+
      bar(228,"R drop",r,limit)+bar(259,"L drop",l,limit)+bar(290,"Spread",diff,50);
    chart.setAttribute("aria-label",`One tachometer. BOTH 1,800 RPM. On R, ${num(right)}, a drop of ${r}. On L, ${num(left)}, a drop of ${l}. The drops differ by ${diff} RPM. ${book} allows ${limit} per side and a difference of 50. ${title}.`);
    f.caption("Run "+["A","B","C"][index]+" · "+book,title);
    const why=index===0
      ?`The drops differ by ${diff} RPM. The ${r} RPM drop on R is ${over?"10 above":"15 below"} this handbook’s limit. Switch handbooks and keep the same readings.`
      :gap?`Each side is within ${limit} RPM. The difference of ${r} − ${l} = ${diff} RPM is too large in both handbooks. Resolve the discrepancy before flight.`
          :`The difference is exactly 50 RPM. Both handbooks allow that. Compare the two readings directly for a shortcut. ${num(left)} − ${num(right)} = ${diff}.`;
    f.explain(`<p>${why}</p><p class="assumptions">Two readings from one tachometer, with a return to BOTH between checks. Blue pointers mark 1,800 RPM. Use your airplane’s POH. Investigate roughness or no drop. <span class="src">POH 4</span></p>`);
  }
  draw();
  return f;
}
