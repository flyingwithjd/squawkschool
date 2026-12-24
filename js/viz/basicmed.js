// Isolate the aircraft limits. Count approved occupants independently of
// who actually rides along. The seats are a diagram of each authorization.
import {chips,slider} from "./base.js?v=0307e35d86";
import {weatherWindow} from "./weather-window.js?v=0307e35d86";
import {box,line,dot,group,path,label,num,grid,many,ink,dim,blue,gold,red} from "./plot.js?v=0307e35d86";
import {edge,metal,steel,shadow} from "./drafting.js?v=0307e35d86";

function chair(i,people,seats){
  if(i>=seats)return "";
  const used=i<=people,c=!i?gold:used?blue:i===7?red:steel;
  return group(box(-11,-10,22,20,used?"#213348":"#0d1824",c,4)+
    path("M9 -11H13V11H9M-3 -7H5M-3 7H5",c,1.4)+
    (used?box(-2,-8,8,16,c,"none",4)+dot(-2,0,5,c,shadow,1.25)+path("M-6 -2Q-4 -5 -1 -4",ink,.85):
      i===7?label(0,5,"8",red,"middle",14):""),
    88+35*Math.floor(i/2),i%2?-14:14);
}
function cabin(pax,seats){
  const half=path("M116 -22L151 -103Q152 -106 156 -106L174 -107 172 -23Z",steel,1.2,"#14283e")+
    path("M122 -23L154 -101 173 -102M167 -100L165 -25M172 -60H166M166 -51L136 -53",edge,.95)+
    path("M113 -65L132 -67Q148 -66 163 -54Q149 -43 132 -42L113 -44Q105 -54 113 -65Z",steel,1,"#182d43")+
    path("M117 -61H138M117 -47H139M115 -65V-44M103 -65V-40M99 -54H110",metal,.85)+
    path("M103 -66L101 -60 103 -55 105 -46 103 -41",blue,1.3)+dot(103,-54,2.6,metal)+
    path("M283 -7L312 -50 326 -49 320 -6Z",metal,1,"#182d43")+
    path("M319 -49L313 -8M302 -34L318 -33",edge,.9)+
    path("M29 0Q33 -21 75 -27L201 -27Q218 -27 244 -21L321 -6 340 0",metal,1.2,"#1c3048")+
    path("M31 0Q48 -15 61 -16L75 -21 74 -2H56L52 0M207 -18L291 -6 309 -6",steel,1.1,shadow)+
    path("M71 -19L59 -16 54 -3 71 -3Z",blue,.8,"#234563")+
    many(4,i=>box(83+35*i,-29,12,3,blue,"none",1));
  return group(half+'<g transform="scale(1 -1)">'+half+'</g>'+
    path("M335 0L268 -2 283 0 268 2Z",metal,1,"#243e56")+
    box(74,-26,142,52,shadow,edge,4)+
    line(79,0,214,0,edge,.9,"3 5")+many(8,i=>chair(i,pax,seats))+
    path("M210 -17L213 -8V8L210 17",steel,.95),0,113);
}
function scene(seats,mtow,pax){
  const data=[["Authorized",seats+" people",seats>7],["On board",(pax+1)+" of "+seats,false],["MTOW",num(mtow)+" lb",mtow>12500]];
  return grid(0,0,360,221,12,8)+cabin(pax,seats)+
    dot(15,15,5,gold)+label(26,20,"Pilot",ink,"start",14)+
    dot(15,34,5,blue)+label(26,39,pax+" passenger"+(pax===1?"":"s"),ink,"start",14)+
    box(223,16,121,32,shadow,edge,5)+label(284,37,"Limit 7 total",dim,"middle",14)+
    (seats>7?path("M193 87V61H214",red,1.15)+label(220,66,"8th seat",red,"start",14):"")+
    path("M89 140V182H73",gold,1)+label(65,187,"PIC",gold,"end",14)+
    box(0,223,360,56,shadow,edge,0)+data.map(([labelText,value,bad],i)=>{
      const x=60+i*120;
      return (i?line(x-60,232,x-60,270,edge,1):"")+label(x,244,labelText,dim,"middle",14)+label(x,266,value,bad?red:ink,"middle",15);
    }).join("");
}
export function mount(host,{initial}={}){
  const {F,draw}=weatherWindow(host,"basicmed","BasicMed limits",279,"§ 61.113(i)");
  const seats=chips(F.ctrl,[["7","7 authorized"],["8","8 authorized"]],String(initial?.seats??7),render,{label:"Number of occupants the airplane is authorized to carry"});
  const mtow=chips(F.ctrl,[["12500","12,500 lb max"],["12600","12,600 lb max"]],"12500",render,{label:"Maximum takeoff weight"});
  const pax=slider(F.ctrl,{label:"Passengers",min:0,max:6,step:1,value:initial?.pax??2,oninput:render});
  function render(){
    const n=+seats.value,w=+mtow.value,p=pax.value,extra=n>7,heavy=w>12500;
    const limits=[];
    if(extra)limits.push("Even with empty seats, the airplane is authorized for eight occupants. BasicMed allows up to seven including the pilot.");
    if(heavy)limits.push("The airplane’s maximum takeoff weight exceeds 12,500 lb. Loading less on this trip doesn’t change that limit.");
    const title=extra&&heavy?"Both aircraft limits exceeded":extra?"Too many authorized occupants":heavy?"Check maximum weight":"Within these two aircraft limits";
    const aboard="One pilot and "+p+" passenger"+(p===1?"":"s")+".";
    draw(scene(n,w,p),aboard+" Authorized for "+n+". Maximum takeoff weight "+num(w)+" pounds. "+title+".",
      title,limits.join(" ")||aboard+" The airplane is authorized for seven, including the pilot. Its maximum takeoff weight is exactly at the limit.",
      "For an eligible private pilot. Check all other conditions, including passenger limits, speed, altitude and the actual weight and balance.");
  }
  render();
  return F;
}
