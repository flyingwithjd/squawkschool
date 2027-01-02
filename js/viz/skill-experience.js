// §61.109(a) logbook audit. One flight can fill several rows at once.
import {choice,trial,label,box,line,dot,arrow,ink,dim,muted,fine,gold,blue,green,red,bg} from "./plot.js?v=026efb1c50";

const rows=[["Total",40],["Dual",20],["Dual XC",3],["Night",3],["Instrument",3],["Test prep",3],["Solo",10],["Solo XC",5]];
// Example logbooks. "prep" is test preparation flown inside the 2-calendar-month window.
const books=[
  {h:[41,32,3.5,2,3,3,9,3.5],long:false,note:"The total looks finished, but night, solo and solo cross-country time are short."},
  {h:[52,38,4,3.2,3.4,1,14,6],long:true,note:"Two of the three test-prep hours were flown four months before the test, so they no longer count."},
  {h:[38,28,3,3,3,3,10,5.5],long:true,note:"Every category is complete. Only the 40-hour total is short, and any flight time fills it."},
];
// [label, hours, rows credited, completes long XC, description]
const flights=[
  ["None",0,[],false,""],
  ["Night dual",1.5,[0,1,2,3],false,"A 1.5-hour night cross-country with your instructor counts toward total, dual, dual cross-country and night."],
  ["Long solo",2,[0,6,7],true,"A 2-hour, 160 NM solo cross-country counts toward total, solo and solo cross-country, and completes the long cross-country."],
  ["Test prep",2,[0,1,5],false,"Two hours of test preparation with your instructor this month count toward total, dual and test prep."],
];
const f1=v=>Number.isInteger(v)?String(v):v.toFixed(1);

function chart(h,add,long,longNew,reveal=true){
  let s=label(12,20,"Requirement",dim,"start",13)+label(348,20,"Hours",dim,"end",13);
  rows.forEach(([name,need],i)=>{
    const y=30+i*26,x=118,w=150,base=h[i],now=base+add[i],ok=now>=need;
    const sc=v=>Math.min(v/need,1)*w;
    s+=label(12,y+14,name,ink,"start",13)+box(x,y+4,w,12,fine,"none",3)+
      box(x,y+4,sc(base),12,reveal?(ok?green:blue):blue,"none",3)+
      (add[i]&&sc(now)>sc(base)?box(x+sc(base),y+4,sc(now)-sc(base),12,gold,"none",2):"")+
      label(348,y+15,f1(now)+"/"+need,reveal?(ok?green:red):ink,"end",13);
  });
  const y=30+8*26;
  s+=line(12,y+1,348,y+1,fine)+label(12,y+20,"Long solo XC",ink,"start",13)+
    label(348,y+20,long?"Done":"Missing",reveal?(longNew?gold:long?green:red):ink,"end",13);
  return s;
}
const zero=rows.map(()=>0);

function route(pts,legs,stops){
  // pts in NM from home, drawn to fit.
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const k=Math.min(200/(Math.max(...xs)-Math.min(...xs)||1),150/(Math.max(...ys)-Math.min(...ys)||1));
  const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
  const P=pts.map(([x,y])=>[180+(x-cx)*k,135-(y-cy)*k]);
  const mx=P.reduce((a,p)=>a+p[0],0)/P.length,my=P.reduce((a,p)=>a+p[1],0)/P.length;
  let s="";
  P.forEach((p,i)=>{
    const q=P[(i+1)%P.length],dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy);
    s+=arrow(p[0]+dx/L*10,p[1]+dy/L*10,q[0]-dx/L*12,q[1]-dy/L*12,blue,2);
    let nx=-dy/L,ny=dx/L;const m=[(p[0]+q[0])/2,(p[1]+q[1])/2];
    if((m[0]-mx)*nx+(m[1]-my)*ny<0){nx=-nx;ny=-ny;}
    s+=label(m[0]+nx*30,m[1]+ny*16+5,legs[i]+" NM",gold,"middle",13);
  });
  P.forEach((p,i)=>{
    s+=dot(p[0],p[1],7,stops[i]?ink:bg,ink,2);
    const below=p[1]>my;
    s+=label(p[0],p[1]+(below?24:-14),i?String.fromCharCode(65+i):"Home",ink,"middle",13);
  });
  return s+dot(20,262,6,ink,ink,2)+label(32,267,"Full stop",dim,"start",13)+dot(160,262,6,bg,ink,2)+label(172,267,"Touch-and-go",dim,"start",13);
}
const tri=(a,b,c)=>{ // home->B=a, B->C=b, C->home=c
  const x=(a*a+c*c-b*b)/(2*c),y=Math.sqrt(a*a-x*x);
  return [[0,0],[x,y],[c,0]];
};
const R=(a,b,c,stops)=>route(tri(a,b,c),[a,b,c],stops);
const card=(lines)=>box(14,40,332,40+lines.length*34,"#13202f",muted,8)+lines.map((t,i)=>label(30,82+i*34,t,i?ink:gold,"start",14)).join("");

const cases=[
  ()=>trial(R(70,45,50,[1,1,1]),"Triangle route: 70, 45 and 50 NM with full stops at all three airports.","Does this solo route meet the long cross-country requirement?",
    "It meets all three tests","It totals 165 NM, has full stops at three points, and one leg is more than 50 NM.",
    ["It needs a third stop away from home","The full stop back at home counts as one of the three points."],
    ["Every leg must exceed 50 NM","Only one segment has to be more than 50 NM."]),
  ()=>trial(R(60,55,55,[1,0,1]),"Triangle route: 60, 55 and 55 NM. Touch-and-go at B, full stops at C and home.","The student made a touch-and-go at the first stop. What is wrong with this long cross-country?",
    "It has full stops at only two points","The rule requires full-stop landings at three points.",
    ["The total distance is too short","60 + 55 + 55 = 170 NM, which is enough."],
    ["No leg is long enough","Each leg here is more than 50 NM."]),
  ()=>trial(R(48,48,48,[1,1,1]),"Triangle route with three 48 NM legs and full stops everywhere.","What keeps this solo route from qualifying as the long cross-country?",
    "Too short overall, and no leg over 50 NM","144 NM is under 150, and no segment is more than 50 NM.",
    ["Only the total distance","Even at 150 NM, one segment must be more than 50 NM."],
    ["Nothing, since it has three full stops","Three full stops satisfy only one of the three tests."]),
  ()=>trial(chart([46,37,4,3.5,3,3,9,6],zero,true,false,false),"Logbook: 46 total, 37 dual, 9 solo, 6 solo cross-country, all other rows met.","How much more solo time does this applicant need?",
    "1 hour of any solo flight","Solo time is 9 of 10 hours. The 5 solo cross-country hours are already met.",
    ["None, because total time exceeds 40","Each category has its own minimum."],
    ["1 more hour of solo cross-country","The cross-country share is complete, so local solo time works."]),
  ()=>trial(card(["Test prep with instructor","March: 2.0 hours","June: 1.5 hours","Practical test: July"]),"Two hours of test prep in March and 1.5 in June, for a July test.","How much more test preparation does this applicant need?",
    "1.5 hours","For a July test only May, June and July count, so the March hours are out.",
    ["None, 3.5 hours are logged","The March hours fall outside the preceding 2 calendar months."],
    ["3 hours","The 1.5 hours flown in June still count."]),
  ()=>trial(card(["Night training: 3.2 hours","Night XC: 120 NM total","8 full-stop night landings","4 night touch-and-goes"]),"3.2 night hours, a 120 NM night cross-country, 8 full stops and 4 touch-and-goes.","What is missing from this night training?",
    "2 more full-stop takeoffs and landings","You need 10 takeoffs and 10 full-stop landings at night.",
    ["Nothing, 12 landings are logged","Touch-and-go landings don’t count toward the 10."],
    ["A longer night cross-country","120 NM is already over the 100 NM required."]),
];

export default {
  name:"Logbook progress check",height:280,
  source:"14 CFR 61.109(a) · Example logbooks. XC means cross-country. Other items assumed complete.",
  controls:[choice("b","Example logbook",["Log A","Log B","Log C"]),choice("f","Add a flight",flights.map(f=>f[0]))],
  scene({b,f}){
    const B=books[b],[,hrs,idx,isLong,what]=flights[f];
    const add=rows.map((_,i)=>idx.includes(i)?hrs:0);
    const long=B.long||isLong;
    const gaps=rows.map(([n,need],i)=>[n,+(need-B.h[i]-add[i]).toFixed(1)]).filter(g=>g[1]>0);
    const count=gaps.length+(long?0:1);
    const list=[...gaps.map(([n,g])=>`${f1(g)} h ${n.toLowerCase()}`),...(long?[]:["the long solo cross-country"])].join(", ");
    const desc=rows.map(([n,need],i)=>`${n} ${f1(B.h[i]+add[i])} of ${need} hours`).join(", ")+`. Long solo cross-country ${long?"done":"missing"}.`;
    return {art:chart(B.h,add,long,!B.long&&isLong),desc,
      title:count?`${count} requirement${count>1?"s":""} still open`:"All experience requirements met",
      why:(f?what+" ":"")+(count?`Still needed: ${list}.`:"This logbook meets §61.109(a).")+(f?"":" "+B.note)};
  },
  check:n=>cases[n%cases.length](),
};
