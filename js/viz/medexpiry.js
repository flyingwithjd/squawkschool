// Standard third-class duration for private privileges, 14 CFR 61.23(d).
// Count civil months. The last day includes the entire day, even in the
// last minute before midnight. A limitation on a certificate can be earlier.
import {chips} from "./base.js?v=4b124b0b31";
import {inputField} from "./input-state.js?v=4b124b0b31";
import {weatherWindow} from "./weather-window.js?v=4b124b0b31";
import {h} from "../core/util.js?v=4b124b0b31";
import {box,path,line,label,many,dot,dim,ink,blue,gold} from "./plot.js?v=4b124b0b31";
import {edge,metal,steel,shadow} from "./drafting.js?v=4b124b0b31";

const months="January February March April May June July August September October November December".split(" ");
export function duration(year,month,older,now=new Date()){
  const count=older?24:60,end=year+count/12;
  const first=new Date(Date.UTC(end,month,1)).getUTCDay(),last=new Date(Date.UTC(end,month+1,0)).getUTCDate();
  const passed=now.getFullYear()*12+now.getMonth()>end*12+month;
  return {year,month,end,first,last,count,passed,through:months[month]+" "+last+", "+end};
}
function calendar({year,month,end,first,last,count}){
  const day=(index)=>[177+(index%7)*24,80+Math.floor(index/7)*21];
  const binding=x=>dot(x,22,4,shadow,edge)+box(x-2,6,4,18,steel,metal,2);
  return box(156,17,194,185,"#0c1824",edge,7)+box(153,13,194,185,"#142437",steel,7)+
    path("M154 49H346M154 64H346",edge,.9)+many(5,i=>binding(173+i*39))+
    label(250,42,months[month]+" "+end,ink,"middle",15)+
    many(7,i=>label(177+i*24,61,"SMTWTFS"[i],dim,"middle",13))+
    many(last,i=>{
      const [x,y]=day(first+i),until=i===last-1;
      return (until?box(x-11,y-15,22,20,"#634320",gold,4):"")+
        label(x,y,i+1,until?gold:ink,"middle",14);
    })+
    label(13,25,"Exam date",dim,"start",14)+label(13,48,months[month].slice(0,3)+" 10, "+year,blue,"start",16)+
    line(13,62,138,62,edge,1)+label(13,82,"Months after",dim,"start",14)+
    many(5,i=>{
      const y=98+21*i,on=12*(i+1)<=count;
      return many(12,j=>box(13+j*8,y-7,6,11,on?"#346180":shadow,on?blue:edge,1))+
        label(136,y+4,12*(i+1),on?ink:dim,"end",14);
    })+
    box(0,212,360,39,shadow,edge,0)+label(14,237,"Last day",dim,"start",15)+
    label(346,237,months[month]+" "+last+", "+end,gold,"end",17);
}
function select(parent,what,choices,start,render){
  const el=h("select",{class:"viz-input","aria-label":what});
  for(const [value,text] of choices)el.append(h("option",{value},text));
  el.value=start;
  el.addEventListener("change",render);
  inputField(el,()=>el.value,v=>{el.value=v;render();});
  parent.append(el);
  return el;
}
export function mount(host,{initial={}}={}){
  const {F,draw}=weatherWindow(host,"med-calendar","Third-class exam",251,"§ 61.23(d)");
  const today=new Date(),yr=today.getFullYear();
  const row=h("div",{class:"exam-row"});
  F.ctrl.append(row);
  const m=select(row,"Exam month",months.map((v,i)=>[i,v]),initial.month??today.getMonth(),render);
  // Keep the date in a study question selectable after it ages out of
  // the usual seven-year range. Other examples can still use the device date.
  const years=Array.from({length:7},(_,i)=>yr-i);
  if(initial.year && !years.includes(initial.year))years.push(initial.year);
  const y=select(row,"Exam year",years.map(n=>[n,n]),initial.year??yr-1,render);
  const age=chips(F.ctrl,[["u","Under 40"],["o","40 or older"]],initial.older?"o":"u",render,{label:"Age at the exam"});
  function render(){
    const older=age.value==="o",month=+m.value,year=+y.value;
    const r=duration(year,month,older);
    const exam=months[month]+" 10, "+year;
    const explain=(older?"At age 40 or older":"Under age 40")+" on "+exam+", count "+r.count+" calendar months after the exam month. The entire last month counts. A later birthday doesn’t change this.";
    draw(calendar(r),explain+" Last day for ordinary private privileges is "+r.through+".",
      (r.passed?"Period ended ":"Through ")+r.through,explain,
      "Assume no shorter limit. Check the certificate for restrictions and assess your fitness on the day you fly.");
  }
  render();
  return F;
}
