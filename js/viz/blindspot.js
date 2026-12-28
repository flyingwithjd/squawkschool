// PHAK 17, fig 17-15. The two symbols must remain on the screen. Only
// the viewing eye and the angular separation make a mark seem to vanish.
import {chips,slider} from "./base.js?v=ca0d48736e";
import {weatherWindow} from "./weather-window.js?v=ca0d48736e";
import {path,group,dot,box,line,label,many,ink,gold,dim,blue} from "./plot.js?v=ca0d48736e";
import {shadow,steel,metal,edge,halo} from "./drafting.js?v=ca0d48736e";

const target=path("M-27 -3H-4L-1 -4V-11H1V-4L4 -3H27L26 0H4L2 4H-2L-4 0H-26ZM-8 -8H8M-2 2L-6 7M2 2L6 7",ink,1.2,ink)+dot(0,0,2,shadow);
const mark=path("M-5 -5L5 5M-5 5L5 -5",gold,3);
// Top-down schematic. Keep the nerve on the nasal side, opposite the
// missing part of the field. The screen cannot measure viewing distance.
// Trace a chief ray from each mark through a simplified optical center.
export function retinaHit(spacing){
  const slope=spacing*.0045, depth=52, radius=60;
  const t=(depth+Math.sqrt(depth*depth+(1+slope*slope)*(radius*radius-depth*depth)))/(1+slope*slope);
  const x=-slope*t,y=t-depth;
  return {x,y,slope,disc:Math.hypot(x+28.4,y-52.85)<=6.6};
}
function model(right,spacing){
  const {x,y,slope,disc}=retinaHit(spacing);
  const coat=path("M-34 -56Q-41 -68 -25 -78Q0 -93 25 -78Q41 -68 34 -56",metal,1.4,"#244061")+
    dot(0,0,67,"#203551",metal,1.4)+dot(0,0,63,"#101f32",edge)+
    path("M-55 -24A60 60 0 0 0 -35 48M-22 56A60 60 0 0 0 55 -24",blue,3.6)+
    many(33,k=>{
      const a=(k-16)*Math.PI/45;
      return k>=8&&k<=10?"":line(56*Math.sin(a),56*Math.cos(a),60*Math.sin(a),60*Math.cos(a),steel,1.2);
    });
  const nerve=path("M-35 49C-40 60 -58 68 -68 86H-43Q-36 70 -21 56",steel,1.2,"#554536")+
    path("M-31 54Q-56 77 -58 85M-27 56Q-49 78 -51 84",gold,1.1)+
    path("M-34 49Q-29 47 -22 56M-30 49L-26 50 -17 44 -19 39M-18 44L-12 41M-32 47L-35 36 -44 32M-35 36L-34 30",steel,1.1);
  const lens=path("M-38 -55Q-22 -65 -10 -65L-11 -59 -38 -51M38 -55Q22 -65 10 -65L11 -59 38 -51",steel,1.1,"#216178")+
    path("M-26 -52C-15 -66 15 -66 26 -52Q0 -23 -26 -52Z",metal,1.2,"#2b4d63")+
    path("M-22 -51Q0 -32 22 -51M-36 -44L-22 -49M-36 -48L-23 -52M36 -44L22 -49M36 -48L23 -52",steel,.9);
  const rays=group(target,0,-131,0,.44)+line(0,-122,0,60,ink,1.35,"4 3")+dot(0,60,3,ink)+
    line(59*slope,-111,x,y,gold,1.65)+group(mark,65*slope,-117,0,.76)+
    halo(x,y,12,gold)+dot(x,y,3,gold,shadow,1);
  const eye=group(right?coat+nerve+lens+rays:`<g transform="scale(-1 1)">${coat+nerve+lens+rays}</g>`,91,141);
  const lead=right?"M48 211L40 221H175V173H188":"M138 209L157 203 176 173H188";
  const info=label(191,24,right?"Right eye":"Left eye",ink,"start",16)+
    label(191,43,"View from above",dim,"start",14)+
    line(192,65,219,65,ink,1.5,"4 3")+label(229,70,"Airplane",ink,"start",14)+
    line(192,89,219,89,gold,2)+label(229,94,"Gold X",gold,"start",14)+
    path("M149 127L172 118H188",blue,1)+dot(149,127,2.4,blue)+label(194,123,"Retina",blue,"start",15)+
    path(lead,steel,1)+dot(right?48:138,right?211:209,2.3,metal)+label(194,178,"Optic nerve",metal,"start",15)+
    box(187,190,164,32,disc?"#372e20":"#162a3d",disc?gold:edge)+
    label(269,211,disc?"X on blind spot":"X on receptors",disc?gold:ink,"middle",15);
  return eye+info;
}
export function mount(host,{initial={}}={}){
  const {F,draw}=weatherWindow(host,"blind-spot","Blind spot",230,"PHAK 17-21");
  const mode=chips(F.ctrl,[["try","Try it"],["model","Inside the eye"]],initial.mode??"try",render,{label:"Blind spot view"});
  const eye=chips(F.ctrl,[["right","Use right eye"],["left","Use left eye"]],"right",render,{label:"Viewing eye"});
  const space=slider(F.ctrl,{label:"Spacing",min:20,max:83,value:initial.spacing??76,step:1,fmt:n=>n+"%",oninput:render});
  function render(){
    const right=eye.value==="right",x=right?40:320,dx=(right?1:-1)*3.6*space.value;
    if(mode.value==="model"){
      const {disc}=retinaHit(space.value);
      const title=disc?"The X falls on the optic disc":"Light hits working receptors";
      const detail=disc?"The optic nerve leaves the eye here. This small patch has no rods or cones to detect the X. Change the spacing to move its image off the disc.":
        "Follow the gold line to the back of the eye. Move the spacing toward 60% to place the X on the nerve exit. The airplane stays in the center of your gaze.";
      draw(model(right,space.value),"Top view of the "+eye.value+" eye. Light from the X crosses to the opposite side of the retina. "+title+".",
        title,detail,"This model uses one example distance. Your screen size and viewing distance change the spacing that works for you.");
      return;
    }
    const why="Cover your "+(right?"left":"right")+" eye without pressing. Stare at the plane with your "+eye.value+" eye. Slowly move closer or adjust the spacing without looking at the X.";
    draw(box(0,0,360,230,shadow,"none",0)+group(target,x,115)+group(mark,x+dx,115),
      "A white airplane on the "+(right?"left":"right")+" and a gold X on the "+eye.value+". The X stays on the screen even if you stop seeing it.",
      "Can the X disappear?",why,
      "The X stays on screen. At the right angle it can fall on your blind spot. Change the distance again to bring it back.");
  }
  render();
  return F;
}
