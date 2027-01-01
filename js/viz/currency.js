// Count civil dates, independent of local daylight saving time changes.
import {slider,chips} from "./base.js?v=9342e66129";
import {weatherWindow} from "./weather-window.js?v=9342e66129";
import {label,box,line,dot,many,grid,ink,gold,blue,green,red,dim} from "./plot.js?v=9342e66129";
import {aircraft,halo,edge,shadow,metal,ridges} from "./drafting.js?v=9342e66129";

const day=86400000;
const date=t=>new Date(t).toLocaleDateString("en-US",{timeZone:"UTC",year:"numeric",month:"short",day:"numeric"});
const modeNames={fr:"Review",pax:"Passengers",addr:"Address"};
const entries=[
  ["day","Day\nTouch & go","Three daytime takeoffs and touch-and-go landings."],
  ["night","Night\nTouch & go","Three takeoffs and touch-and-go landings in the night passenger window."],
  ["stop","Night\nFull stops","Three takeoffs and three full-stop landings in the night passenger window."]
];

export function checkLog(today,mode,age,entry="day",night=false){
  const y=today.getFullYear(), m=today.getMonth(), d=today.getDate();
  const trip=Date.UTC(y,m,d), review=mode==="fr", moved=mode==="addr";
  const start=review?Date.UTC(y,m-age,Math.min(10,d)):trip-age*day;
  const end=review?Date.UTC(y,m-age+25,0):start+(moved?30:90)*day;
  const onTime=trip<=end;
  const qualifies=mode!=="pax"||!night||entry==="stop";
  const meets=onTime&&qualifies;
  let title,reason,tip;
  if(review){
    title=meets?"Review within the window":"Arrange a flight review";
    reason="Count 24 calendar months from the endorsed review. The window runs through "+date(end)+", even if the review was early in the month.";
    tip="Assume no other qualifying event or exception. Check passenger experience separately. 14 CFR 61.56.";
  }else if(moved){
    title=meets?"Notify the FAA by "+date(end):"Notify the FAA before flying as PIC";
    reason="Your permanent mailing address changed on "+date(start)+". After 30 days without notification you can’t exercise the certificate privileges.";
    tip="Assume no notice yet. Notify the FAA Airmen Certification Branch in writing or online. 14 CFR 61.60.";
  }else{
    title=!onTime?"Outside the 90 days":!qualifies?"Still need night full stops":night?"Night requirement met":"Day requirement met";
    const time="from one hour after sunset to one hour before sunrise";
    reason=entries.find(([key])=>key===entry)[2]+" "+(!onTime?"All three sets are too old.":!qualifies?
      "For this trip, the takeoffs and full-stop landings must occur "+time+".":night?
      "Both the takeoffs and landings were "+time+" and within the preceding 90 days.":
      entry==="stop"?"Qualifying takeoffs and landings at night also count by day.":"In a 172, the daytime passenger rule allows touch-and-goes. A tailwheel airplane would require full stops.");
    tip="Assume all three sets in a 172 on the same date with you as sole manipulator. Check review status and proficiency too. 14 CFR 61.57.";
  }
  // The review counts calendar months. Calculate its remaining days
  // from the displayed dates, including leap days and the final day.
  const days=(end-trip)/day;
  const timing=onTime&&!qualifies?"Need night stops":days===0?"Last day":
    Math.abs(days)+(Math.abs(days)===1?" day":" days")+(days>0?" left":" past");
  return {start,end,trip,onTime,qualifies,meets,title,reason,tip,timing};
}

function stamp(y,t,value,c){
  return label(130,y,t,dim,"start",14.5)+label(341,y,value,c,"end",15.5);
}
function illustration(result,mode,age,night){
  const {start,trip,end,onTime}=result, review=mode==="fr";
  const max=review?30:mode==="pax"?120:40, limit=review?24:mode==="pax"?90:30;
  const n=mode==="pax"?12:review?15:10;
  const point=v=>18+324*v/max,x=point(age),last=point(limit);
  const dark=night&&mode==="pax";
  return grid(0,0,360,216,10,7)+
    box(9,8,342,110,shadow,edge,9)+
    box(15,14,102,98,dark?"#12223e":"#182e45",edge,6)+
    (dark?many(18,j=>dot(21+(j*21)%87,20+(j*19)%31,.7,dim))+dot(39,34,11,ink)+dot(43,31,11,"#12223e"):
      halo(92,35,26,gold)+dot(92,35,9,gold))+
    '<svg x="15" y="55" width="102" height="32" viewBox="0 0 102 32">'+ridges(32,18)+'</svg>'+
    aircraft(66,55,95,3)+label(66,104,mode==="pax"?dark?"Night trip":"Day trip":mode==="addr"?"No notice":"Logbook",metal,"middle",14.5)+
    stamp(36,review?"Review":mode==="pax"?"Practice":"Moved",date(start),blue)+
    stamp(68,"Flight",date(trip),ink)+line(130,79,341,79,edge)+
    stamp(101,review?"Through":mode==="pax"?"Day 90":"Day 30",date(end),onTime?green:red)+
    label(17,144,review?"Months since review":mode==="pax"?"Days since practice":"Days since move",dim,"start",15)+
    label(342,144,String(age),gold,"end",18)+
    box(18,158,last-18,15,"#25473e",green,3)+box(last,158,342-last,15,"#402e31",red,3)+
    many(n+1,j=>line(point(j*max/n),173,point(j*max/n),178,dim,.9))+
    line(last,153,last,183,ink,1.7)+line(x,154,x,181,gold,2.4)+dot(x,166,5.5,gold,shadow,1.6)+
    label(18,202,"0",dim,"start")+label(last,202,limit+"",ink)+label(342,202,max+"",dim,"end")+
    label(118,202,result.timing,result.meets?green:red,"middle",14);
}

export function mount(host,{initial}={}){
  let mode=initial?.mode??"fr",night=initial?.night??false;
  let entry=entries.some(([key])=>key===initial?.entry)?initial.entry:"day";
  const {F,draw}=weatherWindow(host,"currency","Read the logbook",216,"One rule at a time");
  const today=new Date();
  chips(F.ctrl,Object.entries(modeNames),mode,k=>{mode=k;render();},{label:"Rule"});
  const trip=chips(F.ctrl,[["day","Day trip"],["night","Night trip"]],night?"night":"day",v=>{night=v==="night";render();},{label:"Passenger flight"});
  const log=chips(F.ctrl,entries.map(([k,t])=>[k,t]),entry,v=>{entry=v;render();},{label:"Practice in your logbook"});
  const controls=Object.fromEntries([["fr","Last review",30,24],["pax","Practice",120,85],["addr","Moved",40,28]].map(([key,label,max,value])=>
    [key,slider(F.ctrl,{label,min:0,max,value,oninput:render,fmt:v=>!v?(key==="fr"?"This month":"Today"):v+" "+(key==="fr"?"month":"day")+(v===1?"":"s")+" ago"})]));
  if(Number.isFinite(initial?.age))controls[mode].set(initial.age,false);
  function render(){
    for(const [k,ctl] of Object.entries(controls))ctl.el.hidden=k!==mode;
    trip.el.hidden=log.el.hidden=mode!=="pax";
    const age=controls[mode].value;
    const result=checkLog(today,mode,age,entry,night);
    draw(illustration(result,mode,age,night),modeNames[mode]+". Entry "+date(result.start)+". Planned flight "+date(result.trip)+". Time limit "+date(result.end)+". "+result.timing+".",
      result.title,result.reason,result.tip);
  }
  render();
  return F;
}
