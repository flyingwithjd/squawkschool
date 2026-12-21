// PHAK 17, fig 17-15. The two symbols must remain on the screen. Only
// the viewing eye and the angular separation make a mark seem to vanish.
import {chips,slider} from "./base.js?v=c7741bf882";
import {weatherWindow} from "./weather-window.js?v=c7741bf882";
import {path,group,dot,box,ink,gold} from "./plot.js?v=c7741bf882";
import {shadow} from "./drafting.js?v=c7741bf882";

const target=path("M-27 -3H-4L-1 -4V-11H1V-4L4 -3H27L26 0H4L2 4H-2L-4 0H-26ZM-8 -8H8M-2 2L-6 7M2 2L6 7",ink,1.2,ink)+dot(0,0,2,shadow);
const mark=path("M-5 -5L5 5M-5 5L5 -5",gold,3);
export function mount(host){
  const {F,draw}=weatherWindow(host,"blind-spot","Blind spot",146,"PHAK 17-21");
  const eye=chips(F.ctrl,[["right","Use right eye"],["left","Use left eye"]],"right",render,{label:"Viewing eye"});
  const space=slider(F.ctrl,{label:"Spacing",min:20,max:83,value:76,step:1,fmt:n=>n+"%",oninput:render});
  function render(){
    const right=eye.value==="right",x=right?40:320,dx=(right?1:-1)*3.6*space.value;
    const why="Cover your "+(right?"left":"right")+" eye without pressing. Stare at the plane with your "+eye.value+" eye. Slowly move closer or adjust the spacing without looking at the X.";
    draw(box(0,0,360,146,shadow,"none",0)+group(target,x,73)+group(mark,x+dx,73),
      "A white airplane on the "+(right?"left":"right")+" and a gold X on the "+eye.value+". The X stays on the screen even if you stop seeing it.",
      "Can the X disappear?",why,
      "The X stays on screen. At the right angle it can fall on your blind spot. Change the distance again to bring it back.");
  }
  render();
  return F;
}
