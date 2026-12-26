// Two occupants and one environment. A change in who feels ill matters
// more than a single symptom. See also the working heater in GL2.
import {crewChoice} from "./crew-choice.js?v=ca0d48736e";
import {profile} from "./pilot-profile.js?v=ca0d48736e";
import {box,path,dot,group,line,label,many,ink,blue,dim,gold} from "./plot.js?v=ca0d48736e";
import {ridges,steel,edge,metal,shadow} from "./drafting.js?v=ca0d48736e";

const causes=[["motion","Motion sickness"],["co","Possible CO"]];
const cases={
  turns:{label:"Turns",alt:"In a turn a student looking down at the chart feels queasy. The instructor feels well. Cabin heat is off.",
    ask:"What could explain nausea after reading through a series of turns?",choices:causes,answer:"motion",
    title:"The chart seems still, but the airplane is turning.",
    why:"Your eyes see a steady chart while your inner ear senses changes in motion. Conflicting signals can cause nausea, sweating and dizziness.",
    action:"Tell the instructor early. Use fresh air, keep your head steady and look outside at a stable reference. Consider other causes if symptoms change."},
  cruise:{label:"Cruise",alt:"In smooth cruise with the heater on, the student is queasy. The instructor has a headache. Neither smells exhaust.",
    ask:"Both feel ill, even though the air smells normal. Which hazard needs immediate action?",choices:causes,answer:"co",
    title:"Two people share the same air.",
    why:"Smooth flight, cabin heat and symptoms in both occupants raise concern about carbon monoxide. CO itself has no smell. A single sick occupant can also be a warning.",
    action:"Maintain control. Use the emergency checklist, shut off heat, maximize fresh air and use oxygen if safe and available. Land as soon as possible and get urgent medical care."},
  ramp:{label:"Preflight",alt:"A pilot draining a fuel sump gets an avgas splash in one eye. A colleague has the product’s Safety Data Sheet.",
    ask:"Fuel splashes into an eye. What should begin while someone else gets medical help?",choices:[["read","Find the label first"],["flush","Flush immediately"]],answer:"flush",
    title:"Start rinsing right away.",
    why:"Flush with clean water immediately for at least 15 minutes and get medical attention immediately. Have someone bring the fuel’s Safety Data Sheet. Section 4 covers first aid.",
    action:"Know where to find clean water and product information before you handle fuel. Stop the preflight."},
};

function crew(cruise){
  const seat=path("M-31 -1Q-26 -5 -19 2L1 59L-31 59Z",metal,1.3,"#162234")+
    path("M-31 13L-20 51M-22 6L-14 32",edge,1);
  const outside=box(0,0,360,138,"#192f4a","none",0)+
    group(ridges(0,18)+box(0,0,360,101,"#142b38","none",0)+
      many(12,i=>line(180,0,(i-5)*85,103,"#355462",.7))+
      many(5,i=>line(0,1+i*i*4,360,1+i*i*4,"#355462",.7))+
      path("M168 0Q104 7 146 15C207 28 288 65 168 75","#517491",2.7)+
      line(0,0,360,0,steel,1.3),cruise?0:-14,cruise?54:15,cruise?0:15)+
    path("M-8 12Q104 -8 291 10L308 128H285L274 34Q270 17 255 17H36Q14 17 10 41V128H-7Z M141 14H151V129H141Z",edge,1.4,"#0c182a")+
    path("M16 23Q17 9 48 9H267Q282 9 286 42M146 24V96",steel,1);
  const panel=box(283,0,77,136,"#0b1523",edge,0)+path("M292 7H352V121H292Z",steel,1,"#172437")+
    many(4,i=>dot(i%2?347:297,i<2?12:116,1.6,steel))+
    label(322,36,"HEAT",metal,"middle",15)+dot(322,66,21,shadow,edge)+dot(322,66,16,"#1e334e",steel)+
    many(12,i=>group(line(0,11,0,15,steel,1.2),322,66,30*i))+
    group(path("M-3 4L0 -14L3 4Z",cruise?gold:metal,1,cruise?gold:metal),322,66,cruise?47:-47)+
    label(322,106,cruise?"ON":"OFF",cruise?gold:dim,"middle",15);
  const passenger=group(profile(0,0,.72,{headset:true,tied:true}),75,68,cruise?0:18);
  const chart=group(path("M-24 -5L-8 -10L8 -5L24 -10V10L8 15L-8 10L-24 15Z",metal,1.15,"#284459")+
    path("M-8 -10V10M8 -5V15M-20 6L-7 -3L0 4L17 -1",blue,.9)+dot(0,4,1.7,gold),116,111,-31);
  const people=group(seat,56,69)+passenger+(!cruise?chart:"")+
    group(seat,192,69)+profile(211,65,.77,{headset:true,specs:true});
  return outside+panel+people+
    box(0,125,360,67,shadow,edge,0)+line(152,136,152,183,edge,1)+
    label(74,149,"Student",dim)+label(74,174,"Queasy",gold,"middle",17)+
    label(253,149,"Instructor",dim)+label(253,174,cruise?"Headache":"Feels well",cruise?gold:ink,"middle",17);
}

function ramp(){
  const wing=path("M-12 6L182 0L169 29L-9 46Z",metal,1.3,"#243c55")+
    path("M4 19L172 7M32 19L24 42M131 12L124 33M-2 34L128 23",steel,1)+
    many(9,i=>dot(8+i*14,27-i,1.2,steel))+
    path("M74 38V43H94V36M82 43V49H88V43Z",metal,1.4,"#132035");
  const tester=path("M85 43V80M63 74H107L104 165Q86 174 66 165Z",metal,1.6,"#13283c")+
    path("M67 121Q86 124 103 121L101 162Q86 168 69 162Z",blue,1.2,"#2f6799")+
    path("M70 78L72 157M84 82H101M85 101H100M85 119H101M85 137H101M85 155H101",steel,1.1)+
    path("M57 89H64M48 98L56 95M41 80L56 86M35 66L52 80",blue,1.6)+
    many(6,i=>dot(26+i*6,75+i*13%41,1+i%2,blue));
  const data=group(path("M0 0H121L141 20V160H0Z",metal,1.3,"#19293d")+
    path("M121 0V20H141M12 34H129",steel,1)+label(13,24,"SDS",gold,"start",17)+
    label(13,55,"AVGAS 100LL",ink,"start",16)+
    path("M13 67H105M13 75H126M13 83H76",steel,1)+
    box(9,97,122,49,"#26384a",edge,4)+
    label(70,116,"Section 4",dim)+label(70,137,"First aid",ink),196,15);
  return wing+tester+data;
}

export function mount(host,{draft={}}={}){
  return crewChoice(host,draft,{topic:"Cabin clues",source:"PHAK 17",cases,paint:k=>k==="ramp"?ramp():crew(k==="cruise")});
}
