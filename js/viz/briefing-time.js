// Same proposed departure, different calls to Flight Service. Times are
// expressed as hours from 00Z on the first date so midnight stays in order.
import { frame,row,chips } from "./base.js?v=c2f8d58401";
import { s } from "../core/util.js?v=c2f8d58401";
import { onRamp,edge,shadow,steel,halo,pine,hangar,mast,ridges } from "./drafting.js?v=c2f8d58401";
import { cumulus } from "./weather-art.js?v=c2f8d58401";
import { path,label,box,dot,line,many,blue,dim,gold,ink } from "./plot.js?v=c2f8d58401";

const departure=26;
const calls=[
  [19,"You’re deciding whether the trip looks possible. You haven’t checked the weather yet."],
  [20,"You want a first look at weather along the route."],
  [23,"This is your first call about the trip, and you haven’t looked at any weather yet."],
  [25,"You had a full briefing at 23Z on the 14th. You need only the changes along the route."]
];
const kinds=[["standard","Standard"],["abbreviated","Abbreviated"],["outlook","Outlook"]];
const zulu=hour=>String(hour%24).padStart(2,"0");
export function callAt(i){
  const [now,need]=calls[i],hours=departure-now;
  return {now,hours,need,kind:i===3?"abbreviated":hours>=6?"outlook":"standard"};
}
const ramp=box(0,0,360,144,"#14283d","none",0)+
  cumulus(70,57,.74)+cumulus(118,46,.48)+cumulus(350,60,.8)+
  ridges(111,48)+many(55,i=>pine(7*i,111,.28+.09*(i*7%4)))+
  mast(306,112,1.3)+hangar(271,112,1.23)+hangar(317,112,1.5)+
  box(0,111,360,44,"#102234","none",0)+
  many(7,i=>line(40*i+60,111,70*i-30,146,"#22394e",.8))+
  line(0,115,360,115,"#35516b",.75)+line(0,122,360,122,"#35516b",.75)+
  many(12,i=>halo(15+30*i,115,3.7,i%2?blue:"#dedac6"))+
  path("M0 131H198Q223 131 244 138L273 147",gold,1.4)+
  onRamp(151,131,205,true,true);

function timePlot(now,hours){
  const x=h=>28+43.5*(h-19);
  const midnight=x(24),depart=x(departure);
  const ticks=many(8,i=>{
    const hour=19+i,t=x(hour),active=hour===now||hour===departure;
    const color=hour===now?gold:hour===departure?blue:dim;
    return line(t,193,t,200,color,1.4)+label(t,217,zulu(hour),color,"middle",15)+
      (i<7?line(t+21.75,194,t+21.75,198,steel,1):"")+
      (active?dot(t,186,6,color,shadow,1.5):"");
  });
  return box(0,145,360,103,shadow,"none",0)+
    box(midnight,145,360-midnight,103,"#12263b","none",0)+
    line(midnight,150,midnight,182,steel,1,"3 3")+
    label(18,169,"CALL "+zulu(now)+"00Z",gold,"start",16)+
    label(340,169,"DEPART 0200Z",blue,"end",16)+
    line(x(19),186,depart,186,edge,2)+line(x(now),186,depart,186,gold,3)+ticks+
    label(18,239,"DAY 14 · UTC",dim,"start",14)+label(340,239,"DAY 15",dim,"end",14)+
    box(182,10,167,30,shadow,edge,6)+label(265,30,hours+(hours===1?" hour":" hours")+" to go",ink,"middle",16);
}
export function mount(host,{start=0,draft={}}={}){
  const f=frame(host,{cls:"wx-view briefing-time capin"});
  f.stage.style.aspectRatio="360 / 248";
  const svg=s("svg",{class:"full",viewBox:"0 0 360 248",role:"img"},f.stage);
  svg.innerHTML=ramp;
  const clock=s("g",{},svg);
  const when=chips(row(f.ctrl,"Call time"),calls.map(([h],i)=>[String(i),zulu(h)+"Z"]),String(draft.when??start),()=>{
    ask.set(null);draw();
  },{label:"Time of the call in UTC"});
  const ask=chips(row(f.ctrl,"Ask for"),kinds,draft.ask??null,draw,{label:"Which Flight Service briefing?"});
  const status=f.root.querySelector(".caption");
  status.setAttribute("role","status");
  function draw(){
    const {now,hours,kind,need}=callAt(+when.value);
    const chosen=ask.value,correct=chosen===kind;
    Object.assign(draft,{when:when.value,ask:chosen});
    clock.innerHTML=timePlot(now,hours);
    svg.setAttribute("aria-label",`Flight Service call on day ${now<24?14:15} at ${zulu(now)}00Z. Departure day 15 at 0200Z. ${hours} hour${hours===1?"":"s"} until departure.`);
    status.dataset.result=!chosen?"":correct?"match":"change";
    f.caption(!chosen?"Your call":correct?"That fits":"Try again",`It’s ${zulu(now)}Z on the ${now<24?"14th":"15th"}. Departure is at 02Z on the 15th. ${need}`);
    const why=!chosen?"Which Flight Service briefing fits your timing and the information you need?"
      : kind==="outlook"?`From ${zulu(now)}Z to midnight is ${24-now} hours. Add two more to reach 02Z. At six hours or more, ask for an outlook for planning. Get a full briefing closer to departure.`
      : kind==="standard"?"You’re three hours from departure with no earlier weather information. Request a standard briefing for the full picture. An abbreviated briefing updates information you already have."
      :"Ask for an abbreviated briefing. Give the source and time of your earlier briefing and say what you need updated. If this were your first call and you needed the full picture, you’d ask for a standard briefing.";
    f.explain(`<p>${why}</p><p class="assumptions">The date changes at 00Z. <span class="src">AIM 7-1-5</span></p>`);
  }
  draw();
  return f;
}
