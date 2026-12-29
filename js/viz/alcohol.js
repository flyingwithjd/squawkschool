// A hypothetical observation at preflight is independent of the clock.
// Deliberately no estimate of clearance, concentration or personal fitness.
import {chips,slider} from "./base.js?v=0df2eb1fd4";
import {weatherWindow} from "./weather-window.js?v=0df2eb1fd4";
import {line,path,box,dot,digits,label,many,ink,dim,gold,red,blue} from "./plot.js?v=0df2eb1fd4";
import {ridges,pine,hangar,aircraft,halo,edge,steel,shadow} from "./drafting.js?v=0df2eb1fd4";

const examples={
  check:["Time only","Other checks still open","You know when the pilot stopped drinking. That doesn’t establish blood or breath alcohol concentration or rule out impairment."],
  ill:["Hangover","Headache and slow reactions","The pilot slept overnight but still feels the effects. A hangover can interfere with a task as ordinary as spotting traffic. Postpone the flight."],
  limit:["At 0.04","Concentration of 0.04","This example gives a separate test result. A concentration of exactly 0.04 already bars crewmember duties. Elapsed time can’t override it."]
};
function apron(hour){
  const light=hour>=7&&hour<18,low=hour>=5&&hour<7||hour>=18&&hour<20;
  const sky=low?"#2d3549":light?"#19354e":"#0c1729";
  const daylight=light||low,c=daylight?gold:blue;
  const x=daylight?177+(hour-5)*11:268;
  const y=daylight?67-42*Math.sin(Math.PI*(hour-4)/17):27;
  return box(0,0,360,118,sky,"none",0)+
    (daylight?"":many(25,i=>dot(135+i*29%211,6+i*31%54,.6+i%3*.2,i%4?steel:dim)))+
    halo(x,y,43,c)+dot(x,y,10,c)+(daylight?"":dot(x+5,y-4,10,sky))+
    ridges(89,34)+box(0,89,360,31,"#152435","none",0)+
    many(7,i=>pine(139+8*i,89,.45+(i*7%11)*.036))+pine(275,89,.68)+pine(284,89,.52)+
    hangar(290,90,1.04)+hangar(325,90,.88)+
    line(0,90,360,90,edge,1)+line(115,100,360,100,edge,.9)+
    path("M169 90L145 120M247 90L278 120M316 90L359 111",edge,.8)+
    line(142,113,347,113,"#965d31",1.2)+`<ellipse cx="218" cy="109" rx="57" ry="2.45" fill="#070e18"/>`+aircraft(217,86,143,0,false)+
    many(4,i=>halo(23+i*51,93,7,blue))+
    box(10,6,134,80,shadow,edge,6)+label(77,24,"Last drink 21:00",dim,"middle",13)+
    label(77,55,digits(hour)+":00",ink,"middle",25)+label(77,77,"Preflight",gold,"middle",13);
}
function clock(h,key){
  const x=v=>20+v*320/24;
  const cue=h<8?"Within 8 hours":"8 h minimum met";
  return apron((21+h)%24)+box(0,118,360,142,shadow,"none",0)+
    [0,8,12,24].map(t=>label(x(t),137,t+" h",t===8?ink:dim,"middle",14)).join("")+
    box(20,146,320,23,"#162c43",edge,3)+box(20,146,x(8)-20,23,"#522d31","none",2)+
    box(x(12),146,x(24)-x(12),23,"#333020","none",2)+
    many(25,i=>line(x(i),169,x(i),i%4===0?158:164,i===8?ink:steel,i%4===0?1.45:.85))+
    line(x(8),142,x(8),173,ink,1.6)+line(x(h),142,x(h),174,gold,2.3)+dot(x(h),156,4,gold,shadow,1)+
    label(x(4),188,"No crew duty",red,"middle",14)+label(x(18),188,"AIM guidance",gold,"middle",14)+
    line(18,200,342,200,edge,1)+label(18,222,"Clock",dim,"start",14)+label(342,222,cue,h<8?red:ink,"end",15)+
    label(18,246,"Pilot",dim,"start",14)+label(342,246,examples[key][1],key==="check"?gold:red,"end",15);
}
export function mount(host,{initial={}}={}){
  const {F,draw}=weatherWindow(host,"alc","Bottle to throttle",260,"§ 91.17(a)");
  const state=chips(F.ctrl,Object.entries(examples).map(([k,[name]])=>[k,name]),initial.state??"check",render,{label:"Evidence at preflight"});
  const hours=slider(F.ctrl,{label:"Since last drink",min:0,max:24,step:1,value:initial.hours??8,fmt:v=>v+" h",oninput:render});
  function render(){
    const h=hours.value,key=state.value,[,fact,reason]=examples[key];
    const heading=h<8?"Too soon for crew duties":key==="check"?"The clock answers one question":"Still grounded";
    const time=h<8?"It’s been less than eight hours. The time restriction alone bars acting as a crewmember. ":"";
    draw(clock(h,key),"Last drink at 21:00. Preflight "+h+" hours later. "+fact+". "+heading+".",heading,time+reason,
      "The AIM suggests allowing at least 12 to 24 hours depending on the amount. Check impairment, concentration, medication and overall fitness separately.");
  }
  render();
  return F;
}
