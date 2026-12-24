// Four separate views along the oxygen pathway. Gold pairs represent
// oxygen, as in the cabin-pressure diagram. Icons are qualitative.
import {path,group,line,many,dot,arrow,ink,gold,red,dim,bg} from "./plot.js?v=0307e35d86";
import {steel,edge,shadow,flip} from "./drafting.js?v=0307e35d86";

const wall="#8c554f",plasma="#422431",rim="#f19180",oxygen="#ffb345";
const pair=(x,y,a=30)=>group(dot(-1.5,0,2.7,gold)+dot(1.7,0,2.35,oxygen)+dot(-2,-.9,.9,ink),x,y,a);
function lungs(weak){
  const lobe=path("M7 -19C18 -23 30 -2 30 16Q30 28 19 24L5 18Q1 16 3 6Z",rim,1.35,plasma)+
    path("M11 -16Q24 -7 26 16M6 17Q24 13 27 8",wall,1.2)+
    path("M7 0L14 -6M13 -4L17 -8M9 2L20 0L23 3M8 4L11 12L9 15M12 7L18 14L23 12M17 13L18 17",steel,1.1);
  const tube=path("M0 -29V-3L12 7M0 -3L-12 7",dim,5.4)+
    path("M0 -29V-3L12 7M0 -3L-12 7",edge,2.8)+many(5,j=>line(-2.6,j*5-27,2.6,j*5-27,dim,.8));
  return lobe+flip(lobe)+tube+pair(-18,6)+
    (weak?"":pair(14,-9)+pair(19,12,-47)+pair(-11,-10,-47)+pair(-24,16,-65));
}
const disc=path("M-28 0C-30 -23 5 -33 23 -16C33 -7 29 9 19 17C5 28 -24 22 -28 0Z",rim,1.4,"#a24748")+
  path("M-16 -1Q-15 -12 -2 -13Q15 -13 15 -2T0 11Q-15 12 -16 -1Z","#d77565",1.3,"#712d3b")+
  path("M-24 -3Q-20 -20 -3 -20M25 3Q20 17 1 18","#ffb29e",1.8);
const bound=path("M-3 -3L3 3M3 -3L-3 3",ink,1.9);
function blood(weak,few){
  return group(disc+pair(17,-7)+
    [[-14,-12],[-19,4],[9,12],[-4,13],[6,-16]].map(([x,y],i)=>
      weak?group(dot(0,0,5,shadow,red,1.1)+bound,x,y):few?"":pair(x,y,i*62)).join(""),0,0,-25);
}
function flow(weak,few){
  const vessel=path("M-33 -11C-17 -17 6 -3 32 -11V12C11 19 -13 6 -33 13Z",wall,1,plasma)+
    path("M-33 -14C-17 -20 6 -6 32 -14M-33 16C-13 9 11 22 32 15",rim,1.4);
  return vessel+[-19,1,21].map((x,i)=>group(disc,x,i*2-1,i%2?-36:16,.3)+
    (!few||i===0?pair(x+1,i*2-2,15):"")).join("")+
    (weak?arrow(-22,-22,-11,-22,red,2.3,5)+line(-8,-22,19,-22,edge,1.7,"3 4"):arrow(-22,-22,22,-22,gold,2.2,5))+
    [5,-12].map((x,i)=>!few||!i?pair(x,23,45):"").join("");
}
function tissue(weak,few){
  const color=weak?red:few?steel:"#68cfb2";
  const organelle=path("M-9 -1Q-9 -6 -3 -5C5 -4 9 -6 9 -1Q10 5 3 4C-6 3 -9 5 -9 -1Z",color,1,"#142d3c")+
    path("M-6 0L-3 -3L-1 2L2 -2L5 2L6 0",color,1.1);
  return path("M-20 -16Q-15 -31 0 -27C14 -24 23 -25 27 -10Q36 9 21 19Q8 30 -4 25Q-22 27 -25 13Q-32 -1 -20 -16Z",color,1.45,"#183b47")+
    path("M-23 9Q-28 -5 -16 -16Q-13 -26 0 -24M6 23Q22 21 26 8",steel,.85)+
    dot(-7,-6,10,"#245b73",steel)+dot(-9,-8,3.7,"#172f52",dim,.6)+
    group(organelle,13,-11,15)+group(organelle,-9,14,18)+group(organelle,13,9,-39)+
    many(7,i=>dot(3+8*Math.sin(i*1.4),6+7*Math.cos(i*1.4),.92,steel))+
    pair(-26,-17,57)+(!few?pair(12,-27)+pair(-26,18,-10):"")+
    (weak?group(dot(0,0,10,shadow,red,1.6)+group(bound,0,0,0,1.7),19,17):"");
}
export function oxygenStage(i,failed){
  const weak=i===failed, few=failed>=0&&failed<i;
  const part=[lungs,blood,flow,tissue][i](weak,few);
  return dot(0,0,37,weak?"#2e1d27":bg,weak?red:edge,weak?2.1:1.05)+part;
}
