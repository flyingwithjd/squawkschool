// Illustrative attention patterns rather than a score for stress. Keep
// traffic fixed against the terrain even when the pilot overlooks it.
import {chips} from "./base.js?v=9607af86fd";
import {weatherWindow} from "./weather-window.js?v=9607af86fd";
import {cockpitView} from "./sight-picture.js?v=9607af86fd";
import {attitude,screw} from "./instrument-art.js?v=9607af86fd";
import {edge,steel,metal,shadow,bracket} from "./drafting.js?v=9607af86fd";
import {path,line,group,many,dot,box,label,ink,gold,red,dim,blue} from "./plot.js?v=9607af86fd";

const states={
  cruise:["Cruise","Eyes outside","A quiet stretch","You’re looking straight ahead. There’s also an airplane to your right. A quiet radio and a stable horizon make it easy to miss traffic at the edge of your scan.",
    "Use spare time to scan the whole sky, cross-check the instruments and prepare for the next phase."],
  busy:["Overload","Radio fixation","One task takes over","You’re trying to tune a frequency while answering a passenger. You miss the airplane on the right and drift into a right bank. A late correction can add more work.",
    "Fly the airplane first. Delay nonessential tasks and ask ATC to stand by if needed. Rebuild the outside scan."],
  reset:["Simplify","Recheck","Make room to look outside","You’ve deferred the frequency change and asked the passenger to hold questions. Check attitude, look for traffic and monitor the airplane before resuming other tasks.",
    "A little urgency can focus attention. Too much can narrow it. The brackets illustrate attention in this example."],
};
const traffic=group(
  path("M-20 -1L-6 -3L-1 -6H6L10 -2L18 -1L21 -8H24L23 3L5 4L-14 3Q-21 2 -20 -1Z M-12 -6H8V-4H-12Z",metal,1,ink)+
  path("M-3 -2L0 -5H5L8 -2Z",shadow,.7,edge)+
  path("M-11 3L-12 7M3 4L5 7M-22 -4V3",ink,1.15),87,-41,-3,.8);
function radio(busy){
  return box(93,158,151,78,"#15273b",steel,6)+box(99,161,139,48,shadow,edge,2)+
    label(169,177,"STBY",dim,"middle",14)+label(169,203,busy?"121.75":"122.80",busy?gold:ink,"middle",19)+
    many(2,i=>group(dot(0,0,10,shadow,steel)+dot(0,0,6,edge,steel)+line(0,-9,0,-3,ink,1.5),110+i*118,222,i?40:-12))+
    many(4,i=>box(132+i*20,217,13,9,"#0b1624",edge,2)+line(134+i*20,221,143+i*20,221,steel,.9));
}
function scene(k){
  const busy=k==="busy",reset=k==="reset",bank=busy?9:0;
  const panel=attitude(48,200,bank,34)+radio(busy)+
    box(254,161,95,74,"#142336",edge,6)+screw(260,167)+screw(343,229)+
    label(301,183,"BANK",dim)+label(301,211,busy?"9° R":"Level",busy?red:ink,"middle",18);
  const gaze=busy?bracket(87,152,163,90,14,gold):
    reset?path("M68 158L117 93L228 48",blue,1)+
      bracket(10,158,76,83,9,gold)+bracket(233,24,66,38,9,gold)+
      bracket(84,54,62,44,8,gold):
      bracket(149,44,62,43,9,gold);
  return cockpitView(1,bank)+group(traffic,180,84,-bank)+panel+gaze;
}

export function mount(host,{initial}={}){
  const {F,draw}=weatherWindow(host,"attention","Attention",248,"PHAK 2, 17");
  const phase=chips(F.ctrl,Object.entries(states).map(([key,[name]])=>[key,name]),initial?.phase??"cruise",render,{label:"Workload"});
  function render(){
    const k=phase.value,[,focus,title,why,action]=states[k];
    draw(scene(k),focus+". "+why,title,why,action);
  }
  render();
  return F;
}
