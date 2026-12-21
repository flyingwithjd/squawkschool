// The AIM uses the maximum planned MSL altitude, even with a pressurized
// cabin. The path below the surface is a schematic, never a dive schedule.
import {chips,slider} from "./base.js?v=c7741bf882";
import {weatherWindow} from "./weather-window.js?v=c7741bf882";
import {path,line,box,label,group,dot,many,num,gold,ink,blue,dim,red} from "./plot.js?v=c7741bf882";
import {ridges,aircraft,shadow,metal,steel,edge} from "./drafting.js?v=c7741bf882";
import {sea} from "./weather-art.js?v=c7741bf882";

function boat(){
  return group(path("M-25 -7L25 -9 16 0H-20Z",metal,1,"#25445e")+
    path("M-13 -8V-18H3L10 -9M-18 -18H6M-5 -9V-17M-2 -19V-33",metal,1)+
    path("M-1 -32L12 -31V-22L-1 -23Z",red,.8,"#a34335")+
    path("M-1 -32L12 -22M-22 -4L20 -6",ink,1.6)+
    path("M-24 -8H-28V5H-21V0M-30 1H-23",steel,1.1),58,122);
}
function diver(){
  const fin=path("M-10 -1L-26 1 -39 -7 -44 -6 -42 -1 -29 6 -12 7Z",steel,1,shadow)+
    path("M-41 -6L-51 -17 -56 -12 -44 -1Z",blue,1,"#264659")+path("M-43 -4L-52 -12",metal,.7);
  return group(group(fin,0,1,-15,.93)+fin+
    path("M-16 -5L2 -7Q12 -6 13 4L-9 8 -17 5Z",metal,1,shadow)+
    box(-22,-11,28,8,"#365169",metal,4)+path("M-17 -11V-4M-3 -11V-4M4 -8Q17 -13 19 -4",dim,1.15)+
    dot(16,-2,7,shadow,steel,1)+path("M16 -6L23 -5V-1H16Z",blue,1,"#305677")+
    path("M20 2Q25 10 15 9L6 7 -7 2M22 1H24",gold,1.1)+
    path("M1 1L13 11 30 8",metal,4)+path("M0 1L13 11 26 9",shadow,2.5)+dot(30,8,2,gold),
    78,184,-16,.94)+many(6,i=>dot(102+2*Math.sin(i*3.5),174-i*6,1+(i%3)*.45,"none",blue,.86));
}
function scene(msl,stop,wait){
  const y=122-msl/125,limit=122-8000/125;
  const trace=stop?"M127 204L154 177H186L225 128":"M127 204L225 128";
  return box(0,0,360,122,"#122136","none",0)+ridges(122,27)+
    line(7,limit,msl>=6000&&msl<=10000?120:353,limit,steel,1.1,"4 3")+
    label(14,limit-7,"8,000 ft",dim,"start",15)+
    label(346,y+5,num(msl)+" ft",gold,"end",16)+
    line(232,y,253,y,gold,1.5)+aircraft(177,y,106)+
    box(0,122,360,100,"#0d2639","none",0)+sea(0,122,360)+
    many(6,i=>path(`M${16+34*i} 132l-34 90h${10+i%2*15}l30 -90Z`,"none",0,"#76cffe0a"))+
    path("M0 208L31 203 47 205 65 201 92 207 114 204 143 210 190 208 210 211 250 206 309 207 330 203 360 206V226H0Z",edge,1,"#122031")+
    boat()+diver()+path(trace,blue,1.65)+
    (stop?line(154,177,186,177,gold,3.5)+dot(154,177,3,gold)+dot(186,177,3,gold):"")+
    path("M216 129L225 128 223 137",blue,1.7)+
    label(346,155,"Decompression",dim,"end",14)+
    label(346,175,stop?"Stop required":"No stop needed",stop?gold:ink,"end",14)+
    box(0,219,360,76,shadow,edge,0)+label(16,240,"After surfacing",dim,"start",14)+
    label(344,240,"At least "+wait+" h",gold,"end",16)+
    many(24,i=>box(18+13.5*i,250,12,10,i<wait?"#886235":"#1d3046",i<wait?gold:edge,1.25))+
    [0,6,12,18,24].map(t=>label(t===24?338:18+t*13.5,281,t+" h",t===wait?gold:dim,"middle",14)).join("");
}
export function mount(host){
  const {F,draw}=weatherWindow(host,"dive","After scuba diving",295,"AIM 8-1-2");
  const dive=chips(F.ctrl,[["n","No stop required"],["d","Stop required"]],"n",render,{label:"Required decompression stop"});
  const alt=slider(F.ctrl,{label:"Highest altitude",min:4000,max:12000,step:500,value:8000,fmt:t=>num(t)+" ft MSL",oninput:render});
  function render(){
    const stop=dive.value==="d",msl=alt.value,high=msl>8000,wait=stop||high?24:12;
    const reason=high?"Above 8,000 ft MSL, the FAA recommends at least 24 hours after any scuba dive. Even a pressurized airplane could lose cabin pressure.":
      stop?"The dive required a decompression stop. Even on the lower route, allow at least 24 hours for excess nitrogen to leave the body.":
      "No decompression stop was required and the flight stays at or below 8,000 ft MSL. The FAA recommends at least 12 hours. Going above 8,000 changes the answer.";
    draw(scene(msl,stop,wait),(stop?"With":"Without")+" a required decompression stop, then flying to "+num(msl)+" ft MSL. "+reason,
      high?"The higher route controls":stop?"The dive changes the wait":"Both conditions matter",reason,
      "Check everyone on board. These are minimum recommendations. Follow any longer restrictions from your dive plan or medical guidance.");
  }
  render();
  return F;
}
